"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Clock, FileDown } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatIstClock } from "@/src/lib/hero-story";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import { SAI_REPOSITORY } from "@/src/lib/rubric-data";
import type { BioLength } from "@/src/types/portfolio";
import { useLenisScroll, useTheme } from "./ShellProviders";
import { SantalarchHeading } from "./EditorialReveal";

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const PORTFOLIO_INDEX = [
  { num: "01", label: "About Me", href: "#about", detail: "Degree, timeline & process" },
  { num: "02", label: "What I Build", href: "#what-i-build", detail: "AI tools, CLIs, web & games" },
  { num: "03", label: "Skills", href: "#skills", detail: "Stack backed by repo code" },
  { num: "04", label: "S&AI Open Source", href: "#open-source", detail: "S-AI-Projects/awk · 10 PRs" },
  { num: "05", label: "Projects", href: "#projects", detail: "Featured stack & workbench" },
  { num: "06", label: "Contact", href: "#contact", detail: "Email, GitHub & LinkedIn" },
];

export default function AboutSection() {
  const [bioLength, setBioLength] = useState<BioLength>("medium");
  const [istClock, setIstClock] = useState<string>("");
  const reducedMotion = useReducedMotion();
  const { contrastTheme } = useTheme();
  const { scrollToAnchor } = useLenisScroll();
  const paragraphs = content.about.bios[bioLength];

  useEffect(() => {
    const syncClock = () => setIstClock(formatIstClock(new Date()));
    const init = setTimeout(syncClock, 0);
    const id = setInterval(syncClock, 1000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, []);

  return (
    <div className="bg-[var(--bg)]">
      <section
        id="about"
        tabIndex={-1}
        data-theme={contrastTheme}
        data-theme-wipe
        className="relative overflow-x-clip border-t-2 border-t-[var(--accent)] border-b border-b-[var(--border)] bg-[var(--bg)] py-[var(--space-section)] text-[var(--text)] focus:outline-none"
      >
        {/* Single architectural dark→light curtain wipe */}
        <div
          data-theme-wipe-curtain
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[var(--z-overlay)] origin-bottom bg-[var(--inverse-bg)]"
        />

        <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
          {/* Top Editorial Heading + Clock + Bio Switcher */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="font-mono-data mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tracking-[var(--tracking-mono)] text-[var(--text-muted)] uppercase">
                <span>{content.about.eyebrow}</span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span
                  data-testid="pune-live-clock"
                  className="inline-flex items-center gap-1.5 text-[var(--text)] tabular-nums"
                >
                  <Clock className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                  <span>Pune, IN · {istClock || "--:--:-- IST"}</span>
                </span>
              </div>
              <SantalarchHeading
                eyebrow="PUNE, INDIA · NST-ADYPU"
                title={content.about.heading}
                showRule={false}
              />
            </div>

            {/* Bio length switcher (ease-out indicator, zero spring) */}
            <div
              role="group"
              aria-label="Select bio length"
              data-testid="bio-segmented-control"
              className="inline-flex self-start items-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] p-1 lg:self-auto"
            >
              {(["short", "medium", "detailed"] as const).map((len) => {
                const active = bioLength === len;
                return (
                  <button
                    key={len}
                    type="button"
                    data-testid={`bio-tab-${len}`}
                    onClick={() => setBioLength(len)}
                    aria-pressed={active}
                    className={`relative z-0 min-h-[36px] rounded-[var(--radius-sm)] px-3.5 py-1 font-mono-data text-xs font-semibold uppercase tracking-[0.12em] transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                      active
                        ? "text-[var(--inverse-text)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="bio-length-active-pill"
                        transition={{ duration: reducedMotion ? 0 : 0.28, ease: EDITORIAL_EASE }}
                        className="absolute inset-0 -z-10 rounded-[var(--radius-sm)] bg-[var(--inverse-bg)]"
                      />
                    )}
                    <span className="relative z-10">{len}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            aria-hidden="true"
            initial={reducedMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
            className="mt-6 h-px w-full origin-left bg-[var(--border)]"
          />

          {/* 5-col Sticky Portfolio Index + 7-col Editorial Bio */}
          <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left 5 cols: Sticky Portfolio Index */}
            <div className="lg:sticky lg:top-[calc(var(--nav-height)+1.5rem)] lg:col-span-5">
              <div className="border border-[var(--border-strong)] bg-[var(--surface)]">
                <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-3.5 font-mono-data text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  <span>HEET MEHTA · PUNE, IN</span>
                  <span className="text-[var(--accent)]">B.TECH CS (AI/ML)</span>
                </div>
                <div className="p-6">
                  <p className="font-mono-data text-xs uppercase tracking-[var(--tracking-mono)] text-[var(--accent)]">
                    Portfolio Index
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold text-[var(--text)]">
                    Six core sections
                  </h3>

                <nav aria-label="Portfolio sections directory" className="mt-4 divide-y divide-[var(--border)]">
                  {PORTFOLIO_INDEX.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        scrollToAnchor(item.href, { focusTarget: true, updateHistory: true });
                      }}
                      onKeyDown={activateAnchorOnSpace}
                      className="group flex items-baseline justify-between gap-3 py-3 text-sm transition-colors hover:text-[var(--accent)]"
                    >
                      <span className="flex min-w-0 items-baseline gap-2.5">
                        <span className="font-mono-data text-xs font-semibold text-[var(--accent)] tabular-nums">
                          {item.num}
                        </span>
                        <span className="font-semibold text-[var(--text)] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[var(--accent)]">
                          {item.label}
                        </span>
                      </span>
                      <span className="font-mono-data truncate text-[11px] text-[var(--text-muted)]">
                        {item.detail}
                      </span>
                    </a>
                  ))}
                </nav>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
                  <a
                    href={SAI_REPOSITORY.authorPrsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onKeyDown={activateAnchorOnSpace}
                    className="group inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--inverse-bg)] px-4 py-2 font-mono-data text-xs font-semibold text-[var(--inverse-text)] transition-opacity hover:opacity-90"
                  >
                    <span>S&amp;AI PRs (@{SITE_CONFIG.githubUsername})</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </a>
                  <a
                    href={SITE_CONFIG.resumePath}
                    download="Heet-Mehta-Resume.pdf"
                    onKeyDown={activateAnchorOnSpace}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 font-mono-data text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume PDF</span>
                  </a>
                </div>
                </div>
              </div>
            </div>

            {/* Right 7 cols: Bio + Highlights + Journey Timeline */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={bioLength}
                    data-testid="bio-content-body"
                    initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.28,
                      ease: EDITORIAL_EASE,
                    }}
                    className="space-y-4 text-base leading-relaxed text-[var(--text)] sm:text-lg"
                  >
                    {paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Mono Fact Highlights */}
              <dl className="mt-8 grid grid-cols-1 gap-4 border-y border-[var(--border)] py-6 sm:grid-cols-2">
                {content.about.highlights.map((item) => (
                  <div key={item.label}>
                    <dt className="font-mono-data text-xs uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[var(--text)] sm:text-base">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Delta Cafés Journey Timeline */}
              <div className="mt-10" data-testid="about-timeline">
                <div className="mb-5 flex items-baseline justify-between gap-4">
                  <span className="font-mono-data text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                    JOURNEY TIMELINE
                  </span>
                  <span className="font-mono-data text-xs text-[var(--text-muted)]">
                    2025 – PRESENT
                  </span>
                </div>

                <ol className="relative space-y-6 border-l border-[var(--border-strong)] pl-6">
                  {content.about.timeline.map((entry) => (
                    <li key={`${entry.date}-${entry.title}`} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-[var(--accent)]"
                      />
                      <p className="font-mono-data text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                        {entry.date}
                      </p>
                      <h3 className="font-display mt-1 text-lg font-bold text-[var(--text)]">
                        {entry.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">
                        {entry.summary}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* DOVV Studio 3-Step "How I Work" Process */}
          <div className="mt-16 border-t border-[var(--border)] pt-12" data-testid="about-process">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono-data text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                  PROCESS · HOW I WORK
                </span>
                <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
                  Three steps from problem statement to shipped repo.
                </h3>
              </div>
              <span className="font-mono-data text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                01 → 02 → 03
              </span>
            </div>

            <div className="relative mt-8">
              {/* Drawing horizontal connector line on desktop */}
              <motion.div
                aria-hidden="true"
                initial={reducedMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
                className="pointer-events-none absolute top-6 right-8 left-8 hidden h-px origin-left bg-[var(--accent)]/60 md:block"
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {content.about.process.map((item) => (
                  <div
                    key={item.index}
                    className="relative border border-[var(--border-strong)] bg-[var(--surface)] p-6"
                  >
                    <span className="font-mono-data inline-flex items-center bg-[var(--bg)] px-2 py-0.5 text-xs font-bold tracking-[0.18em] text-[var(--accent)] tabular-nums">
                      {item.index}
                    </span>
                    <h4 className="font-display mt-4 text-xl font-bold text-[var(--text)]">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
