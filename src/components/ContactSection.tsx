"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Clock, Copy, Github, Linkedin } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatIstClock } from "@/src/lib/hero-story";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import { useTheme } from "./ShellProviders";
import { SantalarchHeading } from "./EditorialReveal";
import SplitMagneticButton from "./SplitMagneticButton";

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [istClock, setIstClock] = useState<string>("");
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = useReducedMotion();
  const { contrastTheme } = useTheme();

  useEffect(() => {
    const syncClock = () => setIstClock(formatIstClock(new Date()));
    const init = setTimeout(syncClock, 0);
    const id = setInterval(syncClock, 1000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(SITE_CONFIG.email);
      }
      setCopied(true);
    } catch {
      setCopied(true);
    }

    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 2400);
  };

  return (
    <section
      id="contact"
      tabIndex={-1}
      data-theme={contrastTheme}
      className="border-b border-[var(--border)] bg-[var(--bg)] py-[var(--space-section)] text-[var(--text)] focus:outline-none"
    >
      <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
        {/* Preymaker-inspired editorial contact stage (NO form) */}
        <div
          data-reveal
          className="border border-[var(--border-strong)] bg-[var(--surface)] p-7 sm:p-12"
        >
          <div className="font-mono-data mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tracking-[var(--tracking-mono)] text-[var(--text-muted)] uppercase">
            <span>{content.contact.eyebrow}</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span
              data-testid="contact-live-clock"
              className="inline-flex items-center gap-1.5 text-[var(--text)] tabular-nums"
            >
              <Clock className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
              <span>Pune, India · {istClock || "--:--:-- IST"}</span>
            </span>
          </div>

          <SantalarchHeading
            eyebrow="INTERNSHIPS · GSOC · HACKATHONS"
            title={content.contact.heading}
            showRule={false}
          />

          {/* Giant direct email link with drawing scarlet underline on hover */}
          <div className="mt-7 border-y border-[var(--border)] py-7">
            <a
              href={SITE_CONFIG.gmailComposeUrl}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              onKeyDown={activateAnchorOnSpace}
              data-testid="contact-giant-email"
              className="hm-draw-underline inline-block max-w-full break-all font-display font-extrabold leading-[1.02] tracking-[-0.03em] text-[var(--text)] transition-colors hover:text-[var(--accent)]"
              style={{ fontSize: "clamp(1.65rem, 5.2vw, 4.25rem)" }}
            >
              {SITE_CONFIG.email}
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                {content.contact.lead}
              </p>
              <p className="font-mono-data mt-4 text-xs uppercase tracking-[0.14em] text-[var(--text)]">
                {content.contact.availabilityNote}
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-6 lg:w-full lg:max-w-md lg:justify-self-end">
              <div className="flex flex-wrap items-center gap-3">
                <SplitMagneticButton
                  label={content.contact.emailActionLabel}
                  variant="primary"
                  icon="mail"
                  href={SITE_CONFIG.gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  data-testid="contact-gmail-btn"
                  className="flex-1 justify-between"
                />

                <SplitMagneticButton
                  label={content.contact.resumeActionLabel}
                  variant="secondary"
                  icon="file"
                  href={SITE_CONFIG.resumePath}
                  download="Heet-Mehta-Resume.pdf"
                  className="flex-1 justify-between"
                />
              </div>

              {/* Copy email button with crisp ease-out "Copied" tick feedback */}
              <button
                type="button"
                data-testid="copy-email-btn"
                onClick={handleCopyEmail}
                className={`inline-flex min-h-[46px] items-center justify-between overflow-hidden rounded-[var(--radius-sm)] border px-5 py-3 text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                  copied
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]"
                    : "border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--accent)]"
                }`}
              >
                <span className="inline-flex items-center gap-2.5 overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    {copied ? (
                      <motion.span
                        key="copied-icon"
                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.75 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reducedMotion ? 0 : 0.2, ease: EDITORIAL_EASE }}
                        className="inline-flex items-center text-[var(--accent)]"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy-icon"
                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reducedMotion ? 0 : 0.16, ease: EDITORIAL_EASE }}
                        className="inline-flex items-center"
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      </motion.span>
                    )}
                  </AnimatePresence>

                  <span className="whitespace-nowrap">
                    {copied ? "Copied to clipboard" : content.contact.copyActionLabel}
                  </span>
                </span>

                <span className="font-mono-data text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {copied ? "Copied" : "Clipboard"}
                </span>
              </button>

              <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  onKeyDown={activateAnchorOnSpace}
                  className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 font-mono-data text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--inverse-bg)] hover:text-[var(--inverse-text)] whitespace-nowrap"
                >
                  <Github className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </a>
                <a
                  href={SITE_CONFIG.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  onKeyDown={activateAnchorOnSpace}
                  data-testid="contact-linkedin-btn"
                  className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 font-mono-data text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--inverse-bg)] hover:text-[var(--inverse-text)] whitespace-nowrap"
                >
                  <Linkedin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
