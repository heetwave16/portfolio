import test from "node:test";
import assert from "node:assert/strict";
import {
  alignContributionWeeksToSunday,
  buildProjectModels,
  computeLanguageSkills,
  deriveProjectCategories,
  formatRelativeTime,
  groupDaysIntoSundayWeeks,
  parseGitHubContributionsHtml,
  reconcileContributions,
  shouldShowStarsSort,
  sliceContributionWeeks,
  sortProjects,
  transformLanguageStats,
} from "./github-transform";
import type { GitHubRepoRaw, ReposConfig } from "../types/portfolio";

const SAMPLE_REPOS: GitHubRepoRaw[] = [
  {
    name: "HackStack",
    description: "Turns a 2-3 sentence idea into a full-stack codebase.",
    stargazerCount: 1,
    primaryLanguage: { name: "TypeScript", color: "#3178C6" },
    pushedAt: "2026-11-05T09:54:53Z",
    url: "https://github.com/heetwave16/HackStack",
    homepageUrl: "https://hack-stack-sooty.vercel.app",
    languages: [
      { name: "TypeScript", size: 274654, color: "#3178C6" },
      { name: "JavaScript", size: 12812, color: "#F1E05A" },
    ],
    isFork: false,
    isArchived: false,
    topics: [],
    latestCommitMessage: "Merge pull request #16",
    latestCommitDate: "2026-11-04T17:40:28Z",
    weeklyCommitCounts: [0, 1, 0, 2, 1, 0, 0],
    readmeExcerpt: "HackStack builds schema-validated codebases for hackathon teams.",
  },
  {
    name: "Snugg",
    description: null,
    stargazerCount: 0,
    primaryLanguage: { name: "TypeScript", color: "#3178C6" },
    pushedAt: "2026-09-23T01:52:51Z",
    url: "https://github.com/heetwave16/Snugg",
    homepageUrl: "https://snugg-xi.vercel.app",
    languages: [{ name: "TypeScript", size: 379092, color: "#3178C6" }],
    isFork: false,
    isArchived: false,
    topics: [],
    latestCommitMessage: "Redesign mobile system",
    latestCommitDate: "2026-09-18T04:30:12Z",
    weeklyCommitCounts: [0, 0, 0, 0, 0, 0, 0],
    readmeExcerpt: null,
  },
  {
    name: "py_game_vault",
    description: "Classic Python arcade vault.",
    stargazerCount: 3,
    primaryLanguage: { name: "Python", color: "#3572A5" },
    pushedAt: "2026-10-14T20:02:19Z",
    url: "https://github.com/heetwave16/py_game_vault",
    homepageUrl: null,
    languages: [{ name: "Python", size: 6854, color: "#3572A5" }],
    isFork: false,
    isArchived: false,
    topics: [],
    latestCommitMessage: "Add Tetris game description",
    latestCommitDate: "2026-10-14T20:02:17Z",
    weeklyCommitCounts: [0, 0, 0, 0, 0, 0, 0],
    readmeExcerpt: null,
  },
  {
    name: "Blue10.1",
    description: "Forked repo",
    stargazerCount: 0,
    primaryLanguage: null,
    pushedAt: "2026-10-24T20:41:20Z",
    url: "https://github.com/heetwave16/Blue10.1",
    homepageUrl: null,
    languages: [],
    isFork: true,
    isArchived: false,
    topics: [],
    latestCommitMessage: null,
    latestCommitDate: null,
    weeklyCommitCounts: [0, 0, 0, 0, 0, 0, 0],
    readmeExcerpt: null,
  },
  {
    name: "old-archived-experiment",
    description: "Archived",
    stargazerCount: 10,
    primaryLanguage: { name: "Python", color: "#3572A5" },
    pushedAt: "2025-01-01T00:00:00Z",
    url: "https://github.com/heetwave16/old-archived-experiment",
    homepageUrl: null,
    languages: [{ name: "Python", size: 1000, color: "#3572A5" }],
    isFork: false,
    isArchived: true,
    topics: [],
    latestCommitMessage: null,
    latestCommitDate: null,
    weeklyCommitCounts: [0, 0, 0, 0, 0, 0, 0],
    readmeExcerpt: null,
  },
];

const BASE_CONFIG: ReposConfig = {
  mode: "all",
  includeForks: false,
  includeArchived: false,
  minStars: 0,
  hide: ["snugg"],
  featured: ["Snugg", "HackStack"],
  overrides: {
    hackstack: {
      category: "AI",
      liveUrl: "https://hack-stack-sooty.vercel.app",
      previewIframe: true,
    },
  },
};

