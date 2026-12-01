export interface SkillEvidenceLink {
  label: string;
  url: string;
}

export interface SkillEntry {
  name: string;
  appliedContext: string;
  evidence: SkillEvidenceLink[];
}

export interface SkillCategoryGroup {
  id: string;
  title: string;
  description: string;
  skills: SkillEntry[];
}

export type SaiPrCategory = "Tooling & Checks" | "Docs & Analysis";

export interface SaiPullRequestEntry {
  taskId: string;
  prNumber: number;
  title: string;
  url: string;
  submittedAt: string;
  status: "Submitted" | "Merged";
  category: SaiPrCategory;
  filesChanged: string[];
  codeModifications: string;
  technicalRationale: string;
}

export interface EducationRecord {
  degree: string;
  specialization: string;
  institution: string;
  location: string;
  academicYear: string;
  expectedGraduation: string;
  coursework: string[];
}

export interface VerifiedAchievement {
  id: string;
  title: string;
  organization: string;
  date: string;
  summary: string;
  verificationLinks: SkillEvidenceLink[];
}

export const SAI_REPOSITORY = {
  name: "S-AI-Projects/awk",
  url: "https://github.com/S-AI-Projects/awk",
  forkName: "heetwave16/awk",
  forkUrl: "https://github.com/heetwave16/awk",
  authorPrsUrl: "https://github.com/S-AI-Projects/awk/pulls?q=is%3Apr+author%3Aheetwave16",
  githubHandle: "heetwave16",
  trackDescription:
    "Exercism AWK track maintenance, specification verification, mutation testing, and sandboxed Python course-check tooling for the Systems & AI (S&AI) engineering course.",
} as const;

