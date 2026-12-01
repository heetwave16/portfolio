import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { CASE_STUDIES } from "@/src/lib/case-studies";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

interface SupportingBuild {
  name: string;
  category: string;
  statusLabel?: string;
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
      "Full-stack TanStack Start and Supabase web app across 6 commits (5 authored). Rebuilt the mobile-first design system and responsive navigation.",
    stack: ["TanStack Start", "TypeScript", "React", "Tailwind", "Supabase"],
    githubUrl: "https://github.com/heetwave16/Snugg",
  },
  {
    name: "WordCanvas3D",
    category: "AI Visualization",
    summary:
      "Browser tool that visualises how text is tokenised and mapped into 2D and 3D embedding space.",
    stack: ["Next.js", "Three.js", "JavaScript", "Python"],
    githubUrl: "https://github.com/heetwave16/WordCanvas3D",
    liveUrl: "https://tokens-app-six.vercel.app",
  },
  {
    name: "Filee",
    category: "Fork · Code Study",
    statusLabel: "Archived fork",
    summary:
      "Archived fork of KnifeLemon/Filee, an offline C# desktop file converter across 255 formats — kept as a code study, not an original build.",
    stack: ["C#", "Fork of KnifeLemon/Filee", "Archived"],
    githubUrl: "https://github.com/heetwave16/Filee",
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
              className="link text-[length:var(--text-small)]"
            >
              All repositories
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          }
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {CASE_STUDIES.map((study, index) => (
            <Reveal key={study.slug}>
              <article
                className="group card-interactive relative flex h-full flex-col overflow-hidden"
                data-cursor="view"
              >
                <div
                  className="flex items-center justify-between gap-3 border-b px-4 py-2.5"
                  style={{
                    borderColor: "var(--glass-border-strong)",
                    background: "var(--glass-bg-strong)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full opacity-70 transition-opacity group-hover:opacity-100" style={{ background: "#FF5F57" }} />
                      <span className="h-2.5 w-2.5 rounded-full opacity-70 transition-opacity group-hover:opacity-100" style={{ background: "#FFBD2E" }} />
                      <span className="h-2.5 w-2.5 rounded-full opacity-70 transition-opacity group-hover:opacity-100" style={{ background: "#28C840" }} />
                    </span>
                    <span className="text-[length:var(--text-small)] font-medium text-[var(--accent-text)]">
                      Case study {String(index + 1).padStart(2, "0")} · {study.repoName}
                    </span>
                  </div>
                  {study.liveUrl ? (
                    <span className="flex items-center gap-1.5 text-[length:var(--text-small)] font-medium text-[var(--success)]">
                      <span className="status-dot" aria-hidden="true" />
                      Live
                    </span>
                  ) : null}
                </div>

                <Link
                  href={`/projects/${study.slug}`}
                  className="block overflow-hidden border-b border-[var(--border)] bg-[var(--bg-elevated)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={study.screenshot}
                      alt={study.screenshotAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-top card-zoom-image"
                    />
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="h3 text-[var(--text)]">
                    <Link
                      href={`/projects/${study.slug}`}
                      className="transition-colors hover:text-[var(--accent-text)]"
                    >
                      {study.name}
                    </Link>
                  </h3>
                  <p className="body-copy mt-2.5">
                    {study.oneLiner}
                  </p>

                  <div className="mb-6 mt-4 flex flex-wrap gap-1.5">
                    {study.stack.map((item) => (
                      <span key={item} className="chip">
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-5">
                    <Link
                      href={`/projects/${study.slug}`}
                      className="link text-[length:var(--text-small)] text-[var(--accent-text)]"
                    >
                      Read case study
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    {study.liveUrl ? (
                      <a
                        href={study.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link text-[length:var(--text-small)]"
                      >
                        Live
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                    <a
                      href={study.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link text-[length:var(--text-small)]"
                      aria-label={`${study.name} on GitHub`}
                    >
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      GitHub
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-16">
          <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-strong)] pb-3">
            <h3 className="type-mono-label text-[var(--text)]">Supporting builds &amp; studies</h3>
            <span className="text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
              Verified repositories
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {SUPPORTING_BUILDS.map((build, idx) => (
              <Reveal key={build.name}>
                <article
                  className="card-interactive flex h-full flex-col justify-between p-5"
                  data-cursor="view"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[length:var(--text-small)] font-medium text-[var(--accent-text)]">
                        {String(idx + 3).padStart(2, "0")} · {build.category}
                      </span>
                      {build.liveUrl ? (
                        <span className="flex items-center gap-1.5 text-[length:var(--text-small)] font-medium text-[var(--success)]">
                          <span className="status-dot" aria-hidden="true" />
                          Live
                        </span>
                      ) : (
                        <span className="text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
                          {build.statusLabel ?? "Source"}
                        </span>
                      )}
                    </div>

                    <h4 className="h3 mt-3 text-[var(--text)]">
                      {build.name}
                    </h4>
                    <p className="body-copy mt-2">
                      {build.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {build.stack.map((tech) => (
                        <span key={tech} className="chip">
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
                          className="link-underline text-[length:var(--text-small)]"
                        >
                          Live
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                      <a
                        href={build.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-underline text-[length:var(--text-small)]"
                      >
                        {build.liveUrl ? "GitHub" : "Source"}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
