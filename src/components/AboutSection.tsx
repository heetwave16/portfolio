import React from "react";
import { ArrowUpRight } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import LocalTime from "./LocalTime";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

export default function AboutSection() {
  const { about } = content;
  const paragraphs = about.bios.medium;

  return (
    <section id="about" className="section">
      <div className="site-wrap">
        <SectionHeader
          index="01"
          label="About"
          title={about.heading}
          intro="I learn systems engineering by building, testing, and deploying public tools — not by collecting tutorials."
        />

        <Reveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <div className="measure space-y-5">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)} className="body-copy">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="mt-12">
                <p className="type-mono-label text-[var(--text-muted)]">How I work</p>
                <div className="mt-5 grid gap-5 sm:grid-cols-3">
                  {about.process.map((principle) => (
                    <div
                      key={principle.index}
                      className="card relative overflow-hidden p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[var(--accent)] to-transparent opacity-70"
                      />
                      <span className="font-body text-[length:var(--text-small)] font-medium tabular-nums text-[var(--brass)]">
                        {principle.index}
                      </span>
                      <h3 className="mt-2 font-body text-[length:var(--text-body)] font-semibold leading-[1.35] text-[var(--text)]">
                        {principle.title}
                      </h3>
                      <p className="small-copy mt-2">
                        {principle.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="card p-5">
                <p className="type-mono-label text-[var(--accent-text)]">Fact sheet</p>
                <dl className="mt-4">
                  {about.highlights.map((fact) => (
                    <div
                      key={fact.label}
                      className="grid grid-cols-1 gap-1 border-t border-[var(--border)] py-3 first:border-t-0 first:pt-0 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-baseline sm:gap-3"
                    >
                      <dt className="type-mono-label text-[var(--text-muted)]">
                        {fact.label}
                      </dt>
                      <dd className="font-body text-[length:var(--text-small)] leading-[var(--leading-body)] text-[var(--text-secondary)]">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                  <div className="grid grid-cols-1 gap-1 border-t border-[var(--border)] py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-baseline sm:gap-3">
                    <dt className="type-mono-label text-[var(--text-muted)]">Local time</dt>
                    <dd className="mono-data text-[var(--text-secondary)]">
                      <LocalTime />
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="card mt-4 p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="type-mono-label text-[var(--accent-text)]">Trajectory</p>
                  <span className="type-mono-label text-[var(--brass)]">
                    2026 log
                  </span>
                </div>
                <ol className="mt-5 ml-1.5 space-y-5 border-l border-[var(--border-strong)] pl-4">
                  {about.timeline.map((item, idx) => (
                    <li key={item.date} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[20.5px] top-1 h-2 w-2 rounded-full ring-4 ring-[var(--surface)] ${
                          idx === about.timeline.length - 1
                            ? "bg-[var(--success)]"
                            : "bg-[var(--accent)]"
                        }`}
                      />
                      <p className="mono-data text-[var(--accent-text)]">
                        {item.date}
                      </p>
                      <p className="mt-1 font-body text-[length:var(--text-small)] font-semibold leading-[1.45] text-[var(--text)]">
                        {item.title}
                      </p>
                      <p className="small-copy mt-1">
                        {item.summary}
                      </p>
                    </li>
                  ))}
                </ol>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="link mt-5 border-t border-[var(--border)] pt-4 text-[length:var(--text-small)]"
                >
                  Start a conversation
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
