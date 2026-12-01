import dns from "node:dns/promises";
import fs from "node:fs/promises";
import path from "node:path";

const USERNAME = process.env.GITHUB_USERNAME || "heetwave16";
const TOKEN = process.env.GITHUB_TOKEN || "";
const SITE_ORIGIN = process.env.APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const PROBE_TIMEOUT_MS = 5000;

const LANGUAGE_COLORS = {
  TypeScript: "#3178C6",
  JavaScript: "#F1E05A",
  Python: "#3572A5",
  CSS: "#563D7C",
  HTML: "#E34C26",
  PLpgSQL: "#336790",
  Shell: "#89E051",
};

function isPrivateIpAddress(rawIp) {
  const ip = String(rawIp || "").trim().replace(/^\[|\]$/g, "").toLowerCase();
  if (!ip) return true;
  if (ip.startsWith("::ffff:")) return isPrivateIpAddress(ip.slice(7));
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (ip.includes(":")) {
    if (ip === "::" || ip === "::1") return true;
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true;
    if (/^fe[89ab]/.test(ip)) return true;
    if (ip.startsWith("ff")) return true;
    return false;
  }
  return false;
}

function isSafeHttpsUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
      return false;
    }
    if (isPrivateIpAddress(host)) return false;
    if (!host.includes(".") && !host.includes(":")) return false;
    return true;
  } catch {
    return false;
  }
}

function isGitHubHost(rawUrl) {
  if (!rawUrl) return false;
  try {
    const host = new URL(rawUrl.trim()).hostname.toLowerCase();
    return host === "github.com" || host.endsWith(".github.com");
  } catch {
    return String(rawUrl).toLowerCase().includes("github.com");
  }
}

function isFramingAllowed(xfo, csp, siteOrigin) {
  let siteUrl = null;
  try {
    if (siteOrigin && siteOrigin !== "MY_APP_URL") {
      siteUrl = new URL(siteOrigin);
    }
  } catch {
    siteUrl = null;
  }

  const matchesSource = (token) => {
    const cleaned = token.trim().toLowerCase();
    if (!cleaned) return false;
    if (cleaned === "*") return true;
    if (cleaned === "'none'" || cleaned === "'self'") return false;
    if (cleaned === "https:") return !siteUrl || siteUrl.protocol === "https:";
    if (cleaned === "http:") return Boolean(siteUrl && siteUrl.protocol === "http:");
    if (!siteUrl) return false;
    const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//.test(cleaned);
    const pattern = hasScheme ? cleaned : `${siteUrl.protocol}//${cleaned}`;
    const wildcard = pattern.match(/^([a-z][a-z0-9+.-]*):\/\/\*\.([^/:]+)(?::(\d+|\*))?\/?$/);
    if (wildcard) {
      const [, scheme, suffix, port] = wildcard;
      if (`${scheme}:` !== siteUrl.protocol) return false;
      if (port && port !== "*" && (siteUrl.port || "") !== port) return false;
      const host = siteUrl.hostname.toLowerCase();
      return host.endsWith(`.${suffix}`) && host.length > suffix.length + 1;
    }
    try {
      const u = new URL(pattern);
      return u.protocol === siteUrl.protocol && u.hostname.toLowerCase() === siteUrl.hostname.toLowerCase() && (!u.port || u.port === siteUrl.port);
    } catch {
      return false;
    }
  };

  if (csp && csp.trim()) {
    let sawFrameAncestors = false;
    for (const policy of csp.split(",")) {
      for (const directive of policy.split(";").map((d) => d.trim())) {
        const tokens = directive.split(/\s+/);
        if (tokens[0]?.toLowerCase() !== "frame-ancestors") continue;
        sawFrameAncestors = true;
        const sources = tokens.slice(1);
        if (sources.length === 0 || !sources.some(matchesSource)) return false;
      }
    }
    if (sawFrameAncestors) return true;
  }

  if (xfo && xfo.trim()) {
    for (const val of xfo.split(",").map((v) => v.trim().toUpperCase()).filter(Boolean)) {
      if (val === "DENY" || val === "SAMEORIGIN") return false;
      if (val.startsWith("ALLOW-FROM")) {
        const allowed = val.replace(/^ALLOW-FROM\s+/i, "").trim();
        if (!siteUrl || !matchesSource(allowed)) return false;
      }
    }
  }
  return true;
}

