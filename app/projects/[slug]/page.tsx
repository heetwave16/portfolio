import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Github } from "lucide-react";
import Navbar from "@/src/components/Navbar";
import SiteFooter from "@/src/components/SiteFooter";
import MagneticButton from "@/src/components/MagneticButton";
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
      <span id="top" className="block scroll-mt-0" aria-hidden="true" />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar isHome={false} />

      <main id="main-content" className="pt-[var(--nav-height)]">
        <div className="site-wrap py-12 sm:py-16">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 text-[length:var(--text-small)] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All selected work
          </Link>

          <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
            <article className="lg:col-span-8">
              <p className="eyebrow">Case study · {study.repoName}</p>

              <h1 className="h1 mt-4">{study.name}</h1>

              <p className="lead measure mt-4 text-[var(--text-secondary)]">
                {study.oneLiner}
              </p>

              <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technology stack">
                {study.stack.map((item) => (
                  <li key={item} className="chip">
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {study.liveUrl ? (
                  <MagneticButton
                    href={study.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    dataCursor="play"
                  >
                    Live deployment
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </MagneticButton>
                ) : null}
                <MagneticButton
                  href={study.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  dataCursor="view"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  Source
                </MagneticButton>
              </div>

              <div className="frame-corners mt-10">
                <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)]">
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src={study.screenshot}
                      alt={study.screenshotAlt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      className="object-cover object-top"
                    />
                  </div>
                </div>
              </div>
              <p className="mt-2.5 text-[length:var(--text-small)] font-medium leading-[var(--leading-body)] text-[var(--text-muted)]">
                {study.screenshotAlt}
              </p>

              <div className="measure mt-12 space-y-12">
                <section aria-labelledby="what-it-solves">
                  <h2 id="what-it-solves" className="type-mono-label text-[var(--accent-text)]">
                    What it solves
                  </h2>
                  <p className="body-copy mt-3">
                    {study.whatItSolves}
                  </p>
                </section>

                <section aria-labelledby="decisions-heading">
                  <h2
                    id="decisions-heading"
                    className="type-mono-label text-[var(--accent-text)]"
                  >
                    Two decisions that mattered
                  </h2>
                  <div className="mt-5 space-y-5">
                    {study.decisions.map((decision, idx) => (
                      <div
                        key={decision.title}
                        className="card p-5 sm:p-6"
                      >
                        <h3 className="h3 text-[var(--text)]">
                          <span className="mr-2.5 text-[var(--accent-text)]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          {decision.title}
                        </h3>
                        <p className="body-copy mt-2.5">
                          {decision.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section aria-labelledby="outcome-heading" className="card p-6">
                  <h2 id="outcome-heading" className="type-mono-label text-[var(--accent-text)]">
                    Outcome
                  </h2>
                  <p className="body-copy mt-3 !text-[var(--text)]">
                    {study.outcome}
                  </p>
                </section>
              </div>
            </article>

            <aside className="lg:col-span-4">
              <div className="card p-5 lg:sticky lg:top-[calc(var(--nav-height)+24px)]">
                <p className="type-mono-label text-[var(--accent-text)]">At a glance</p>
                <dl className="mt-4">
                  <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-t border-[var(--border)] py-3">
                    <dt className="type-mono-label text-[var(--text-muted)]">Project</dt>
                    <dd className="text-[length:var(--text-small)] leading-[var(--leading-body)] text-[var(--text-secondary)]">
                      {study.name}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-t border-[var(--border)] py-3">
                    <dt className="type-mono-label text-[var(--text-muted)]">Repository</dt>
                    <dd className="text-[length:var(--text-small)] leading-[var(--leading-body)] text-[var(--text-secondary)]">
                      {study.repoName}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-t border-[var(--border)] py-3">
                    <dt className="type-mono-label text-[var(--text-muted)]">Stack</dt>
                    <dd className="text-[length:var(--text-small)] leading-[var(--leading-body)] text-[var(--text-secondary)]">
                      {study.stack.join(" · ")}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-t border-[var(--border)] py-3">
                    <dt className="type-mono-label text-[var(--text-muted)]">Verified</dt>
                    <dd className="text-[length:var(--text-small)] leading-[var(--leading-body)] text-[var(--text-secondary)]">
                      {study.metricsSummary}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-t border-[var(--border)] py-3">
                    <dt className="type-mono-label text-[var(--text-muted)]">Status</dt>
                    <dd className="flex items-center gap-2 text-[length:var(--text-small)] font-medium text-[var(--success)]">
                      <span className="status-dot" aria-hidden="true" />
                      Live
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-col gap-2.5 border-t border-[var(--border)] pt-4">
                  {study.liveUrl ? (
                    <a
                      href={study.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link text-[length:var(--text-small)]"
                    >
                      Open deployment
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                  <a
                    href={study.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link text-[length:var(--text-small)]"
                  >
                    Read the source
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </aside>
          </div>

          <nav
            aria-label="Case study navigation"
            className="mt-16 flex flex-col gap-4 border-t border-[var(--border)] pt-8 sm:flex-row sm:items-center sm:justify-between"
          >
            <Link href="/#projects" className="btn btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to projects
            </Link>

            <Link href={`/projects/${study.nextSlug}`} className="btn btn-primary">
              Next · {study.nextName}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </main>

      <SiteFooter />
    </ThemeProvider>
  );
}
