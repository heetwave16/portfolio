"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  ExternalLink,
  LayoutGrid,
  List,
  X,
} from "lucide-react";
import content from "@/src/content/content.json";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatRelativeTime } from "@/src/lib/github-transform";
import {
  activateAnchorOnSpace,
  getFocusableElements,
  getNextRovingIndex,
} from "@/src/lib/keyboard";
import type { ProjectCardModel, ProjectSortMode } from "@/src/types/portfolio";
import ProjectLivePreviewFrame from "./ProjectLivePreviewFrame";
import { WordReveal } from "./EditorialReveal";

interface ProjectsSectionProps {
  projects: ProjectCardModel[];
  categories: string[];
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  sortMode: ProjectSortMode;
  onSortChange: (sort: ProjectSortMode) => void;
  showStarsSort?: boolean;
  loading: boolean;
}

function sanitizeReadmeExcerpt(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw
    .replace(/\[\s*\]\([^)]*\)/g, " ")
    .replace(/\[\s*\]\([^)]*$/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || null;
}

function extractYear(iso: string | null | undefined): string {
  if (!iso) return "2026";
  const match = iso.match(/^(\d{4})/);
  return match ? match[1] : "2026";
}

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function CommitSparkline({
  counts,
  reducedMotion = false,
}: {
  counts: number[];
  reducedMotion?: boolean;
}) {
  const safeCounts = counts.length > 0 ? counts : [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(1, ...safeCounts);
  const w = 96;
  const h = 26;
  const step = w / Math.max(1, safeCounts.length - 1);
  const coords = safeCounts.map((val, idx) => ({
    x: idx * step,
    y: h - 4 - (val / max) * (h - 8),
    val,
  }));
  const pathD = coords
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-label="7-day commit activity sparkline"
      data-testid="commit-sparkline"
      className="overflow-visible"
    >
      <motion.path
        d={pathD}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.35 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.6, ease: EDITORIAL_EASE }}
      />
      {coords.map((pt, idx) => (
        <motion.circle
          key={idx}
          cx={pt.x}
          cy={pt.y}
          r={pt.val > 0 ? 2.3 : 1.2}
          fill={pt.val > 0 ? "var(--text)" : "var(--border-strong)"}
          initial={reducedMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            duration: reducedMotion ? 0 : 0.22,
            delay: reducedMotion ? 0 : 0.1 + idx * 0.04,
            ease: EDITORIAL_EASE,
          }}
        />
      ))}
    </svg>
  );
}