test("buildProjectModels excludes forks, archived repos, and hidden repos (hide wins over featured)", () => {
  const result = buildProjectModels(SAMPLE_REPOS, BASE_CONFIG);
  assert.deepEqual(
    result.map((r) => r.repoName),
    ["HackStack", "py_game_vault"]
  );
  assert.equal(result[0].featured, true);
  assert.equal(result[0].category, "AI");
  assert.equal(result[1].featured, false);
  assert.equal(result[1].category, "Other");
});

test("buildProjectModels respects featured ordering case-insensitively and featured-only mode", () => {
  const config: ReposConfig = {
    ...BASE_CONFIG,
    hide: [],
    mode: "featured-only",
    featured: ["snugg", "HACKSTACK"],
  };
  const result = buildProjectModels(SAMPLE_REPOS, config);
  assert.deepEqual(
    result.map((r) => r.repoName),
    ["Snugg", "HackStack"]
  );
});

test("buildProjectModels blocks github.com iframes even if previewIframe is true", () => {
  const config: ReposConfig = {
    ...BASE_CONFIG,
    hide: [],
    overrides: {
      HackStack: {
        liveUrl: "https://github.com/heetwave16/HackStack",
        previewIframe: true,
      },
    },
  };
  const result = buildProjectModels(SAMPLE_REPOS, config);
  const hackstack = result.find((r) => r.repoName === "HackStack");
  assert.equal(hackstack?.previewIframe, false);
});

test("sortProjects sorts by stars and recent correctly", () => {
  const config: ReposConfig = { ...BASE_CONFIG, hide: [] };
  const models = buildProjectModels(SAMPLE_REPOS, config);
  assert.deepEqual(
    sortProjects(models, "stars").map((r) => r.repoName),
    ["py_game_vault", "HackStack", "Snugg"]
  );
  assert.deepEqual(
    sortProjects(models, "recent").map((r) => r.repoName),
    ["HackStack", "py_game_vault", "Snugg"]
  );
});

test("deriveProjectCategories builds All + sorted categories with Other last", () => {
  const config: ReposConfig = { ...BASE_CONFIG, hide: [] };
  const models = buildProjectModels(SAMPLE_REPOS, config);
  assert.deepEqual(deriveProjectCategories(models), ["All", "AI", "Other"]);
});

test("computeLanguageSkills aggregates real byte totals across visible repos", () => {
  const config: ReposConfig = { ...BASE_CONFIG, hide: ["snugg"] };
  const models = buildProjectModels(SAMPLE_REPOS, config);
  const skills = computeLanguageSkills(models);
  assert.equal(skills[0].name, "TypeScript");
  assert.equal(skills[1].name, "JavaScript");
  assert.equal(skills[2].name, "Python");
});

test("formatRelativeTime formats relative durations cleanly", () => {
  const base = Date.parse("2026-11-15T00:00:00Z");
  assert.equal(formatRelativeTime("2026-11-14T23:59:30Z", base), "just now");
  assert.equal(formatRelativeTime("2026-11-14T21:00:00Z", base), "3h ago");
  assert.equal(formatRelativeTime("2026-11-10T00:00:00Z", base), "5d ago");
});

test("transformLanguageStats maps PLpgSQL to SQL and excludes configured languages", () => {
  const transformed = transformLanguageStats(
    [
      { name: "TypeScript", size: 20000, color: "#3178C6" },
      { name: "PLpgSQL", size: 4200, color: "#336790" },
      { name: "SQL", size: 800, color: "#336790" },
      { name: "Shell", size: 500, color: "#89E051" },
    ],
    {
      excludeLanguages: ["shell"],
      languageAliases: { PLpgSQL: "SQL" },
    }
  );
  assert.deepEqual(
    transformed.map((l) => [l.name, l.size]),
    [
      ["TypeScript", 20000],
      ["SQL", 5000],
    ]
  );
});