async function resolvesToPublicIp(hostname) {
  if (isPrivateIpAddress(hostname)) return false;
  try {
    const records = await dns.lookup(hostname, { all: true });
    return records.length > 0 && records.every((r) => !isPrivateIpAddress(r.address));
  } catch {
    return false;
  }
}

async function probeLiveUrl(rawUrl) {
  const checkedAt = new Date().toISOString();
  const trimmed = String(rawUrl || "").trim();
  if (!isSafeHttpsUrl(trimmed) || isGitHubHost(trimmed)) {
    return { liveUrl: trimmed, status: null, embeddable: false, checkedAt };
  }
  const hostname = new URL(trimmed).hostname;
  if (!(await resolvesToPublicIp(hostname))) {
    return { liveUrl: trimmed, status: null, embeddable: false, checkedAt };
  }

  const runProbe = async (method) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
    try {
      const res = await fetch(trimmed, {
        method,
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": "heet-portfolio-snapshot/1.0",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        },
      });
      const out = {
        status: res.status,
        finalUrl: res.url || trimmed,
        xfo: res.headers.get("x-frame-options"),
        csp: res.headers.get("content-security-policy"),
      };
      if (res.body) await res.body.cancel().catch(() => {});
      return out;
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    let result = await runProbe("HEAD");
    if (result.status === 405 || result.status === 403 || result.status === 501) {
      result = await runProbe("GET");
    }
    const finalSafe =
      isSafeHttpsUrl(result.finalUrl) &&
      !isGitHubHost(result.finalUrl) &&
      (await resolvesToPublicIp(new URL(result.finalUrl).hostname));
    const embeddable =
      finalSafe &&
      result.status === 200 &&
      isFramingAllowed(result.xfo, result.csp, SITE_ORIGIN);
    return {
      liveUrl: trimmed,
      status: result.status,
      embeddable,
      checkedAt,
    };
  } catch {
    return { liveUrl: trimmed, status: null, embeddable: false, checkedAt };
  }
}

async function loadReposConfig() {
  try {
    const cfgPath = path.join(process.cwd(), "src", "content", "repos.config.json");
    const raw = await fs.readFile(cfgPath, "utf8");
    return JSON.parse(raw);
  } catch {
    return { overrides: {} };
  }
}

function findOverride(overrides, repoName) {
  const target = String(repoName).trim().toLowerCase();
  for (const [k, v] of Object.entries(overrides || {})) {
    const clean = (k.includes("/") ? k.split("/").pop() : k).trim().toLowerCase();
    if (clean === target) return v;
  }
  return undefined;
}

async function checkLocalScreenshot(repoName, overrideImage) {
  const imagePath = overrideImage || `/img/projects/${repoName}.webp`;
  if (/^https?:\/\//i.test(imagePath)) return true;
  const fullPath = path.join(process.cwd(), "public", imagePath.replace(/^\//, ""));
  try {
    await fs.access(fullPath);
    return true;
  } catch {
    return false;
  }
}

function parseContributionsHtml(html) {
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const totalContributions = totalMatch ? Number(totalMatch[1].replace(/,/g, "")) : 0;

  // Map cell id -> tooltip count
  const tooltipCounts = new Map();
  const tooltipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let tm;
  while ((tm = tooltipRegex.exec(html)) !== null) {
    const id = tm[1];
    const text = tm[2];
    const numMatch = text.match(/^(\d+)\s+contributions?/i);
    tooltipCounts.set(id, numMatch ? Number(numMatch[1]) : 0);
  }

  const dayMap = new Map();
  const cellRegex = /<td[^>]*id="([^"]+)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"[^>]*>/g;
  const altCellRegex = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="([^"]+)"[^>]*data-level="(\d)"[^>]*>/g;

  let cm;
  while ((cm = cellRegex.exec(html)) !== null) {
    const [, id, date, level] = cm;
    dayMap.set(date, {
      date,
      contributionCount: tooltipCounts.get(id) ?? (Number(level) > 0 ? Number(level) * 2 : 0),
      contributionLevel: Number(level),
    });
  }
  if (dayMap.size === 0) {
    while ((cm = altCellRegex.exec(html)) !== null) {
      const [, date, id, level] = cm;
      dayMap.set(date, {
        date,
        contributionCount: tooltipCounts.get(id) ?? (Number(level) > 0 ? Number(level) * 2 : 0),
        contributionLevel: Number(level),
      });
    }
  }
  if (dayMap.size === 0) {
    const fallbackRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g;
    while ((cm = fallbackRegex.exec(html)) !== null) {
      const [, date, level] = cm;
      dayMap.set(date, {
        date,
        contributionCount: Number(level) > 0 ? Number(level) : 0,
        contributionLevel: Number(level),
      });
    }
  }

  const sortedDays = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  const weeks = [];
  for (let i = 0; i < sortedDays.length; i += 7) {
    weeks.push({ contributionDays: sortedDays.slice(i, i + 7) });
  }

  return { totalContributions, weeks };
}

