import React from "react";
import { ArrowUpRight } from "lucide-react";
import content from "@/src/content/content.json";
import { SKILL_CATEGORIES } from "@/src/lib/rubric-data";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

export default function SkillsSection() {
  return (
    <section id="skills" className="section">
      <div className="site-wrap">
        <SectionHeader
          index="02"
          label="Skills"
          title={content.skills.heading}
          intro={content.skills.subtitle}
        />

        <div className="space-y-12">
          {SKILL_CATEGORIES.map((group, groupIndex) => (
            <Reveal key={group.id}>
              <div className="card overflow-hidden">
                <div className="grid grid-cols-1 gap-3 border-b border-[var(--border-strong)] bg-[color-mix(in_oklch,var(--surface-2)_45%,transparent)] px-5 py-4 md:grid-cols-12 md:items-center">
                  <div className="flex items-baseline gap-3 md:col-span-4">
                    <span className="font-body text-[length:var(--text-small)] font-medium tabular-nums text-[var(--accent-text)]">
                      {String(groupIndex + 1).padStart(2, "0")}
                    </span>
                    <h3 className="h3">
                      {group.title}
                    </h3>
                  </div>
                  <p className="font-body text-[length:var(--text-small)] leading-[var(--leading-body)] text-[var(--text-secondary)] md:col-span-7">
                    {group.description}
                  </p>
                  <span className="mono-data hidden text-right text-[var(--text-muted)] md:col-span-1 md:block">
                    {String(group.skills.length).padStart(2, "0")}
                  </span>
                </div>

                <ul>
                  {group.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="grid grid-cols-1 gap-3 border-b border-[var(--border)] px-5 py-4 transition-colors last:border-b-0 hover:bg-[color-mix(in_oklch,var(--surface-2)_40%,transparent)] md:grid-cols-12 md:items-center md:gap-6"
                    >
                      <div className="md:col-span-3">
                        <span className="font-body text-[length:var(--text-body)] font-semibold leading-[1.35] text-[var(--text)]">
                          {skill.name}
                        </span>
                      </div>
                      <p className="small-copy md:col-span-5">
                        {skill.appliedContext}
                      </p>
                      <div className="flex flex-wrap gap-2 md:col-span-4 md:justify-end">
                        {skill.evidence.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="chip transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
                          >
                            {link.label}
                            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="small-copy mt-8 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-6">
          <span className="type-mono-label text-[var(--accent-text)]">
            Currently learning
          </span>
          <span>{content.about.now.learning}. No evidence link yet — by design.</span>
        </p>
      </div>
    </section>
  );
}
