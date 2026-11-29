"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const SESSION_KEY = "hm_preloader_seen_v1";
const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Preloader() {
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      params.get("motion") === "off" ||
      params.get("autostart") === "1";

    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }

    if (reduced || seen) {
      return;
    }

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore private browsing storage limits
    }

    const start = performance.now();
    const durationMs = 1150;
    let rafId = 0;
    let mounted = false;

    const tick = (now: number) => {
      if (!mounted) {
        mounted = true;
        setActive(true);
      }
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const dismissTimer = window.setTimeout(() => {
      setProgress(100);
      setActive(false);
    }, 1350);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(dismissTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="hm-preloader"
          data-testid="preloader"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1 }}
          transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
          className="pointer-events-none fixed inset-0 z-[100] flex flex-col overflow-hidden"
        >
          {/* Upper curtain panel */}
          <motion.div
            initial={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="flex flex-1 flex-col justify-end bg-[#210124] px-[var(--space-edge)] pb-6"
          >
            <div className="mx-auto flex w-full max-w-[1440px] items-end justify-between">
              <div>
                <span className="font-mono-data text-[11px] uppercase tracking-[0.22em] text-[#DF2A36]">
                  PORTFOLIO INDEX · PUNE, IN
                </span>
                <div
                  className="mt-2 font-display font-extrabold leading-[0.88] tracking-[-0.04em] text-[#E6EED6]"
                  style={{ fontSize: "clamp(2.6rem, 8.5vw, 6.8rem)" }}
                >
                  HEET <span className="text-[#DF2A36]">MEHTA</span>
                </div>
              </div>
              <span className="font-mono-data text-2xl font-bold tabular-nums text-[#E6EED6] sm:text-4xl">
                {String(progress).padStart(3, "0")}%
              </span>
            </div>
          </motion.div>

          {/* Thin scarlet progress bar on the curtain seam */}
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative h-[2px] w-full bg-[#E6EED6]/15"
          >
            <div
              className="h-full bg-[#DF2A36] transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </motion.div>

          {/* Lower curtain panel (staggered lift) */}
          <motion.div
            initial={{ y: "0%" }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.65, delay: 0.06, ease: EDITORIAL_EASE }}
            className="flex flex-1 flex-col justify-start bg-[#210124] px-[var(--space-edge)] pt-6"
          >
            <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#B3B6B7]">
              <span>1ST-YEAR B.TECH CS (AI/ML)</span>
              <span>INTERNSHIPS · GSOC · HACKATHONS</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
