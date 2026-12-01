"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ANCHOR_OFFSET_PX,
  LENIS_LERP,
  registerMotionPlugins,
} from "@/src/lib/motion";

/**
 * Lenis smooth scrolling (lerp 0.095) synced to the GSAP ticker, plus
 * hash-anchor interception so in-page navigation stays smooth. Disabled
 * entirely under prefers-reduced-motion (native scrolling, no smoothing).
 */
export default function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    registerMotionPlugins();

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) {
      const onLoad = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoad);
      return () => window.removeEventListener("load", onLoad);
    }

    const lenis = new Lenis({ lerp: LENIS_LERP, smoothWheel: true });
    lenisRef.current = lenis;

    // Sync Lenis into the GSAP ticker so ScrollTrigger stays frame-accurate.
    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    // In-page hash anchors: update the URL and smooth-scroll with nav offset.
    const lastPushedHashRef = { current: window.location.hash };

    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest?.(
        "a[href^='#']"
      );
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      event.preventDefault();
      const target = document.querySelector(
        href
      ) as HTMLElement | null;
      lastPushedHashRef.current = href;
      window.history.pushState(null, "", href);
      if (target) {
        lenis.scrollTo(target, { offset: ANCHOR_OFFSET_PX });
      } else {
        lenis.scrollTo(0, { offset: 0 });
      }
    };

    const onHashChange = () => {
      if (lastPushedHashRef.current === window.location.hash) return;
      lastPushedHashRef.current = window.location.hash;
      const target = window.location.hash
        ? (document.querySelector(window.location.hash) as HTMLElement | null)
        : null;
      if (target) {
        lenis.scrollTo(target, { offset: ANCHOR_OFFSET_PX });
      } else {
        lenis.scrollTo(0, { offset: 0 });
      }
    };

    window.addEventListener("click", onAnchorClick, true);
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("click", onAnchorClick, true);
      window.removeEventListener("hashchange", onHashChange);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Route changes: sync Lenis to the top (or the hash target), then refresh
  // ScrollTrigger for the freshly mounted page. Back/forward both fire this.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    lenis.scrollTo(0, { immediate: true });
    requestAnimationFrame(() => {
      const target = window.location.hash
        ? (document.querySelector(window.location.hash) as HTMLElement | null)
        : null;
      if (target) {
        lenis.scrollTo(target, { offset: ANCHOR_OFFSET_PX });
      }
      ScrollTrigger.refresh();
    });
  }, [pathname]);

  return null;
}
