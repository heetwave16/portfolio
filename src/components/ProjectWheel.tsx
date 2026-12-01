"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

export interface WheelProject {
  id: "hackstack" | "slate" | "snugg";
  name: string;
  label: string;
  meta: string;
  image: string;
  imageAlt: string;
  demoUrl: string | null;
  sourceUrl: string;
}

export const WHEEL_PROJECTS: readonly WheelProject[] = [
  {
    id: "hackstack",
    name: "HackStack",
    label: "HackStack",
    meta: "68/69 commits · 18 merged PRs",
    image: "/img/projects/hackstack.png",
    imageAlt:
      "HackStack Studio interface showing hackathon brief, Zod StudioResult contract, and validation pipeline",
    demoUrl: "https://hack-stack-sooty.vercel.app",
    sourceUrl: "https://github.com/heetwave16/HackStack",
  },
  {
    id: "slate",
    name: "Slate",
    label: "Slate Vision CLI",
    meta: "14 commits · 50+ commands · 39/39 checks",
    image: "/img/projects/slate_vision-cli.png",
    imageAlt:
      "Slate Vision CLI browser POSIX shell paired with a 60 FPS force-directed filesystem graph",
    demoUrl: "https://slatevision-cli.vercel.app",
    sourceUrl: "https://github.com/heetwave16/slate_vision-cli",
  },
  {
    id: "snugg",
    name: "Snugg",
    label: "Snugg",
    meta: "6 commits · TanStack Start + Supabase",
    image: "/img/projects/snugg.png",
    imageAlt:
      "Snugg mobile-first TanStack Start and Supabase PostgreSQL architecture view",
    demoUrl: null,
    sourceUrl: "https://github.com/heetwave16/Snugg",
  },
] as const;

interface FloatingThumbnail {
  id: string;
  src: string;
  positionClass: string;
  depthX: number;
  depthY: number;
}

export const FLOATING_THUMBNAILS: readonly FloatingThumbnail[] = [
  {
    id: "thumb-hackstack",
    src: "/img/projects/hackstack.png",
    positionClass: "top-[-18px] left-[4%] w-[108px]",
    depthX: 0.75,
    depthY: 0.65,
  },
  {
    id: "thumb-slate",
    src: "/img/projects/slate_vision-cli.png",
    positionClass: "top-[-22px] right-[4%] w-[112px]",
    depthX: -0.85,
    depthY: 0.7,
  },
  {
    id: "thumb-wordcanvas",
    src: "/img/projects/wordcanvas3d.png",
    positionClass: "bottom-[42px] left-[2%] w-[104px]",
    depthX: 0.65,
    depthY: -0.8,
  },
  {
    id: "thumb-pygame",
    src: "/img/projects/py_game_vault.png",
    positionClass: "bottom-[38px] right-[3%] w-[108px]",
    depthX: -0.7,
    depthY: -0.75,
  },
  {
    id: "thumb-snugg",
    src: "/img/projects/snugg.png",
    positionClass: "top-[14%] right-[0%] w-[96px]",
    depthX: 1,
    depthY: -0.6,
  },
] as const;

export const DRAG_THRESHOLD_PX = 60;
export const PARALLAX_MAX_PX = 12;

export function clampParallaxOffset(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-PARALLAX_MAX_PX, Math.min(PARALLAX_MAX_PX, value));
}

export type WheelSlot = "focused" | "next" | "prev";

export function getWheelSlot(itemIndex: number, activeIndex: number): WheelSlot {
  const total = WHEEL_PROJECTS.length;
  const diff = (((itemIndex - activeIndex) % total) + total) % total;
  if (diff === 0) return "focused";
  if (diff === 1) return "next";
  return "prev";
}

