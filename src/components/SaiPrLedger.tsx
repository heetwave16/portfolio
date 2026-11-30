"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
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

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
  const reduced = useReducedMotion();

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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5"
        style={{
          borderColor: "var(--glass-border-strong)",
          background: "var(--glass-bg-strong)",
          backdropFilter: "blur(20px) saturate(170%)",
          WebkitBackdropFilter: "blur(20px) saturate(170%)",
          boxShadow: "inset 0 -1px 0 var(--glass-border)",
        }}
      >
        <div>
          <h3 className="type-mono-label text-[var(--text)]">
            {repoName} · pull request ledger
          </h3>
          <p className="mono mt-1 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
            R06-T051 → T060 · Select any row to inspect rationale &amp; diffs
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
                className="filter-pill relative"
              >
                {active ? (
                  <motion.span
                    layoutId="pr-filter-pill"
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-full bg-[var(--accent-soft)]"
                  />
                ) : null}
                <span>{item}</span>
                <span className="opacity-70">{counts[item]}</span>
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
              className={`border-b border-[var(--border)] transition-colors last:border-b-0 ${
                isOpen ? "border-l-2 border-l-[var(--accent)]" : ""
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => togglePr(pr.prNumber)}
                className={`grid w-full cursor-pointer grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[color-mix(in_oklch,var(--surface-2)_40%,transparent)] sm:px-5 ${
                  isOpen ? "bg-[color-mix(in_oklch,var(--surface-2)_50%,transparent)]" : ""
                }`}
              >
                <span className="mono text-[11px] text-[var(--accent-text)]">
                  {pr.taskId.replace("R06-", "")}
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium leading-snug text-[var(--text)]">
                    {pr.title}
                  </span>
                  <span className="mono mt-1 block text-[10px] uppercase leading-relaxed tracking-[0.1em] text-[var(--text-muted)]">
                    #{pr.prNumber} · {pr.category} · {formatDate(pr.submittedAt)}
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
                    className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[var(--text)]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    id={panelId}
                    initial={reduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.24, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-[var(--border)] bg-[color-mix(in_oklch,var(--bg)_45%,transparent)] px-4 py-4 sm:pl-[64px] sm:pr-5">
                      <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                        {pr.technicalRationale}
                      </p>
                      <p className="mt-2.5 text-[12px] leading-relaxed text-[var(--text-muted)]">
                        {pr.codeModifications}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {pr.filesChanged.map((file) => (
                          <code
                            key={file}
                            className="chip !py-1 !text-[10px]"
                          >
                            {file}
                          </code>
                        ))}
                      </div>
                      <a
                        href={pr.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link mt-4 text-[12px]"
                      >
                        Open pull request #{pr.prNumber}
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
