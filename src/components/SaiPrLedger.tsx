"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  filterSaiPullRequests,
  type SaiPrCategory,
  type SaiPullRequestEntry,
} from "@/src/lib/rubric-data";

interface SaiPrLedgerProps {
  repoName: string;
  pullRequests: SaiPullRequestEntry[];
}

const CATEGORIES: Array<"All" | SaiPrCategory> = [
  "All",
  "Tooling & Checks",
  "Docs & Analysis",
];

function formatDate(iso: string): string {
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function SaiPrLedger({ repoName, pullRequests }: SaiPrLedgerProps) {
  const [category, setCategory] = useState<"All" | SaiPrCategory>("All");
  const [expandedPr, setExpandedPr] = useState<number | null>(null);

  const counts = useMemo(
    () => ({
      All: pullRequests.length,
      "Tooling & Checks": filterSaiPullRequests(pullRequests, "Tooling & Checks").length,
      "Docs & Analysis": filterSaiPullRequests(pullRequests, "Docs & Analysis").length,
    }),
    [pullRequests]
  );

  const visible = useMemo(
    () => filterSaiPullRequests(pullRequests, category),
    [pullRequests, category]
  );

  const togglePr = (prNumber: number) => {
    setExpandedPr((prev) => (prev === prNumber ? null : prNumber));
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-strong)] bg-[color-mix(in_oklch,var(--surface-2)_45%,transparent)] px-4 py-3.5 sm:px-5">
        <div>
          <h3 className="type-mono-label text-[var(--text)]">
            {repoName} · pull request ledger
          </h3>
          <p className="small-copy mt-1">
            <span className="mono-data text-[var(--text-secondary)]">R06-T051 → T060</span>
            {" · "}Select any row to inspect rationale &amp; diffs
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter pull requests by category">
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                data-active={active}
                aria-pressed={active}
                className="filter-pill"
              >
                <span>{item}</span>
                <span className="tabular-nums opacity-80">{counts[item]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ul>
        {visible.map((pr) => {
          const isOpen = expandedPr === pr.prNumber;
          const panelId = `pr-panel-${pr.prNumber}`;

          return (
            <li
              key={pr.prNumber}
              className={`border-b border-[var(--border)] transition-colors duration-200 ease-out last:border-b-0 ${
                isOpen ? "border-l-2 border-l-[var(--accent)]" : ""
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => togglePr(pr.prNumber)}
                className={`grid w-full cursor-pointer grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 text-left transition-colors duration-200 ease-out hover:bg-[color-mix(in_oklch,var(--surface-2)_40%,transparent)] sm:px-5 ${
                  isOpen ? "bg-[color-mix(in_oklch,var(--surface-2)_50%,transparent)]" : ""
                }`}
              >
                <span className="mono-data text-[var(--accent-text)]">
                  {pr.taskId.replace("R06-", "")}
                </span>
                <span className="min-w-0">
                  <span className="block font-body text-[length:var(--text-body)] font-medium leading-[1.4] text-[var(--text)]">
                    {pr.title}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-body text-[length:var(--text-small)] text-[var(--text-muted)]">
                    <span className="mono-data text-[var(--text-secondary)]">
                      #{pr.prNumber} · <time dateTime={pr.submittedAt}>{formatDate(pr.submittedAt)}</time>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pr.category}</span>
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={
                      pr.status === "Merged" ? "pill pill-merged" : "pill pill-open"
                    }
                  >
                    <span className="status-dot" aria-hidden="true" />
                    {pr.status}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ease-out ${
                      isOpen ? "rotate-180 text-[var(--text)]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {isOpen ? (
                <div
                  id={panelId}
                  className="border-t border-[var(--border)] bg-[color-mix(in_oklch,var(--bg)_45%,transparent)] px-4 py-4 sm:pl-[80px] sm:pr-5"
                >
                  <p className="body-copy">
                    {pr.technicalRationale}
                  </p>
                  <p className="small-copy mt-2.5">
                    {pr.codeModifications}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {pr.filesChanged.map((file) => (
                      <code
                        key={file}
                        className="mono-data inline-flex max-w-full items-center break-all rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-2.5 py-1 text-[var(--text-secondary)]"
                      >
                        {file}
                      </code>
                    ))}
                  </div>
                  <a
                    href={pr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link mt-4 text-[length:var(--text-small)]"
                  >
                    Open pull request #{pr.prNumber}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