export const SKILL_CATEGORIES: SkillCategoryGroup[] = [
  {
    id: "languages",
    title: "Programming Languages",
    description:
      "Core languages used across production web repositories, CLI engines, arcade loops, and S&AI track tooling.",
    skills: [
      {
        name: "TypeScript",
        appliedContext:
          "Strict schema contracts, AI provider gateways, and interactive browser POSIX emulation.",
        evidence: [
          {
            label: "HackStack src/",
            url: "https://github.com/heetwave16/HackStack/tree/main/src",
          },
          {
            label: "Slate Vision CLI",
            url: "https://github.com/heetwave16/slate_vision-cli/tree/main/src",
          },
        ],
      },
      {
        name: "Python",
        appliedContext:
          "Sandboxed SHA-256 verification harnesses, mutation checkers, and scratch-built arcade game loops.",
        evidence: [
          {
            label: "S&AI PR #83 (sandbox runner)",
            url: "https://github.com/S-AI-Projects/awk/pull/83",
          },
          {
            label: "py_game_vault / tetris.py",
            url: "https://github.com/heetwave16/py_game_vault/blob/main/tetris.py",
          },
        ],
      },
      {
        name: "GNU AWK",
        appliedContext:
          "Reference algorithm refactoring, 2D matrix transposition, O(1) complexity profiling, and edge-case parsing.",
        evidence: [
          {
            label: "S&AI PR #78 (RNA refactor)",
            url: "https://github.com/S-AI-Projects/awk/pull/78",
          },
          {
            label: "S&AI PR #80 (Crypto Square)",
            url: "https://github.com/S-AI-Projects/awk/pull/80",
          },
        ],
      },
      {
        name: "SQL (PostgreSQL / PLpgSQL)",
        appliedContext:
          "Relational workspace schemas, Supabase migrations, and full-stack persistence layers.",
        evidence: [
          {
            label: "HackStack supabase/",
            url: "https://github.com/heetwave16/HackStack/tree/main/supabase",
          },
          {
            label: "Snugg supabase/",
            url: "https://github.com/heetwave16/Snugg/tree/main/supabase",
          },
        ],
      },
      {
        name: "JavaScript, HTML & CSS",
        appliedContext:
          "Browser runtime tooling, accessible DOM layouts, and custom design-system stylesheets.",
        evidence: [
          {
            label: "HackStack landing/",
            url: "https://github.com/heetwave16/HackStack/tree/main/landing",
          },
          {
            label: "Slate Vision entry HTML",
            url: "https://github.com/heetwave16/slate_vision-cli/blob/main/index.html",
          },
        ],
      },
    ],
  },
  {
    id: "frameworks",
    title: "Frameworks & Libraries",
    description:
      "Application frameworks, schema validators, and interactive UI primitives backed by shipped repositories.",
    skills: [
      {
        name: "Next.js (App Router)",
        appliedContext:
          "Full-stack API routes, server-side provider orchestration, and multi-pane workstation UIs.",
        evidence: [
          {
            label: "HackStack App Router",
            url: "https://github.com/heetwave16/HackStack/tree/main/src/app",
          },
          {
            label: "Blue10.1 PR #1",
            url: "https://github.com/parvshah8002-design/Blue10.1/pull/1",
          },
        ],
      },
      {
        name: "React 19",
        appliedContext:
          "Stateful Studio workspaces, virtual terminal views, and 60 FPS interactive canvas panels.",
        evidence: [
          {
            label: "Slate Vision App.tsx",
            url: "https://github.com/heetwave16/slate_vision-cli/blob/main/src/App.tsx",
          },
          {
            label: "HackStack components/",
            url: "https://github.com/heetwave16/HackStack/tree/main/src/components",
          },
        ],
      },
      {
        name: "Zod & JSON Repair Pipelines",
        appliedContext:
          "Deterministic pre-validation normalization and typed contracts for multi-agent LLM patches.",
        evidence: [
          {
            label: "HackStack PR #14",
            url: "https://github.com/heetwave16/HackStack/pull/14",
          },
          {
            label: "HackStack PR #2",
            url: "https://github.com/heetwave16/HackStack/pull/2",
          },
        ],
      },
      {
        name: "Tailwind CSS & Radix UI",
        appliedContext:
          "Responsive dark/light token systems and accessible mobile-first component primitives.",
        evidence: [
          {
            label: "HackStack tailwind config",
            url: "https://github.com/heetwave16/HackStack/blob/main/tailwind.config.ts",
          },
          {
            label: "Snugg PR #1 (mobile system)",
            url: "https://github.com/heetwave16/Snugg/pull/1",
          },
        ],
      },
      {
        name: "Vite & TanStack Start",
        appliedContext:
          "Fast single-bundle web builds, typed file-based routing, and React Query data fetching.",
        evidence: [
          {
            label: "Slate Vision vite.config.ts",
            url: "https://github.com/heetwave16/slate_vision-cli/blob/main/vite.config.ts",
          },
          {
            label: "Snugg router.tsx",
            url: "https://github.com/heetwave16/Snugg/blob/main/src/router.tsx",
          },
        ],
      },
      {
        name: "xterm.js & Framer Motion",
        appliedContext:
          "Browser-native TTY rendering, ANSI command output, and spring-driven UI transitions.",
        evidence: [
          {
            label: "Slate Vision package.json",
            url: "https://github.com/heetwave16/slate_vision-cli/blob/main/package.json",
          },
        ],
      },
    ],
  },
  {
    id: "tools",
    title: "Testing, Tooling & Platforms",
    description:
      "Verification harnesses, version-control workflows, and cloud deployment tooling used daily.",
    skills: [
      {
        name: "Git & GitHub PR Workflows",
        appliedContext:
          "Fork-and-PR open-source collaboration, scoped commits, and structured code-review logs.",
        evidence: [
          {
            label: "S&AI PRs (10 submitted)",
            url: "https://github.com/S-AI-Projects/awk/pulls?q=is%3Apr+author%3Aheetwave16",
          },
          {
            label: "HackStack PR #16",
            url: "https://github.com/heetwave16/HackStack/pull/16",
          },
        ],
      },
      {
        name: "Bats & Python Verification Harnesses",
        appliedContext:
          "Reproducible Bats test generation, mutation testing, and path-traversal security checks.",
        evidence: [
          {
            label: "S&AI PR #76 (Bats repro)",
            url: "https://github.com/S-AI-Projects/awk/pull/76",
          },
          {
            label: "S&AI PR #82 (config check)",
            url: "https://github.com/S-AI-Projects/awk/pull/82",
          },
        ],
      },
      {
        name: "Vitest & Automated Terminal Suites",
        appliedContext:
          "Unit-tested data contracts, JSON validator repair tests, and 39-case POSIX CLI test scripts.",
        evidence: [
          {
            label: "HackStack vitest config",
            url: "https://github.com/heetwave16/HackStack/blob/main/vitest.config.mjs",
          },
          {
            label: "Slate Vision test suite",
            url: "https://github.com/heetwave16/slate_vision-cli/blob/main/scripts/verify-terminal-suite.ts",
          },
        ],
      },
      {
        name: "Supabase & Vercel Deployment",
        appliedContext:
          "Cloud PostgreSQL persistence, workspace autosave, and continuous production deployments.",
        evidence: [
          {
            label: "HackStack vercel.json",
            url: "https://github.com/heetwave16/HackStack/blob/main/vercel.json",
          },
          {
            label: "HackStack PR #10 (persistence)",
            url: "https://github.com/heetwave16/HackStack/pull/10",
          },
        ],
      },
    ],
  },
];

