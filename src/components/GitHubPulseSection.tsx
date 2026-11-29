"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";
import content from "@/src/content/content.json";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useMotionBisect } from "@/hooks/use-motion-bisect";
import {
  alignContributionWeeksToSunday,
  formatRelativeTime,
  reconcileContributions,
} from "@/src/lib/github-transform";
import { computeHeatmapWaveDelayMs } from "@/src/lib/motion";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import type { ContributionDay, GitHubPayload } from "@/src/types/portfolio";
import { WordReveal } from "./EditorialReveal";

interface GitHubPulseSectionProps {
  data: GitHubPayload | null;
  loading: boolean;
}

const HEAT_COLORS: Record<number, string> = {
  0: "var(--heat-0)",
  1: "var(--heat-1)",
  2: "var(--heat-2)",
  3: "var(--heat-3)",
  4: "var(--heat-4)",
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function formatDateLabel(isoDate: string): string {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function GitHubPulseSection({ data, loading }: GitHubPulseSectionProps) {
  const reducedMotion = useReducedMotion();
  const bisect = useMotionBisect();
  const heatmapMotionOff = reducedMotion || bisect.heatmap;
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [inView, setInView] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reconcile into ONE canonical source of truth: headline total === sum of visible grid cells
  const reconciled = useMemo(
    () => reconcileContributions(data?.contributions, 53),
    [data?.contributions]
  );

  const alignedWeeks = useMemo(
    () => alignContributionWeeksToSunday(reconciled.weeks),
    [reconciled.weeks]
  );

  const monthLabels = useMemo(() => {
    const labels: Array<{ weekIndex: number; label: string }> = [];
    let lastMonth = -1;
    alignedWeeks.forEach((slots, idx) => {
      const firstDay = slots.find((d) => d !== null);
      if (!firstDay) return;
      const month = Number(firstDay.date.split("-")[1]) - 1;
      if (month !== lastMonth && idx > 0) {
        labels.push({ weekIndex: idx, label: MONTH_NAMES[month] || "" });
        lastMonth = month;
      } else if (idx === 0) {
        lastMonth = month;
      }
    });
    return labels;
  }, [alignedWeeks]);

  const totalContributions = reconciled.totalContributions;
  const latestPush = data?.latestPush;
  const showSkeleton = loading && !data;
  const heatmapWaveState = heatmapMotionOff ? "off" : inView ? "active" : "idle";

  return (
    <section
      id="pulse"
      tabIndex={-1}
      className="border-b border-[var(--border)] py-[var(--space-section)] focus:outline-none"
    >
      <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
        <div
          data-reveal
          className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <p className="font-mono-data mb-2 text-xs tracking-[var(--tracking-mono)] text-[var(--accent)] uppercase">
              {content.pulse.eyebrow}
            </p>
            <WordReveal
              as="h2"
              text={content.pulse.heading}
              className="font-display font-bold tracking-tight text-[var(--text)]"
              style={{
                fontSize: "var(--text-h2)",
                lineHeight: "var(--leading-tight)",
                textWrap: "balance",
              }}
            />
            <p className="mt-3 text-sm text-[var(--text-muted)] md:text-base">
              {content.pulse.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end">
            {showSkeleton ? (
              <div className="h-9 w-56 animate-pulse rounded-[var(--radius-sm)] bg-[var(--surface)]" />
            ) : (
              <p
                data-testid="pulse-contributions-count"
                className="font-display text-2xl font-bold text-[var(--text)] tabular-nums sm:text-3xl"
              >
                <span className="text-[var(--accent)]">{totalContributions.toLocaleString()}</span>{" "}
                <span className="text-base font-normal text-[var(--text-muted)]">
                  contributions in the last year
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Heatmap Container */}
        <div
          ref={gridRef}
          className="relative rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
        >
          {showSkeleton ? (
            <div className="space-y-3" aria-label="Loading GitHub contribution heatmap">
              <div className="h-4 w-64 animate-pulse rounded bg-[var(--surface-2)]" />
              <div className="grid grid-cols-12 gap-1.5">
                {Array.from({ length: 36 }).map((_, idx) => (
                  <div key={idx} className="h-6 animate-pulse rounded-[2px] bg-[var(--surface-2)]" />
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[680px]">
                  {/* Month labels row */}
                  <div className="relative mb-2 ml-9 h-4">
                    {monthLabels.map((m) => (
                      <span
                        key={`${m.label}-${m.weekIndex}`}
                        className="font-mono-data absolute top-0 text-[11px] text-[var(--text-muted)]"
                        style={{
                          left: `${(m.weekIndex / Math.max(1, alignedWeeks.length)) * 100}%`,
                        }}
                      >
                        {m.label}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-stretch gap-2">
                    {/* Day labels: Sunday-first 7-row grid aligned to rows 2 (Mon), 4 (Wed), 6 (Fri) */}
                    <div
                      aria-hidden="true"
                      data-testid="heatmap-day-labels"
                      className="font-mono-data grid w-7 shrink-0 grid-rows-7 items-center gap-[3px] text-[10px] leading-none text-[var(--text-muted)]"
                    >
                      <span />
                      <span className="flex items-center">Mon</span>
                      <span />
                      <span className="flex items-center">Wed</span>
                      <span />
                      <span className="flex items-center">Fri</span>
                      <span />
                    </div>

                    {/* 53x7 Sunday-aligned CSS Grid */}
                    <div
                      role="grid"
                      aria-label={`GitHub contributions heatmap for ${data?.username || "heetwave16"}`}
                      data-testid="contribution-heatmap"
                      data-heatmap-wave={heatmapWaveState}
                      className="grid flex-1 gap-[3px]"
                      style={{
                        gridTemplateColumns: `repeat(${Math.max(1, alignedWeeks.length)}, minmax(0, 1fr))`,
                      }}
                      onMouseLeave={() => {
                        setHoveredDay(null);
                        setTooltipPos(null);
                      }}
                    >
                      {alignedWeeks.map((slots, wIdx) => {
                        const colDelayMs = heatmapMotionOff
                          ? 0
                          : computeHeatmapWaveDelayMs(wIdx, 0, alignedWeeks.length, 420);

                        return (
                          <div
                            key={wIdx}
                            role="row"
                            className="hm-heat-col grid grid-rows-7 gap-[3px]"
                            style={{ ["--wave-delay" as string]: `${colDelayMs}ms` }}
                          >
                            {slots.map((day, dIdx) => {
                              if (!day) {
                                return <div key={dIdx} className="aspect-square w-full rounded-[2px]" />;
                              }

                              return (
                                <div
                                  key={day.date}
                                  role="gridcell"
                                  data-date={day.date}
                                  data-count={day.contributionCount}
                                  data-level={day.contributionLevel}
                                  data-row-index={dIdx}
                                  tabIndex={wIdx === alignedWeeks.length - 1 && dIdx === 0 ? 0 : -1}
                                  aria-label={`${day.contributionCount} contribution${
                                    day.contributionCount === 1 ? "" : "s"
                                  } on ${formatDateLabel(day.date)}`}
                                  className="aspect-square w-full cursor-crosshair rounded-[2px] transition-transform duration-150 hover:z-10 hover:scale-125 focus:scale-125 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-1"
                                  style={{
                                    backgroundColor: HEAT_COLORS[day.contributionLevel] || HEAT_COLORS[0],
                                  }}
                                  onMouseEnter={(e) => {
                                    const rect = gridRef.current?.getBoundingClientRect();
                                    const cellRect = e.currentTarget.getBoundingClientRect();
                                    setHoveredDay(day);
                                    if (rect) {
                                      const rawX = cellRect.left - rect.left + cellRect.width / 2;
                                      const clampedX = Math.max(96, Math.min(rect.width - 96, rawX));
                                      setTooltipPos({
                                        x: clampedX,
                                        y: cellRect.top - rect.top,
                                      });
                                    }
                                  }}
                                  onFocus={(e) => {
                                    const rect = gridRef.current?.getBoundingClientRect();
                                    const cellRect = e.currentTarget.getBoundingClientRect();
                                    setHoveredDay(day);
                                    if (rect) {
                                      const rawX = cellRect.left - rect.left + cellRect.width / 2;
                                      const clampedX = Math.max(96, Math.min(rect.width - 96, rawX));
                                      setTooltipPos({
                                        x: clampedX,
                                        y: cellRect.top - rect.top,
                                      });
                                    }
                                  }}
                                />
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ease-out Floating Monospace Tooltip (1:1 synced with hovered cell) */}
              <AnimatePresence>
                {hoveredDay && tooltipPos && (
                  <motion.div
                    role="status"
                    data-testid="heatmap-tooltip"
                    initial={
                      reducedMotion
                        ? { opacity: 1, x: tooltipPos.x, y: tooltipPos.y }
                        : { opacity: 0, x: tooltipPos.x, y: tooltipPos.y + 4 }
                    }
                    animate={{ opacity: 1, x: tooltipPos.x, y: tooltipPos.y }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.16,
                      ease: EDITORIAL_EASE,
                    }}
                    className="font-mono-data pointer-events-none absolute top-0 left-0 z-20 -translate-x-1/2 -translate-y-[calc(100%+10px)] rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--inverse-bg)] px-2.5 py-1.5 text-[11px] text-[var(--inverse-text)] shadow-xl whitespace-nowrap"
                  >
                    <span className="font-semibold tabular-nums">
                      {hoveredDay.contributionCount} contribution
                      {hoveredDay.contributionCount === 1 ? "" : "s"}
                    </span>{" "}
                    <span className="opacity-65">·</span>{" "}
                    <span className="tabular-nums opacity-90">{formatDateLabel(hoveredDay.date)}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom bar: inspected day + Legend */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
                <p className="font-mono-data text-xs text-[var(--text-muted)] tabular-nums">
                  {hoveredDay
                    ? `${hoveredDay.contributionCount} contribution${
                        hoveredDay.contributionCount === 1 ? "" : "s"
                      } · ${formatDateLabel(hoveredDay.date)}`
                    : "Hover any cell to inspect daily GitHub activity"}
                </p>

                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <span>Less</span>
                  {[0, 1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      aria-hidden="true"
                      className="inline-block h-3 w-3 rounded-[2px]"
                      style={{ backgroundColor: HEAT_COLORS[level] }}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Last Shipped Ticker (static line icon, zero pulsing decorative dot) */}
        <div
          data-reveal
          data-testid="last-shipped-bar"
          className="mt-6 flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] px-5 py-4 sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <GitCommitHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)] sm:mt-0" aria-hidden="true" />
            <div className="min-w-0 text-sm">
              <span className="font-mono-data mr-2 text-xs uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                {content.pulse.lastShippedLabel}:
              </span>
              {showSkeleton ? (
                <span className="text-[var(--text-muted)]">Checking latest commit…</span>
              ) : latestPush ? (
                <span className="text-[var(--text)]">
                  <strong className="font-semibold">{latestPush.repo}</strong>{" "}
                  <span className="mx-1 text-[var(--text-muted)]" aria-hidden="true">
                    ·
                  </span>{" "}
                  <span className="text-[var(--text-muted)]">{latestPush.message}</span>
                </span>
              ) : (
                <span className="text-[var(--text-muted)]">No recent public push recorded</span>
              )}
            </div>
          </div>

          {latestPush && (
            <div className="flex shrink-0 items-center gap-4">
              <span className="font-mono-data text-xs text-[var(--text-muted)] tabular-nums">
                {formatRelativeTime(latestPush.date)}
              </span>
              <a
                href={latestPush.url}
                target="_blank"
                rel="noopener noreferrer"
                onKeyDown={activateAnchorOnSpace}
                className="group font-mono-data inline-flex items-center gap-1 rounded-[var(--radius-sm)] text-xs font-medium text-[var(--text)] underline-offset-4 hover:text-[var(--accent)] hover:underline whitespace-nowrap"
              >
                <span>Inspect</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