test("buildProjectModels defaults project image to /img/projects/<repo>.webp and applies languageAliases", () => {
  const repoWithPlpgsql: GitHubRepoRaw = {
    ...SAMPLE_REPOS[1],
    primaryLanguage: { name: "PLpgSQL", color: "#336790" },
    languages: [
      { name: "TypeScript", size: 10000, color: "#3178C6" },
      { name: "PLpgSQL", size: 3000, color: "#336790" },
    ],
  };
  const result = buildProjectModels([SAMPLE_REPOS[0], repoWithPlpgsql], {
    ...BASE_CONFIG,
    hide: [],
    languageAliases: { PLpgSQL: "SQL" },
  });
  const snugg = result.find((r) => r.repoName === "Snugg");
  assert.equal(snugg?.image, "/img/projects/Snugg.webp");
  assert.equal(snugg?.primaryLanguage?.name, "SQL");
  assert.equal(snugg?.languages.some((l) => l.name === "SQL"), true);
  assert.equal(snugg?.languages.some((l) => l.name === "PLpgSQL"), false);
});

test("alignContributionWeeksToSunday aligns known dates to rows 0..6 (Mon=1, Wed=3, Fri=5)", () => {
  const aligned = alignContributionWeeksToSunday([
    {
      contributionDays: [
        // Partial week starting Wednesday 2025-11-19 and Friday 2025-11-21
        { date: "2025-11-19", contributionCount: 2, contributionLevel: 1 },
        { date: "2025-11-21", contributionCount: 4, contributionLevel: 2 },
      ],
    },
    {
      contributionDays: [
        // Full week starting Sunday 2025-11-16
        { date: "2025-11-16", contributionCount: 1, contributionLevel: 1 },
        { date: "2025-11-17", contributionCount: 3, contributionLevel: 2 },
        { date: "2025-11-18", contributionCount: 0, contributionLevel: 0 },
        { date: "2025-11-19", contributionCount: 5, contributionLevel: 3 },
        { date: "2025-11-20", contributionCount: 0, contributionLevel: 0 },
        { date: "2025-11-21", contributionCount: 2, contributionLevel: 1 },
        { date: "2025-11-22", contributionCount: 0, contributionLevel: 0 },
      ],
    },
    {
      contributionDays: [
        // Known dates from 2026 snapshot: 2026-09-28 is Monday (row 2 / idx 1), 2026-09-04 is Friday (row 6 / idx 5)
        { date: "2026-09-28", contributionCount: 1, contributionLevel: 1 },
        { date: "2026-09-04", contributionCount: 5, contributionLevel: 4 },
      ],
    },
  ]);

  // Row 2 = index 1 (Mon), Row 4 = index 3 (Wed), Row 6 = index 5 (Fri)
  assert.equal(aligned[0][0], null);
  assert.equal(aligned[0][3]?.date, "2025-11-19"); // Wednesday -> row 4 (index 3)
  assert.equal(aligned[0][5]?.date, "2025-11-21"); // Friday -> row 6 (index 5)

  assert.equal(aligned[1][0]?.date, "2025-11-16"); // Sunday -> row 1 (index 0)
  assert.equal(aligned[1][1]?.date, "2025-11-17"); // Monday -> row 2 (index 1)
  assert.equal(aligned[1][3]?.date, "2025-11-19"); // Wednesday -> row 4 (index 3)
  assert.equal(aligned[1][5]?.date, "2025-11-21"); // Friday -> row 6 (index 5)

  assert.equal(aligned[2][1]?.date, "2026-09-28"); // Monday -> row 2 (index 1)
  assert.equal(aligned[2][5]?.date, "2026-09-04"); // Friday -> row 6 (index 5)
});

test("buildProjectModels uses server-side livePreview.embeddable unless previewIframe manually overrides it", () => {
  const autoEmbedRepo: GitHubRepoRaw = {
    ...SAMPLE_REPOS[1],
    homepageUrl: null,
    productionDeploymentUrl: "https://snugg-prod.vercel.app",
    livePreview: {
      liveUrl: "https://snugg-prod.vercel.app/",
      status: 200,
      embeddable: true,
      checkedAt: "2026-11-19T00:00:00Z",
    },
    screenshotAvailable: false,
  };

  const autoResult = buildProjectModels([autoEmbedRepo], {
    ...BASE_CONFIG,
    hide: [],
    overrides: {},
  });
  assert.equal(autoResult[0].liveUrl, "https://snugg-prod.vercel.app/");
  assert.equal(autoResult[0].previewIframe, true);
  assert.equal(autoResult[0].previewTier, "iframe");

  // Manual override previewIframe: false disables iframe even if server check passed
  const disabledResult = buildProjectModels([autoEmbedRepo], {
    ...BASE_CONFIG,
    hide: [],
    overrides: {
      Snugg: { previewIframe: false },
    },
  });
  assert.equal(disabledResult[0].previewIframe, false);
  assert.equal(disabledResult[0].previewTier, "metadata");
});