function build7DaySparkline(commits, nowMs = Date.now()) {
  const buckets = [0, 0, 0, 0, 0, 0, 0];
  if (!Array.isArray(commits)) return buckets;
  const dayMs = 86400000;
  for (const commit of commits) {
    const dateStr = commit?.commit?.author?.date;
    if (!dateStr) continue;
    const ageDays = Math.floor((nowMs - Date.parse(dateStr)) / dayMs);
    if (ageDays >= 0 && ageDays < 7) {
      buckets[6 - ageDays] += 1;
    }
  }
  return buckets;
}

async function fetchPublicSnapshot() {
  const headers = {
    "User-Agent": "heet-portfolio-snapshot",
    Accept: "application/vnd.github+json",
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
  };

  const [userRes, reposRes, prsRes, contribHtml] = await Promise.all([
    fetch(`https://api.github.com/users/${USERNAME}`, { headers }),
    fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`, { headers }),
    fetch(
      `https://api.github.com/search/issues?q=author:${USERNAME}+is:pr+is:merged+-user:${USERNAME}&per_page=10`,
      { headers }
    ),
    fetch(`https://github.com/users/${USERNAME}/contributions`, {
      headers: { "User-Agent": "heet-portfolio-snapshot" },
    }).then((r) => (r.ok ? r.text() : "")),
  ]);

  if (!userRes.ok || !reposRes.ok) {
    throw new Error(`GitHub REST failed: ${userRes.status} / ${reposRes.status}`);
  }

  const user = await userRes.json();
  const rawRepos = await reposRes.json();
  const prsData = prsRes.ok ? await prsRes.json() : { total_count: 0, items: [] };
  const contributions = parseContributionsHtml(contribHtml);

  const reposConfig = await loadReposConfig();
  const probeCache = new Map();

  const enrichedRepos = await Promise.all(
    rawRepos.map(async (repo) => {
      let languages = [];
      let latestCommitMessage = null;
      let latestCommitDate = repo.pushed_at;
      let weeklyCommitCounts = [0, 0, 0, 0, 0, 0, 0];
      let readmeExcerpt = null;

      if (!repo.fork) {
        const [langRes, commitRes, readmeRes] = await Promise.all([
          fetch(repo.languages_url, { headers }),
          fetch(`https://api.github.com/repos/${USERNAME}/${repo.name}/commits?per_page=15`, { headers }),
          fetch(`https://api.github.com/repos/${USERNAME}/${repo.name}/readme`, { headers }),
        ]);

        if (langRes.ok) {
          const langObj = await langRes.json();
          languages = Object.entries(langObj).map(([name, size]) => ({
            name,
            size: Number(size),
            color: LANGUAGE_COLORS[name] || "#B3B6B7",
          }));
        }

        if (commitRes.ok) {
          const commits = await commitRes.json();
          if (Array.isArray(commits) && commits.length > 0) {
            latestCommitMessage = commits[0].commit?.message?.split("\n")[0] || null;
            latestCommitDate = commits[0].commit?.author?.date || repo.pushed_at;
            weeklyCommitCounts = build7DaySparkline(commits);
          }
        }

        if (readmeRes.ok) {
          const readmeJson = await readmeRes.json();
          const text = Buffer.from(readmeJson.content || "", "base64")
            .toString("utf8")
            .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
            .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/[#*`>]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
          readmeExcerpt = text.slice(0, 210) || null;
        }
      }

      const override = findOverride(reposConfig.overrides, repo.name);
      const rawCandidate = override?.disableLiveUrl
        ? null
        : override?.liveUrl || repo.homepage || null;
      let liveUrl = null;
      if (rawCandidate && typeof rawCandidate === "string") {
        try {
          const parsed = new URL(rawCandidate.trim());
          if (parsed.protocol === "https:" || parsed.protocol === "http:") {
            liveUrl = parsed.toString();
          }
        } catch {
          liveUrl = null;
        }
      }

      let livePreview = null;
      if (liveUrl) {
        if (!probeCache.has(liveUrl)) {
          probeCache.set(liveUrl, probeLiveUrl(liveUrl));
        }
        livePreview = await probeCache.get(liveUrl);
      }

      const screenshotAvailable = await checkLocalScreenshot(repo.name, override?.image);

      return {
        name: repo.name,
        description: repo.description,
        stargazerCount: repo.stargazers_count || 0,
        primaryLanguage: repo.language
          ? { name: repo.language, color: LANGUAGE_COLORS[repo.language] || "#B3B6B7" }
          : null,
        pushedAt: repo.pushed_at,
        url: repo.html_url,
        homepageUrl: repo.homepage || null,
        liveUrl,
        livePreview,
        screenshotAvailable,
        languages,
        isFork: Boolean(repo.fork),
        isArchived: Boolean(repo.archived),
        topics: Array.isArray(repo.topics) ? repo.topics : [],
        latestCommitMessage,
        latestCommitDate,
        weeklyCommitCounts,
        readmeExcerpt,
      };
    })
  );

  const mergedPRs = {
    totalCount: prsData.total_count || 0,
    items: (prsData.items || []).slice(0, 10).map((item) => {
      const repoNameWithOwner = item.repository_url.replace("https://api.github.com/repos/", "");
      return {
        title: item.title,
        url: item.html_url,
        repoNameWithOwner,
        repoUrl: `https://github.com/${repoNameWithOwner}`,
        mergedAt: item.pull_request?.merged_at || item.closed_at || item.updated_at,
      };
    }),
  };

  const nonForkSorted = enrichedRepos
    .filter(
      (r) =>
        !r.isFork &&
        r.latestCommitMessage &&
        !["heetport", "portfolio"].includes(r.name.toLowerCase())
    )
    .sort((a, b) => Date.parse(b.latestCommitDate || b.pushedAt) - Date.parse(a.latestCommitDate || a.pushedAt));

  const topPush = nonForkSorted[0];
  const latestPush = topPush
    ? {
        repo: topPush.name,
        message: topPush.latestCommitMessage,
        date: topPush.latestCommitDate || topPush.pushedAt,
        url: topPush.url,
      }
    : null;

  return {
    source: "snapshot",
    fetchedAt: new Date().toISOString(),
    username: USERNAME,
    profile: {
      name: user.name || USERNAME,
      bio: user.bio,
      location: user.location,
      followers: user.followers || 0,
      publicRepos: user.public_repos || enrichedRepos.length,
      url: user.html_url,
    },
    contributions,
    repos: enrichedRepos,
    mergedPRs,
    latestPush,
  };
}

async function main() {
  const data = await fetchPublicSnapshot();
  const outPath = path.join(process.cwd(), "public", "data", "github-snapshot.json");
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(data, null, 2), "utf8");
  console.log(
    `Saved GitHub snapshot for ${data.username}: ${data.contributions.totalContributions} contributions, ${data.repos.length} repos, ${data.mergedPRs.totalCount} merged PRs.`
  );
}

main().catch((err) => {
  console.error("Failed to generate snapshot:", err);
  process.exit(1);
});
