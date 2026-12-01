"use client";

import React, { useEffect, useRef } from "react";
import {
  CURSOR_DOT_PX,
  CURSOR_LAG,
  CURSOR_RING_PX,
  getCursorLabel,
} from "@/src/lib/motion";

/**
 * Custom cursor for desktop (pointer: fine) only.
 * Dot 8px follows the pointer exactly; the 34px ring trails with a 0.2
 * per-frame lag. Over [data-cursor] targets the ring expands into a 72px
 * disc labelled View / Drag / Play. mix-blend-mode: difference, z-index 9999.
 *
 * The elements render inert (opacity 0) and are only activated by the effect
 * on fine-pointer, motion-allowed devices — so SSR, touch devices, and
 * prefers-reduced-motion all keep the native cursor with zero lag.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const fineQuery = window.matchMedia("(pointer: fine)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fineQuery.matches || reducedQuery.matches) return;

    document.documentElement.classList.add("cursor-ready");

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let ringX = pointerX;
    let ringY = pointerY;
    let rafId = 0;
    let visible = false;
    let label: string | null = null;

    const render = () => {
      dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      ringX += (pointerX - ringX) * CURSOR_LAG;
      ringY += (pointerY - ringY) * CURSOR_LAG;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(render);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      if (!visible) {
        visible = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }

      const target = event.target as HTMLElement | null;
      const hit = target?.closest?.("[data-cursor]") as HTMLElement | null;
      const next = getCursorLabel(hit?.getAttribute("data-cursor") ?? null);
      if (next !== label) {
        label = next;
        if (label) {
          ring.setAttribute("data-cursor", label);
        } else {
          ring.removeAttribute("data-cursor");
        }
      }
    };

    const hide = () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    const onPointerLeave = (event: PointerEvent) => {
      if (
        event.relatedTarget === null &&
        event.clientX === 0 &&
        event.clientY === 0
      ) {
        hide();
      }
    };

    const onWindowBlur = () => hide();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onWindowBlur);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onWindowBlur);
      document.documentElement.classList.remove("cursor-ready");
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="cursor-dot"
        style={{ width: CURSOR_DOT_PX, height: CURSOR_DOT_PX }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="cursor-ring"
        style={{ width: CURSOR_RING_PX, height: CURSOR_RING_PX }}
      />
    </>
  );
}