export default function ProjectWheel() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const gestureRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    pointerId: number | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    pointerId: null,
  });
  const suppressClickRef = useRef(false);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % WHEEL_PROJECTS.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex(
      (prev) => (prev - 1 + WHEEL_PROJECTS.length) % WHEEL_PROJECTS.length
    );
  }, []);

  // Arrow keys advance the wheel when focused or while viewing the hero
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.getElementById("site-menu")) {
        return;
      }

      const insideWheel =
        rootRef.current && target ? rootRef.current.contains(target) : false;
      const heroInView = window.scrollY < window.innerHeight * 0.7;
      if (!insideWheel && !heroInView) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  // Subtle background thumbnail parallax strictly bounded to +-12px on >=768px
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reducedMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMedia = window.matchMedia("(min-width: 768px) and (hover: hover)");
    if (reducedMedia.matches || !desktopMedia.matches) return;

    let rafId = 0;
    const onPointerMove = (event: PointerEvent) => {
      if (!desktopMedia.matches || reducedMedia.matches) return;
      const nx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setParallax({
          x: clampParallaxOffset(nx * PARALLAX_MAX_PX),
          y: clampParallaxOffset(ny * PARALLAX_MAX_PX),
        });
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest("a, button"));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(event.target)) return;
    suppressClickRef.current = false;
    gestureRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!gestureRef.current.active) return;
    const dx = event.clientX - gestureRef.current.startX;
    const dy = event.clientY - gestureRef.current.startY;
    if (Math.hypot(dx, dy) > 12) {
      suppressClickRef.current = true;
    }
  };

  const finishGesture = (clientX: number, clientY: number) => {
    if (!gestureRef.current.active) return;
    const dx = clientX - gestureRef.current.startX;
    const dy = clientY - gestureRef.current.startY;
    gestureRef.current.active = false;

    const isMobileStack =
      typeof window !== "undefined" && window.innerWidth < 768;

    if (isMobileStack) {
      // Mobile <768px vertical swipe stack (plus horizontal swipe support), threshold 60px
      if (Math.abs(dy) >= Math.abs(dx) && Math.abs(dy) >= DRAG_THRESHOLD_PX) {
        suppressClickRef.current = true;
        if (dy < 0) {
          goNext();
        } else {
          goPrev();
        }
        return;
      }
    }

    if (Math.abs(dx) >= DRAG_THRESHOLD_PX) {
      suppressClickRef.current = true;
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    finishGesture(event.clientX, event.clientY);
  };

  const handlePointerCancel = () => {
    gestureRef.current.active = false;
  };

  // Touch fallback for mobile vertical swipe stack (<768px)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(event.target)) return;
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dy) >= DRAG_THRESHOLD_PX && Math.abs(dy) >= Math.abs(dx)) {
      suppressClickRef.current = true;
      if (dy < 0) goNext();
      else goPrev();
    } else if (Math.abs(dx) >= DRAG_THRESHOLD_PX) {
      suppressClickRef.current = true;
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const activeProject = WHEEL_PROJECTS[activeIndex];

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects wheel"
      tabIndex={0}
      className="wheel-root hero-enter-wheel outline-none"
    >
      {/* Max 5 floating background thumbnails — strictly inside right 7/12 backdrop,
          opacity 0.35, parallax +-12px max, never over focused text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden md:block"
      >
        {FLOATING_THUMBNAILS.map((thumb) => {
          const tx = clampParallaxOffset(parallax.x * thumb.depthX);
          const ty = clampParallaxOffset(parallax.y * thumb.depthY);
          return (
            <div
              key={thumb.id}
              className={`absolute aspect-[16/10] overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--surface)] opacity-[0.35] ${thumb.positionClass}`}
              style={{
                transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`,
                transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <Image
                src={thumb.src}
                alt=""
                fill
                sizes="120px"
                className="object-cover"
              />
            </div>
          );
        })}
      </div>

      {/* Wheel / Mobile Vertical Swipe Stage */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          data-cursor="drag"
          className="wheel-stage relative z-10"
        >
        {WHEEL_PROJECTS.map((project, index) => {
          const slot = getWheelSlot(index, activeIndex);
          const isFocused = slot === "focused";

          return (
            <article
              key={project.id}
              data-slot={slot}
              data-project={project.id}
              aria-hidden={!isFocused}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                if (slot === "prev") goPrev();
                else if (slot === "next") goNext();
              }}
              className="wheel-card"
            >
              {/* 16:10 Project Viewport */}
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 767px) 92vw, 580px"
                  draggable={false}
                  className="object-cover object-top wheel-card-image"
                />
              </div>

              {/* Card Footer — ONLY focused card renders Demo + Source */}
              <div className="flex min-h-[43px] flex-1 items-center justify-between gap-3 bg-[var(--surface)] px-4 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="font-mono text-[12px] font-medium text-[var(--accent)]"
                    aria-hidden="true"
                  >
                    $
                  </span>
                  <h2 className="truncate font-body text-[15px] font-medium text-[var(--text)]">
                    {project.label}
                  </h2>
                  <span className="hidden truncate font-mono text-[11px] text-[var(--muted)] sm:inline">
                    · {project.meta}
                  </span>
                </div>

                {isFocused ? (
                  <div className="flex shrink-0 items-center gap-3.5 font-mono text-[12px] font-medium">
                    {project.demoUrl ? (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="play"
                        className="wheel-action-link inline-flex items-center gap-1 text-[var(--accent)]"
                      >
                        <span>Demo</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="text-[11px] font-normal text-[var(--muted)]">
                        Source only
                      </span>
                    )}
                    <a
                      href={project.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="view"
                      className="wheel-action-link inline-flex items-center gap-1 text-[var(--text)]"
                    >
                      <span>Source</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      {/* Prev / Next Controls + Active Project Indicator */}
      <div className="relative z-20 mt-4 flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-2 font-mono text-[12px] text-[var(--muted)]"
          aria-live="polite"
        >
          <span className="text-[var(--text)]">{activeProject.name}</span>
          <span aria-hidden="true">·</span>
          <span>
            {activeIndex + 1}/{WHEEL_PROJECTS.length}
          </span>
          <span className="hidden text-[11px] md:inline">
            · drag or ← →
          </span>
          <span className="text-[11px] md:hidden">
            · swipe stack
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous project"
            className="wheel-control-btn"
          >
            <span aria-hidden="true">←</span>
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next project"
            className="wheel-control-btn"
          >
            <span>Next</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
