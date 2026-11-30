import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { CASE_STUDIES } from "@/src/lib/case-studies";
import KineticThumbnail from "./KineticThumbnail";
import SectionHeader from "./SectionHeader";

interface SupportingBuild {
  name: string;
  category: string;
  summary: string;
  stack: readonly string[];
  githubUrl: string;
  liveUrl?: string;
}

const SUPPORTING_BUILDS: SupportingBuild[] = [
  {
    name: "Snugg",
    category: "Full-Stack Web",
    summary:
      "Full-stack TanStack Start and Supabase app. Rebuilt the mobile design system and navigation; authored 5 of 6 commits.",
    stack: ["TanStack Start", "Supabase", "Radix UI"],
    githubUrl: "https://github.com/heetwave16/Snugg",
  },
  {
    name: "WordCanvas3D",
    category: "AI Visualization",
    summary:
      "Browser tool that visualises how text is tokenised and mapped into 2D and 3D embedding space.",
    stack: ["JavaScript", "Embeddings", "Canvas"],
    githubUrl: "https://github.com/heetwave16/WordCanvas3D",
    liveUrl: "https://wordcanvas3d.vercel.app",
  },
  {
    name: "Filee",
    category: "Local Utility",
    summary:
      "Offline-first file converter covering 255 formats through drag and drop, with no upload step.",
    stack: ["Web", "File APIs"],
    githubUrl: "https://github.com/heetwave16/Filee",
    liveUrl: "https://filee.sh",
  },
  {
    name: "Py Game Vault",
    category: "Core Systems",
    summary:
      "Snake and Tetris written from scratch to practise fixed-timestep loops, rotation matrices, and collision math.",
    stack: ["Python 3", "State machines"],
    githubUrl: "https://github.com/heetwave16/py_game_vault",
  },
];

export default function SelectedWorkSection() {
  return (
    <section id="projects" className="section">
      <div className="site-wrap">
        <SectionHeader
          index="04"
          label="Projects"
          title={content.projects.heading}
          intro={content.projects.subtitle}
          aside={
            <a
              href={`${SITE_CONFIG.githubUrl}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="link text-[12px]"
            >
              All repositories
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          }
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {CASE_STUDIES.map((study, index) => (
            <div
              key={study.slug}
              data-kinetic-curtain="card"
              data-kinetic-skew="subtle"
              className="h-full"
            >
              <article className="group card-interactive relative flex h-full flex-col overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5"
                  style={{
                    borderColor: "var(--glass-border-strong)",
                    background: "var(--glass-bg-strong)",
                    backdropFilter: "blur(16px) saturate(165%)",
                    WebkitBackdropFilter: "blur(16px) saturate(165%)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full transition-opacity group-hover:opacity-100 opacity-70" style={{ background: "#FF5F57" }} />
                      <span className="h-2.5 w-2.5 rounded-full transition-opacity group-hover:opacity-100 opacity-70" style={{ background: "#FFBD2E" }} />
                      <span className="h-2.5 w-2.5 rounded-full transition-opacity group-hover:opacity-100 opacity-70" style={{ background: "#28C840" }} />
                    </span>
                    <span className="mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-text)]">
                      Case study {String(index + 1).padStart(2, "0")} · {study.repoName}
                    </span>
                  </div>
                  {study.liveUrl ? (
                    <span className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[var(--success)]">
                      <span className="status-dot" aria-hidden="true" />
                      Live
                    </span>
                  ) : null}
                </div>

                <Link
                  href={`/projects/${study.slug}`}
                  data-cursor="default"
                  className="block overflow-hidden border-b border-[var(--border)] bg-[var(--bg-elevated)]"
                >
                  <div
                    data-kinetic-curtain="media"
                    className="relative aspect-[16/10] w-full overflow-hidden"
                  >
                    <KineticThumbnail
                      src={study.screenshot}
                      alt={study.screenshotAlt}
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3
                    data-kinetic-heading=""
                    className="font-display text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-tight tracking-[-0.025em] text-[var(--text)]"
                  >
                    <Link
                      href={`/projects/${study.slug}`}
                      className="transition-colors hover:text-[var(--accent-text)]"
                    >
                      {study.name}
                    </Link>
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    {study.oneLiner}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {study.stack.map((item) => (
                      <span key={item} className="chip">
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-5 mt-6">
                    <Link
                      href={`/projects/${study.slug}`}
                      className="link text-[13px] text-[var(--accent-text)]"
                    >
                      Read case study
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    {study.liveUrl ? (
                      <a
                        href={study.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link text-[13px]"
                      >
                        Live
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                    <a
                      href={study.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link text-[13px]"
                      aria-label={`${study.name} on GitHub`}
                    >
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      GitHub
                    </a>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-strong)] pb-3">
            <h3 className="type-mono-label text-[var(--text)]">Supporting builds</h3>
            <span className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Smaller, still real
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {SUPPORTING_BUILDS.map((build, idx) => (
              <div
                key={build.name}
                data-kinetic-curtain="card"
                data-kinetic-skew="subtle"
                className="h-full"
              >
                <article className="card-interactive flex h-full flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--accent-text)]">
                        {String(idx + 3).padStart(2, "0")} · {build.category}
                      </span>
                      {build.liveUrl ? (
                        <span className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-[var(--success)]">
                          <span className="status-dot" aria-hidden="true" />
                          Live
                        </span>
                      ) : (
                        <span className="mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                          Source
                        </span>
                      )}
                    </div>

                    <h4
                      data-kinetic-heading=""
                      className="mt-3 font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--text)]"
                    >
                      {build.name}
                    </h4>
                    <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                      {build.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {build.stack.map((tech) => (
                        <span key={tech} className="chip !py-1 !text-[10px]">
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-4">
                      {build.liveUrl ? (
                        <a
                          href={build.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-underline text-[12px]"
                        >
                          Live
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                      <a
                        href={build.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-underline text-[12px]"
                      >
                        GitHub
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
