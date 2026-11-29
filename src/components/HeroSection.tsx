"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUpRight, Github, Linkedin } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { HERO_CHAPTERS } from "@/src/lib/hero-story";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import { useLenisScroll } from "./ShellProviders";
import SplitMagneticButton from "./SplitMagneticButton";

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface HeroStatsData {
  contributions: number;
  publicRepos: number;
  mergedPRs: number;
}

function useCountUp(target: number, disabled: boolean): number {
  const [value, setValue] = useState<number>(target);

  useEffect(() => {
    if (disabled || target <= 2) {
      return;
    }
    const startVal = Math.max(1, Math.round(target * 0.65));
    const start = performance.now();
    const duration = 750;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(startVal + (target - startVal) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, disabled]);

  return disabled || target <= 2 ? target : value;
}

export default function HeroSection({ stats }: { stats: HeroStatsData }) {
  const reducedMotion = useReducedMotion();
  const { scrollToAnchor } = useLenisScroll();
  const [activeChapter, setActiveChapter] = useState<number>(0);

  const animatedContributions = useCountUp(stats.contributions, reducedMotion);
  const animatedRepos = useCountUp(stats.publicRepos, reducedMotion);
  const animatedPRs = useCountUp(stats.mergedPRs, reducedMotion);

  const chapter = HERO_CHAPTERS[activeChapter] ?? HERO_CHAPTERS[0];
  const progressFraction = (activeChapter + 1) / HERO_CHAPTERS.length;

  return (
    <section
      id="top"
      tabIndex={-1}
      data-testid="hero-story-stage"
      data-active-chapter={chapter.index}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-[var(--border)] bg-[#210124] pt-[calc(var(--nav-height)+1.25rem)] pb-6 text-[#E6EED6] focus:outline-none sm:pt-[calc(var(--nav-height)+1.75rem)] sm:pb-8"
    >
      {/* Subtle architectural ambient depth (pure CSS gradients, zero images or wireframes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 78% 24%, rgba(11, 60, 73, 0.52) 0%, rgba(33, 1, 36, 0) 70%), radial-gradient(ellipse 52% 45% at 18% 82%, rgba(223, 42, 54, 0.14) 0%, rgba(33, 1, 36, 0) 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E6EED6 1px, transparent 1px), linear-gradient(to bottom, #E6EED6 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* Top Bar: Chapter Index + Availability + Skip Link */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-[var(--space-edge)]">
        <div className="font-mono-data flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] tracking-[0.14em] text-[#E6EED6]/85 uppercase sm:text-xs">
          <span className="font-semibold text-[#DF2A36] tabular-nums">
            {chapter.index} / 0{HERO_CHAPTERS.length}
          </span>
          <span aria-hidden="true" className="text-[#E6EED6]/30">
            ·
          </span>
          <span>{chapter.shortLabel}</span>
          <span aria-hidden="true" className="hidden text-[#E6EED6]/30 sm:inline">
            ·
          </span>
          <span className="hidden text-[#E6EED6]/75 sm:inline">
            INTERNSHIPS · GSOC · HACKATHONS
          </span>
        </div>

        <a
          href="#about"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            scrollToAnchor("#about", { focusTarget: true, updateHistory: true });
          }}
          onKeyDown={activateAnchorOnSpace}
          className="font-mono-data inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1 text-[11px] tracking-[0.12em] text-[#E6EED6]/85 uppercase transition-colors hover:text-white whitespace-nowrap sm:text-xs"
        >
          <span>Skip to portfolio</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#DF2A36]" aria-hidden="true" />
        </a>
      </div>

      {/* Main Editorial Centerpiece + Desktop Chapter Rail */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-[var(--space-edge)] py-10 sm:py-14">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left 7 cols: Active Chapter Editorial Narrative */}
          <div className="lg:col-span-7">
            <div className="min-h-[240px] sm:min-h-[280px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={chapter.id}
                  data-testid="hero-story-chapter"
                  initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.36,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <p className="font-mono-data mb-3 text-[11px] font-medium tracking-[var(--tracking-mono)] text-[#E6EED6]/80 uppercase sm:text-xs">
                    {chapter.kicker}
                  </p>

                  <h1
                    className="font-display font-extrabold tracking-[var(--tracking-display)] text-[#E6EED6]"
                    style={{
                      fontSize: "clamp(2.5rem, 6.2vw, 5.4rem)",
                      lineHeight: "0.94",
                      textWrap: "balance",
                    }}
                  >
                    <span>{chapter.headlineLead} </span>
                    <span className="text-[#DF2A36]">{chapter.headlineAccent}</span>
                  </h1>

                  <p
                    className="mt-5 max-w-2xl text-[#E6EED6]/88 sm:mt-6"
                    style={{ fontSize: "clamp(0.98rem, 1.3vw, 1.18rem)", lineHeight: "1.55" }}
                  >
                    {chapter.body}
                  </p>

                  <div className="font-mono-data mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] tracking-[0.12em] text-[#E6EED6]/75 uppercase sm:text-xs">
                    {chapter.proofItems.map((item, idx) => (
                      <React.Fragment key={item}>
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-[#DF2A36]/70">
                            ·
                          </span>
                        )}
                        <span>{item}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right 5 cols: Interactive Chapter Switcher + Direct Reach CTAs */}
          <div className="flex flex-col items-start gap-6 lg:col-span-5 lg:items-end">
            {/* Desktop Chapter Selector Rail */}
            <nav
              aria-label="Hero story chapters"
              className="hidden items-center gap-4 lg:flex"
            >
              <div className="flex flex-col items-end gap-1.5">
                {HERO_CHAPTERS.map((item, idx) => {
                  const isActive = idx === activeChapter;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveChapter(idx)}
                      aria-current={isActive ? "step" : undefined}
                      aria-label={`Chapter ${item.index}: ${item.shortLabel}`}
                      data-testid={`hero-chapter-btn-${item.index}`}
                      className={`group flex min-h-[36px] items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-1 text-right transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? "text-[#E6EED6]"
                          : "text-[#E6EED6]/55 hover:text-[#E6EED6]/95"
                      }`}
                    >
                      <span className="font-mono-data text-[11px] tracking-[0.12em] uppercase">
                        {item.shortLabel}
                      </span>
                      <span
                        className={`font-mono-data text-xs font-semibold tabular-nums ${
                          isActive ? "text-[#DF2A36]" : ""
                        }`}
                      >
                        {item.index}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                aria-hidden="true"
                className="relative h-36 w-[2px] overflow-hidden bg-[#E6EED6]/20"
              >
                <div
                  className="h-full w-full origin-top bg-[#DF2A36] transition-transform duration-300 ease-out"
                  style={{ transform: `scaleY(${progressFraction.toFixed(4)})` }}
                />
              </div>
            </nav>

            {/* Primary CTAs + Social Links */}
            <div className="flex w-full flex-col items-start gap-3 lg:items-end">
              <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                <SplitMagneticButton
                  label={content.hero.primaryCta}
                  variant="primary"
                  icon="mail"
                  href={SITE_CONFIG.gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  data-testid="hero-gmail-btn"
                />

                <SplitMagneticButton
                  label={content.hero.secondaryCta}
                  variant="secondary"
                  icon="file"
                  href={SITE_CONFIG.resumePath}
                  download="Heet-Mehta-Resume.pdf"
                />

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    aria-label="Heet Mehta on GitHub"
                    className="inline-flex h-[44px] w-[44px] items-center justify-center border border-white/20 bg-[#0B3C49]/70 text-[#E6EED6] transition-colors hover:border-[#DF2A36] hover:text-white"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href={SITE_CONFIG.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    aria-label="Heet Mehta on LinkedIn"
                    data-testid="hero-linkedin-btn"
                    className="inline-flex h-[44px] w-[44px] items-center justify-center border border-white/20 bg-[#0B3C49]/70 text-[#E6EED6] transition-colors hover:border-[#DF2A36] hover:text-white"
                  >
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className="font-mono-data inline-flex items-center gap-1 text-[11px] text-[#E6EED6]/80 hover:text-white"
              >
                <span>github.com/{SITE_CONFIG.githubUsername}</span>
                <ArrowUpRight className="h-3 w-3 text-[#DF2A36]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom DOE Media Stats Strip + Mobile Chapter Stepper */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-[var(--space-edge)]">
        <div
          data-testid="hero-stats-strip"
          className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/15 pt-4 sm:grid-cols-4 sm:pt-5"
        >
          <div>
            <p className="font-display text-2xl font-extrabold leading-none text-[#E6EED6] tabular-nums sm:text-3xl">
              {animatedContributions}
            </p>
            <p className="font-mono-data mt-1 text-[10px] uppercase tracking-[0.16em] text-[#E6EED6]/75 sm:text-[11px]">
              Contributions / yr
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold leading-none text-[#E6EED6] tabular-nums sm:text-3xl">
              {animatedRepos}
            </p>
            <p className="font-mono-data mt-1 text-[10px] uppercase tracking-[0.16em] text-[#E6EED6]/75 sm:text-[11px]">
              Public GitHub Repos
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold leading-none text-[#E6EED6] tabular-nums sm:text-3xl">
              {animatedPRs}
            </p>
            <p className="font-mono-data mt-1 text-[10px] uppercase tracking-[0.16em] text-[#E6EED6]/75 sm:text-[11px]">
              Merged External PR{stats.mergedPRs === 1 ? "" : "s"}
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold leading-none text-[#DF2A36] sm:text-3xl">
              1st Yr
            </p>
            <p className="font-mono-data mt-1 text-[10px] uppercase tracking-[0.16em] text-[#E6EED6]/75 sm:text-[11px]">
              B.Tech CS (AI/ML)
            </p>
          </div>
        </div>

        {/* Mobile & Tablet Horizontal Chapter Stepper */}
        <div className="mt-4 border-t border-white/10 pt-3 lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <div
              role="navigation"
              aria-label="Hero story chapters"
              className="flex items-center gap-1"
            >
              {HERO_CHAPTERS.map((item, idx) => {
                const isActive = idx === activeChapter;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveChapter(idx)}
                    aria-current={isActive ? "step" : undefined}
                    aria-label={`Chapter ${item.index}: ${item.shortLabel}`}
                    className={`font-mono-data inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[var(--radius-sm)] px-2 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-[#DF2A36] text-white"
                        : "text-[#E6EED6]/70 hover:text-[#E6EED6]"
                    }`}
                  >
                    {item.index}
                  </button>
                );
              })}
            </div>

            <span className="font-mono-data truncate text-[11px] text-[#E6EED6]/75">
              {chapter.shortLabel}
            </span>
          </div>

          <div
            aria-hidden="true"
            className="mt-2 h-[2px] w-full overflow-hidden bg-white/[0.12]"
          >
            <div
              className="h-full w-full origin-left bg-[#DF2A36] transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${progressFraction.toFixed(4)})` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
