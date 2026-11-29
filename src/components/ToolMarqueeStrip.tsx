"use client";

const TOOLS = [
  "TypeScript",
  "Next.js",
  "React 19",
  "Python",
  "PostgreSQL",
  "Supabase",
  "Tailwind CSS",
  "Zod",
  "Linux / POSIX",
  "xterm.js",
  "Git / GitHub",
  "Vitest",
  "AWK",
  "Node.js",
];

export default function ToolMarqueeStrip() {
  return (
    <section
      aria-label="Core engineering stack"
      data-testid="tool-marquee-strip"
      className="hm-marquee-viewport relative h-14 w-full overflow-hidden border-y border-[var(--border)] bg-[var(--bg)]"
    >
      <div className="hm-marquee-track flex h-full items-center">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1 ? true : undefined}
            className="flex shrink-0 items-center"
          >
            {TOOLS.map((tool) => (
              <span
                key={`${dup}-${tool}`}
                className="inline-flex items-center font-mono-data text-xs uppercase tracking-[0.22em] text-[var(--text-muted)] opacity-75 transition-opacity hover:opacity-100"
              >
                <span className="px-6">{tool}</span>
                <span className="text-[var(--accent)]" aria-hidden="true">
                  ·
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
