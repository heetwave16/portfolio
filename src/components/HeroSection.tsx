import React from "react";
import Image from "next/image";
import {
  ArrowDownRight,
  ArrowUpRight,
  FileDown,
  GitCommitHorizontal,
  Github,
  Linkedin,
  Mail,
} from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { formatRelativeTime } from "@/src/lib/github-transform";
import { SAI_REPOSITORY, SAI_PULL_REQUESTS } from "@/src/lib/rubric-data";
import type { GitHubPayload } from "@/src/types/portfolio";
import LocalTime from "./LocalTime";

interface HeroSectionProps {
  payload: GitHubPayload | null;
}

interface Metric {
  value: string;
  label: string;
  href: string;
  external?: boolean;
}

export default function HeroSection({ payload }: HeroSectionProps) {
  const { hero, about } = content;

  const contributions = payload?.contributions.totalContributions ?? null;
  const publicRepos = payload?.profile.publicRepos ?? null;
  const mergedPR = payload?.mergedPRs.items[0] ?? null;
  const mergedCount = payload?.mergedPRs.totalCount ?? null;
  const latestPush = payload?.latestPush ?? null;
  const showLatestPush =
    latestPush && !["heetport", "portfolio"].includes(latestPush.repo.toLowerCase());

  const metrics: Metric[] = [
    {
      value: contributions === null ? "—" : String(contributions),
      label: "public contributions",
      href: SITE_CONFIG.githubUrl,
      external: true,
    },
    {
      value: publicRepos === null ? "—" : String(publicRepos),
      label: "public repositories",
      href: `${SITE_CONFIG.githubUrl}?tab=repositories`,
      external: true,
    },
    {
      value: mergedCount === null ? "—" : String(mergedCount),
      label: mergedCount === 1 ? "merged PR" : "merged PRs",
      href: mergedPR?.url ?? `${SITE_CONFIG.githubUrl}?tab=overview`,
      external: true,
    },
    {
      value: String(SAI_PULL_REQUESTS.length),
      label: "S&AI PRs submitted",
      href: SAI_REPOSITORY.authorPrsUrl,
      external: true,
    },
  ];

  const currentlyItems = [
    { index: "01", label: "Building", value: about.now.building },
    { index: "02", label: "Learning", value: about.now.learning },
    { index: "03", label: "Seeking", value: about.now.seeking },
  ];

  return (
    <section id="top" className="relative isolate overflow-hidden">
      <div className="hero-grid" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[12%] -top-[8%] h-[640px] w-[640px] rounded-full opacity-70"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in oklch, var(--teal) 60%, transparent), transparent 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] top-[24%] h-[360px] w-[360px] rounded-full opacity-45"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in oklch, var(--brass) 24%, transparent), transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[10%] top-[38%] h-[420px] w-[420px] rounded-full opacity-35"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in oklch, var(--accent) 22%, transparent), transparent 70%)",
        }}
      />

      <div className="site-wrap relative pb-0 pt-[calc(var(--nav-height)+clamp(36px,6vw,76px))]">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow flex-wrap">
                <span className="mono-data">18.52°N · 73.85°E</span>
                <span aria-hidden="true">·</span>
                <span>{SITE_CONFIG.cityLabel}</span>
                <span aria-hidden="true">·</span>
                <LocalTime className="mono-data" />
              </p>
              <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[color-mix(in_oklch,var(--surface)_80%,transparent)] px-3 py-1">
                <span className="status-dot text-[var(--success)]" aria-hidden="true" />
                <span className="text-[length:var(--text-small)] font-medium text-[var(--text-secondary)]">
                  {hero.availability}
                </span>
              </span>
            </div>

            <h1 className="hero-title mt-6">
              Heet Mehta<span className="text-[var(--accent)]">.</span>
            </h1>

            <p className="type-lead mt-6 max-w-[34ch] text-[var(--text)]">
              {hero.positioning}
            </p>

            <p className="body-copy measure mt-4">
              {hero.context}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn btn-primary group">
                {hero.primaryCta}
                <ArrowDownRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <a href={`mailto:${SITE_CONFIG.email}`} className="btn btn-secondary">
                <Mail className="h-4 w-4" aria-hidden="true" />
                {hero.secondaryCta}
              </a>
              <a
                href={SITE_CONFIG.resumePath}
                download="Heet-Mehta-Resume.pdf"
                className="btn btn-ghost"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                {hero.resumeLabel}
              </a>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-8 sm:grid-cols-4 sm:gap-5">
              {metrics.map((metric) => (
                <a
                  key={metric.label}
                  href={metric.href}
                  target={metric.external ? "_blank" : undefined}
                  rel={metric.external ? "noopener noreferrer" : undefined}
                  className="group card-interactive relative flex flex-col justify-between gap-2 overflow-hidden p-4"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[var(--accent)] via-[var(--brass)] to-transparent opacity-60 transition-opacity group-hover:opacity-100"
                  />
                  <span className="metric-value transition-colors duration-150 group-hover:!text-[var(--accent-text)]">
                    {metric.value}
                  </span>
                  <span className="metric-label flex items-center justify-between gap-1">
                    <span>{metric.label}</span>
                    <ArrowUpRight
                      className="h-3 w-3 shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 lg:pl-4">
            <div className="mx-auto w-full max-w-[400px] lg:ml-auto lg:mr-0">
              <figure>
                <div className="frame-corners">
                  <div className="portrait-frame aspect-square w-full">
                    <Image
                      src="/img/hero/portrait-real.jpg"
                      alt="Heet Mehta working on a laptop at a cafe table"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 400px"
                      className="object-cover object-center contrast-[1.03] saturate-[1.04]"
                    />
                  </div>
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
                  <span>Heet Mehta · {SITE_CONFIG.cityLabel}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span>NST-ADYPU</span>
                    <span aria-hidden="true">·</span>
                    <span className="mono-data">2026</span>
                  </span>
                </figcaption>
              </figure>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
                <div className="flex items-center gap-5">
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link text-[length:var(--text-small)]"
                  >
                    <Github className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                    @{SITE_CONFIG.githubUsername}
                  </a>
                  <a
                    href={SITE_CONFIG.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link text-[length:var(--text-small)]"
                  >
                    <Linkedin className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                    LinkedIn
                  </a>
                </div>
                <span className="text-[length:var(--text-small)] font-medium text-[var(--brass)]">
                  B.Tech CS (AI/ML)
                </span>
              </div>

              {showLatestPush ? (
                <a
                  href={latestPush.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group card-interactive mt-4 flex items-start gap-3 p-4"
                >
                  <GitCommitHorizontal
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-[length:var(--text-small)] font-medium text-[var(--accent-text)]">
                        Latest push · {latestPush.repo}
                      </span>
                      <span className="mono-data shrink-0 text-[var(--text-muted)]">
                        {formatRelativeTime(latestPush.date)}
                      </span>
                    </span>
                    <span className="mt-1 block truncate text-[length:var(--text-small)] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text)]">
                      {latestPush.message}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[var(--border)] pt-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[length:var(--text-small)] font-medium text-[var(--accent-text)]">
              Currently
            </p>
            <span className="inline-flex items-center gap-1.5 text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
              <span>Active focus</span>
              <span aria-hidden="true">·</span>
              <span className="mono-data">2026</span>
            </span>
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {currentlyItems.map((item) => (
              <div key={item.label} className="card p-4">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
                    {item.label}
                  </dt>
                  <span className="text-[length:var(--text-small)] font-medium tabular-nums text-[var(--brass)]">
                    {item.index}
                  </span>
                </div>
                <dd className="mt-2 text-[length:var(--text-small)] leading-[var(--leading-body)] text-[var(--text-secondary)]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
