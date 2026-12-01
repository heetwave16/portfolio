export interface CaseStudyDecision {
  title: string;
  body: string;
}

export interface CaseStudy {
  slug: string;
  repoName: string;
  name: string;
  oneLiner: string;
  metricsSummary: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  screenshot: string;
  screenshotAlt: string;
  stack: readonly string[];
  liveUrl: string;
  githubUrl: string;
  whatItSolves: string;
  decisions: readonly [CaseStudyDecision, CaseStudyDecision];
  outcome: string;
  nextSlug: string;
  nextName: string;
}

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: "hackstack",
    repoName: "HackStack",
    name: "HackStack",
    oneLiner:
      "Turns a 2–3 sentence hackathon brief into a Zod-validated Next.js codebase, live preview, 10-slide pitch deck, and 60-second demo script — 68 authored of 69 total commits, 18 merged PRs.",
    metricsSummary: "68 authored of 69 total commits, 18 merged PRs",
    seoTitle: "HackStack Case Study — Heet Mehta",
    seoDescription:
      "Engineering case study on HackStack: deterministic JSON repair before Zod validation, provider-neutral AI routing, and 68 authored of 69 total commits, 18 merged PRs.",
    ogImage: "/og/hackstack.png",
    screenshot: "/img/projects/hackstack.png",
    screenshotAlt: "HackStack Studio workspace showing brief input, Zod schema contract, and slide deck output",
    stack: ["Next.js", "TypeScript", "Zod", "Supabase"],
    liveUrl: "https://hack-stack-sooty.vercel.app",
    githubUrl: "https://github.com/heetwave16/HackStack",
    whatItSolves:
      "Student teams in 24-hour hackathons routinely lose their first six to ten hours wiring starter routes, database schemas, pitch decks, and speaker notes before writing any domain logic. HackStack takes a plain two-sentence prompt and produces all four deliverables from a single typed project contract so a three-person team can inspect the live preview, edit the spec, and export a runnable ZIP starter repository within minutes.",
    decisions: [
      {
        title: "Deterministic JSON repair before strict Zod parsing",
        body: "I originally sent raw model responses straight into Zod.parse and retried the full prompt whenever validation failed. Under live hackathon load, free-tier models regularly wrapped JSON in markdown fences, omitted closing braces, or left trailing commas, causing retry loops that burned 30+ seconds and exhausted provider rate limits. I switched to a deterministic pre-parser that strips fences, balances brackets, normalizes trailing commas, and fills safe optional defaults before running StudioResultSchema.parse—keeping strict runtime guarantees without wasting extra model calls or breaking the studio workspace.",
      },
      {
        title: "One shared StudioResult contract across all four tabs",
        body: "Instead of running separate prompt chains for code, preview, slides, and demo script—which quickly drifted out of sync whenever a team refined their idea—we rejected independent tab generators and locked every view to one typed StudioResult payload persisted across Supabase PostgreSQL and localStorage. Specialist agent patches merge cleanly back into that single object so edits propagate everywhere deterministically, backed by Vitest contract tests catching schema regressions before every Vercel deployment.",
      },
    ],
    outcome:
      "Shipped and deployed live at the CoNSTruct Hackathon (NST-ADYPU) with 68 authored of 69 total commits, 18 merged PRs across Team Blue10.1. Today the live studio accepts any hackathon brief, routes requests across an allowlisted OpenRouter/Gemini/OpenAI-compatible gateway, generates schema-validated multi-file starter trees, renders an in-browser preview, builds a 10-slide pitch deck paired with a 60-second demo script, and packages the complete project as a clean JSZip download.",
    nextSlug: "slate-vision-cli",
    nextName: "Slate Vision CLI",
  },
  {
    slug: "slate-vision-cli",
    repoName: "slate_vision-cli",
    name: "Slate Vision CLI",
    oneLiner:
      "Browser-native POSIX terminal emulator with 50+ commands, a 60 FPS force-directed filesystem graph, 14 commits, and 39/39 checks.",
    metricsSummary: "14 commits · 50+ commands · 39/39 checks",
    seoTitle: "Slate Vision CLI Case Study — Heet Mehta",
    seoDescription:
      "Engineering case study on Slate Vision CLI: pure virtual POSIX kernel, 50+ commands, 14 commits, 39/39 checks, and a 60 FPS force-directed filesystem graph.",
    ogImage: "/og/slate-vision-cli.png",
    screenshot: "/img/projects/slate_vision-cli.png",
    screenshotAlt: "Slate Vision CLI browser POSIX terminal paired with a force-directed filesystem graph",
    stack: ["React 19", "Vite 7", "TypeScript", "Tailwind 4", "Framer Motion"],
    liveUrl: "https://slatevision-cli.vercel.app",
    githubUrl: "https://github.com/heetwave16/slate_vision-cli",
    whatItSolves:
      "First-year CS students learning Linux frequently memorize shell commands like mkdir, mv, grep, and pipes without building a clear mental model of how each command mutates paths, permissions, or working directories. Slate Vision CLI runs an interactive POSIX shell directly in the browser and mirrors every filesystem mutation live on a 60 FPS node-link graph with zero local VM, Docker image, or container setup required.",
    decisions: [
      {
        title: "Pure virtual filesystem kernel decoupled from xterm.js",
        body: "I initially coupled command handlers directly to xterm.js terminal write callbacks and React component state. As soon as pipes (|), logical chaining (&& and ||), glob expansion, and output redirection (>, >>) entered the picture, debugging turned brittle because every regression check required mounting a browser DOM. I refactored the shell into a pure TypeScript virtual kernel returning structured stdout, stderr, exit codes, and immutable tree snapshots. That clean boundary allowed a standalone 39-assertion verification script to test all 50+ commands deterministically in under a second.",
      },
      {
        title: "Custom Coulomb + Hooke physics loop over a heavy graph library",
        body: "Rather than importing a large third-party visualization package that fought with React state updates during rapid directory creation and deletion, I rejected off-the-shelf graph widgets and wrote a lightweight force-directed physics canvas paired with an optional hierarchical DAG tree view. Repulsion and spring tension settle predictably during rapid mkdir, cp, mv, and rm bursts while holding steady 60 FPS frame pacing with smooth pan, zoom, and node inspection controls.",
      },
    ],
    outcome:
      "Published as an open-source MIT project across 14 commits and deployed live on Vercel. Every documented capability—50+ commands, pipes, chaining and redirection, virtual Homebrew package installs, dual physics and DAG graph modes, interactive node inspection, and 39/39 checks in the automated terminal verification suite—passes cleanly against the live repository without requiring any backend server. New students can open the URL, run real Unix pipelines immediately, and inspect every filesystem edge visually.",
    nextSlug: "hackstack",
    nextName: "HackStack",
  },
] as const;

export function getAllCaseStudySlugs(): string[] {
  return CASE_STUDIES.map((study) => study.slug);
}

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}

export function getCaseStudyByRepoName(repoName: string): CaseStudy | undefined {
  const target = repoName.trim().toLowerCase();
  return CASE_STUDIES.find((study) => study.repoName.toLowerCase() === target);
}

export function countCaseStudyBodyWords(study: CaseStudy): number {
  const combined = [
    study.whatItSolves,
    ...study.decisions.map((d) => `${d.title} ${d.body}`),
    study.outcome,
  ].join(" ");
  return combined
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}
