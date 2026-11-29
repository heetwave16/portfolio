import type {
  ContributionDay,
  ContributionLevel,
  ContributionWeek,
  GitHubRepoRaw,
  LanguageStat,
  ProjectCardModel,
  ProjectSortMode,
  RepoOverride,
  ReposConfig,
} from "../types/portfolio";
import {
  isGitHubHost,
  isSafeHttpsUrl,
  resolvePreviewTier,
  resolveRepoLiveUrl,
} from "./live-preview";

const LANGUAGE_COLOR_MAP: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#F1E05A",
  Python: "#3572A5",
  SQL: "#336790",
  PLpgSQL: "#336790",
  CSS: "#563D7C",
  HTML: "#E34C26",
  Shell: "#89E051",
  Dockerfile: "#384D54",
  C: "#555555",
  "C++": "#F34B7D",
  Rust: "#DEA584",
  Go: "#00ADD8",
};

export function getLanguageColor(name: string, fallback?: string): string {
  return LANGUAGE_COLOR_MAP[name] || fallback || "#B3B6B7";
}

export function transformLanguageName(
  name: string,
  config: Pick<ReposConfig, "excludeLanguages" | "languageAliases">
): string | null {
  const excluded = new Set(
    (config.excludeLanguages || []).map((lang) => lang.trim().toLowerCase())
  );
  if (excluded.has(name.trim().toLowerCase())) {
    return null;
  }

  let mapped = name;
  for (const [aliasFrom, aliasTo] of Object.entries(config.languageAliases || {})) {
    if (aliasFrom.trim().toLowerCase() === name.trim().toLowerCase()) {
      mapped = aliasTo;
      break;
    }
  }

  if (excluded.has(mapped.trim().toLowerCase())) {
    return null;
  }
  return mapped;
}

export function transformLanguageStats(
  languages: LanguageStat[],
  config: Pick<ReposConfig, "excludeLanguages" | "languageAliases">
): LanguageStat[] {
  const merged = new Map<string, { size: number; color: string }>();

  for (const lang of languages) {
    const mappedName = transformLanguageName(lang.name, config);
    if (!mappedName) continue;
    const existing = merged.get(mappedName);
    const color =
      mappedName === lang.name
        ? getLanguageColor(mappedName, lang.color)
        : getLanguageColor(mappedName);
    if (existing) {
      existing.size += lang.size;
    } else {
      merged.set(mappedName, { size: lang.size, color });
    }
  }

  return Array.from(merged.entries())
    .map(([name, data]) => ({
      name,
      size: data.size,
      color: data.color,
    }))
    .sort((a, b) => b.size - a.size);
}

/**
 * Computes the YYYY-MM-DD of the Sunday starting the UTC calendar week for isoDate.
 */
function getUtcSundayKey(isoDate: string): string | null {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return null;
  const dow = dt.getUTCDay();
  dt.setUTCDate(dt.getUTCDate() - dow);
  return dt.toISOString().slice(0, 10);
}

/**
 * Groups an arbitrary list of ContributionDays into true Sunday-first calendar weeks
 * so no week column splits mid-week or shifts weekday rows.
 */
export function groupDaysIntoSundayWeeks(days: ContributionDay[]): ContributionWeek[] {
  const byDate = new Map<string, ContributionDay>();
  for (const day of days) {
    if (!day?.date) continue;
    const count = Math.max(0, Math.round(Number(day.contributionCount) || 0));
    const rawLevel = Math.min(4, Math.max(0, Math.round(Number(day.contributionLevel) || 0))) as ContributionLevel;
    const normalizedLevel: ContributionLevel =
      count === 0 ? 0 : rawLevel === 0 ? 1 : rawLevel;
    byDate.set(day.date, {
      date: day.date,
      contributionCount: count,
      contributionLevel: normalizedLevel,
    });
  }

  const sorted = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  const weekBuckets = new Map<string, ContributionDay[]>();

  for (const day of sorted) {
    const sundayKey = getUtcSundayKey(day.date);
    if (!sundayKey) continue;
    const bucket = weekBuckets.get(sundayKey) || [];
    bucket.push(day);
    weekBuckets.set(sundayKey, bucket);
  }

  return Array.from(weekBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, contributionDays]) => ({ contributionDays }));
}

/**
 * Reconciles GitHub contribution calendar data into ONE canonical source of truth:
 * - Sunday-aligned weeks (bounded to the trailing `maxWeeks`, default 53)
 * - Strict cell invariant: contributionCount > 0 <=> contributionLevel > 0
 * - `totalContributions` equals the exact sum of every visible cell's contributionCount
 */
