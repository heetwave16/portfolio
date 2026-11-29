"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function useReducedMotionFlag(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const urlOff = new URLSearchParams(window.location.search).get("motion") === "off";
    const sync = () => setReduced(mq.matches || urlOff);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return reduced;
}

interface WordRevealProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  style?: React.CSSProperties;
  accentWords?: string[];
  triggerOnMount?: boolean;
  delayOffset?: number;
  stagger?: number;
}

export function WordReveal({
  text,
  as = "h2",
  className = "",
  style,
  accentWords = [],
  triggerOnMount = false,
  delayOffset = 0,
  stagger = 0.06,
}: WordRevealProps) {
  const containerRef = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const inView = useInView(containerRef, { once: true, amount: "some" });
  const reduced = useReducedMotionFlag();
  const words = text.split(/\s+/).filter(Boolean);
  const accentSet = new Set(accentWords.map((w) => w.toLowerCase()));
  const Tag = as;
  const shouldShow = triggerOnMount || inView;

  return (
    <Tag ref={containerRef} className={className} style={style}>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,:;!?—–]+$/g, "").toLowerCase();
        const isAccent = accentSet.has(clean);

        if (reduced) {
          return (
            <span key={`${word}-${idx}`} className="inline-block mr-[0.26em] last:mr-0">
              <span className={isAccent ? "text-[var(--accent)]" : undefined}>{word}</span>
            </span>
          );
        }

        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-top mr-[0.26em] last:mr-0 pb-[0.06em]"
          >
            <motion.span
              initial={{ y: "100%", opacity: 0 }}
              animate={shouldShow ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
              transition={{
                duration: 0.6,
                delay: delayOffset + idx * stagger,
                ease: EDITORIAL_EASE,
              }}
              className={`inline-block ${isAccent ? "text-[var(--accent)]" : ""}`}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

interface SantalarchHeadingProps {
  eyebrow: string;
  title: string;
  className?: string;
  showRule?: boolean;
}

export function SantalarchHeading({
  eyebrow,
  title,
  className = "",
  showRule = true,
}: SantalarchHeadingProps) {
  const reduced = useReducedMotionFlag();

  return (
    <div className={className}>
      <span className="font-mono-data text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
        {eyebrow}
      </span>
      <motion.h2
        initial={reduced ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
        className="mt-3 font-display font-extrabold leading-[0.98] tracking-[-0.03em] text-[var(--text)]"
        style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)" }}
      >
        {title}
      </motion.h2>
      {showRule && (
        <motion.div
          aria-hidden="true"
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, delay: 0.1, ease: EDITORIAL_EASE }}
          className="mt-5 h-px w-full origin-left bg-[var(--border)]"
        />
      )}
    </div>
  );
}
