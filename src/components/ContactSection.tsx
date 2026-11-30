import React from "react";
import { ArrowUpRight, FileDown, Mail } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import CopyEmailButton from "./CopyEmailButton";
import LocalTime from "./LocalTime";

export default function ContactSection() {
  const { contact, footer } = content;

  return (
    <section id="contact" className="section relative overflow-hidden">
      <div
        aria-hidden="true"
        className="ambient-drift pointer-events-none absolute -bottom-[25%] -right-[10%] h-[460px] w-[460px] rounded-full opacity-45 blur-[24px]"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in oklch, var(--teal) 54%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="ambient-drift-slow pointer-events-none absolute -left-[8%] bottom-[10%] h-[300px] w-[300px] rounded-full opacity-30 blur-[26px]"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in oklch, var(--brass) 25%, transparent), transparent 70%)",
        }}
      />

      <div className="site-wrap relative">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div data-kinetic-skew="subtle" className="lg:col-span-8">
            <p className="eyebrow">06 · Contact</p>
            <h2 data-kinetic-heading="" className="h2 mt-4 max-w-[22ch]">{contact.heading}</h2>
            <p className="body-copy measure mt-4">{contact.lead}</p>

            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="group mt-8 inline-flex max-w-full items-baseline gap-2.5 break-words font-display text-[clamp(1.25rem,3.8vw,2.75rem)] font-bold leading-tight tracking-[-0.03em] text-[var(--text)] transition-colors hover:text-[var(--accent-text)]"
            >
              <span className="min-w-0 break-all sm:break-normal">{SITE_CONFIG.email}</span>
              <ArrowUpRight
                className="h-[0.58em] w-[0.58em] shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={`mailto:${SITE_CONFIG.email}`} className="btn btn-primary">
                <Mail className="h-4 w-4" aria-hidden="true" />
                {contact.emailActionLabel}
              </a>
              <a
                href={SITE_CONFIG.resumePath}
                download="Heet-Mehta-Resume.pdf"
                className="btn btn-secondary"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                {contact.resumeActionLabel}
              </a>
              <CopyEmailButton
                email={SITE_CONFIG.email}
                label={contact.copyActionLabel}
                copiedLabel={contact.copiedLabel}
              />
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="card p-5">
              <p className="type-mono-label text-[var(--accent-text)]">Direct</p>
              <dl className="mt-4">
                <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] py-3">
                  <dt className="type-mono-label text-[var(--text-muted)]">Email</dt>
                  <dd className="min-w-0 truncate">
                    <a href={`mailto:${SITE_CONFIG.email}`} className="link text-[13px]">
                      {SITE_CONFIG.email}
                    </a>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] py-3">
                  <dt className="type-mono-label text-[var(--text-muted)]">GitHub</dt>
                  <dd>
                    <a
                      href={SITE_CONFIG.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link text-[13px]"
                    >
                      @{SITE_CONFIG.githubUsername}
                    </a>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] py-3">
                  <dt className="type-mono-label text-[var(--text-muted)]">LinkedIn</dt>
                  <dd>
                    <a
                      href={SITE_CONFIG.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link text-[13px]"
                    >
                      Heet Mehta
                    </a>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] py-3">
                  <dt className="type-mono-label text-[var(--text-muted)]">Local time</dt>
                  <dd className="mono text-[12px] text-[var(--text-secondary)]">
                    <LocalTime />
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-4">
                <span className="status-dot status-pulse text-[var(--success)]" aria-hidden="true" />
                <span className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  {footer.statusText}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
