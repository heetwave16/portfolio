"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  Rss,
} from "lucide-react";
import { SITE_CONFIG } from "@/src/config";

export default function ContactFooterSection() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SITE_CONFIG.email);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const input = document.createElement("textarea");
        input.value = SITE_CONFIG.email;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        ok = document.execCommand("copy");
        document.body.removeChild(input);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleBackToTop = () => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  };

  return (
    <footer
      id="contact"
      data-testid="contact-footer"
      className="bg-[var(--bg)] pt-20 pb-10 lg:pt-28 lg:pb-12"
    >
      <div className="site-container">
        {/* Contact Action Block */}
        <div className="max-w-[780px]">
          <p className="type-mono-label mb-3 text-[var(--accent)]">04 · Contact</p>
          <h2 className="type-h2 mb-5 text-[var(--text)]">
            Have a role, an OSS issue, or a build sprint in mind?
          </h2>

          <p className="mb-8 text-[20px] font-medium sm:text-[24px]">
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="text-[var(--text)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
            >
              {SITE_CONFIG.email}
            </a>
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a href={`mailto:${SITE_CONFIG.email}`} className="btn-primary">
              <span>Email Heet</span>
              <span className="btn-chip" aria-hidden="true">
                <Mail className="h-4 w-4" />
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              data-testid="copy-email-btn"
              className="btn-secondary"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[var(--status-green)]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy email</span>
                </>
              )}
            </button>

            <a
              href={SITE_CONFIG.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Resume</span>
            </a>

            <div className="flex items-center gap-2 sm:ml-1">
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="btn-icon"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={SITE_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="btn-icon"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={SITE_CONFIG.rssPath}
                aria-label="RSS Feed of recent GitHub project updates"
                className="btn-icon"
              >
                <Rss className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Giant Editorial Wordmark */}
        <div
          aria-hidden="true"
          className="mt-16 border-t border-[var(--border)] pt-10 lg:mt-20 lg:pt-12"
        >
          <p className="font-display select-none whitespace-nowrap text-[clamp(36px,12.2vw,166px)] leading-[0.88] tracking-[-0.04em] text-[var(--text)]">
            HEET MEHTA
          </p>
        </div>

        {/* Bottom Mono Row */}
        <div className="mt-8 flex flex-col gap-5 border-t border-[var(--border)] pt-6 text-[12px] text-[var(--text-muted)] md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-data uppercase tracking-[0.12em]">
            <a href="#projects" className="transition-colors hover:text-[var(--text)]">
              Projects
            </a>
            <a href="#open-source" className="transition-colors hover:text-[var(--text)]">
              Open Source
            </a>
            <a href="#about" className="transition-colors hover:text-[var(--text)]">
              About
            </a>
            <a href={SITE_CONFIG.rssPath} className="transition-colors hover:text-[var(--text)]">
              RSS
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-data">
            <span>Open to internships &amp; GSoC</span>
            <span>Pune, IN</span>
            <span>© 2026 Heet Mehta · Bricolage, Jakarta &amp; JetBrains Mono</span>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            data-testid="back-to-top-btn"
            className="btn-text !min-h-[36px] self-start text-[14px] md:self-auto"
          >
            <span className="btn-text-label">Back to top</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