export const SAI_PULL_REQUESTS: SaiPullRequestEntry[] = [
  {
    taskId: "R06-T051",
    prNumber: 75,
    title: "Explain canonical case decisions for difference of squares",
    url: "https://github.com/S-AI-Projects/awk/pull/75",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Docs & Analysis",
    filesChanged: [
      "exercises/practice/difference-of-squares/.meta/tests.toml",
      "docs/maintenance/difference-of-squares.md",
      "work/R06-T051/check.py",
    ],
    codeModifications:
      "Annotated target canonical test UUIDs in .meta/tests.toml, authored a UUID mapping table in docs/maintenance/difference-of-squares.md, and added a sandboxed Python check script (work/R06-T051/check.py) with captured validation output.",
    technicalRationale:
      "Makes canonical case inclusion explicit for track maintainers by documenting how GNU AWK handles loop accumulation and indirect function dispatch while running suite checks in a temporary directory that preserves learner stubs.",
  },
  {
    taskId: "R06-T052",
    prNumber: 76,
    title: "Make beer song test generation path reproducible",
    url: "https://github.com/S-AI-Projects/awk/pull/76",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Tooling & Checks",
    filesChanged: [
      "docs/maintenance/beer-song.md",
      "tools/course_checks/r06-t052.py",
      "work/R06-T052/check.py",
    ],
    codeModifications:
      "Documented the spec-to-Bats generation pipeline in docs/maintenance/beer-song.md, implemented tools/course_checks/r06-t052.py to regenerate and diff Bats files across two fresh repository copies with timestamp normalization, and recorded evidence runs.",
    technicalRationale:
      "Guarantees that regenerating the beer-song Bats suite from canonical inputs and tests.toml is deterministic across independent working trees, eliminating silent drift caused by host paths or timestamps.",
  },
  {
    taskId: "R06-T053",
    prNumber: 77,
    title: "Find a test that distinguishes a wrong wordy implementation",
    url: "https://github.com/S-AI-Projects/awk/pull/77",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Tooling & Checks",
    filesChanged: [
      "exercises/practice/wordy/.docs/hints.md",
      "docs/maintenance/wordy.md",
      "work/R06-T053/check.py",
    ],
    codeModifications:
      "Added non-spoiler debugging hints in exercises/practice/wordy/.docs/hints.md, documented a mutation regression study on looks_like_a_number in docs/maintenance/wordy.md, and built a sandboxed mutant-vs-reference validator in work/R06-T053/check.py.",
    technicalRationale:
      "Uses mutation-driven regression analysis to prove which exact canonical test UUID rejects broken negative-number parsing, verifying test-suite sensitivity while guiding learners toward the right edge case.",
  },
  {
    taskId: "R06-T054",
    prNumber: 78,
    title: "Clarify the reference implementation in rna transcription",
    url: "https://github.com/S-AI-Projects/awk/pull/78",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Docs & Analysis",
    filesChanged: [
      "exercises/practice/rna-transcription/.meta/example.awk",
      "docs/maintenance/rna-transcription.md",
      "work/R06-T054/check.py",
    ],
    codeModifications:
      "Refactored exercises/practice/rna-transcription/.meta/example.awk to rename generic identifiers (translation -> complement, out -> rna, extracted field -> nucleotide) with DNA-to-RNA invariant comments, plus maintenance notes and automated verification.",
    technicalRationale:
      "Improves reference readability and lowers onboarding friction for reviewers by aligning AWK variable names with domain terminology while proving zero behavioral change across the full Bats suite.",
  },
  {
    taskId: "R06-T055",
    prNumber: 79,
    title: "Measure the scaling of the leap reference",
    url: "https://github.com/S-AI-Projects/awk/pull/79",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Tooling & Checks",
    filesChanged: [
      "exercises/practice/leap/.meta/example.awk",
      "docs/maintenance/leap.md",
      "work/R06-T055/check.py",
    ],
    codeModifications:
      "Annotated complexity invariants in exercises/practice/leap/.meta/example.awk, wrote an operation/branch count table and timing report in docs/maintenance/leap.md, and implemented a 3-scale benchmark harness in work/R06-T055/check.py.",
    technicalRationale:
      "Empirically confirms the O(1) per-record time bound of the Gregorian divisibility predicates and separates constant-time algorithmic work from fixed GNU AWK process startup overhead.",
  },
  {
    taskId: "R06-T056",
    prNumber: 80,
    title: "Explain two approaches to crypto square in AWK",
    url: "https://github.com/S-AI-Projects/awk/pull/80",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Docs & Analysis",
    filesChanged: [
      "exercises/practice/crypto-square/.docs/hints.md",
      "docs/maintenance/crypto-square.md",
      "work/R06-T056/alternative.awk",
      "work/R06-T056/check.py",
    ],
    codeModifications:
      "Authored an approach-selection guide in .docs/hints.md, compared data structures in docs/maintenance/crypto-square.md, implemented a complete 2D column-major alternative solution in work/R06-T056/alternative.awk, and verified equivalence via check.py.",
    technicalRationale:
      "Contrasts positional field accumulation against explicit 2D matrix transposition in AWK so learners understand index math, memory layout, and trade-offs between concise pipelines and structured grids.",
  },
  {
    taskId: "R06-T057",
    prNumber: 81,
    title: "Add AWK-specific guidance for armstrong-numbers",
    url: "https://github.com/S-AI-Projects/awk/pull/81",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Docs & Analysis",
    filesChanged: [
      "exercises/practice/armstrong-numbers/.docs/hints.md",
      "docs/maintenance/armstrong-numbers.md",
      "work/R06-T057/check.py",
    ],
    codeModifications:
      "Created exercises/practice/armstrong-numbers/.docs/hints.md with an executable micro-example of split(num, digits, \"\"), documented GNU AWK delimiter behavior in docs/maintenance/armstrong-numbers.md, and added check.py validation.",
    technicalRationale:
      "Addresses a common AWK pitfall where omitting the empty-string delimiter in split() defaults to FS whitespace splitting, preventing silent single-element decomposition bugs.",
  },
  {
    taskId: "R06-T058",
    prNumber: 82,
    title: "Map the maintained files for knapsack",
    url: "https://github.com/S-AI-Projects/awk/pull/82",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Tooling & Checks",
    filesChanged: [
      "docs/maintenance/knapsack.md",
      "tools/course_checks/r06-t058.py",
      "work/R06-T058/check.py",
    ],
    codeModifications:
      "Mapped every maintained file and artifact role in docs/maintenance/knapsack.md and built tools/course_checks/r06-t058.py to validate .meta/config.json path resolution against fixture tests.",
    technicalRationale:
      "Enforces strict .meta/config.json path resolution and rejects directory-traversal escapes (..), preventing broken track metadata from destabilizing automated exercise runners.",
  },
  {
    taskId: "R06-T059",
    prNumber: 83,
    title: "Run isogram without altering its learner files",
    url: "https://github.com/S-AI-Projects/awk/pull/83",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Tooling & Checks",
    filesChanged: [
      "docs/maintenance/isogram.md",
      "tools/course_checks/r06-t059.py",
      "work/R06-T059/check.py",
    ],
    codeModifications:
      "Built an isolated sandbox test runner in tools/course_checks/r06-t059.py that executes the Isogram reference solution in a temporary directory, checks pass/fail counts, and verifies learner-file immutability via SHA-256 digests.",
    technicalRationale:
      "Eliminates dirty git working trees during grading and maintenance runs by proving cryptographically (pre/post SHA-256) that learner stub files remain completely untouched.",
  },
  {
    taskId: "R06-T060",
    prNumber: 84,
    title: "Explain the subtle contract cases in pangram",
    url: "https://github.com/S-AI-Projects/awk/pull/84",
    submittedAt: "2026-11-18",
    status: "Submitted",
    category: "Docs & Analysis",
    filesChanged: [
      "exercises/practice/pangram/.docs/hints.md",
      "docs/maintenance/pangram.md",
      "work/R06-T060/check.py",
    ],
    codeModifications:
      "Authored a contract decision table and AWK associative-array parsing walkthrough in exercises/practice/pangram/.docs/hints.md, documented boundary guarantees in docs/maintenance/pangram.md, and added automated checks in work/R06-T060/check.py.",
    technicalRationale:
      "Clarifies exact contract boundaries (empty strings, mixed casing, punctuation/digits, and 26-letter cardinality checks) so learners and maintainers share an unambiguous specification.",
  },
];