export function reconcileContributions(
  contributions: { totalContributions: number; weeks: ContributionWeek[] } | null | undefined,
  maxWeeks = 53
): { totalContributions: number; weeks: ContributionWeek[] } {
  if (!contributions?.weeks?.length) {
    return { totalContributions: 0, weeks: [] };
  }

  const flatDays = contributions.weeks.flatMap((w) => w.contributionDays || []);
  const groupedWeeks = groupDaysIntoSundayWeeks(flatDays).slice(-maxWeeks);
  const exactTotal = groupedWeeks.reduce(
    (sum, week) =>
      sum + week.contributionDays.reduce((daySum, d) => daySum + d.contributionCount, 0),
    0
  );

  return {
    totalContributions: exactTotal,
    weeks: groupedWeeks,
  };
}

/**
 * Slices reconciled contribution data to a trailing window (e.g., 26 weeks = 6 months)
 * and recomputes totalContributions to strictly match the visible cells.
 */
export function sliceContributionWeeks(
  contributions: { totalContributions: number; weeks: ContributionWeek[] } | null | undefined,
  maxWeeks = 26
): { totalContributions: number; weeks: ContributionWeek[] } {
  return reconcileContributions(contributions, maxWeeks);
}

/**
 * Parses GitHub's public contributions HTML fragment regardless of HTML attribute order,
 * matching each <td data-date="..."> cell to its <tool-tip for="..."> count and grouping
 * into reconciled Sunday-aligned weeks so headline total, cells, and tooltips always agree.
 */
export function parseGitHubContributionsHtml(html: string): {
  totalContributions: number;
  weeks: ContributionWeek[];
} {
  const tooltipCounts = new Map<string, number>();
  const tooltipRegex = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let tm: RegExpExecArray | null;
  while ((tm = tooltipRegex.exec(html)) !== null) {
    const text = tm[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (/^no\s+contributions?/i.test(text)) {
      tooltipCounts.set(tm[1], 0);
    } else {
      const numMatch = text.match(/(\d[\d,]*)\s+contributions?/i);
      if (numMatch) {
        tooltipCounts.set(tm[1], Number(numMatch[1].replace(/,/g, "")));
      }
    }
  }

  const days: ContributionDay[] = [];
  const tdRegex = /<td\b([^>]*)>/gi;
  let cm: RegExpExecArray | null;
  while ((cm = tdRegex.exec(html)) !== null) {
    const attrs = cm[1];
    const dateMatch = attrs.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/i);
    if (!dateMatch) continue;

    const idMatch = attrs.match(/\bid="([^"]+)"/i);
    const levelMatch = attrs.match(/\bdata-level="(\d)"/i);
    const rawLevel = levelMatch
      ? (Math.min(4, Math.max(0, Number(levelMatch[1]))) as ContributionLevel)
      : 0;

    const tooltipCount = idMatch ? tooltipCounts.get(idMatch[1]) : undefined;
    const count =
      typeof tooltipCount === "number"
        ? tooltipCount
        : rawLevel > 0
          ? rawLevel
          : 0;

    days.push({
      date: dateMatch[1],
      contributionCount: count,
      contributionLevel: count === 0 ? 0 : rawLevel === 0 ? 1 : rawLevel,
    });
  }

  const weeks = groupDaysIntoSundayWeeks(days);
  return reconcileContributions({ totalContributions: 0, weeks });
}

/**
 * Aligns each GitHub contribution week into a fixed 7-row Sunday-first grid:
 * row 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat.
 */
export function alignContributionWeeksToSunday(
  weeks: ContributionWeek[]
): Array<Array<ContributionDay | null>> {
  return weeks.map((week) => {
    const slots: Array<ContributionDay | null> = [null, null, null, null, null, null, null];
    for (const day of week.contributionDays) {
      const dow = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      if (!Number.isNaN(dow) && dow >= 0 && dow <= 6) {
        slots[dow] = day;
      }
    }
    return slots;
  });
}

/**
 * Only show the "Stars" sort option once at least `minStarredProjects` (default 3)
 * repositories have at least 1 star.
 */
export function shouldShowStarsSort(
  projects: Pick<ProjectCardModel, "stargazerCount">[],
  minStarredProjects = 3
): boolean {
  let starred = 0;
  for (const p of projects) {
    if (p.stargazerCount > 0) starred += 1;
    if (starred >= minStarredProjects) return true;
  }
  return false;
}

