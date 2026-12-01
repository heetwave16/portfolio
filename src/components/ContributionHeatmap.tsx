"use client";

import React, { useMemo, useState } from "react";
import { alignContributionWeeksToSunday } from "@/src/lib/github-transform";
import type { ContributionWeek } from "@/src/types/portfolio";

const HEAT = ["var(--heat-0)", "var(--heat-1)", "var(--heat-2)", "var(--heat-3)", "var(--heat-4)"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

interface ContributionHeatmapProps {
  weeks: ContributionWeek[];
  total: number;
  maxWeeks?: number;
}

function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function monthSpan(weeks: ContributionWeek[]): string {
  const days = weeks.flatMap((week) => week.contributionDays);
  if (days.length === 0) return "";
  const first = days[0].date;
  const last = days[days.length - 1].date;
  const fmt = new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${fmt.format(new Date(`${first}T00:00:00Z`))} – ${fmt.format(new Date(`${last}T00:00:00Z`))}`;
}

export default function ContributionHeatmap({
  weeks,
  total,
  maxWeeks = 26,
}: ContributionHeatmapProps) {
  const [readout, setReadout] = useState<{ date: string; count: number } | null>(null);

  const visibleWeeks = useMemo(() => weeks.slice(-maxWeeks), [weeks, maxWeeks]);
  const columns = useMemo(() => alignContributionWeeksToSunday(visibleWeeks), [visibleWeeks]);
  const span = useMemo(() => monthSpan(visibleWeeks), [visibleWeeks]);

  return (
    <figure className="m-0">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="type-mono-label text-[var(--text-muted)]">Contributions</p>
          <p className="metric-value mt-2">{total}</p>
        </div>
        <p className="mono-data text-[var(--text-muted)]">{span}</p>
      </div>

      <div
        className="no-scrollbar mt-5 overflow-x-auto pb-1"
        onMouseLeave={() => setReadout(null)}
      >
        <div
          role="group"
          aria-label={`Contribution heatmap for the last ${visibleWeeks.length} weeks: ${total} contributions between ${span}.`}
          className="grid min-w-[440px] gap-[3px]"
          style={{
            gridTemplateColumns: `auto repeat(${columns.length}, minmax(0, 1fr))`,
            gridTemplateRows: "repeat(7, auto)",
          }}
        >
          {DAY_LABELS.map((label, index) => (
            <span
              key={`label-${index}`}
              className="font-body flex items-center pr-1.5 text-[length:var(--text-small)] font-medium leading-none text-[var(--text-muted)]"
              style={{ gridColumn: 1, gridRow: index + 1 }}
              aria-hidden="true"
            >
              {label}
            </span>
          ))}

          {columns.map((week, weekIndex) =>
            week.map((day, dayIndex) => {
              if (!day) {
                return (
                  <span
                    key={`${weekIndex}-${dayIndex}`}
                    className="aspect-square w-full rounded-[2px]"
                    style={{ gridColumn: weekIndex + 2, gridRow: dayIndex + 1 }}
                    aria-hidden="true"
                  />
                );
              }

              const isSelected = readout?.date === day.date;
              const label = `${day.contributionCount} contribution${day.contributionCount === 1 ? "" : "s"} on ${formatDate(day.date)}`;

              return (
                <button
                  key={day.date}
                  type="button"
                  aria-label={label}
                  title={label}
                  onMouseEnter={() => setReadout({ date: day.date, count: day.contributionCount })}
                  onFocus={() => setReadout({ date: day.date, count: day.contributionCount })}
                  onClick={() => setReadout({ date: day.date, count: day.contributionCount })}
                  className={`aspect-square w-full cursor-pointer rounded-[2px] transition-transform duration-100 ease-out hover:scale-110 focus-visible:scale-110 ${
                    isSelected ? "ring-1 ring-[var(--text)] ring-offset-1 ring-offset-[var(--surface)]" : ""
                  }`}
                  style={{
                    gridColumn: weekIndex + 2,
                    gridRow: dayIndex + 1,
                    backgroundColor: HEAT[day.contributionLevel] ?? HEAT[0],
                  }}
                />
              );
            })
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p
          aria-live="polite"
          className="font-body min-h-[20px] text-[length:var(--text-small)] font-medium text-[var(--text-muted)]"
        >
          {readout ? (
            <>
              <time dateTime={readout.date} className="mono-data text-[var(--text-secondary)]">
                {formatDate(readout.date)}
              </time>
              {" · "}
              <span className="mono-data text-[var(--text-secondary)]">{readout.count}</span>{" "}
              contribution{readout.count === 1 ? "" : "s"}
            </>
          ) : (
            "Hover or tap a cell for the daily count"
          )}
        </p>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="font-body text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
            Less
          </span>
          {HEAT.map((color) => (
            <span
              key={color}
              className="h-[10px] w-[10px] rounded-[2px]"
              style={{ backgroundColor: color }}
            />
          ))}
          <span className="font-body text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
            More
          </span>
        </div>
      </div>
    </figure>
  );
}
