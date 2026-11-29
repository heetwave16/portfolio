"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Code2, Layers, Wrench } from "lucide-react";
import content from "@/src/content/content.json";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import { SKILL_CATEGORIES } from "@/src/lib/rubric-data";
import type { ComputedLanguageSkill } from "@/src/lib/github-transform";
import { WordReveal } from "./EditorialReveal";

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface SkillsSectionProps {
  languageSkills: ComputedLanguageSkill[];
}

function formatBytes(bytes: number): string {
  if (bytes >= 1000000) return `${(bytes / 1000000).toFixed(1)} MB`;
  if (bytes >= 1000) return `${(bytes / 1000).toFixed(1)} KB`;
  return `${bytes} B`;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  languages: Code2,
  frameworks: Layers,
  tools: Wrench,
};

export default function SkillsSection({ languageSkills }: SkillsSectionProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="skills"
      tabIndex={-1}
      className="border-b border-[var(--border)] bg-[var(--bg)] py-[var(--space-section)] text-[var(--text)] focus:outline-none"
    >
      <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
        <div
          data-reveal
          className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="font-mono-data mb-2 text-xs tracking-[var(--tracking-mono)] text-[var(--accent)] uppercase">
              02 · Skills
            </p>
            <WordReveal
              as="h2"
              text="Categorized technical stack backed by code."
              className="font-display font-bold tracking-tight text-[var(--text)]"
              style={{
                fontSize: "var(--text-h2)",
                lineHeight: "var(--leading-tight)",
                textWrap: "balance",
              }}
            />
            <p className="mt-3 text-sm text-[var(--text-muted)] md:text-base">
              Every language, framework, and engineering tool below links directly to applied repository code or submitted pull requests on GitHub.
            </p>
          </div>
        </div>

        {/* Categorized Skills Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3" data-testid="categorized-skills">
          {SKILL_CATEGORIES.map((group) => {
            const Icon = CATEGORY_ICONS[group.id] || Code2;
            return (
              <div
                key={group.id}
                data-reveal
                className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)] p-6 transition-colors duration-200 hover:border-white/[0.22]"
              >
                <div className="border-b border-[var(--border)] pb-4">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                      {group.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {group.description}
                  </p>
                </div>

                <ul className="mt-4 divide-y divide-[var(--border)]">
                  {group.skills.map((skill) => (
                    <li key={skill.name} className="py-3.5 first:pt-1 last:pb-0">
                      <p className="text-sm font-semibold text-[var(--text)]">{skill.name}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        {skill.appliedContext}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                        {skill.evidence.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onKeyDown={activateAnchorOnSpace}
                            className="group font-mono-data inline-flex items-center gap-1 rounded-[var(--radius-sm)] text-[11px] font-medium text-[var(--text)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </a>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Supporting Live GitHub Language Volume Bar Chart (animated on viewport entry) */}
        <div
          data-reveal
          className="mt-8 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-6"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              {content.about.skillsHeading}
            </h3>
            <p className="font-mono-data text-xs text-[var(--text-muted)]">
              {content.about.skillsCaption}
            </p>
          </div>

          <div
            className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3"
            data-testid="computed-skills"
          >
            {languageSkills.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No repository language telemetry available yet.
              </p>
            ) : (
              languageSkills.map((skill, idx) => (
                <div key={skill.name}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold text-[var(--text)]">{skill.name}</span>
                    <span className="font-mono-data text-xs text-[var(--text-muted)] tabular-nums">
                      {skill.percentage}% · {formatBytes(skill.bytes)} · {skill.repoCount}{" "}
                      {skill.repoCount === 1 ? "repo" : "repos"}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-[2px] bg-[var(--surface-2)]">
                    <motion.div
                      initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.35 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.72,
                        delay: reducedMotion ? 0 : idx * 0.065,
                        ease: EDITORIAL_EASE,
                      }}
                      className="h-full origin-left rounded-[2px] will-change-transform"
                      style={{
                        width: `${Math.max(3, skill.percentage)}%`,
                        backgroundColor: "var(--accent)",
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