function LanguageBar({
  project,
  reducedMotion = false,
}: {
  project: ProjectCardModel;
  reducedMotion?: boolean;
}) {
  const totalBytes = project.languages.reduce((sum, l) => sum + l.size, 0);
  if (totalBytes === 0) return null;

  return (
    <div data-testid="inspector-language-bar">
      <div className="flex h-2 w-full gap-[1px] overflow-hidden rounded-[2px] bg-[var(--surface-2)]">
        {project.languages.slice(0, 5).map((lang, idx) => (
          <motion.div
            key={`${project.id}-${lang.name}`}
            initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: reducedMotion ? 0 : 0.55,
              delay: reducedMotion ? 0 : idx * 0.05,
              ease: EDITORIAL_EASE,
            }}
            className="h-full origin-left will-change-transform"
            style={{
              width: `${Math.max(2, (lang.size / totalBytes) * 100)}%`,
              backgroundColor: lang.color,
            }}
            title={`${lang.name}: ${((lang.size / totalBytes) * 100).toFixed(1)}%`}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono-data text-xs text-[var(--text-muted)]">
        {project.languages.slice(0, 4).map((lang) => (
          <span key={lang.name} className="inline-flex items-center gap-1.5 tabular-nums">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: lang.color }}
            />
            <span>{lang.name}</span>
            <span>{((lang.size / totalBytes) * 100).toFixed(0)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ProjectsSection({
  projects,
  categories,
  activeCategory,
  onCategoryChange,
  sortMode,
  onSortChange,
  showStarsSort = false,
  loading,
}: ProjectsSectionProps) {
  const reducedMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectCardModel | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const sortGroupRef = useRef<HTMLDivElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const featuredTop3 = useMemo(
    () => projects.filter((p) => p.featured).slice(0, 3),
    [projects]
  );

  const visibleProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  const activePreview = useMemo(() => {
    if (inspectedId) {
      const match = visibleProjects.find((p) => p.id === inspectedId);
      if (match) return match;
    }
    const hackStack = visibleProjects.find(
      (p) => /hackstack/i.test(p.repoName) || /hackstack/i.test(p.title)
    );
    return hackStack ?? visibleProjects[0] ?? null;
  }, [inspectedId, visibleProjects]);

  const sortOptions = useMemo(() => {
    const base: Array<{ id: ProjectSortMode; label: string }> = [
      { id: "featured", label: "Featured" },
      { id: "recent", label: "Recent" },
    ];
    if (showStarsSort) {
      base.push({ id: "stars", label: "Stars" });
    }
    return base;
  }, [showStarsSort]);

  const markImageError = useCallback((projectId: string) => {
    setImgErrors((prev) => (prev[projectId] ? prev : { ...prev, [projectId]: true }));
  }, []);

  const openCaseStudy = useCallback(
    (project: ProjectCardModel, triggerEl?: HTMLElement | null) => {
      setInspectedId(project.id);
      lastTriggerRef.current = triggerEl ?? (document.activeElement as HTMLElement | null);
      setSelectedProject(project);
    },
    []
  );

  const closeCaseStudy = useCallback(() => {
    setSelectedProject(null);
    const restoreTarget = lastTriggerRef.current;
    lastTriggerRef.current = null;
    if (restoreTarget && typeof restoreTarget.focus === "function") {
      requestAnimationFrame(() => {
        restoreTarget.focus();
      });
    }
  }, []);

  // Case study drawer Escape & focus trap
  useEffect(() => {
    if (!selectedProject) return;

    const rafId = requestAnimationFrame(() => {
      drawerCloseRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCaseStudy();
        return;
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = getFocusableElements(drawerRef.current);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProject, closeCaseStudy]);

  const handleGroupArrowNav = (
    e: React.KeyboardEvent<HTMLDivElement>,
    container: HTMLDivElement | null
  ) => {
    const items = getFocusableElements(container);
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    const nextIndex = getNextRovingIndex(currentIndex, items.length, e.key, "horizontal");
    if (nextIndex !== null) {
      e.preventDefault();
      items[nextIndex]?.focus();
    }
  };

  return (
    <section
      id="projects"
      tabIndex={-1}
      className="border-b border-[var(--border)] py-[var(--space-section)] focus:outline-none"
    >
      <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
        {/* Section Header */}
        <div className="mb-12 max-w-2xl">
          <p className="font-mono-data mb-2 text-xs tracking-[var(--tracking-mono)] text-[var(--accent)] uppercase">
            {content.projects.eyebrow}
          </p>
          <WordReveal
            as="h2"
            text={content.projects.heading}
            className="font-display font-bold tracking-tight text-[var(--text)]"
            style={{
              fontSize: "var(--text-h2)",
              lineHeight: "var(--leading-tight)",
              textWrap: "balance",
            }}
          />
          <p className="mt-3 text-sm text-[var(--text-muted)] md:text-base">
            {content.projects.subtitle}
          </p>
        </div>

        {/* FEATURED TOP 3 — THE SINGLE STACKED SCROLL MOMENT (desktop sticky cards; vertical stack mobile) */}
        {featuredTop3.length > 0 && (
          <div className="mb-20" data-testid="featured-stacked-projects">
            <div className="mb-6 flex items-baseline justify-between border-b border-[var(--border)] pb-3">
              <span className="font-mono-data text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                FEATURED BUILDS · 01 — 0{featuredTop3.length}
              </span>
              <span className="font-mono-data text-xs text-[var(--text-muted)]">
                FLAGSHIP ARCHITECTURE
              </span>
            </div>

            <div className="space-y-8 lg:space-y-24">
              {featuredTop3.map((project, idx) => (
                <article
                  key={project.id}
                  data-testid={`featured-stack-card-${project.id}`}
                  style={
                    reducedMotion
                      ? undefined
                      : {
                          top: `calc(var(--nav-height) + ${18 + idx * 24}px)`,
                          zIndex: 10 + idx,
                        }
                  }
                  className="grid grid-cols-1 gap-6 border border-[var(--border-strong)] bg-[var(--surface)] p-5 shadow-xl sm:p-8 lg:sticky lg:grid-cols-12 lg:items-center lg:gap-10 focus-within:z-40"
                >
                  {/* 4:3 Project Visual (7 cols) */}
                  <div className="group relative aspect-[4/3] w-full overflow-hidden border border-[var(--border)] bg-[var(--bg)] lg:col-span-6">
                    {project.image && !imgErrors[project.id] ? (
                      <Image
                        src={project.image}
                        alt={`${project.title} product showcase`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 48vw"
                        referrerPolicy="no-referrer"
                        onError={() => markImageError(project.id)}
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between p-6">
                        <span className="font-mono-data text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                          {project.category} · {project.primaryLanguage?.name || "Code"}
                        </span>
                        <p className="font-display text-2xl font-extrabold text-[var(--text)]">
                          {project.title}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Narrative + Direct Links (6 cols) */}
                  <div className="flex flex-col justify-between lg:col-span-6">
                    <div>
                      <div className="font-mono-data flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.16em]">
                        <span className="font-bold text-[var(--accent)] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span aria-hidden="true" className="text-[var(--text-muted)]">
                          ·
                        </span>
                        <span className="text-[var(--accent)]">{project.category}</span>
                        <span aria-hidden="true" className="text-[var(--text-muted)]">
                          ·
                        </span>
                        <span className="text-[var(--text-muted)] tabular-nums">
                          {extractYear(project.pushedAt)}
                        </span>
                      </div>

                      <h3 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
                        {project.title}
                      </h3>

                      <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)]">
                        {project.pitch}
                      </p>

                      {project.techStack.length > 0 && (
                        <p className="font-mono-data mt-4 text-xs text-[var(--text)]">
                          {project.techStack.slice(0, 5).join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
                      <button
                        type="button"
                        onClick={(e) => openCaseStudy(project, e.currentTarget)}
                        className="hm-btn-sheen inline-flex min-h-[42px] items-center gap-2 bg-[var(--accent)] px-4 py-2 font-mono-data text-xs font-bold uppercase tracking-[0.14em] text-[var(--on-accent)] transition-opacity hover:opacity-95 cursor-pointer"
                      >
                        <span>Case Study</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onKeyDown={activateAnchorOnSpace}
                          className="inline-flex min-h-[42px] items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 font-mono-data text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                        >
                          <span>Live</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        </a>
                      )}

                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onKeyDown={activateAnchorOnSpace}
                        className="inline-flex min-h-[42px] items-center gap-1.5 border border-[var(--border)] px-4 py-2 font-mono-data text-xs font-medium uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                      >
                        <span>Repo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ALL REPOSITORIES INDEX: Filters + Sort + List/Grid View Toggle */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-5 lg:flex-row lg:items-center">
          {/* Category Filter Tabs (ease-out indicator, zero spring) */}
          <div
            ref={tabListRef}
            role="tablist"
            aria-label="Filter projects by category"
            onKeyDown={(e) => handleGroupArrowNav(e, tabListRef.current)}
            className="flex flex-wrap items-center gap-1.5"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`relative z-0 min-h-[38px] rounded-[var(--radius-sm)] px-3.5 py-1.5 font-mono-data text-xs font-semibold uppercase tracking-[0.12em] transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                    active ? "text-[var(--on-accent)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="project-category-pill"
                      transition={{ duration: reducedMotion ? 0 : 0.28, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 -z-10 rounded-[var(--radius-sm)] bg-[var(--accent)]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Right controls: Sort + Takumi List / ORECA Grid switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono-data text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Sort
              </span>
              <div
                ref={sortGroupRef}
                role="group"
                aria-label="Sort repositories"
                data-testid="project-sort-group"
                onKeyDown={(e) => handleGroupArrowNav(e, sortGroupRef.current)}
                className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-1"
              >
                {sortOptions.map((opt) => {
                  const active = sortMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`sort-btn-${opt.id}`}
                      onClick={() => onSortChange(opt.id)}
                      aria-pressed={active}
                      className={`relative z-0 min-h-[32px] rounded-[2px] px-3 py-1 font-mono-data text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                        active
                          ? "text-[var(--on-accent)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="project-sort-pill"
                          transition={{ duration: reducedMotion ? 0 : 0.25, ease: EDITORIAL_EASE }}
                          className="absolute inset-0 -z-10 rounded-[2px] bg-[var(--accent)]"
                        />
                      )}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layout toggle: Takumi List (primary) vs ORECA Card Grid (secondary) */}
            <div
              role="group"
              aria-label="Project layout view"
              className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-1"
            >
              <button
                type="button"
                data-testid="view-mode-list"
                aria-pressed={viewMode === "list"}
                onClick={() => setViewMode("list")}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[2px] px-2.5 py-1 font-mono-data text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[var(--inverse-bg)] text-[var(--inverse-text)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>List</span>
              </button>
              <button
                type="button"
                data-testid="view-mode-grid"
                aria-pressed={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[2px] px-2.5 py-1 font-mono-data text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[var(--inverse-bg)] text-[var(--inverse-text)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Workspace: Takumi List OR ORECA Card Grid + Sticky Workbench Inspector */}
        <div
          data-testid="projects-hairline-grid"
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left 7 cols: Takumi List (default) or ORECA Card Grid */}
          <div className="min-w-0 lg:col-span-7">
            {loading && projects.length === 0 ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-32 animate-pulse rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)]"
                  />
                ))}
              </div>
            ) : visibleProjects.length === 0 ? (
              <div className="border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
                {content.projects.emptyState}
              </div>
            ) : viewMode === "list" ? (
              /* PRIMARY: TAKUMI LIST */
              <div
                data-testid="projects-list"
                className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]"
              >
                {visibleProjects.map((project, idx) => {
                  const isActive = activePreview?.id === project.id;
                  const num = String(idx + 1).padStart(2, "0");
                  return (
                    <article
                      key={project.id}
                      data-testid={`project-card-${project.id}`}
                      data-inspector-active={isActive ? "true" : "false"}
                      onMouseEnter={() => setInspectedId(project.id)}
                      onFocus={() => setInspectedId(project.id)}
                      className={`group relative py-6 transition-colors duration-200 sm:px-4 ${
                        isActive
                          ? "bg-[var(--surface)]"
                          : "hover:bg-[var(--surface)]/75"
                      }`}
                    >
                      {/* Mobile-only 4:3 preview above title */}
                      <div className="relative mb-4 aspect-[4/3] w-full overflow-hidden border border-[var(--border)] bg-[var(--bg)] lg:hidden">
                        {project.image && !imgErrors[project.id] ? (
                          <Image
                            src={project.image}
                            alt={`${project.title} preview`}
                            fill
                            sizes="100vw"
                            referrerPolicy="no-referrer"
                            onError={() => markImageError(project.id)}
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col justify-between p-5">
                            <span className="font-mono-data text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
                              {project.category}
                            </span>
                            <p className="font-display text-xl font-bold text-[var(--text)]">
                              {project.title}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
                        <div className="flex min-w-0 items-baseline gap-4">
                          <span
                            className={`font-mono-data text-xl font-bold tabular-nums transition-colors sm:text-2xl ${
                              isActive
                                ? "text-[var(--accent)]"
                                : "text-[var(--text-muted)] group-hover:text-[var(--accent)]"
                            }`}
                          >
                            {num}
                          </span>

                          <div className="min-w-0">
                            <h3 className="font-display text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
                              <button
                                type="button"
                                onClick={(e) => openCaseStudy(project, e.currentTarget)}
                                className="hm-draw-underline text-left cursor-pointer"
                              >
                                {project.title}
                              </button>
                            </h3>
                            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--text-muted)]">
                              {project.pitch}
                            </p>
                          </div>
                        </div>

                        <div className="font-mono-data flex shrink-0 flex-col items-start gap-1 text-xs text-[var(--text-muted)] sm:items-end">
                          <span className="text-[var(--accent)] uppercase tracking-[0.14em]">
                            {project.category} · {extractYear(project.pushedAt)}
                          </span>
                          <span>
                            {project.primaryLanguage?.name || "TypeScript"} ·{" "}
                            {formatRelativeTime(project.pushedAt)}
                          </span>
                        </div>
                      </div>

                      {/* Direct links row */}
                      <div className="mt-4 flex flex-wrap items-center gap-3 pl-0 sm:pl-11">
                        <button
                          type="button"
                          onClick={(e) => openCaseStudy(project, e.currentTarget)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 font-mono-data text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:border-[var(--accent)] cursor-pointer"
                        >
                          <span>Case Study</span>
                          <ArrowRight className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                        </button>

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onKeyDown={activateAnchorOnSpace}
                            className="inline-flex min-h-[34px] items-center gap-1 font-mono-data text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                          >
                            <span>Live</span>
                            <ExternalLink className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                          </a>
                        )}

                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onKeyDown={activateAnchorOnSpace}
                          className="inline-flex min-h-[34px] items-center gap-1 font-mono-data text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
                        >
                          <span>Repo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* SECONDARY: ORECA CARD GRID */
              <div
                data-testid="projects-grid-view"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2"
              >
                {visibleProjects.map((project, idx) => (
                  <article
                    key={project.id}
                    data-testid={`project-grid-card-${project.id}`}
                    onMouseEnter={() => setInspectedId(project.id)}
                    className="group flex flex-col border border-[var(--border-strong)] bg-[var(--surface)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:border-[var(--accent)]"
                  >
                    <button
                      type="button"
                      onClick={(e) => openCaseStudy(project, e.currentTarget)}
                      className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg)] cursor-pointer text-left"
                    >
                      {project.image && !imgErrors[project.id] ? (
                        <Image
                          src={project.image}
                          alt={`${project.title} showcase`}
                          fill
                          sizes="(max-width: 640px) 100vw, 32vw"
                          referrerPolicy="no-referrer"
                          onError={() => markImageError(project.id)}
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between p-5">
                          <span className="font-mono-data text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
                            {project.category}
                          </span>
                          <p className="font-display text-xl font-bold text-[var(--text)]">
                            {project.title}
                          </p>
                        </div>
                      )}
                    </button>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="font-mono-data flex items-center justify-between text-[11px] uppercase tracking-[0.14em]">
                          <span className="text-[var(--accent)]">
                            {String(idx + 1).padStart(2, "0")} · {project.category}
                          </span>
                          <span className="text-[var(--text-muted)]">
                            {extractYear(project.pushedAt)}
                          </span>
                        </div>

                        <h3 className="font-display mt-2 text-xl font-bold text-[var(--text)]">
                          <button
                            type="button"
                            onClick={(e) => openCaseStudy(project, e.currentTarget)}
                            className="text-left hover:text-[var(--accent)] cursor-pointer"
                          >
                            {project.title}
                          </button>
                        </h3>

                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                          {project.pitch}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono-data text-[11px] uppercase tracking-[0.12em]">
                        <div className="flex items-center gap-3">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--accent)]"
                            >
                              <span>Live</span>
                              <ExternalLink className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                            </a>
                          )}
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                          >
                            <span>Repo</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => openCaseStudy(project, e.currentTarget)}
                          aria-label={`Open ${project.title} case study`}
                          className="inline-flex items-center gap-1 text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-1 cursor-pointer"
                        >
                          <span>Inspect</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right 5 cols: Sticky Repository Workbench Inspector (Desktop) */}
          <aside
            data-testid="projects-inspector-column"
            className="hidden min-w-0 lg:col-span-5 lg:block"
            aria-label="Repository workbench inspector"
          >
            <div className="sticky top-[calc(var(--nav-height)+24px)] border border-[var(--border-strong)] bg-[var(--surface)] p-6">
              {activePreview ? (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activePreview.id}
                    data-testid="project-hover-preview"
                    data-inspected-repo={activePreview.repoName}
                    initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: reducedMotion ? 0 : 0.22, ease: EDITORIAL_EASE }}
                    className="space-y-5"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3.5">
                      <div className="min-w-0">
                        <p className="font-mono-data text-[11px] uppercase tracking-[var(--tracking-mono)] text-[var(--accent)]">
                          WORKBENCH INSPECTOR · {activePreview.category}
                        </p>
                        <h3 className="font-display mt-0.5 truncate text-xl font-bold text-[var(--text)]">
                          {activePreview.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => openCaseStudy(activePreview, e.currentTarget)}
                        className="font-mono-data inline-flex min-h-[34px] shrink-0 items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:border-[var(--accent)] whitespace-nowrap cursor-pointer"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Crisp 4:3 Preview */}
                    <ProjectLivePreviewFrame
                      key={activePreview.id}
                      project={activePreview}
                      allowIframe={false}
                      imageFailed={Boolean(imgErrors[activePreview.id])}
                      onImageError={markImageError}
                      testIdPrefix="hover-preview"
                    />

                    {/* Language Split */}
                    <LanguageBar project={activePreview} reducedMotion={reducedMotion} />

                    {/* Latest Commit + 7-Day Sparkline */}
                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
                      <div className="min-w-0">
                        <p className="font-mono-data text-[11px] uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                          Latest commit · {formatRelativeTime(activePreview.latestCommitDate)}
                        </p>
                        <p className="mt-1 truncate text-sm text-[var(--text)]">
                          {activePreview.latestCommitMessage || "Repository initialized"}
                        </p>
                      </div>
                      <div className="shrink-0">
                        <CommitSparkline
                          key={`spark-${activePreview.id}`}
                          counts={activePreview.weeklyCommitCounts}
                          reducedMotion={reducedMotion}
                        />
                      </div>
                    </div>

                    {/* README Excerpt */}
                    {sanitizeReadmeExcerpt(activePreview.readmeExcerpt) && (
                      <div className="border-t border-[var(--border)] pt-4">
                        <p className="font-mono-data mb-1.5 text-[11px] uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                          README Excerpt
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                          {sanitizeReadmeExcerpt(activePreview.readmeExcerpt)}
                        </p>
                      </div>
                    )}

                    {/* Direct Links */}
                    <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                      <a
                        href={activePreview.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onKeyDown={activateAnchorOnSpace}
                        className="group font-mono-data inline-flex items-center gap-1 text-xs uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
                      >
                        <span>View Source</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </a>
                      {activePreview.liveUrl && (
                        <a
                          href={activePreview.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onKeyDown={activateAnchorOnSpace}
                          className="hm-draw-underline inline-flex items-center gap-1.5 font-mono-data text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text)]"
                        >
                          <span>Live Site</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
                  <Code2 className="mb-3 h-7 w-7 text-[var(--accent)]" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold text-[var(--text)]">
                    No repositories in this view
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Contextual Transition Case Study Drawer (Esc, backdrop click, focus trap) */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-[var(--z-drawer)] flex justify-end">
            <motion.div
              aria-hidden="true"
              data-testid="case-study-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.24 }}
              onClick={closeCaseStudy}
              className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
            />

            <motion.div
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedProject.title} case study`}
              data-testid="case-study-drawer"
              initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 40 }}
              transition={{ duration: reducedMotion ? 0 : 0.34, ease: EDITORIAL_EASE }}
              style={{ backgroundColor: "var(--bg)" }}
              className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[var(--border-strong)] p-6 shadow-2xl sm:p-8"
            >
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
                <div>
                  <p className="font-mono-data text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                    CASE STUDY · {selectedProject.category} · {extractYear(selectedProject.pushedAt)}
                  </p>
                  <h3 className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[var(--text)]">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  ref={drawerCloseRef}
                  type="button"
                  data-testid="case-study-close"
                  onClick={closeCaseStudy}
                  aria-label="Close case study"
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 font-mono-data text-xs uppercase tracking-[0.14em] text-[var(--text)] transition-colors hover:border-[var(--accent)] cursor-pointer"
                >
                  <span>Close</span>
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Hero Preview */}
              <div className="mt-6">
                <ProjectLivePreviewFrame
                  project={selectedProject}
                  allowIframe={false}
                  imageFailed={Boolean(imgErrors[selectedProject.id])}
                  onImageError={markImageError}
                  testIdPrefix="drawer-preview"
                />
              </div>

              {/* Mono Meta Row */}
              <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[var(--border)] py-4 sm:grid-cols-3">
                <div>
                  <dt className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Role
                  </dt>
                  <dd className="mt-1 text-xs font-semibold text-[var(--text)]">
                    {selectedProject.role}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Primary Stack
                  </dt>
                  <dd className="font-mono-data mt-1 text-xs text-[var(--text)]">
                    {selectedProject.techStack.slice(0, 3).join(" · ") ||
                      selectedProject.primaryLanguage?.name ||
                      "TypeScript"}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Last Push
                  </dt>
                  <dd className="font-mono-data mt-1 text-xs text-[var(--text)] tabular-nums">
                    {formatRelativeTime(selectedProject.pushedAt)}
                  </dd>
                </div>
              </dl>

              {/* Engineering Narrative */}
              <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--text)]">
                <p className="text-base font-medium text-[var(--text)]">{selectedProject.pitch}</p>

                {selectedProject.problemStatement && (
                  <div>
                    <h4 className="font-mono-data text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                      Problem Statement
                    </h4>
                    <p className="mt-1.5 text-[var(--text-muted)]">
                      {selectedProject.problemStatement}
                    </p>
                  </div>
                )}

                {selectedProject.solutionArchitecture && (
                  <div>
                    <h4 className="font-mono-data text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                      Solution Architecture
                    </h4>
                    <p className="mt-1.5 text-[var(--text-muted)]">
                      {selectedProject.solutionArchitecture}
                    </p>
                  </div>
                )}

                {selectedProject.individualContribution && (
                  <div>
                    <h4 className="font-mono-data text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                      Individual Contribution
                    </h4>
                    <p className="mt-1.5 text-[var(--text-muted)]">
                      {selectedProject.individualContribution}
                    </p>
                  </div>
                )}

                {selectedProject.techStack.length > 0 && (
                  <div>
                    <h4 className="font-mono-data text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                      Full Stack
                    </h4>
                    <p className="font-mono-data mt-1.5 text-xs text-[var(--text)]">
                      {selectedProject.techStack.join(" · ")}
                    </p>
                  </div>
                )}
              </div>

              {/* Language Bar & Sparkline */}
              <div className="mt-6 space-y-4 border-t border-[var(--border)] pt-5">
                <LanguageBar project={selectedProject} reducedMotion={reducedMotion} />
                <div className="flex items-center justify-between gap-4 border border-[var(--border)] bg-[var(--surface)] p-3.5">
                  <div className="min-w-0">
                    <p className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                      Latest commit · {formatRelativeTime(selectedProject.latestCommitDate)}
                    </p>
                    <p className="mt-1 truncate text-xs text-[var(--text)]">
                      {selectedProject.latestCommitMessage || "Repository initialized"}
                    </p>
                  </div>
                  <CommitSparkline
                    counts={selectedProject.weeklyCommitCounts}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hm-btn-sheen inline-flex min-h-[44px] items-center gap-2 bg-[var(--accent)] px-5 py-2.5 font-mono-data text-xs font-bold uppercase tracking-[0.14em] text-[var(--on-accent)] transition-opacity hover:opacity-95"
                  >
                    <span>Visit Live Site</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={selectedProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                >
                  <span>View Source on GitHub</span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
