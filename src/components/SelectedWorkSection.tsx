import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import content from "@/src/content/content.json";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

interface SelectedWorkCard {
  slug: string;
  title: string;
  year: string;
  role: string;
  outcome: string;
  tags: readonly string[];
  demoUrl: string | null;
  sourceUrl: string;
  image: string;
  imageAlt: string;
}

/**
 * Exactly three cards — the wheel projects (HackStack, Slate Vision CLI,
 * Snugg). Every Demo/Source link was verified against GitHub:
 * - HackStack demo matches the repository homepage (hack-stack-sooty.vercel.app)
 * - Slate demo matches the repository homepage (slatevision-cli.vercel.app)
 * - Snugg ships Source only — no Live/Demo link (standing credibility rule)
 */
export const SELECTED_WORK_CARDS: readonly SelectedWorkCard[] = [
  {
    slug: "hackstack",
    title: "HackStack",
    year: "2026",
    role: "Lead Engineer · Team Blue10.1",
    outcome:
      "Turns a 2–3 sentence hackathon brief into a Zod-validated Next.js codebase, live preview, pitch deck, and demo script.",
    tags: ["Next.js", "TypeScript", "Zod"],
    demoUrl: "https://hack-stack-sooty.vercel.app",
    sourceUrl: "https://github.com/heetwave16/HackStack",
    image: "/img/projects/hackstack.png",
    imageAlt:
      "HackStack Studio workspace showing brief input, Zod schema contract, and slide deck output",
  },
  {
    slug: "slate-vision-cli",
    title: "Slate Vision CLI",
    year: "2026",
    role: "Solo Creator · CLI & Physics",
    outcome:
      "Browser-native POSIX terminal with 50+ commands, a 60 FPS filesystem graph, and 39/39 checks.",
    tags: ["React 19", "Vite 7", "TypeScript"],
    demoUrl: "https://slatevision-cli.vercel.app",
    sourceUrl: "https://github.com/heetwave16/slate_vision-cli",
    image: "/img/projects/slate_vision-cli.png",
    imageAlt:
      "Slate Vision CLI browser POSIX terminal paired with a force-directed filesystem graph",
  },
  {
    slug: "snugg",
    title: "Snugg",
    year: "2026",
    role: "Co-Creator · Mobile UI & DB",
    outcome:
      "Mobile-first TanStack Start + Supabase app with a rebuilt responsive navigation system.",
    tags: ["TanStack Start", "TypeScript", "Supabase"],
    demoUrl: null,
    sourceUrl: "https://github.com/heetwave16/Snugg",
    image: "/img/projects/snugg.png",
    imageAlt:
      "Snugg mobile-first TanStack Start and Supabase PostgreSQL architecture view",
  },
] as const;

export default function SelectedWorkSection() {
  return (
    <section id="projects" className="section">
      <div className="site-wrap">
        <SectionHeader
          label={content.projects.eyebrow}
          title={content.projects.heading}
          intro={content.projects.subtitle}
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {SELECTED_WORK_CARDS.map((card) => (
            <Reveal key={card.slug}>
              <article
                className="group card-interactive relative flex h-full flex-col overflow-hidden"
                data-cursor="view"
              >
                <Link
                  href={`/projects/${card.slug}`}
                  className="block overflow-hidden border-b border-[var(--border)] bg-[var(--bg-elevated)]"
                  aria-label={`Read the ${card.title} case study`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={card.image}
                      alt={card.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top card-zoom-image"
                    />
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="h3 text-[var(--text)]">
                      <Link
                        href={`/projects/${card.slug}`}
                        className="transition-colors hover:text-[var(--accent-text)]"
                      >
                        {card.title}
                      </Link>
                    </h3>
                    <span className="mono-data shrink-0 text-[var(--text-muted)]">
                      {card.year}
                    </span>
                  </div>

                  <p className="type-mono-label mt-1.5 text-[var(--accent-text)]">
                    {card.role}
                  </p>

                  <p className="body-copy mt-3">
                    {card.outcome}
                  </p>

                  <div className="mb-6 mt-4 flex flex-wrap gap-1.5">
                    {card.tags.map((tag) => (
                      <span key={tag} className="chip">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-5">
                    <Link
                      href={`/projects/${card.slug}`}
                      className="link text-[length:var(--text-small)] text-[var(--accent-text)]"
                    >
                      Read case study
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    {card.demoUrl ? (
                      <a
                        href={card.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link text-[length:var(--text-small)]"
                      >
                        Demo
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
                        Source only
                      </span>
                    )}
                    <a
                      href={card.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link text-[length:var(--text-small)]"
                    >
                      Source
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
