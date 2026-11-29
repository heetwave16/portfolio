"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, GitBranch, GitMerge, GitPullRequest } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import {
  filterSaiPullRequests,
  SAI_PULL_REQUESTS,
  SAI_REPOSITORY,
  type SaiPrCategory,
} from "@/src/lib/rubric-data";
import type { MergedPullRequest } from "@/src/types/portfolio";
import { WordReveal } from "./EditorialReveal";

interface OpenSourceSectionProps {
  totalCount: number;
  items: MergedPullRequest[];
  loading: boolean;
  claimOpenSource?: boolean;
}

function formatPrDate(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return iso;
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function OpenSourceSection({
  totalCount,
  items,
  loading,
}: OpenSourceSectionProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"All" | SaiPrCategory>("All");
  const reducedMotion = useReducedMotion();

  const visibleSaiPrs = useMemo(
    () => filterSaiPullRequests(SAI_PULL_REQUESTS, activeFilter),
    [activeFilter]
  );

  const toolingCount = useMemo(
    () => filterSaiPullRequests(SAI_PULL_REQUESTS, "Tooling & Checks").length,
    []
  );
  const docsCount = useMemo(
    () => filterSaiPullRequests(SAI_PULL_REQUESTS, "Docs & Analysis").length,
    []
  );

  return (
    <section
      id="open-source"
      tabIndex={-1}
      className="border-b border-[var(--border)] bg-[var(--bg)] py-[var(--space-section)] text-[var(--text)] focus:outline-none"
    >
      <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
        {/* Section Header */}
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="font-mono-data mb-2 text-xs tracking-[var(--tracking-mono)] text-[var(--accent)] uppercase">
              {content.openSource.eyebrow}
            </p>
            <WordReveal
              as="h2"
              text={content.openSource.heading}
              className="font-display font-bold tracking-tight text-[var(--text)]"
              style={{
                fontSize: "var(--text-h2)",
                lineHeight: "var(--leading-tight)",
                textWrap: "balance",
              }}
            />
            <p className="mt-3 text-sm text-[var(--text-muted)] md:text-base">
              {content.openSource.subtitle}
            </p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-3.5">
            <p
              data-testid="oss-scoreboard"
              className="font-display text-lg font-semibold text-[var(--text)] tabular-nums sm:text-xl"
            >
              {SAI_PULL_REQUESTS.length} S&AI PRs submitted
              {totalCount > 0 ? ` · ${totalCount} external PR merged` : ""}
            </p>
            <p className="font-mono-data mt-0.5 text-xs text-[var(--text-muted)]">
              Verified under GitHub handle @{SAI_REPOSITORY.githubHandle}
            </p>
          </div>
        </div>

        {/* S&AI Repository Identity Bar */}
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-5 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6 lg:flex-row lg:items-center"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <GitBranch className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="font-mono-data text-xs uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                Course Repository
              </span>
              <a
                href={SAI_REPOSITORY.url}
                target="_blank"
                rel="noopener noreferrer"
                onKeyDown={activateAnchorOnSpace}
                className="font-mono-data inline-flex items-center gap-1 text-sm font-semibold text-[var(--text)] underline decoration-[var(--accent)] underline-offset-4 hover:text-[var(--accent)]"
              >
                <span>{SAI_REPOSITORY.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
            <p className="mt-2 max-w-3xl text-sm text-[var(--text-muted)]">
              {SAI_REPOSITORY.trackDescription}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <a
              href={SAI_REPOSITORY.authorPrsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onKeyDown={activateAnchorOnSpace}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--on-accent)] transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              <span>Verify all 10 PRs on GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={SAI_REPOSITORY.forkUrl}
              target="_blank"
              rel="noopener noreferrer"
              onKeyDown={activateAnchorOnSpace}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
            >
              <span>Fork: {SAI_REPOSITORY.forkName}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Collapsible S&AI Contributions Dropdown */}
        <div
          data-testid="sai-pr-dropdown"
          className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)]/70"
        >
          <button
            type="button"
            data-testid="sai-pr-dropdown-toggle"
            aria-expanded={isDropdownOpen}
            aria-controls="sai-pr-dropdown-panel"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="flex w-full cursor-pointer flex-col justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--surface)] sm:flex-row sm:items-center sm:px-6 sm:py-5"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <GitPullRequest className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span className="font-display text-lg font-bold text-[var(--text)] sm:text-xl">
                  S&amp;AI Contributions ({SAI_PULL_REQUESTS.length} Pull Requests)
                </span>
              </div>
              <p className="font-mono-data mt-1 text-xs text-[var(--text-muted)]">
                R06-T051 — R06-T060 · {toolingCount} Tooling &amp; Checks · {docsCount} Docs &amp; Analysis
              </p>
            </div>

            <span className="font-mono-data inline-flex shrink-0 items-center gap-2 self-start rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text)] sm:self-center">
              <span>{isDropdownOpen ? "Hide PRs" : "View PRs"}</span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--accent)] transition-transform duration-200 ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {isDropdownOpen && (
              <motion.div
                id="sai-pr-dropdown-panel"
                data-testid="sai-pr-dropdown-panel"
                initial={reducedMotion ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden border-t border-[var(--border)]"
              >
                <div className="p-5 sm:p-6">
                  {/* Filter Controls */}
                  <div
                    role="group"
                    aria-label="Filter S&AI pull requests"
                    className="mb-6 flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-4"
                  >
                    {(
                      [
                        { id: "All", label: `All PRs (${SAI_PULL_REQUESTS.length})` },
                        { id: "Tooling & Checks", label: `Tooling & Checks (${toolingCount})` },
                        { id: "Docs & Analysis", label: `Docs & Analysis (${docsCount})` },
                      ] as const
                    ).map((tab) => {
                      const active = activeFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setActiveFilter(tab.id)}
                          className={`relative z-0 min-h-[38px] cursor-pointer rounded-[var(--radius-sm)] px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? "text-[var(--on-accent)]"
                              : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="sai-pr-filter-pill"
                              transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                              className="absolute inset-0 -z-10 rounded-[var(--radius-sm)] bg-[var(--accent)]"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* All 10 S&AI Pull Requests List */}
                  <div className="space-y-4" data-testid="sai-pr-list">
                    {visibleSaiPrs.map((pr) => (
                      <article
                        key={pr.taskId}
                        data-testid={`sai-pr-${pr.taskId}`}
                        className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)]/85 p-5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg)] sm:p-6"
                      >
                        <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start">
                          <div className="min-w-0">
                            <div className="font-mono-data flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)] tabular-nums">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text)]">
                                <GitPullRequest className="h-3.5 w-3.5 text-[var(--accent)]" />
                                <span>{pr.taskId}</span>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[var(--text)]">
                                {SAI_REPOSITORY.name}#{pr.prNumber}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{pr.status}</span>
                              <span aria-hidden="true">·</span>
                              <span>Submitted {formatPrDate(pr.submittedAt)}</span>
                            </div>
                            <h3 className="font-display mt-2 text-lg font-semibold text-[var(--text)] sm:text-xl">
                              <a
                                href={pr.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                referrerPolicy="no-referrer"
                                onKeyDown={activateAnchorOnSpace}
                                className="rounded-[var(--radius-sm)] underline-offset-4 hover:text-[var(--accent)] hover:underline"
                              >
                                {pr.title}
                              </a>
                            </h3>
                          </div>

                          <a
                            href={pr.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            referrerPolicy="no-referrer"
                            onKeyDown={activateAnchorOnSpace}
                            aria-label={`Open ${pr.taskId} pull request #${pr.prNumber} on GitHub`}
                            className="font-mono-data inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap"
                          >
                            <span>PR #{pr.prNumber}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>

                        <dl className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                          <div>
                            <dt className="font-mono-data text-[11px] font-semibold uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                              Code Modifications
                            </dt>
                            <dd className="mt-1.5 text-sm leading-relaxed text-[var(--text)]">
                              {pr.codeModifications}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono-data text-[11px] font-semibold uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                              Technical Rationale
                            </dt>
                            <dd className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                              {pr.technicalRationale}
                            </dd>
                          </div>
                        </dl>

                        <div className="font-mono-data mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border)] pt-3 text-[11px] text-[var(--text-muted)]">
                          <span className="uppercase tracking-[var(--tracking-mono)] text-[var(--text)]">
                            Key files:
                          </span>
                          {pr.filesChanged.map((file, idx) => (
                            <React.Fragment key={file}>
                              {idx > 0 && <span aria-hidden="true">·</span>}
                              <code className="break-all">{file}</code>
                            </React.Fragment>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Additional Merged External Pull Requests */}
        <div className="mt-12 border-t border-[var(--border)] pt-8">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <h3 className="font-display text-xl font-semibold text-[var(--text)]">
              Additional External Open-Source Contributions
            </h3>
            <span className="font-mono-data text-xs text-[var(--text-muted)]">
              Live merged PRs outside github.com/{SITE_CONFIG.githubUsername}
            </span>
          </div>

          {loading ? (
            <div className="h-20 animate-pulse rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]" />
          ) : items.length === 0 ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-sm text-[var(--text-muted)]">
                {content.openSource.zeroStateBody}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {items.slice(0, 10).map((pr) => (
                <a
                  key={pr.url}
                  href={pr.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onKeyDown={activateAnchorOnSpace}
                  className="group flex flex-col justify-between gap-3 rounded-[var(--radius-sm)] py-4 transition-colors hover:bg-[var(--surface)]/50 sm:flex-row sm:items-center sm:px-3"
                >
                  <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <GitMerge className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)] sm:mt-0" />
                    <div className="min-w-0">
                      <p className="font-mono-data text-xs text-[var(--text-muted)]">
                        {pr.repoNameWithOwner} · Merged
                      </p>
                      <p className="mt-0.5 truncate text-base font-medium text-[var(--text)] underline-offset-4 group-hover:underline">
                        {pr.title}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 pl-7 sm:pl-0">
                    <span className="font-mono-data text-xs text-[var(--text-muted)] tabular-nums">
                      {formatPrDate(pr.mergedAt)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text)]" />
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
