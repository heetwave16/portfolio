import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/src/config";

export const metadata: Metadata = {
  title: "Legal & Privacy",
  description: "Site ownership, open-source licenses, and privacy policy for Heet Mehta's portfolio.",
};

export default function LegalPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] px-[var(--space-edge)] py-10 text-[var(--text)]">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between border-b border-[var(--border)] pb-5">
          <Link
            href="/"
            className="font-display text-lg font-extrabold tracking-tight text-[var(--text)] hover:text-[var(--accent)]"
          >
            HEET<span className="text-[var(--accent)]">.</span>MEHTA
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>
        </header>

        <article className="py-16">
          <span className="font-mono-data text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            LEGAL · PRIVACY · LICENSING
          </span>
          <h1
            className="mt-3 font-display font-extrabold leading-[0.95] tracking-[-0.03em] text-[var(--text)]"
            style={{ fontSize: "clamp(2.4rem, 5.5vw, 4rem)" }}
          >
            Legal &amp; Site Notice
          </h1>
          <p className="mt-4 font-mono-data text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Last updated: 25 November 2026 · Pune, India
          </p>

          <div className="mt-12 space-y-10 border-t border-[var(--border)] pt-10 text-base leading-relaxed text-[var(--text)]">
            <section className="grid grid-cols-1 gap-4 border-b border-[var(--border)] pb-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <h2 className="font-mono-data text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                  01 · Site Owner
                </h2>
              </div>
              <div className="space-y-3 md:col-span-8">
                <p>
                  This website is the personal engineering portfolio of{" "}
                  <strong>{SITE_CONFIG.fullName}</strong>, a 1st-year B.Tech Computer Science
                  (AI/ML) student at Newton School of Technology — ADYPU, Pune, India.
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Direct inquiries:{" "}
                  <a
                    href={SITE_CONFIG.gmailComposeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    className="hm-draw-underline inline-flex items-center gap-1.5 font-mono-data text-[var(--text)]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>{SITE_CONFIG.email}</span>
                  </a>
                </p>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 border-b border-[var(--border)] pb-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <h2 className="font-mono-data text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                  02 · Privacy &amp; Data
                </h2>
              </div>
              <div className="space-y-3 md:col-span-8">
                <p>
                  This portfolio does not run third-party advertising trackers, behavioral
                  profiling cookies, or contact-form databases.
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Your browser stores only two lightweight local preferences: your selected
                  dark/light theme in <code className="font-mono-data">localStorage</code> and a
                  one-time preloader flag in <code className="font-mono-data">sessionStorage</code>{" "}
                  so repeat navigation stays instant.
                </p>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 border-b border-[var(--border)] pb-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <h2 className="font-mono-data text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                  03 · Public GitHub Telemetry
                </h2>
              </div>
              <div className="space-y-3 md:col-span-8">
                <p>
                  Repository statistics, language breakdowns, commit timestamps, and contribution
                  activity shown on this site are read from public GitHub APIs for{" "}
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    className="hm-draw-underline font-mono-data text-[var(--text)]"
                  >
                    github.com/{SITE_CONFIG.githubUsername}
                  </a>
                  .
                </p>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-4">
                <h2 className="font-mono-data text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                  04 · Code &amp; Attribution
                </h2>
              </div>
              <div className="space-y-3 md:col-span-8">
                <p>
                  Open-source projects linked from this site carry their respective repository
                  licenses (such as MIT) on GitHub. Editorial copy and custom artwork are © 2026{" "}
                  {SITE_CONFIG.fullName}.
                </p>
              </div>
            </section>
          </div>
        </article>
      </div>
    </main>
  );
}
