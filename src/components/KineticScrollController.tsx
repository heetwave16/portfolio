"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  computeCurtainProgress,
  shouldEnableScrollPhysics,
  stepVirtualScrollVelocity,
  type CurtainVariant,
} from "@/src/lib/kinetic-physics";

interface CurtainNode {
  element: HTMLElement;
  variant: CurtainVariant;
  media: HTMLElement | null;
  lastClip: string;
  lastScale: string;
}

interface HeadingNode {
  element: HTMLElement;
  isActive: boolean;
}

function resetRootKineticVars() {
  const root = document.documentElement;
  root.classList.remove("is-kinetic-scrolling");
  const rootStyle = root.style;
  rootStyle.setProperty("--kinetic-skew", "0deg");
  rootStyle.setProperty("--kinetic-speed", "0");
  rootStyle.setProperty("--kinetic-rgb", "0px");
  rootStyle.setProperty("--kinetic-rgb-opacity", "0");
  rootStyle.setProperty("--kinetic-wght", "700");
  rootStyle.setProperty("--kinetic-scale-y", "1");
}

function resetAllNodes() {
  document.querySelectorAll<HTMLElement>("[data-kinetic-curtain]").forEach((element) => {
    element.style.clipPath = "";
    const media = element.querySelector<HTMLElement>("[data-kinetic-curtain-media]");
    if (media) {
      media.style.transform = "";
    }
  });
  document.querySelectorAll<HTMLElement>("[data-kinetic-heading]").forEach((element) => {
    delete element.dataset.kineticActive;
  });
}

export default function KineticScrollController() {
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    const enabled = shouldEnableScrollPhysics(reducedMotion);
    if (!enabled) {
      resetRootKineticVars();
      resetAllNodes();
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let virtualScrollY = window.scrollY;
    let curtains: CurtainNode[] = [];
    let headings: HeadingNode[] = [];
    let wasScrolling = false;

    let prevSkew = "";
    let prevSpeed = "";
    let prevRgb = "";
    let prevRgbOpacity = "";
    let prevWght = "";
    let prevScaleY = "";

    const collectNodes = () => {
      const nextCurtains: CurtainNode[] = [];
      document.querySelectorAll<HTMLElement>("[data-kinetic-curtain]").forEach((element) => {
        const rawVariant = element.dataset.kineticCurtain;
        const variant: CurtainVariant = rawVariant === "card" ? "card" : "media";
        nextCurtains.push({
          element,
          variant,
          media:
            variant === "media"
              ? element.querySelector<HTMLElement>("[data-kinetic-curtain-media]")
              : null,
          lastClip: "",
          lastScale: "",
        });
      });
      curtains = nextCurtains;

      const nextHeadings: HeadingNode[] = [];
      document.querySelectorAll<HTMLElement>("[data-kinetic-heading]").forEach((element) => {
        nextHeadings.push({
          element,
          isActive: element.dataset.kineticActive === "true",
        });
      });
      headings = nextHeadings;
    };

    const tick = (now: number) => {
      rafId = 0;

      // 1. Read phase (batched before any style writes)
      const dtSec = Math.max(0.001, (now - lastTime) / 1000);
      lastTime = now;

      const actualScrollY = window.scrollY;
      const vh = window.innerHeight;
      const curtainRects = curtains.map((node) => node.element.getBoundingClientRect());
      const headingRects = headings.map((node) => node.element.getBoundingClientRect());

      // 2. Compute phase (C1-continuous virtual scroll velocity)
      const step = stepVirtualScrollVelocity(actualScrollY, virtualScrollY, dtSec);
      virtualScrollY = step.virtualScrollY;
      const { distortion } = step;
      const isScrolling = !distortion.isSettled;

      const curtainStates = curtainRects.map((rect, idx) =>
        computeCurtainProgress(rect.top, rect.height, vh, curtains[idx].variant)
      );

      // 3. Write phase
      const root = document.documentElement;
      if (isScrolling !== wasScrolling) {
        root.classList.toggle("is-kinetic-scrolling", isScrolling);
        wasScrolling = isScrolling;
      }

      const rootStyle = root.style;
      const nextSkew = `${distortion.skewDeg}deg`;
      const nextSpeed = String(Number(distortion.speedNorm.toFixed(3)));
      const nextRgb = `${distortion.chromaticOffsetPx}px`;
      const nextRgbOpacity = String(distortion.chromaticOpacity);
      const nextWght = String(distortion.headingWeight);
      const nextScaleY = String(distortion.headingScaleY);

      if (nextSkew !== prevSkew) {
        rootStyle.setProperty("--kinetic-skew", nextSkew);
        prevSkew = nextSkew;
      }
      if (nextSpeed !== prevSpeed) {
        rootStyle.setProperty("--kinetic-speed", nextSpeed);
        prevSpeed = nextSpeed;
      }
      if (nextRgb !== prevRgb) {
        rootStyle.setProperty("--kinetic-rgb", nextRgb);
        prevRgb = nextRgb;
      }
      if (nextRgbOpacity !== prevRgbOpacity) {
        rootStyle.setProperty("--kinetic-rgb-opacity", nextRgbOpacity);
        prevRgbOpacity = nextRgbOpacity;
      }
      if (nextWght !== prevWght) {
        rootStyle.setProperty("--kinetic-wght", nextWght);
        prevWght = nextWght;
      }
      if (nextScaleY !== prevScaleY) {
        rootStyle.setProperty("--kinetic-scale-y", nextScaleY);
        prevScaleY = nextScaleY;
      }

      // Only activate variable-axis updates on headings near/in viewport
      for (let i = 0; i < headings.length; i += 1) {
        const node = headings[i];
        const rect = headingRects[i];
        const inRange = isScrolling && rect.bottom >= -120 && rect.top <= vh + 120;
        if (inRange !== node.isActive) {
          if (inRange) {
            node.element.dataset.kineticActive = "true";
          } else {
            delete node.element.dataset.kineticActive;
          }
          node.isActive = inRange;
        }
      }

      for (let i = 0; i < curtains.length; i += 1) {
        const node = curtains[i];
        const state = curtainStates[i];
        const targetClip = state.clipPath === "none" ? "" : state.clipPath;

        if (targetClip !== node.lastClip) {
          node.element.style.clipPath = targetClip;
          node.lastClip = targetClip;
        }

        if (node.media) {
          const targetScale =
            state.imageScale === 1
              ? ""
              : `translate3d(0, 0, 0) scale(${state.imageScale})`;
          if (targetScale !== node.lastScale) {
            node.media.style.transform = targetScale;
            node.lastScale = targetScale;
          }
        }
      }

      if (isScrolling) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    collectNodes();
    scheduleTick();

    const mountRaf = requestAnimationFrame(() => {
      collectNodes();
      scheduleTick();
    });

    window.addEventListener("scroll", scheduleTick, { passive: true });
    window.addEventListener("resize", scheduleTick, { passive: true });

    return () => {
      cancelAnimationFrame(mountRaf);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleTick);
      window.removeEventListener("resize", scheduleTick);
      resetRootKineticVars();
      resetAllNodes();
    };
  }, [reducedMotion, pathname]);

  return null;
}