function normalizeRepoName(name: string): string {
  const withoutOwner = name.includes("/") ? name.split("/").pop() || name : name;
  return withoutOwner.trim().toLowerCase();
}

function findOverride(
  overrides: Record<string, RepoOverride>,
  repoName: string
): RepoOverride | undefined {
  const target = normalizeRepoName(repoName);
  for (const [key, value] of Object.entries(overrides)) {
    if (normalizeRepoName(key) === target) {
      return value;
    }
  }
  return undefined;
}

export function buildProjectModels(
  rawRepos: GitHubRepoRaw[],
  config: ReposConfig,
  options?: { warnUnknown?: boolean }
): ProjectCardModel[] {
  const hideSet = new Set(config.hide.map(normalizeRepoName));
  const featuredOrder = new Map<string, number>();
  config.featured.forEach((name, idx) => {
    featuredOrder.set(normalizeRepoName(name), idx);
  });

  if (options?.warnUnknown) {
    const knownNames = new Set(rawRepos.map((r) => normalizeRepoName(r.name)));
    for (const candidate of [...config.hide, ...config.featured, ...Object.keys(config.overrides)]) {
      if (!knownNames.has(normalizeRepoName(candidate))) {
        console.warn(`[repos.config.json] Unknown repository name "${candidate}" ignored.`);
      }
    }
  }

  const models: ProjectCardModel[] = [];

  for (const repo of rawRepos) {
    const key = normalizeRepoName(repo.name);
    const topicsLower = new Set(repo.topics.map((t) => t.toLowerCase()));

    // hide in config always wins over everything else
    if (hideSet.has(key)) continue;

    // topic portfolio-hide hides unless explicitly featured in config
    const isFeaturedInConfig = featuredOrder.has(key);
    if (topicsLower.has("portfolio-hide") && !isFeaturedInConfig) continue;

    if (!config.includeForks && repo.isFork) continue;
    if (!config.includeArchived && repo.isArchived) continue;
    if (repo.stargazerCount < config.minStars) continue;

    if (config.mode === "featured-only" && !isFeaturedInConfig) continue;

    const isTopicFeatured = topicsLower.has("portfolio-featured");
    const featured = isFeaturedInConfig || isTopicFeatured;
    const featuredIndex = isFeaturedInConfig
      ? (featuredOrder.get(key) as number)
      : isTopicFeatured
        ? config.featured.length + 100
        : Number.MAX_SAFE_INTEGER;

    const override = findOverride(config.overrides, repo.name);
    const title = override?.title || repo.name;
    const pitch =
      override?.pitch ||
      repo.description ||
      "Public engineering repository on GitHub — inspect languages, commits, and architecture in the workbench.";
    const role = override?.role || "Creator & Maintainer";
    const category = override?.category || "Other";
    const liveUrl = override?.disableLiveUrl
      ? null
      : (resolveRepoLiveUrl({
          overrideLiveUrl: override?.liveUrl,
          homepageUrl: repo.homepageUrl,
          productionDeploymentUrl: repo.productionDeploymentUrl ?? repo.liveUrl ?? null,
        }) ?? null);

    const autoEmbeddable = Boolean(repo.livePreview?.embeddable);
    const requestedEmbeddable =
      typeof override?.previewIframe === "boolean"
        ? override.previewIframe
        : autoEmbeddable;

    // Ensure github.com and non-HTTPS URLs are never framed
    const safePreviewIframe =
      requestedEmbeddable &&
      Boolean(liveUrl) &&
      isSafeHttpsUrl(liveUrl) &&
      !isGitHubHost(liveUrl);

    const imagePath = override?.image || `/img/projects/${repo.name}.webp`;
    const screenshotAvailable =
      Boolean(override?.image) ||
      (typeof repo.screenshotAvailable === "boolean" ? repo.screenshotAvailable : false);

    const previewTier = resolvePreviewTier({
      liveUrl,
      previewIframe: safePreviewIframe,
      image: imagePath,
      screenshotAvailable,
    });

    const languages = transformLanguageStats(repo.languages, config);
    let primaryLanguage: ProjectCardModel["primaryLanguage"] = null;
    if (repo.primaryLanguage) {
      const mappedPrimary = transformLanguageName(repo.primaryLanguage.name, config);
      if (mappedPrimary) {
        primaryLanguage = {
          name: mappedPrimary,
          color:
            mappedPrimary === repo.primaryLanguage.name
              ? getLanguageColor(mappedPrimary, repo.primaryLanguage.color)
              : getLanguageColor(mappedPrimary),
        };
      } else if (languages[0]) {
        primaryLanguage = { name: languages[0].name, color: languages[0].color };
      }
    } else if (languages[0]) {
      primaryLanguage = { name: languages[0].name, color: languages[0].color };
    }

    models.push({
      id: key,
      repoName: repo.name,
      title,
      pitch,
      role,
      category,
      featured,
      featuredIndex,
      stargazerCount: repo.stargazerCount,
      pushedAt: repo.pushedAt,
      url: repo.url,
      liveUrl,
      livePreview: repo.livePreview ?? null,
      image: imagePath,
      screenshotAvailable,
      previewIframe: safePreviewIframe,
      previewTier,
      primaryLanguage,
      languages,
      latestCommitMessage: repo.latestCommitMessage,
      latestCommitDate: repo.latestCommitDate,
      weeklyCommitCounts: repo.weeklyCommitCounts,
      readmeExcerpt: repo.readmeExcerpt,
      topics: repo.topics,
      problemStatement: override?.problemStatement ?? null,
      solutionArchitecture: override?.solutionArchitecture ?? null,
      techStack: override?.techStack ?? [],
      individualContribution: override?.individualContribution ?? null,
    });
  }

  return sortProjects(models, "featured");
}