test("parseGitHubContributionsHtml parses out-of-order attributes and reconciles exact headline total", () => {
  const html = `
    <table>
      <td data-level="2" data-date="2026-11-03" id="cell-1"></td>
      <td id="cell-2" data-date="2026-11-04" data-level="1"></td>
      <td data-date="2026-11-05" id="cell-3" data-level="0"></td>
      <td data-date="2026-11-08" id="cell-4" data-level="3"></td>
    </table>
    <tool-tip for="cell-1">5 contributions on November 3rd.</tool-tip>
    <tool-tip for="cell-2">1 contribution on November 4th.</tool-tip>
    <tool-tip for="cell-3">No contributions on November 5th.</tool-tip>
    <tool-tip for="cell-4">12 contributions on November 8th.</tool-tip>
  `;
  const parsed = parseGitHubContributionsHtml(html);
  // Sum of cells = 5 + 1 + 0 + 12 = 18
  assert.equal(parsed.totalContributions, 18);
  // 2026-11-03..05 fall in the week starting Sunday 2026-11-01; 2026-11-08 starts a new Sunday week
  assert.equal(parsed.weeks.length, 2);
  assert.equal(parsed.weeks[0].contributionDays.length, 3);
  assert.equal(parsed.weeks[1].contributionDays.length, 1);
  assert.equal(parsed.weeks[1].contributionDays[0].contributionCount, 12);
});

test("reconcileContributions guarantees headline equals cell sum and count > 0 iff level > 0", () => {
  const reconciled = reconcileContributions({
    totalContributions: 999,
    weeks: [
      {
        contributionDays: [
          { date: "2026-11-02", contributionCount: 4, contributionLevel: 0 },
          { date: "2026-11-03", contributionCount: 0, contributionLevel: 3 },
          { date: "2026-11-04", contributionCount: 6, contributionLevel: 2 },
        ],
      },
    ],
  });
  assert.equal(reconciled.totalContributions, 10);
  const days = reconciled.weeks[0].contributionDays;
  assert.equal(days[0].contributionLevel, 1);
  assert.equal(days[1].contributionLevel, 0);
  assert.equal(days[2].contributionLevel, 2);
});

test("groupDaysIntoSundayWeeks keeps weekdays aligned across week boundaries", () => {
  const weeks = groupDaysIntoSundayWeeks([
    { date: "2026-11-07", contributionCount: 2, contributionLevel: 1 }, // Saturday
    { date: "2026-11-08", contributionCount: 3, contributionLevel: 2 }, // Sunday (new week)
  ]);
  assert.equal(weeks.length, 2);
  assert.equal(weeks[0].contributionDays[0].date, "2026-11-07");
  assert.equal(weeks[1].contributionDays[0].date, "2026-11-08");
});

test("shouldShowStarsSort returns false until at least 3 repositories have stars", () => {
  assert.equal(
    shouldShowStarsSort([
      { stargazerCount: 1 },
      { stargazerCount: 0 },
      { stargazerCount: 0 },
      { stargazerCount: 0 },
    ]),
    false
  );
  assert.equal(
    shouldShowStarsSort([
      { stargazerCount: 1 },
      { stargazerCount: 2 },
      { stargazerCount: 0 },
    ]),
    false
  );
  assert.equal(
    shouldShowStarsSort([
      { stargazerCount: 1 },
      { stargazerCount: 2 },
      { stargazerCount: 5 },
      { stargazerCount: 0 },
    ]),
    true
  );
});

test("sliceContributionWeeks bounds trailing weeks and recomputes exact visible total", () => {
  const weeks = Array.from({ length: 40 }, (_, i) => {
    const dt = new Date(Date.UTC(2026, 0, 4 + i * 7)); // consecutive Sundays
    return {
      contributionDays: [
        {
          date: dt.toISOString().slice(0, 10),
          contributionCount: i >= 14 ? 2 : 1,
          contributionLevel: (i >= 14 ? 2 : 1) as 1 | 2,
        },
      ],
    };
  });

  const sliced = sliceContributionWeeks({ totalContributions: 999, weeks }, 26);
  assert.equal(sliced.weeks.length, 26);
  assert.equal(sliced.totalContributions, 52);
});


