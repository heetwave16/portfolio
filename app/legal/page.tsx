import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import Navbar from "@/src/components/Navbar";
import SiteFooter from "@/src/components/SiteFooter";
import { ThemeProvider } from "@/src/components/ThemeProvider";
import { SITE_CONFIG } from "@/src/config";

export const metadata: Metadata = {
  title: "Legal & Privacy",
  description: "Site ownership, open-source licenses, and privacy policy for Heet Mehta's portfolio.",
};

const SECTIONS = [
  {
    id: "01",
    title: "Site owner",
    body: (
      <>
        <p>
          This website is the personal engineering portfolio of{" "}
          <strong className="font-semibold text-[var(--text)]">{SITE_CONFIG.fullName}</strong>, a
          1st-year B.Tech Computer Science (AI/ML) student at Newton School of Technology — ADYPU,
          Pune, India.
        </p>
        <p className="text-[13px] text-[var(--text-muted)]">
          Direct inquiries:{" "}
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="link-underline font-mono text-[12px] text-[var(--text)]"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            {SITE_CONFIG.email}
          </a>
        </p>
      </>
    ),
  },
  {
    id: "02",
    title: "Privacy & data",
    body: (
      <>
        <p>
          This portfolio does not run third-party advertising trackers, behavioral profiling
          cookies, or contact-form databases.
        </p>
        <p className="text-[13px] text-[var(--text-muted)]">
          Your browser stores one local preference: your selected dark or light theme in{" "}
          <code className="mono text-[12px]">localStorage</code>. Nothing else is persisted
          client-side.
        </p>
      </>
    ),
  },
  {
    id: "03",
    title: "Public GitHub telemetry",
    body: (
      <>
        <p>
          Repository statistics, language breakdowns, commit timestamps, and contribution activity
          shown on this site are read from public GitHub APIs for{" "}
          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline font-mono text-[12px] text-[var(--text)]"
          >
            github.com/{SITE_CONFIG.githubUsername}
          </a>
          . The site shows a cached snapshot when the API is unavailable.
        </p>
      </>
    ),
  },
  {
    id: "04",
    title: "Code & attribution",
    body: (
      <p>
        Open-source projects linked from this site carry their respective repository licenses (such
        as MIT) on GitHub. Editorial copy and custom artwork are © 2026 {SITE_CONFIG.fullName}.
      </p>
    ),
  },
];

export default function LegalPage() {
  return (
    <ThemeProvider>
      <span id="top" className="block scroll-mt-0" aria-hidden="true" />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar isHome={false} />

      <main id="main-content" className="min-h-screen pt-[var(--nav-height)]">
        <div className="site-wrap py-12 sm:py-16">
          <Link
            href="/"
            className="mono inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to portfolio
          </Link>

          <p className="eyebrow mt-8">Legal · Privacy · Licensing</p>
          <h1 className="h1 mt-4">Legal &amp; site notice</h1>
          <p className="mono mt-3 text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Last updated 25 November 2026 · Pune, India
          </p>

          <div className="mt-12 max-w-[900px] border-t border-[var(--border)]">
            {SECTIONS.map((section) => (
              <section
                key={section.id}
                className="grid gap-4 border-b border-[var(--border)] py-8 md:grid-cols-12"
                aria-labelledby={`section-${section.id}`}
              >
                <div className="md:col-span-4">
                  <h2
                    id={`section-${section.id}`}
                    className="type-mono-label text-[var(--accent-text)]"
                  >
                    {section.id} · {section.title}
                  </h2>
                </div>
                <div className="space-y-3 text-[15px] leading-relaxed text-[var(--text-secondary)] md:col-span-8">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </ThemeProvider>
  );
}
