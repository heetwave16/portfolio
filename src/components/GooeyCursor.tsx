"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  clamp,
  computeCursorTargetFrame,
  damp,
  shouldEnableKineticCursor,
  type CursorTargetMode,
} from "@/src/lib/kinetic-physics";

const TRAIL_COUNT = 5;
const TRAIL_RADII = [9.5, 8.2, 7.0, 5.8, 4.6] as const;
const TRAIL_STIFFNESS = [20, 16, 13, 10.5, 8.5] as const;

const MAGNET_SELECTOR =
  'button:not(:disabled), .btn, .btn-icon, .btn-split, .filter-pill, [data-cursor="magnet"]';
const WRAP_SELECTOR =
  'a, summary, .chip, [role="button"], [data-cursor="wrap"]';

function parseBorderRadius(el: HTMLElement): number {
  const raw = window.getComputedStyle(el).borderTopLeftRadius;
  const parsed = Number.parseFloat(raw);
  if (Number.isNaN(parsed)) return 10;
  return Math.min(9999, Math.max(4, parsed));
}

function isOversizedCardTarget(el: HTMLElement): boolean {
  if (el.dataset.cursor === "magnet" || el.dataset.cursor === "wrap") {
    return false;
  }
  if (
    el.classList.contains("card") ||
    el.classList.contains("card-interactive")
  ) {
    return true;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 360 || rect.height > 88;
}

function resolveInteractiveTarget(
  target: EventTarget | null
): { element: HTMLElement; mode: CursorTargetMode } | null {
  if (!(target instanceof Element)) return null;
  if (target.closest('[data-cursor="default"]')) {
    return null;
  }
  const magnet = target.closest<HTMLElement>(MAGNET_SELECTOR);
  if (magnet) {
    return { element: magnet, mode: "magnet" };
  }
  const wrap = target.closest<HTMLElement>(WRAP_SELECTOR);
  if (wrap && !isOversizedCardTarget(wrap)) {
    return { element: wrap, mode: "wrap" };
  }
  return null;
}

export default function GooeyCursor() {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  const headRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const fineMq = window.matchMedia("(pointer: fine)");
    const hoverMq = window.matchMedia("(hover: hover)");
    let touchDetected = false;

    const evaluate = () => {
      setEnabled(
        shouldEnableKineticCursor({
          pointerFine: fineMq.matches,
          hoverCapable: hoverMq.matches,
          reducedMotion,
          touchActive: touchDetected,
        })
      );
    };

    const onTouch = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        touchDetected = true;
        evaluate();
      } else if (event.pointerType === "mouse") {
        touchDetected = false;
        evaluate();
      }
    };

    evaluate();
    fineMq.addEventListener("change", evaluate);
    hoverMq.addEventListener("change", evaluate);
    window.addEventListener("pointerdown", onTouch, { passive: true });

    return () => {
      fineMq.removeEventListener("change", evaluate);
      hoverMq.removeEventListener("change", evaluate);
      window.removeEventListener("pointerdown", onTouch);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove("has-gooey-cursor");
      return;
    }

    root.classList.add("has-gooey-cursor");

    let rafId = 0;
    let visible = false;
    let pressed = false;
    let lastTime = performance.now();

    let pointerX = -200;
    let pointerY = -200;
    let headX = -200;
    let headY = -200;
    let headW = 20;
    let headH = 20;
    let headRadius = 9999;

    let magnetEl: HTMLElement | null = null;
    let magnetCurrentX = 0;
    let magnetCurrentY = 0;
    let hoveredEl: HTMLElement | null = null;
    let hoveredMode: CursorTargetMode = "default";
    let hoveredRadius = 12;

    const trail = Array.from({ length: TRAIL_COUNT }, () => ({
      x: -200,
      y: -200,
    }));

    const clearMagnetElement = (el: HTMLElement | null) => {
      if (el) {
        el.style.transform = "";
      }
      magnetCurrentX = 0;
      magnetCurrentY = 0;
    };

    const setVisibility = (nextVisible: boolean) => {
      visible = nextVisible;
      const opacity = nextVisible ? "1" : "0";
      if (headRef.current) headRef.current.style.opacity = opacity;
      if (ringRef.current) ringRef.current.style.opacity = opacity;
      if (dotRef.current) dotRef.current.style.opacity = opacity;
      for (const node of trailRefs.current) {
        if (node) node.style.opacity = nextVisible ? "0.92" : "0";
      }
    };

    const applyTarget = (resolved: { element: HTMLElement; mode: CursorTargetMode } | null) => {
      if (resolved) {
        if (resolved.element !== hoveredEl) {
          if (magnetEl && magnetEl !== resolved.element) {
            clearMagnetElement(magnetEl);
          }
          hoveredEl = resolved.element;
          hoveredMode = resolved.mode;
          hoveredRadius = parseBorderRadius(resolved.element);
          magnetEl = resolved.mode === "magnet" ? resolved.element : null;
        }
      } else if (hoveredEl) {
        clearMagnetElement(magnetEl);
        hoveredEl = null;
        magnetEl = null;
        hoveredMode = "default";
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dtSec = Math.max(0.001, (now - lastTime) / 1000);
      lastTime = now;

      let rect: DOMRect | null = null;
      if (hoveredEl && hoveredEl.isConnected) {
        rect = hoveredEl.getBoundingClientRect();
      } else if (hoveredEl) {
        clearMagnetElement(magnetEl);
        hoveredEl = null;
        magnetEl = null;
        hoveredMode = "default";
      }

      const targetFrame = computeCursorTargetFrame(
        pointerX,
        pointerY,
        hoveredMode,
        rect,
        hoveredRadius
      );

      const prevHeadX = headX;
      const prevHeadY = headY;

      headX = damp(headX, targetFrame.targetX, 26, dtSec);
      headY = damp(headY, targetFrame.targetY, 26, dtSec);
      headW = damp(headW, targetFrame.width, 18, dtSec);
      headH = damp(headH, targetFrame.height, 18, dtSec);
      headRadius = damp(headRadius, targetFrame.borderRadius, 18, dtSec);

      const dx = headX - prevHeadX;
      const dy = headY - prevHeadY;
      const speed = Math.hypot(dx, dy) / dtSec;
      const stretch = hoveredMode === "default" ? clamp(speed / 1900, 0, 0.42) : 0;
      const angleDeg =
        hoveredMode === "default" && speed > 40
          ? (Math.atan2(dy, dx) * 180) / Math.PI
          : 0;
      const pressScale = pressed ? 0.88 : 1;

      if (magnetEl && magnetEl === hoveredEl && hoveredMode === "magnet") {
        magnetCurrentX = damp(magnetCurrentX, targetFrame.magnetX, 16, dtSec);
        magnetCurrentY = damp(magnetCurrentY, targetFrame.magnetY, 16, dtSec);
        magnetEl.style.transform = `translate3d(${magnetCurrentX.toFixed(2)}px, ${magnetCurrentY.toFixed(2)}px, 0)`;
      } else if (magnetEl && magnetEl !== hoveredEl) {
        clearMagnetElement(magnetEl);
        magnetEl = null;
      }

      // Liquid metaball trail chain
      let leadX = headX;
      let leadY = headY;
      let maxTrailDist = 0;
      for (let i = 0; i < TRAIL_COUNT; i += 1) {
        const node = trail[i];
        node.x = damp(node.x, leadX, TRAIL_STIFFNESS[i], dtSec);
        node.y = damp(node.y, leadY, TRAIL_STIFFNESS[i], dtSec);
        const dist = Math.hypot(node.x - leadX, node.y - leadY);
        maxTrailDist = Math.max(maxTrailDist, dist);

        const el = trailRefs.current[i];
        if (el) {
          const r = TRAIL_RADII[i];
          const trailScale =
            hoveredMode === "default"
              ? clamp(0.75 + dist / 40, 0.75, 1.1)
              : 0.4;
          el.style.opacity = visible
            ? hoveredMode === "default"
              ? "0.92"
              : "0"
            : "0";
          el.style.transform = `translate3d(${(node.x - r).toFixed(2)}px, ${(node.y - r).toFixed(2)}px, 0) scale(${trailScale.toFixed(3)})`;
        }
        leadX = node.x;
        leadY = node.y;
      }

      if (headRef.current) {
        const sx = (1 + stretch) * pressScale;
        const sy = (1 - stretch * 0.34) * pressScale;
        headRef.current.style.width = `${headW.toFixed(1)}px`;
        headRef.current.style.height = `${headH.toFixed(1)}px`;
        headRef.current.style.borderRadius = `${headRadius.toFixed(1)}px`;
        headRef.current.style.transform = `translate3d(${(headX - headW / 2).toFixed(2)}px, ${(headY - headH / 2).toFixed(2)}px, 0) rotate(${angleDeg.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
        headRef.current.dataset.mode = hoveredMode;
      }

      if (ringRef.current) {
        ringRef.current.style.width = `${headW.toFixed(1)}px`;
        ringRef.current.style.height = `${headH.toFixed(1)}px`;
        ringRef.current.style.borderRadius = `${headRadius.toFixed(1)}px`;
        ringRef.current.style.transform = `translate3d(${(headX - headW / 2).toFixed(2)}px, ${(headY - headH / 2).toFixed(2)}px, 0) scale(${pressScale.toFixed(3)})`;
        ringRef.current.dataset.mode = hoveredMode;
      }

      if (dotRef.current) {
        const dotScale = hoveredMode === "default" ? pressScale : 0.72 * pressScale;
        dotRef.current.style.transform = `translate3d(${(pointerX - 2.5).toFixed(2)}px, ${(pointerY - 2.5).toFixed(2)}px, 0) scale(${dotScale.toFixed(3)})`;
      }

      const deltaTarget = Math.hypot(
        headX - targetFrame.targetX,
        headY - targetFrame.targetY
      );
      const deltaSize =
        Math.abs(headW - targetFrame.width) +
        Math.abs(headH - targetFrame.height);
      if (deltaTarget > 0.15 || deltaSize > 0.25 || maxTrailDist > 0.3 || pressed) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;

      if (!visible) {
        headX = pointerX;
        headY = pointerY;
        for (const node of trail) {
          node.x = pointerX;
          node.y = pointerY;
        }
        setVisibility(true);
      }

      applyTarget(resolveInteractiveTarget(event.target));
      scheduleTick();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pressed = true;
      scheduleTick();
    };

    const onPointerUp = () => {
      pressed = false;
      scheduleTick();
    };

    const onPointerLeave = () => {
      clearMagnetElement(magnetEl);
      hoveredEl = null;
      magnetEl = null;
      hoveredMode = "default";
      setVisibility(false);
    };

    const onScroll = () => {
      if (!visible) return;
      const underPointer = document.elementFromPoint(pointerX, pointerY);
      applyTarget(resolveInteractiveTarget(underPointer));
      scheduleTick();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearMagnetElement(magnetEl);
      root.classList.remove("has-gooey-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[var(--z-toast)] overflow-hidden select-none"
    >
      {/* Liquid SVG gooey metaball layer */}
      <div
        className="absolute inset-0"
        style={{ filter: "url(#gooey-cursor-filter)" }}
      >
        {TRAIL_RADII.map((radius, idx) => (
          <div
            key={idx}
            ref={(el) => {
              trailRefs.current[idx] = el;
            }}
            className="gooey-trail-node absolute left-0 top-0 rounded-full opacity-0"
            style={{
              width: `${radius * 2}px`,
              height: `${radius * 2}px`,
            }}
          />
        ))}
        <div
          ref={headRef}
          data-mode="default"
          className="gooey-head-blob absolute left-0 top-0 opacity-0"
        />
      </div>

      {/* Crisp outer ring wrapping link boundaries & magnet buttons */}
      <div
        ref={ringRef}
        data-mode="default"
        className="gooey-outer-ring absolute left-0 top-0 opacity-0"
      />

      {/* Precision center point */}
      <div
        ref={dotRef}
        className="gooey-center-dot absolute left-0 top-0 h-[5px] w-[5px] rounded-full opacity-0"
      />
    </div>
  );
}
