import React from "react";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import content from "@/src/content/content.json";
import { EDUCATION_RECORD, VERIFIED_ACHIEVEMENTS } from "@/src/lib/rubric-data";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

export default function EducationAchievementsSection() {
  const record = EDUCATION_RECORD;

  return (
    <section id="education" className="section">
      <div className="site-wrap">
        <SectionHeader
          index="05"
          label="Education"
          title={content.education.heading}
          intro={content.education.subtitle}
        />

        <div data-kinetic-skew="subtle" className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="card p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="type-mono-label text-[var(--accent-text)]">Academic record</p>
                <span className="pill">2026 – 2030</span>
              </div>

              <h3 className="mt-4 font-display text-[clamp(1.35rem,2.2vw,1.75rem)] font-bold leading-tight tracking-[-0.02em] text-[var(--text)]">
                {record.degree}
              </h3>
              <p className="mt-1.5 text-[14px] text-[var(--text-secondary)]">
                {record.specialization}
              </p>

              <dl className="mt-6">
                <div className="grid grid-cols-1 gap-1 border-t border-[var(--border)] py-3 sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-3">
                  <dt className="type-mono-label text-[var(--text-muted)]">Institution</dt>
                  <dd className="text-[13px] leading-snug text-[var(--text-secondary)]">
                    {record.institution}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 border-t border-[var(--border)] py-3 sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-3">
                  <dt className="type-mono-label text-[var(--text-muted)]">Location</dt>
                  <dd className="text-[13px] leading-snug text-[var(--text-secondary)]">
                    {record.location}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 border-t border-[var(--border)] py-3 sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-3">
                  <dt className="type-mono-label text-[var(--text-muted)]">Standing</dt>
                  <dd className="text-[13px] leading-snug text-[var(--text-secondary)]">
                    {record.academicYear} · {record.expectedGraduation}
                  </dd>
                </div>
              </dl>

              <p className="type-mono-label mt-6 text-[var(--text-muted)]">Core coursework</p>
              <ul className="mt-3 space-y-2">
                {record.coursework.map((course) => (
                  <li
                    key={course}
                    className="flex gap-2.5 text-[13px] leading-snug text-[var(--text-secondary)]"
                  >
                    <span className="mono text-[var(--accent-text)]" aria-hidden="true">
                      —
                    </span>
                    {course}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-strong)] pb-3">
              <h3 className="type-mono-label text-[var(--text)]">
                Verified achievements
              </h3>
              <span className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                <BadgeCheck className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                Every claim linked
              </span>
            </div>

            <ul className="mt-4 space-y-4">
              {VERIFIED_ACHIEVEMENTS.map((achievement, index) => (
                <Reveal as="li" key={achievement.id} delay={index * 0.04}>
                  <article className="card-interactive p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h4 className="max-w-[52ch] font-body text-[15px] font-semibold leading-snug text-[var(--text)]">
                        {achievement.title}
                      </h4>
                      <span className="mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                        {achievement.date}
                      </span>
                    </div>
                    <p className="mono mt-1.5 text-[10px] uppercase tracking-[0.1em] text-[var(--accent-text)]">
                      {achievement.organization}
                    </p>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--text-muted)]">
                      {achievement.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {achievement.verificationLinks.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="chip transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
                        >
                          {link.label}
                          <ArrowUpRight className="h-3 w-3 text-[var(--accent-text)]" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
