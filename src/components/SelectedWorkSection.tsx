"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Github, Maximize2 } from "lucide-react";
import { getCaseStudyByRepoName } from "@/src/lib/case-studies";
import type { ProjectCardModel } from "@/src/types/portfolio";

interface SelectedWorkSectionProps {
  projects: ProjectCardModel[];
  onSelectProject: (project: ProjectCardModel) => void;
}

const FLAGSHIP_ORDER = ["hackstack", "slate_vision-cli", "snugg"];

export default function SelectedWorkSection({
  projects,
  onSelectProject,
}: SelectedWorkSectionProps) {
  const byId = new Map(projects.map((p) => [p.id.toLowerCase(), p]));

  const flagships = FLAGSHIP_ORDER.map((key) => byId.get(key)).filter(
    (p): p is ProjectCardModel => Boolean(p)
  );

  const flagshipIds = new Set(flagships.map((p) => p.id.toLowerCase()));
  const moreBuilds = projects.filter((p) => !flagshipIds.has(p.id.toLowerCase()));

  return (
    <section
      id="projects"
      aria-labelledby="selected-work-heading"
      data-testid="selected-work-section"
      className="border-b border-[var(--border)] bg-[var(--bg)] py-16 lg:py-24"
    >
      <div className="site-container">
        {/* Section Header */}
        <div className="mb-12 flex flex-col gap-3 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="type-mono-label mb-3 text-[var(--accent)]">
              01 · Selected Work
            </p>
            <h2 id="selected-work-heading" className="type-h2 text-[var(--text)]">
              Shipped systems.
            </h2>
          </div>
          <p className="max-w-[44ch] text-[16px] text-[var(--text-muted)]">
            Three flagship builds followed by smaller experiments. Click any project to inspect full architecture, stack, and live links.
          </p>
        </div>

        {/* Tier 1: Flagship Alternating Rows */}
        <div className="space-y-12 lg:space-y-16">
          {flagships.map((project, index) => {
            const caseStudy = getCaseStudyByRepoName(project.repoName);
            const reverseDesktop = index % 2 === 1;
            const chips = (
              project.techStack.length > 0
                ? project.techStack
                : project.languages.map((l) => l.name)
            ).slice(0, 4);

            return (
              <article
                key={project.id}
                data-testid={`flagship-card-${project.id}`}
                className="card-surface overflow-hidden p-5 sm:p-6 lg:p-8"
              >
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
                  {/* Screenshot Column */}
                  <div
                    className={`lg:col-span-7 ${
                      reverseDesktop ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      aria-label={`Inspect full details for ${project.title}`}
                      className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] text-left transition-colors hover:border-[var(--border-strong)]"
                    >
                      {project.image ? (
                        <Image
                          src={project.image}
                          alt={`${project.title} application screenshot`}
                          fill
                          sizes="(max-width: 1024px) 92vw, 56vw"
                          referrerPolicy="no-referrer"
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center p-6 text-sm text-[var(--text-muted)]">
                          {project.title}
                        </div>
                      )}
                      <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg)]/90 px-2.5 py-1 font-mono-data text-[11px] uppercase tracking-[0.12em] text-[var(--text)] opacity-90 transition-opacity group-hover:opacity-100">
                        <Maximize2 className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                        <span>Details</span>
                      </span>
                    </button>
                  </div>

                  {/* Content Column */}
                  <div
                    className={`flex flex-col items-start lg:col-span-5 ${
                      reverseDesktop ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <p className="type-mono-label mb-2 text-[var(--text-muted)]">
                      0{index + 1} · {project.category}
                    </p>

                    <h3 className="type-h3 mb-3 text-[var(--text)]">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="text-left transition-colors hover:text-[var(--accent)]"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="mb-5 text-[16px] leading-relaxed text-[var(--text-muted)]">
                      {project.pitch}
                    </p>

                    {/* 3-4 compact non-interactive mono stack chips */}
                    <ul className="mb-6 flex flex-wrap gap-2" aria-label="Technology stack">
                      {chips.map((chip) => (
                        <li
                          key={chip}
                          className="font-mono-data rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[12px] text-[var(--text-muted)]"
                        >
                          {chip}
                        </li>
                      ))}
                    </ul>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-3">
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary"
                        >
                          <span>Live Demo</span>
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="btn-secondary"
                        >
                          <span>Inspect Build</span>
                          <Maximize2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}

                      {caseStudy ? (
                        <Link
                          href={`/projects/${caseStudy.slug}`}
                          className="btn-text"
                          data-testid={`case-study-link-${caseStudy.slug}`}
                        >
                          <span className="btn-text-label">Case Study</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      ) : (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-text"
                        >
                          <span className="btn-text-label">GitHub</span>
                          <Github className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}

                      {caseStudy && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} source on GitHub`}
                          className="btn-icon"
                        >
                          <Github className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Tier 2: More Builds */}
        {moreBuilds.length > 0 && (
          <div className="mt-14 lg:mt-16">
            <h3 className="type-mono-label mb-4 text-[var(--text-muted)]">
              More Builds
            </h3>
            <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {moreBuilds.map((project) => {
                const chips = (
                  project.techStack.length > 0
                    ? project.techStack
                    : project.languages.map((l) => l.name)
                ).slice(0, 3);

                return (
                  <div
                    key={project.id}
                    data-testid={`more-build-row-${project.id}`}
                    className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="text-left text-[20px] font-semibold tracking-[-0.015em] text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                        >
                          {project.title}
                        </button>
                        <span className="font-mono-data text-[12px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                          {project.category}
                        </span>
                      </div>
                      <p className="max-w-[66ch] text-[15px] text-[var(--text-muted)]">
                        {project.pitch}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {chips.map((chip) => (
                          <span
                            key={chip}
                            className="font-mono-data rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="btn-text"
                      >
                        <span className="btn-text-label">Details</span>
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-text"
                        >
                          <span className="btn-text-label">Live</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}

                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-text"
                      >
                        <span className="btn-text-label">Code</span>
                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
