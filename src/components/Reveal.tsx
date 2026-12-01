"use client";

import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import {
  EASE_OUT,
  REVEAL_DURATION_S,
  REVEAL_TRIGGER_TOP,
  REVEAL_Y_START_PX,
  registerMotionPlugins,
} from "@/src/lib/motion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Accepted for call-site compatibility; stagger and delays are intentionally disabled. */
  delay?: number;
  as?: "div" | "li" | "article";
}

/**
 * GSAP ScrollTrigger reveal: fires once when the element top reaches 85% of
 * the viewport, animating autoAlpha 0 -> 1 and y 32px -> 0 over 0.7s with the
 * single locked easing. Transform/opacity only. Content renders visible on SSR
 * and stays visible if JavaScript is disabled or reduced motion is preferred.
 */
export default function Reveal({
  children,
  className,
  as = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof window === "undefined" || typeof gsap === "undefined") {
      element.classList.remove("reveal-pending");
      return;
    }

    const reducedQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (reducedQuery?.matches) {
      element.classList.remove("reveal-pending");
      return;
    }

    registerMotionPlugins();

    // Already past the trigger line on load: reveal immediately, no ScrollTrigger.
    const inViewNow =
      element.getBoundingClientRect().top <
      window.innerHeight * REVEAL_TRIGGER_TOP;

    if (inViewNow) {
      gsap.fromTo(
        element,
        { autoAlpha: 0, y: REVEAL_Y_START_PX },
        {
          autoAlpha: 1,
          y: 0,
          duration: REVEAL_DURATION_S,
          ease: EASE_OUT,
        }
      );
      return;
    }

    element.classList.add("reveal-pending");

    const tween = gsap.fromTo(
      element,
      { autoAlpha: 0, y: REVEAL_Y_START_PX },
      {
        autoAlpha: 1,
        y: 0,
        duration: REVEAL_DURATION_S,
        ease: EASE_OUT,
        scrollTrigger: {
          trigger: element,
          start: `top ${Math.round(REVEAL_TRIGGER_TOP * 100)}%`,
          once: true,
        },
      }
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      element.classList.remove("reveal-pending");
    };
  }, [className]);

  const Tag = as as "div";
  const mergedClassName = ["reveal", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return React.createElement(
    Tag,
    { ref: ref as React.RefObject<HTMLDivElement>, className: mergedClassName },
    children
  );
}
