"use client";

import React, { useLayoutEffect, useRef } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Accepted for call-site compatibility; stagger and delays are intentionally disabled. */
  delay?: number;
  as?: "div" | "li" | "article";
}

/**
 * Reveals content once on first view (opacity 0 -> 1, translateY 8px -> 0,
 * 200ms ease-out, no delay/stagger). Content renders visible on SSR and stays
 * visible if JavaScript is disabled or reduced motion is preferred.
 */
export default function Reveal({
  children,
  className,
  as = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const revealedRef = useRef(false);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || revealedRef.current) return;

    if (typeof IntersectionObserver === "undefined") {
      revealedRef.current = true;
      element.classList.remove("reveal-pending");
      return;
    }

    const reducedQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (reducedQuery?.matches) {
      revealedRef.current = true;
      element.classList.remove("reveal-pending");
      return;
    }

    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      revealedRef.current = true;
      element.classList.remove("reveal-pending");
      return;
    }

    element.classList.add("reveal-pending");

    let observer: IntersectionObserver | null = null;

    const reveal = () => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      element.classList.remove("reveal-pending");
      observer?.disconnect();
      window.removeEventListener("hashchange", checkPosition);
      window.removeEventListener("scrollend", checkPosition);
      reducedQuery?.removeEventListener("change", onReducedChange);
    };

    const checkPosition = () => {
      if (revealedRef.current) return;
      if (element.getBoundingClientRect().top < window.innerHeight) {
        reveal();
      }
    };

    const onReducedChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        reveal();
      }
    };

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            reveal();
            break;
          }
        }
      },
      { threshold: 0 }
    );

    observer.observe(element);
    window.addEventListener("hashchange", checkPosition);
    window.addEventListener("scrollend", checkPosition);
    reducedQuery?.addEventListener("change", onReducedChange);

    return () => {
      observer?.disconnect();
      window.removeEventListener("hashchange", checkPosition);
      window.removeEventListener("scrollend", checkPosition);
      reducedQuery?.removeEventListener("change", onReducedChange);
      element.classList.remove("reveal-pending");
    };
  }, [className]);

  const Tag = as as "div";
  const mergedClassName = ["reveal", className ?? ""].filter(Boolean).join(" ");

  return React.createElement(
    Tag,
    { ref: ref as React.RefObject<HTMLDivElement>, className: mergedClassName },
    children
  );
}
