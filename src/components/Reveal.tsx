"use client";

import React, { useLayoutEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "article";
}

/**
 * Reveals content once, on first view. Content is always rendered visible on
 * the server and stays visible if JavaScript never loads — only elements that
 * start below the fold are hidden, and only after mount.
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) return;

    setState("hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setState("shown");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -60px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const style: React.CSSProperties | undefined =
    state === "hidden"
      ? { opacity: 0, transform: "translate3d(0, 14px, 0) scale(0.992)" }
      : state === "shown"
        ? {
            opacity: 1,
            transform: "translate3d(0, 0, 0) scale(1)",
            transition: `opacity 540ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, transform 540ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}s`,
          }
        : undefined;

  const Tag = as as "div";

  return React.createElement(
    Tag,
    { ref: ref as React.RefObject<HTMLDivElement>, className, style },
    children
  );
}
