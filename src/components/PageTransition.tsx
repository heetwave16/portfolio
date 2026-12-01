"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import {
  EASE_OUT,
  PAGE_TRANSITION_DURATION_S,
  registerMotionPlugins,
} from "@/src/lib/motion";

/**
 * Route-level page transition. On every pathname change (including browser
 * back/forward) the new page fades + rises in over 0.6s — total well under
 * the 1.1s ceiling. The URL itself is owned by the Next.js router, so links
 * change it and the back button keeps working. Transform/opacity only;
 * skipped entirely under prefers-reduced-motion (instant final state).
 */
export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const isFirstRun = useRef(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // No animation on the initial server-rendered load.
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    if (typeof window === "undefined" || typeof gsap === "undefined") return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) return;

    registerMotionPlugins();

    const tween = gsap.fromTo(
      element,
      { autoAlpha: 0, y: 10 },
      {
        autoAlpha: 1,
        y: 0,
        duration: PAGE_TRANSITION_DURATION_S,
        ease: EASE_OUT,
      }
    );

    return () => {
      tween.kill();
    };
  }, [pathname]);

  return <div ref={ref}>{children}</div>;
}
