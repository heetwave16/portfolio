"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, Cpu, Gamepad2, Layers, Star, Terminal } from "lucide-react";
import content from "@/src/content/content.json";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useMotionBisect } from "@/hooks/use-motion-bisect";
import { createBezierEase, getMotionTokens } from "@/src/lib/motion";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import { useLenisScroll } from "./ShellProviders";
import { WordReveal } from "./EditorialReveal";
import type { ProjectCardModel } from "@/src/types/portfolio";

interface WhatIBuildSectionProps {
  onSelectCategory: (category: string) => void;
  projects: ProjectCardModel[];
}

function renderTrackIcon(index: string) {
  const cls = "h-4 w-4 text-[var(--accent)] shrink-0";
  switch (index) {
    case "01":
      return <Cpu className={cls} aria-hidden="true" />;
    case "02":
      return <Terminal className={cls} aria-hidden="true" />;
    case "03":
      return <Layers className={cls} aria-hidden="true" />;
    case "04":
    default:
      return <Gamepad2 className={cls} aria-hidden="true" />;
  }
}

function MiniSparkline({ counts }: { counts: number[] }) {
  const safeCounts = counts.length > 0 ? counts : [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(1, ...safeCounts);
  const w = 88;
  const h = 24;
  const step = w / Math.max(1, safeCounts.length - 1);
  const points = safeCounts
    .map((val, idx) => {
      const x = idx * step;
      const y = h - 3 - (val / max) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="overflow-visible">
      <polyline
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export default function WhatIBuildSection({ onSelectCategory, projects }: WhatIBuildSectionProps) {
  const reducedMotion = useReducedMotion();
  const bisect = useMotionBisect();
  const hoverThumbDisabled = reducedMotion || bisect.hoverThumb;
  const { scrollToAnchor } = useLenisScroll();
  const thumbRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<((val: number) => void) | null>(null);
  const quickYRef = useRef<((val: number) => void) | null>(null);
  const [desktopHoverCapable, setDesktopHoverCapable] = useState(false);
  const [activeIndex, setActiveIndex] = useState<string | null>(null);

  const projectByRepo = useMemo(() => {
    const map = new Map<string, ProjectCardModel>();
    for (const p of projects) {
      map.set(p.repoName.toLowerCase(), p);
    }
    return map;
  }, [projects]);

  useEffect(() => {
    if (hoverThumbDisabled) {
      const id = setTimeout(() => {
        setDesktopHoverCapable(false);
        setActiveIndex(null);
      }, 0);
      return () => clearTimeout(id);
    }

    const updateCapable = () => {
      const isFineDesktop =
        window.matchMedia("(pointer: fine) and (hover: hover)").matches &&
        window.innerWidth >= 1024;
      setDesktopHoverCapable(isFineDesktop);
    };

    updateCapable();
    const handleScroll = () => setActiveIndex((prev) => (prev === null ? prev : null));
    window.addEventListener("resize", updateCapable);
    window.addEventListener("scroll", handleScroll, { passive: true });

    if (thumbRef.current) {
      const tokens = getMotionTokens();
      const snappyEase = createBezierEase(tokens.easeSnappy);
      quickXRef.current = gsap.quickTo(thumbRef.current, "x", {
        duration: tokens.fastSec,
        ease: snappyEase,
      });
      quickYRef.current = gsap.quickTo(thumbRef.current, "y", {
        duration: tokens.fastSec,
        ease: snappyEase,
      });
    }

    return () => {
      window.removeEventListener("resize", updateCapable);
      window.removeEventListener("scroll", handleScroll);
      quickXRef.current = null;
      quickYRef.current = null;
    };
  }, [hoverThumbDisabled]);

  const moveThumbnail = (clientX: number, clientY: number) => {
    if (!desktopHoverCapable || hoverThumbDisabled) return;
    const cardW = 264;
    const cardH = 156;
    const x = Math.min(window.innerWidth - cardW - 20, clientX + 24);
    const y = Math.max(80, Math.min(window.innerHeight - cardH - 20, clientY - cardH / 2));
    quickXRef.current?.(x);
    quickYRef.current?.(y);
  };

  const activeItem = content.whatIBuild.items.find((it) => it.index === activeIndex) || null;
  const activeProject = activeItem
    ? projectByRepo.get(activeItem.repoTarget.toLowerCase()) || null
    : null;

  return (
    <section
      id="what-i-build"
      tabIndex={-1}
      className="relative border-b border-[var(--border)] py-[var(--space-section)] focus:outline-none"
    >
      <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono-data mb-2 text-xs tracking-[var(--tracking-mono)] text-[var(--accent)] uppercase">
            {content.whatIBuild.eyebrow}
          </p>
          <WordReveal
            as="h2"
            text={content.whatIBuild.heading}
            className="font-display font-bold tracking-tight text-[var(--text)]"
            style={{
              fontSize: "var(--text-h2)",
              lineHeight: "var(--leading-tight)",
              textWrap: "balance",
            }}
          />
        </div>

        <div
          className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]"
          onPointerLeave={() => setActiveIndex(null)}
        >
          {content.whatIBuild.items.map((item) => (
            <a
              key={item.index}
              href="#projects"
              data-testid={`what-i-build-row-${item.index}`}
              onClick={(e) => {
                onSelectCategory(item.categoryFilter);
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                scrollToAnchor("#projects", { focusTarget: true, updateHistory: true });
              }}
              onKeyDown={activateAnchorOnSpace}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                const rect = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--spot-x", `${(e.clientX - rect.left).toFixed(1)}px`);
                e.currentTarget.style.setProperty("--spot-y", `${(e.clientY - rect.top).toFixed(1)}px`);
                if (!desktopHoverCapable || hoverThumbDisabled) return;
                setActiveIndex(item.index);
                moveThumbnail(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const rect = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--spot-x", `${(e.clientX - rect.left).toFixed(1)}px`);
                e.currentTarget.style.setProperty("--spot-y", `${(e.clientY - rect.top).toFixed(1)}px`);
                if (!desktopHoverCapable || hoverThumbDisabled) return;
                moveThumbnail(e.clientX, e.clientY);
              }}
              className="group relative grid grid-cols-1 items-center gap-4 overflow-hidden py-7 transition-colors duration-200 hover:bg-[var(--surface)] md:grid-cols-12 md:gap-6 md:px-4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
                style={{
                  background:
                    "radial-gradient(460px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(223, 42, 54, 0.14), rgba(230, 238, 214, 0.04) 42%, transparent 74%)",
                }}
              />

              <span className="font-mono-data relative z-10 inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)] tabular-nums transition-colors duration-200 group-hover:text-[var(--accent)] md:col-span-1">
                <span>{item.index}</span>
                {renderTrackIcon(item.index)}
              </span>

              <h3 className="font-display relative z-10 text-xl font-bold text-[var(--text)] transition-transform duration-200 group-hover:translate-x-2 md:col-span-4">
                {item.title}
              </h3>

              <p className="relative z-10 text-sm text-[var(--text-muted)] transition-colors duration-200 group-hover:text-[var(--text)] md:col-span-5 md:text-base">
                {item.summary}
              </p>

              <div className="relative z-10 flex items-center gap-1.5 font-mono-data text-xs font-medium text-[var(--text)] md:col-span-2 md:justify-end whitespace-nowrap">
                <span className="hm-draw-underline">{item.repoTarget}</span>
                <ArrowUpRight className="h-4 w-4 text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Desktop-only hover-follow thumbnail card */}
      {!hoverThumbDisabled && (
        <div
          ref={thumbRef}
          data-testid="what-i-build-thumbnail"
          aria-hidden="true"
          className={`pointer-events-none fixed top-0 left-0 z-[var(--z-overlay)] hidden w-[264px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)] p-4 shadow-2xl transition-[opacity,transform] duration-200 lg:block ${
            desktopHoverCapable && activeItem ? "scale-100 opacity-100" : "scale-95 opacity-0"
          }`}
        >
          {activeItem && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="font-mono-data">
                  {activeItem.index} · {activeItem.categoryFilter}
                </span>
                {activeProject && (
                  <span className="font-mono-data inline-flex items-center gap-1 tabular-nums">
                    <Star className="h-3 w-3" aria-hidden="true" />
                    {activeProject.stargazerCount}
                  </span>
                )}
              </div>

              <div>
                <p className="font-display text-lg font-semibold text-[var(--text)]">
                  {activeProject?.title || activeItem.repoTarget}
                </p>
                <p className="font-mono-data mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {activeProject?.primaryLanguage?.name || activeItem.repoTarget}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] pt-2.5">
                <span className="font-mono-data text-[10px] uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                  7d activity
                </span>
                <MiniSparkline counts={activeProject?.weeklyCommitCounts || []} />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