export function sortProjects(
  projects: ProjectCardModel[],
  mode: ProjectSortMode
): ProjectCardModel[] {
  const copy = [...projects];
  if (mode === "stars") {
    return copy.sort((a, b) => {
      if (b.stargazerCount !== a.stargazerCount) {
        return b.stargazerCount - a.stargazerCount;
      }
      return Date.parse(b.pushedAt) - Date.parse(a.pushedAt);
    });
  }
  if (mode === "recent") {
    return copy.sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt));
  }
  // "featured": featured repos first in config order, then remaining by pushedAt descending
  return copy.sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    if (a.featured && b.featured && a.featuredIndex !== b.featuredIndex) {
      return a.featuredIndex - b.featuredIndex;
    }
    return Date.parse(b.pushedAt) - Date.parse(a.pushedAt);
  });
}

export function deriveProjectCategories(projects: ProjectCardModel[]): string[] {
  const seen = new Set<string>();
  for (const p of projects) {
    seen.add(p.category);
  }
  const ordered = Array.from(seen).sort((a, b) => {
    if (a === "Other") return 1;
    if (b === "Other") return -1;
    return a.localeCompare(b);
  });
  return ["All", ...ordered];
}

export interface ComputedLanguageSkill {
  name: string;
  bytes: number;
  percentage: number;
  color: string;
  repoCount: number;
}

export function computeLanguageSkills(
  projects: ProjectCardModel[],
  maxItems = 6
): ComputedLanguageSkill[] {
  const totals = new Map<string, { bytes: number; color: string; repos: Set<string> }>();

  for (const project of projects) {
    if (project.languages.length > 0) {
      for (const lang of project.languages) {
        const current = totals.get(lang.name) || {
          bytes: 0,
          color: getLanguageColor(lang.name, lang.color),
          repos: new Set<string>(),
        };
        current.bytes += lang.size;
        current.repos.add(project.repoName);
        totals.set(lang.name, current);
      }
    } else if (project.primaryLanguage) {
      const lang = project.primaryLanguage;
      const current = totals.get(lang.name) || {
        bytes: 0,
        color: getLanguageColor(lang.name, lang.color),
        repos: new Set<string>(),
      };
      current.bytes += 1000;
      current.repos.add(project.repoName);
      totals.set(lang.name, current);
    }
  }

  const grandTotal = Array.from(totals.values()).reduce((sum, item) => sum + item.bytes, 0);
  if (grandTotal === 0) return [];

  return Array.from(totals.entries())
    .map(([name, data]) => ({
      name,
      bytes: data.bytes,
      percentage: Math.round((data.bytes / grandTotal) * 1000) / 10,
      color: data.color,
      repoCount: data.repos.size,
    }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, maxItems);
}

export function formatRelativeTime(isoDate: string | null | undefined, nowMs = Date.now()): string {
  if (!isoDate) return "unknown";
  const then = Date.parse(isoDate);
  if (Number.isNaN(then)) return "unknown";

  const diffSeconds = Math.max(0, Math.floor((nowMs - then) / 1000));
  if (diffSeconds < 60) return "just now";
  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
}
