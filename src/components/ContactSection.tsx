import React from "react";
import { ArrowUpRight, FileDown, Mail } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import CopyEmailButton from "./CopyEmailButton";
import MagneticButton from "./MagneticButton";

export default function ContactSection() {
  const { contact, footer } = content;

  return (
    <section id="contact" className="section">
      <div className="site-wrap">
        <p className="eyebrow">{contact.eyebrow}</p>

        {/* End-card headline — the largest type after the hero */}
        <h2 className="contact-endcard-title mt-4 max-w-[18ch]">
          {contact.heading}
        </h2>

        <p className="lead measure mt-5 max-w-[52ch] text-[var(--muted)]">
          {contact.lead}
        </p>

        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="group inline-flex items-baseline gap-2.5 break-words font-body text-[length:var(--text-h3)] font-semibold leading-[1.3] text-[var(--text)] transition-colors hover:text-[var(--accent-text)]"
          >
            <span className="min-w-0 break-all sm:break-normal">
              {SITE_CONFIG.email}
            </span>
            <ArrowUpRight
              className="h-[0.7em] w-[0.7em] shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>

          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton
              href={`mailto:${SITE_CONFIG.email}`}
              className="btn btn-primary"
              dataCursor="view"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {contact.emailActionLabel}
            </MagneticButton>
            <CopyEmailButton
              email={SITE_CONFIG.email}
              label={contact.copyActionLabel}
              copiedLabel={contact.copiedLabel}
            />
            <MagneticButton
              href={SITE_CONFIG.resumePath}
              download="Heet-Mehta-Resume.pdf"
              className="btn btn-secondary"
              dataCursor="view"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              {contact.resumeActionLabel}
            </MagneticButton>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-3">
          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="card-interactive flex items-center justify-between gap-2 px-4 py-3 font-body text-[length:var(--text-small)] font-medium text-[var(--text-secondary)]"
            data-cursor="view"
          >
            <span>GitHub</span>
            <span className="mono-data text-[var(--text-muted)]">
              @{SITE_CONFIG.githubUsername}
            </span>
          </a>
          <a
            href={SITE_CONFIG.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="card-interactive flex items-center justify-between gap-2 px-4 py-3 font-body text-[length:var(--text-small)] font-medium text-[var(--text-secondary)]"
            data-cursor="view"
          >
            <span>LinkedIn</span>
            <span className="mono-data text-[var(--text-muted)]">
              heet-mehta-aab5a2417
            </span>
          </a>
          <div className="flex items-center justify-between gap-2 px-4 py-3 font-body text-[length:var(--text-small)] font-medium text-[var(--text-secondary)]">
            <span>Availability</span>
            <span className="mono-data text-[var(--text-muted)]">
              {footer.statusText}
            </span>
          </div>
        </div>

        <p className="small-copy mt-6 text-[var(--text-muted)]">
          {contact.availabilityNote}
        </p>
      </div>
    </section>
  );
}
