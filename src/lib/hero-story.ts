export interface HeroStoryChapter {
  id: string;
  index: string;
  shortLabel: string;
  kicker: string;
  headlineLead: string;
  headlineAccent: string;
  body: string;
  proofItems: readonly string[];
  actionMode: "arrival" | "craft" | "systems" | "collab";
}

export const HERO_CHAPTERS: readonly HeroStoryChapter[] = [
  {
    id: "arrival",
    index: "01",
    shortLabel: "Arrival",
    kicker: "01 · Arrival · 1st-Year CS (AI/ML) · Pune, IN",
    headlineLead: "AI tooling, CLIs,",
    headlineAccent: "full-stack web.",
    body: "1st-year B.Tech CS (AI/ML) student in Pune skipping private coursework folders to design, test, and ship real developer tools, terminal visualizers, and full-stack apps in public.",
    proofItems: ["Internships", "GSoC", "Hackathons", "github.com/heetwave16"],
    actionMode: "arrival",
  },
  {
    id: "focus",
    index: "02",
    shortLabel: "Focus",
    kicker: "02 · Focus · AI Tooling & CLIs",
    headlineLead: "Rough ideas to",
    headlineAccent: "working code.",
    body: "Hackathon teams lose hours wiring boilerplate. I built HackStack to compile a two-sentence concept into a schema-validated full-stack app, live preview, and pitch deck—alongside Slate Vision CLI for visual terminal workflows.",
    proofItems: ["HackStack", "Slate Vision CLI", "TypeScript + Zod"],
    actionMode: "craft",
  },
  {
    id: "systems",
    index: "03",
    shortLabel: "Under the Hood",
    kicker: "03 · Under the Hood · Systems First",
    headlineLead: "No black boxes.",
    headlineAccent: "First principles.",
    body: "Whether designing PostgreSQL schemas for Snugg, merging a 3-pane workstation PR to Blue10.1, coding Python arcade loops in Py Game Vault, or authoring 10 S-AI-Projects/awk PRs—every layer is understood.",
    proofItems: ["Snugg (PostgreSQL)", "Py Game Vault (Python)", "S-AI-Projects/awk"],
    actionMode: "systems",
  },
  {
    id: "ship",
    index: "04",
    shortLabel: "Ship",
    kicker: "04 · Ship · Open to Build",
    headlineLead: "Ready for",
    headlineAccent: "what ships next.",
    body: "Targeting software engineering & AI/ML internships, GSoC contributor roles, and high-velocity hackathon teams where I can own end-to-end features and automated tests.",
    proofItems: ["Internships", "GSoC Contributor", "Hackathons"],
    actionMode: "collab",
  },
] as const;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function lerpValue(start: number, end: number, t: number): number {
  return start + (end - start) * clamp01(t);
}

/**
 * Computes normalized 0..1 progress through a sticky hero runway.
 */
export function computeHeroStoryProgress(
  sectionTop: number,
  sectionHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = sectionHeight - viewportHeight;
  if (!Number.isFinite(scrollableDistance) || scrollableDistance <= 1) {
    return 0;
  }
  return clamp01(-sectionTop / scrollableDistance);
}

/**
 * Maps 0..1 progress cleanly onto chapter indices 0 .. chapterCount - 1.
 */
export function getActiveChapterIndex(
  progress: number,
  chapterCount = HERO_CHAPTERS.length
): number {
  const safeCount = Math.max(1, Math.floor(chapterCount));
  const clamped = clamp01(progress);
  if (clamped >= 1) return safeCount - 1;
  return Math.min(safeCount - 1, Math.floor(clamped * safeCount));
}

/**
 * Computes the document scrollY needed to center the viewport comfortably inside a target chapter.
 */
export function computeChapterTargetScrollY(
  sectionOffsetTop: number,
  sectionHeight: number,
  viewportHeight: number,
  chapterIndex: number,
  chapterCount = HERO_CHAPTERS.length
): number {
  const safeCount = Math.max(1, Math.floor(chapterCount));
  const clampedIndex = Math.max(0, Math.min(safeCount - 1, Math.floor(chapterIndex)));
  const scrollableDistance = Math.max(0, sectionHeight - viewportHeight);
  if (scrollableDistance === 0 || clampedIndex === 0) {
    return Math.max(0, Math.round(sectionOffsetTop));
  }
  const targetRatio =
    clampedIndex === safeCount - 1
      ? Math.min(0.92, (clampedIndex + 0.55) / safeCount)
      : (clampedIndex + 0.45) / safeCount;
  return Math.max(0, Math.round(sectionOffsetTop + scrollableDistance * targetRatio));
}

/**
 * Formats a Date into deterministic 24h Pune, India (Asia/Kolkata) HH:MM:SS IST string.
 */
export function formatIstClock(date: Date): string {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  return `${formatter.format(date)} IST`;
}
