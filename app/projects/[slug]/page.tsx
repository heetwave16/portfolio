import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Github } from "lucide-react";
import Navbar from "@/src/components/Navbar";
import { ThemeProvider } from "@/src/components/ThemeProvider";
import {
  getAllCaseStudySlugs,
  getCaseStudyBySlug,
} from "@/src/lib/case-studies";
import { buildCaseStudyMetadata } from "@/src/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCaseStudySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    return { title: "Project Not Found — Heet Mehta" };
  }
  return buildCaseStudyMetadata(study);
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);

  if (!study) {
    notFound();
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <Navbar isHome={false} />

        <main id="main-content" className="py-12 sm:py-16 lg:py-24">
          <article className="site-container">
            <div className="max-w-[780px]">
              <Link
                href="/#projects"
                className="btn-text mb-8 !min-h-[36px] text-[14px] text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span className="btn-text-label">All Selected Work</span>
              </Link>

              <p className="type-mono-label mb-3 text-[var(--accent)]">
                Case Study · {study.repoName}
              </p>

              <h1 className="font-display mb-4 text-[clamp(40px,7vw,76px)] leading-[0.98] tracking-[-0.03em] text-[var(--text)]">
                {study.name}
              </h1>

              <p className="type-lead mb-6 text-[var(--text-muted)]">
                {study.oneLiner}
              </p>

              {/* Stack chips */}
              <ul className="mb-8 flex flex-wrap gap-2" aria-label="Technology stack">
                {study.stack.map((item) => (
                  <li
                    key={item}
                    className="font-mono-data rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[12px] text-[var(--text-muted)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              {/* Direct links */}
              <div className="mb-10 flex flex-wrap items-center gap-3">
                <a
                  href={study.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>Live Demo</span>
                  <span className="btn-chip" aria-hidden="true">
                    <ExternalLink className="h-4 w-4" />
                  </span>
                </a>
                <a
                  href={study.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub Source</span>
                </a>
              </div>
            </div>

            {/* Clean 4:3 Screenshot */}
            <div className="mb-14 max-w-[920px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={study.screenshot}
                  alt={study.screenshotAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 920px"
                  referrerPolicy="no-referrer"
                  className="object-cover object-top"
                />
              </div>
            </div>

            {/* Structured Engineering Narrative (300-400 words) */}
            <div className="max-w-[66ch] space-y-12">
              <section aria-labelledby="what-it-solves">
                <h2
                  id="what-it-solves"
                  className="type-mono-label mb-3 text-[var(--accent)]"
                >
                  01 · What It Solves
                </h2>
                <p className="text-[18px] leading-[1.68] text-[var(--text-muted)]">
                  {study.whatItSolves}
                </p>
              </section>

              <section aria-labelledby="decisions-heading">
                <h2
                  id="decisions-heading"
                  className="type-mono-label mb-5 text-[var(--accent)]"
                >
                  02 · Two Decisions That Mattered
                </h2>
                <div className="space-y-8">
                  {study.decisions.map((decision, idx) => (
                    <div
                      key={decision.title}
                      className="border-l-2 border-[var(--border-strong)] pl-5"
                    >
                      <h3 className="mb-2 text-[21px] font-semibold tracking-[-0.015em] text-[var(--text)]">
                        {idx + 1}. {decision.title}
                      </h3>
                      <p className="text-[17px] leading-[1.68] text-[var(--text-muted)]">
                        {decision.body}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section aria-labelledby="outcome-heading">
                <h2
                  id="outcome-heading"
                  className="type-mono-label mb-3 text-[var(--accent)]"
                >
                  03 · Outcome
                </h2>
                <p className="text-[18px] leading-[1.68] text-[var(--text)]">
                  {study.outcome}
                </p>
              </section>
            </div>

            {/* Footer navigation between case studies */}
            <nav
              aria-label="Case study navigation"
              className="mt-16 flex flex-col gap-4 border-t border-[var(--border)] pt-8 sm:flex-row sm:items-center sm:justify-between"
            >
              <Link href="/#projects" className="btn-secondary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Projects</span>
              </Link>

              <Link
                href={`/projects/${study.nextSlug}`}
                className="btn-primary"
              >
                <span>Next: {study.nextName}</span>
                <span className="btn-chip" aria-hidden="true">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </nav>
          </article>
        </main>
      </div>
    </ThemeProvider>
  );
}
