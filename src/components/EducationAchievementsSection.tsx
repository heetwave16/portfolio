"use client";

import React from "react";
import { ArrowUpRight, Award, GraduationCap } from "lucide-react";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import { EDUCATION_RECORD, VERIFIED_ACHIEVEMENTS } from "@/src/lib/rubric-data";
import { WordReveal } from "./EditorialReveal";

export default function EducationAchievementsSection() {
  return (
    <section
      id="education"
      tabIndex={-1}
      className="border-b border-[var(--border)] bg-[var(--bg)] py-[var(--space-section)] text-[var(--text)] focus:outline-none"
    >
      <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
        <div data-reveal className="mb-10 max-w-2xl">
          <p className="font-mono-data mb-2 text-xs tracking-[var(--tracking-mono)] text-[var(--accent)] uppercase">
            05 · Education &amp; Achievements
          </p>
          <WordReveal
            as="h2"
            text="Academic background & verified milestones."
            className="font-display font-bold tracking-tight text-[var(--text)]"
            style={{
              fontSize: "var(--text-h2)",
              lineHeight: "var(--leading-tight)",
              textWrap: "balance",
            }}
          />
          <p className="mt-3 text-sm text-[var(--text-muted)] md:text-base">
            Undergraduate degree details paired with dated, publicly verifiable engineering milestones and submissions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column (5 cols): Education Record */}
          <div data-reveal className="lg:col-span-5">
            <div className="h-full rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-[var(--text)]">
                <GraduationCap className="h-5 w-5 text-[var(--accent)]" />
                <span className="font-mono-data text-xs font-semibold tracking-[var(--tracking-mono)] uppercase">
                  Academic Record
                </span>
              </div>

              <h3 className="font-display mt-4 text-2xl font-semibold text-[var(--text)]">
                {EDUCATION_RECORD.degree}
              </h3>
              <p className="mt-1 text-base font-medium text-[var(--text-muted)]">
                {EDUCATION_RECORD.specialization}
              </p>

              <dl className="mt-6 space-y-4 border-t border-[var(--border)] pt-5 text-sm">
                <div>
                  <dt className="font-mono-data text-[11px] uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                    Institution
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--text)]">
                    {EDUCATION_RECORD.institution}
                  </dd>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="font-mono-data text-[11px] uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                      Academic Standing
                    </dt>
                    <dd className="mt-1 font-semibold text-[var(--text)]">
                      {EDUCATION_RECORD.academicYear}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-data text-[11px] uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                      Expected Graduation
                    </dt>
                    <dd className="mt-1 font-semibold text-[var(--text)]">
                      {EDUCATION_RECORD.expectedGraduation}
                    </dd>
                  </div>
                </div>

                <div>
                  <dt className="font-mono-data text-[11px] uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                    Location
                  </dt>
                  <dd className="mt-1 text-[var(--text)]">{EDUCATION_RECORD.location}</dd>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <dt className="font-mono-data text-[11px] uppercase tracking-[var(--tracking-mono)] text-[var(--text-muted)]">
                    Core Focus & Coursework
                  </dt>
                  <dd className="mt-2 space-y-1.5 text-sm text-[var(--text-muted)]">
                    {EDUCATION_RECORD.coursework.map((course) => (
                      <p key={course} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-[var(--accent)]">
                          —
                        </span>
                        <span className="text-[var(--text)]">{course}</span>
                      </p>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Column (7 cols): Verified Achievements */}
          <div data-reveal className="lg:col-span-7">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                <div className="flex items-center gap-2.5 text-[var(--text)]">
                  <Award className="h-5 w-5 text-[var(--accent)]" />
                  <span className="font-mono-data text-xs font-semibold tracking-[var(--tracking-mono)] uppercase">
                    Verified Accomplishments & Proof
                  </span>
                </div>
                <span className="font-mono-data text-xs text-[var(--text-muted)] tabular-nums">
                  {VERIFIED_ACHIEVEMENTS.length} verified records
                </span>
              </div>

              <div className="divide-y divide-[var(--border)]" data-testid="verified-achievements">
                {VERIFIED_ACHIEVEMENTS.map((item) => (
                  <article key={item.id} className="py-5 first:pt-5 last:pb-1">
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                      <h3 className="font-display text-lg font-semibold text-[var(--text)]">
                        {item.title}
                      </h3>
                      <span className="font-mono-data shrink-0 text-xs text-[var(--text-muted)] tabular-nums">
                        {item.date}
                      </span>
                    </div>

                    <p className="font-mono-data mt-1 text-xs text-[var(--text-muted)]">
                      {item.organization}
                    </p>

                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
                      {item.summary}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      {item.verificationLinks.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onKeyDown={activateAnchorOnSpace}
                          className="font-mono-data inline-flex items-center gap-1 rounded-[var(--radius-sm)] text-xs font-semibold text-[var(--text)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
