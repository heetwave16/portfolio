"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  computeCurtainProgress,
  computeScrollDistortion,
  shouldEnableScrollPhysics,
} from "@/src/lib/kinetic-physics";

interface CurtainNode {
  element: HTMLElement;
  media: HTMLElement | null;
  lastClip: string;
  lastScale: string;
}

function resetRootKineticVars() {
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--kinetic-skew", "0deg");
  rootStyle.setProperty("--kinetic-speed", "0");
  rootStyle.setProperty("--kinetic-rgb", "0px");
  rootStyle.setProperty("--kinetic-rgb-opacity", "0");
  rootStyle.setProperty("--kinetic-wght", "700");
  rootStyle.setProperty("--kinetic-wdth", "100");
}

function resetAllCurtains() {
  const curtains = document.querySelectorAll<HTMLElement>("[data-kinetic-curtain]");
  curtains.forEach((element) => {
    element.style.clipPath = "";
    const media = element.querySelector<HTMLElement>("[data-kinetic-curtain-media]");
    if (media) {
      media.style.transform = "";
    }
  });
}

export default function KineticScrollController() {
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    const enabled = shouldEnableScrollPhysics(reducedMotion);
    if (!enabled) {
      resetRootKineticVars();
      resetAllCurtains();
      return;
    }

    let rafId = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let lastScrollEventTime = 0;
    let smoothedVelocity = 0;
    let curtains: CurtainNode[] = [];

    let prevSkew = "";
    let prevSpeed = "";
    let prevRgb = "";
    let prevRgbOpacity = "";
    let prevWght = "";
    let prevWdth = "";

    const collectCurtains = () => {
      const existing = new Map<HTMLElement, CurtainNode>();
      for (const node of curtains) {
        existing.set(node.element, node);
      }
      const next: CurtainNode[] = [];
      const elements = document.querySelectorAll<HTMLElement>("[data-kinetic-curtain]");
      elements.forEach((element) => {
        const cached = existing.get(element);
        if (cached) {
          next.push(cached);
        } else {
          next.push({
            element,
            media: element.querySelector<HTMLElement>("[data-kinetic-curtain-media]"),
            lastClip: "",
            lastScale: "",
          });
        }
      });
      curtains = next;
    };

    const tick = (now: number) => {
      rafId = 0;

      // 1. Read phase (batched before any style writes)
      const dtSec = Math.max(0.001, (now - lastTime) / 1000);
      lastTime = now;

      const currentY = window.scrollY;
      const vh = window.innerHeight;
      const isActivelyScrolling = now - lastScrollEventTime < 90;
      const rawVelocity = isActivelyScrolling
        ? (currentY - lastScrollY) / dtSec
        : 0;
      lastScrollY = currentY;

      const rects = curtains.map((node) => node.element.getBoundingClientRect());

      // 2. Compute phase
      const distortion = computeScrollDistortion(
        rawVelocity,
        smoothedVelocity,
        dtSec
      );
      smoothedVelocity = distortion.smoothedVelocity;

      const curtainStates = rects.map((rect) =>
        computeCurtainProgress(rect.top, rect.height, vh)
      );

      // 3. Write phase
      const rootStyle = document.documentElement.style;
      const nextSkew = `${distortion.skewDeg}deg`;
      const nextSpeed = String(Number(distortion.speedNorm.toFixed(3)));
      const nextRgb = `${distortion.chromaticOffsetPx}px`;
      const nextRgbOpacity = String(distortion.chromaticOpacity);
      const nextWght = String(distortion.headingWeight);
      const nextWdth = String(distortion.headingWidth);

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
      if (nextWdth !== prevWdth) {
        rootStyle.setProperty("--kinetic-wdth", nextWdth);
        prevWdth = nextWdth;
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

      if (!distortion.isSettled || isActivelyScrolling) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      lastScrollEventTime = performance.now();
      scheduleTick();
    };

    const onResize = () => {
      scheduleTick();
    };

    collectCurtains();
    scheduleTick();

    const observer = new MutationObserver(() => {
      collectCurtains();
      scheduleTick();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resetRootKineticVars();
      resetAllCurtains();
    };
  }, [reducedMotion, pathname]);

  return null;
}
