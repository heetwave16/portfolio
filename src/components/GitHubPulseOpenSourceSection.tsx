"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  GitPullRequest,
  RefreshCw,
  Rss,
} from "lucide-react";
import { SITE_CONFIG } from "@/src/config";
import {
  alignContributionWeeksToSunday,
  sliceContributionWeeks,
} from "@/src/lib/github-transform";
import { SAI_REPOSITORY } from "@/src/lib/rubric-data";
import type { ContributionDay, GitHubPayload } from "@/src/types/portfolio";

interface GitHubPulseOpenSourceSectionProps {
  payload: GitHubPayload | null;
  loading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

const HEAT_BG_VARS: Record<number, string> = {
  0: "var(--heat-0)",
  1: "var(--heat-1)",
  2: "var(--heat-2)",
  3: "var(--heat-3)",
  4: "var(--heat-4)",
};

const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function formatCalendarDate(isoDate: string): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatAsOfDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "cached snapshot";
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return "cached snapshot";
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function GitHubPulseOpenSourceSection({
  payload,
  loading,
  errorMessage,
  onRetry,
}: GitHubPulseOpenSourceSectionProps) {
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  const sixMonthWindow = useMemo(
    () => sliceContributionWeeks(payload?.contributions, 26),
    [payload]
  );

  const alignedColumns = useMemo(
    () => alignContributionWeeksToSunday(sixMonthWindow.weeks),
    [sixMonthWindow.weeks]
  );

  const mergedPr = payload?.mergedPRs.items[0] ?? {
    title: "Add 3-pane citizen workstation dashboard (Yojana Saathi)",
    url: "https://github.com/parvshah8002-design/Blue10.1/pull/1",
    repoNameWithOwner: "parvshah8002-design/Blue10.1",
    repoUrl: "https://github.com/parvshah8002-design/Blue10.1",
    mergedAt: "2026-10-24T12:00:00Z",
  };

  const monthMarkers = useMemo(() => {
    const markers: Array<{ colIndex: number; label: string }> = [];
    let lastMonth = "";
    alignedColumns.forEach((col, colIndex) => {
      const firstDay = col.find((d): d is ContributionDay => d !== null);
      if (!firstDay) return;
      const dt = new Date(`${firstDay.date}T00:00:00Z`);
      const label = dt.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
      if (label !== lastMonth) {
        // Avoid colliding labels when the first week starts on the last day of a month
        if (markers.length > 0 && colIndex - markers[markers.length - 1].colIndex < 3) {
          markers[markers.length - 1] = { colIndex, label };
        } else {
          markers.push({ colIndex, label });
        }
        lastMonth = label;
      }
    });
    return markers;
  }, [alignedColumns]);

  const heatmapStats = useMemo(() => {
    let activeDays = 0;
    let peakCount = 0;
    let peakDate = "";
    for (const week of sixMonthWindow.weeks) {
      for (const day of week.contributionDays) {
        if (day.contributionCount > 0) activeDays += 1;
        if (day.contributionCount > peakCount) {
          peakCount = day.contributionCount;
          peakDate = day.date;
        }
      }
    }
    return { activeDays, peakCount, peakDate };
  }, [sixMonthWindow.weeks]);

  const showSkeleton = loading && !payload;

  return (
    <section
      id="open-source"
      aria-labelledby="open-source-heading"
      data-testid="open-source-section"
      className="border-b border-[var(--border)] bg-[var(--bg)] py-16 lg:py-24"
    >
      <div className="site-container">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="type-mono-label mb-3 text-[var(--accent)]">
              02 · GitHub Pulse &amp; Open Source
            </p>
            <h2 id="open-source-heading" className="type-h2 text-[var(--text)]">
              Commit cadence &amp; public PRs.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={SITE_CONFIG.rssPath}
              className="btn-secondary !min-h-[42px] !px-4 text-[14px]"
              data-testid="rss-feed-link"
            >
              <Rss className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>RSS Feed</span>
            </a>

            <button
              type="button"
              onClick={onRetry}
              disabled={loading}
              aria-label="Refresh GitHub activity"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-[14px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{loading ? "Syncing" : "Sync"}</span>
            </button>
          </div>
        </div>

        {/* Branded Error Banner with Retry */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3 text-[14px] text-[var(--text)]"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="font-semibold text-[var(--accent)] underline underline-offset-4"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* 6-Month Contribution Heatmap Card */}
          <div className="card-surface flex flex-col justify-between p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono-data text-[24px] font-medium text-[var(--text)] tabular-nums">
                    {showSkeleton ? "—" : sixMonthWindow.totalContributions}
                    <span className="ml-2 font-body text-[15px] font-normal text-[var(--text-muted)]">
                      contributions in the last 6 months
                    </span>
                  </p>
                </div>
                <p className="font-mono-data text-[12px] text-[var(--text-muted)]">
                  {payload?.source === "snapshot"
                    ? `Snapshot as of ${formatAsOfDate(payload.fetchedAt)}`
                    : `GitHub @${SITE_CONFIG.githubUsername}`}
                </p>
              </div>

            {showSkeleton ? (
              <div
                aria-label="Loading contribution graph"
                className="h-[144px] w-full animate-pulse rounded-[var(--radius-sm)] bg-[var(--surface-2)]"
              />
            ) : (
              <div className="overflow-x-auto pb-2">
                <div className="inline-block min-w-[460px]">
                  {/* Month Labels */}
                  <div className="mb-2 ml-8 flex items-center text-[11px] text-[var(--text-muted)] font-mono-data">
                    {alignedColumns.map((_, idx) => {
                      const marker = monthMarkers.find((m) => m.colIndex === idx);
                      return (
                        <div key={idx} className="w-[15px] shrink-0 overflow-visible">
                          {marker ? <span>{marker.label}</span> : null}
                        </div>
                      );
                    })}
                  </div>

                  {/* Weekday Rows + 26-Week Columns */}
                  <div className="flex items-start gap-2">
                    <div className="flex w-6 shrink-0 flex-col gap-[3px] pt-[1px] font-mono-data text-[10px] leading-[12px] text-[var(--text-muted)]">
                      {DAY_LABELS.map((label, idx) => (
                        <span key={idx} className="h-[12px]">
                          {label}
                        </span>
                      ))}
                    </div>

                    <div
                      className="flex gap-[3px]"
                      role="grid"
                      aria-label="6-month GitHub contribution heatmap"
                      data-testid="github-heatmap"
                    >
                      {alignedColumns.map((weekSlots, colIdx) => (
                        <div key={colIdx} className="flex flex-col gap-[3px]" role="row">
                          {weekSlots.map((day, rowIdx) => {
                            if (!day) {
                              return (
                                <span
                                  key={`empty-${colIdx}-${rowIdx}`}
                                  className="h-[12px] w-[12px] rounded-[2px] opacity-0"
                                  aria-hidden="true"
                                />
                              );
                            }

                            const isSelected = hoveredDay?.date === day.date;
                            return (
                              <button
                                key={day.date}
                                type="button"
                                role="gridcell"
                                onMouseEnter={() => setHoveredDay(day)}
                                onMouseLeave={() => setHoveredDay(null)}
                                onFocus={() => setHoveredDay(day)}
                                onBlur={() => setHoveredDay(null)}
                                aria-label={`${day.contributionCount} contribution${
                                  day.contributionCount === 1 ? "" : "s"
                                } on ${formatCalendarDate(day.date)}`}
                                style={{
                                  backgroundColor:
                                    HEAT_BG_VARS[day.contributionLevel] ?? "var(--heat-0)",
                                }}
                                className={`h-[12px] w-[12px] rounded-[2px] border transition-opacity duration-150 ${
                                  isSelected
                                    ? "border-[var(--text)]"
                                    : "border-transparent"
                                }`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Hover / Focus Readout + Legend */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3.5">
              <p
                className="font-mono-data min-h-[20px] text-[12px] text-[var(--text-muted)]"
                data-testid="heatmap-readout"
                aria-live="polite"
              >
                {hoveredDay ? (
                  <>
                    <span className="text-[var(--text)]">
                      {hoveredDay.contributionCount} contribution
                      {hoveredDay.contributionCount === 1 ? "" : "s"}
                    </span>{" "}
                    on {formatCalendarDate(hoveredDay.date)}
                  </>
                ) : (
                  "Hover or focus any day to inspect daily commit count."
                )}
              </p>

              <div className="flex items-center gap-1.5 font-mono-data text-[11px] text-[var(--text-muted)]">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    aria-hidden="true"
                    style={{ backgroundColor: HEAT_BG_VARS[level] }}
                    className="h-3 w-3 rounded-[2px]"
                  />
                ))}
                <span>More</span>
              </div>
            </div>
            </div>

            {/* Concise 6-Month Summary Row balancing card height */}
            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-[var(--border)] pt-5">
              <div>
                <dt className="type-mono-label text-[var(--text-muted)]">Active Days</dt>
                <dd className="font-mono-data mt-1 text-[18px] font-medium text-[var(--text)] tabular-nums">
                  {showSkeleton ? "—" : heatmapStats.activeDays}
                </dd>
              </div>
              <div>
                <dt className="type-mono-label text-[var(--text-muted)]">Peak Day</dt>
                <dd className="font-mono-data mt-1 text-[18px] font-medium text-[var(--text)] tabular-nums">
                  {showSkeleton ? "—" : heatmapStats.peakCount}
                </dd>
              </div>
              <div>
                <dt className="type-mono-label text-[var(--text-muted)]">Public Repos</dt>
                <dd className="font-mono-data mt-1 text-[18px] font-medium text-[var(--text)] tabular-nums">
                  {showSkeleton ? "—" : (payload?.profile.publicRepos ?? 5)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Open Source Proof Column */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Merged External PR #1 Proof Card */}
            <article
              className="card-surface flex flex-col justify-between p-5 sm:p-6"
              data-testid="oss-merged-pr-card"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="type-mono-label text-[var(--text-muted)]">
                    Merged External PR
                  </span>
                  <span className="font-mono-data inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--status-green)]/45 bg-[var(--surface-2)] px-2 py-0.5 text-[11px] uppercase tracking-[0.12em] text-[var(--status-green)]">
                    <GitPullRequest className="h-3 w-3" aria-hidden="true" />
                    Merged
                  </span>
                </div>

                <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[var(--text)]">
                  {mergedPr.repoNameWithOwner} · PR #1
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-muted)]">
                  Engineered a 3-pane citizen workstation dashboard (intake, live eligibility matrix, inspector drawer, printable slip modal, and unit-tested engine) in Next.js.
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3.5">
                <span className="font-mono-data text-[12px] text-[var(--text-muted)]">
                  {formatAsOfDate(mergedPr.mergedAt)}
                </span>
                <a
                  href={mergedPr.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-text !min-h-[36px] text-[14px]"
                >
                  <span className="btn-text-label">View PR #1</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* Verifiable S&AI Course PRs Proof Card */}
            <article className="card-surface flex flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="type-mono-label text-[var(--text-muted)]">
                    Open-Source Track
                  </span>
                  <span className="font-mono-data text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    10 PRs · R06-T051–T060
                  </span>
                </div>

                <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[var(--text)]">
                  {SAI_REPOSITORY.name}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-muted)]">
                  Submitted 10 verified Systems &amp; AI track PRs covering Bats reproducibility, mutation testing, O(1) complexity profiling, and SHA-256 sandboxed checks.
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3.5">
                <span className="font-mono-data text-[12px] text-[var(--text-muted)]">
                  @{SAI_REPOSITORY.githubHandle}
                </span>
                <a
                  href={SAI_REPOSITORY.authorPrsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-text !min-h-[36px] text-[14px]"
                >
                  <span className="btn-text-label">Verify on GitHub</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