export const EDUCATION_RECORD: EducationRecord = {
  degree: "B.Tech in Computer Science",
  specialization: "Artificial Intelligence & Machine Learning (AI/ML)",
  institution: "Newton School of Technology, Ajeenkya DY Patil University (NST-ADYPU)",
  location: "Pune, Maharashtra, India",
  academicYear: "1st-Year Undergraduate",
  expectedGraduation: "Expected May 2030",
  coursework: [
    "Systems & AI Engineering (S&AI)",
    "Programming Foundations (Python & GNU AWK)",
    "Data Structures & Algorithms",
    "Full-Stack Web Systems & Relational Databases",
  ],
};

export const VERIFIED_ACHIEVEMENTS: VerifiedAchievement[] = [
  {
    id: "sai-awk-10-prs",
    title: "S&AI Open-Source Track — 10 Verified Pull Requests (R06-T051 to R06-T060)",
    organization: "S-AI-Projects/awk · Course Engineering Submission",
    date: "November 18, 2026",
    summary:
      "Completed and submitted 10 structured maintenance, mutation-testing, reproducibility, complexity-profiling, and SHA-256 sandbox-isolation pull requests under GitHub handle @heetwave16.",
    verificationLinks: [
      {
        label: "Verify all 10 PRs on GitHub",
        url: "https://github.com/S-AI-Projects/awk/pulls?q=is%3Apr+author%3Aheetwave16",
      },
      {
        label: "Fork heetwave16/awk",
        url: "https://github.com/heetwave16/awk",
      },
    ],
  },
  {
    id: "construct-hackathon-hackstack",
    title: "CoNSTruct Hackathon (NST-ADYPU) — Built & Deployed HackStack",
    organization: "Team Blue10.1 · Newton School of Technology (NST-ADYPU)",
    date: "November 2026",
    summary:
      "Led full-stack and AI-pipeline engineering (68 authored of 69 total commits, 18 merged PRs) to ship a schema-validated hackathon codebase, live preview, 10-slide pitch deck, and demo kit generator.",
    verificationLinks: [
      {
        label: "Live Deployment",
        url: "https://hack-stack-sooty.vercel.app",
      },
      {
        label: "GitHub Repository",
        url: "https://github.com/heetwave16/HackStack",
      },
    ],
  },
  {
    id: "blue10-workstation-pr",
    title: "Team Blue10.1 — Merged 3-Pane Citizen Workstation Dashboard (Yojana Saathi)",
    organization: "parvshah8002-design/Blue10.1 · Collaborative Build",
    date: "24 Oct 2026",
    summary:
      "Engineered and merged PR #1 delivering a 3-pane intake, live scheme-eligibility matrix, inspector drawer, printable slip modal, and unit-tested workstation engine in Next.js.",
    verificationLinks: [
      {
        label: "Merged PR #1 on GitHub",
        url: "https://github.com/parvshah8002-design/Blue10.1/pull/1",
      },
    ],
  },
  {
    id: "slate-vision-mit-release",
    title: "Slate Vision CLI — Open-Source MIT Release (39/39 Checks)",
    organization: "Independent Open-Source Project · MIT License",
    date: "2026",
    summary:
      "Architected an interactive browser-native POSIX terminal emulator across 14 commits with 50+ commands, a 60 FPS force-directed filesystem graph, and 39/39 checks in an automated verification suite.",
    verificationLinks: [
      {
        label: "Live Demo",
        url: "https://slatevision-cli.vercel.app",
      },
      {
        label: "39-Test Verification Suite",
        url: "https://github.com/heetwave16/slate_vision-cli/blob/main/scripts/verify-terminal-suite.ts",
      },
    ],
  },
];

export function filterSaiPullRequests(
  prs: SaiPullRequestEntry[],
  category: "All" | SaiPrCategory
): SaiPullRequestEntry[] {
  if (category === "All") return prs;
  return prs.filter((pr) => pr.category === category);
}

const BANNED_PLACEHOLDER_PATTERNS = [
  /\blorem\s+ipsum\b/i,
  /\bjohn\s+doe\b/i,
  /\bjane\s+doe\b/i,
  /\bpassionate\s+learner\b/i,
  /\bexample\.com\b/i,
  /\bsnugg-xi\.vercel\.app\b/i,
  /\bwordcanvas3d\.vercel\.app\b/i,
  /\bfilee\.sh\b/i,
  /\bTODO\b/,
  /\bTBD\b/,
];

export function isValidExternalHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" && parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

export function findPlaceholderViolations(texts: string[]): string[] {
  const violations: string[] = [];
  for (const text of texts) {
    for (const pattern of BANNED_PLACEHOLDER_PATTERNS) {
      if (pattern.test(text)) {
        violations.push(`Matched ${pattern} in "${text.slice(0, 80)}"`);
      }
    }
  }
  return violations;
}
