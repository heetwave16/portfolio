import React from "react";
import type { GitHubPayload } from "@/src/types/portfolio";
import LocalTime from "./LocalTime";
import ProjectWheel from "./ProjectWheel";
import MagneticButton from "./MagneticButton";

interface HeroSectionProps {
  payload?: GitHubPayload | null;
}

export default function HeroSection({ payload: _payload }: HeroSectionProps) {
  return (
    <section id="top" className="hero-shell">
      {/* Status Bar: 52px, JetBrains Mono 11-12px, Pune coords + live IST clock.
          A full-width bar ABOVE the hero split — the wheel and its backdrop
          begin below it, so no thumbnail or card can ever cross the status bar. */}
      <div className="hero-status-bar flex items-center">
        <div className="site-wrap flex w-full flex-col justify-center gap-1 py-2 md:h-full md:flex-row md:items-center md:justify-between md:gap-4 md:py-0">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 md:contents">
            <p className="shrink-0 text-[var(--text)]">
              <span className="mr-1.5 text-[var(--accent)]" aria-hidden="true">
                $
              </span>
              <span>Heet Mehta</span>
              <span className="mx-1.5 text-[var(--muted)]">/</span>
              <span className="text-[var(--muted)]">CS AI/ML</span>
            </p>

            <p className="inline-flex shrink-0 items-center gap-2 text-[var(--muted)]">
              <span>Pune 18.52N 73.85E</span>
              <span aria-hidden="true">·</span>
              <LocalTime className="!text-[11px] !font-normal !tracking-normal text-[var(--text)] md:!text-[12px]" />
            </p>
          </div>

          <p className="shrink-0 text-[var(--muted)] md:text-right">
            Open to internships · GSoC 2027 · Hackathons
          </p>
        </div>
      </div>

      {/* Main Hero Split: Desktop 5/12 Left headline column + 7/12 Right wheel.

          CENTER EXCLUSION ZONE (Aceternity infinite-scroll-cards + SaaS Hero
          Collage safe-zone): the left 5/12 headline column and the status bar
          are a plain field — no card or thumbnail may render over them. The
          ProjectWheel (and its overflow-hidden backdrop of floating
          thumbnails) is confined to the right 7/12 column. The headline sits
          entirely on the plain field and never crosses a card. */}
      <div className="hero-main">
        <div className="site-wrap w-full">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6">
            {/* Left 5/12: Name + Role + 1-line positioning + 2 CTAs.
                These render in the first paint with no image dependency. */}
            <div className="lg:col-span-5">
              <p className="hero-enter-eyebrow font-mono text-[12px] font-normal text-[var(--muted)]">
                <span className="mr-2 text-[var(--accent)]" aria-hidden="true">
                  $
                </span>
                B.Tech CS (AI/ML) · NST-ADYPU Pune
              </p>

              <h1 className="hero-name mt-4">
                <span className="hero-line-mask">
                  <span className="hero-line-inner hero-enter-line-1">Heet</span>
                </span>
                <span className="sr-only"> </span>
                <span className="hero-line-mask">
                  <span className="hero-line-inner hero-enter-line-2">
                    Mehta
                  </span>
                </span>
              </h1>

              <p className="hero-enter-subtext mt-5 max-w-[40ch] font-body text-[17px] font-normal leading-[1.55] text-[var(--muted)] sm:text-[18px]">
                I build AI developer tools, terminal systems, and full-stack products.
              </p>

              <div className="hero-enter-ctas mt-8 flex flex-wrap items-center gap-3">
                <MagneticButton
                  href="#work"
                  className="hero-cta-primary"
                  dataCursor="view"
                >
                  View Work
                </MagneticButton>
                <MagneticButton
                  href="#contact"
                  className="hero-cta-secondary"
                  dataCursor="view"
                >
                  Contact
                </MagneticButton>
              </div>
            </div>

            {/* Right 7/12: Interactive Project Wheel (Desktop) /
                Vertical Swipe Stack (<768px). The wheel's floating thumbnails
                are clipped to THIS column by the wheel-backdrop's overflow
                hidden — they can never cross into the left headline column. */}
            <div className="lg:col-span-7">
              <ProjectWheel />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
