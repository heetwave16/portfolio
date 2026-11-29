"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Github, Linkedin } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { formatIstClock } from "@/src/lib/hero-story";
import { activateAnchorOnSpace } from "@/src/lib/keyboard";
import { useLenisScroll } from "./ShellProviders";
import SplitMagneticButton from "./SplitMagneticButton";

const FOOTER_NAV = [
  { label: "Intro", href: "#top" },
  { label: "About", href: "#about" },
  { label: "What I Build", href: "#what-i-build" },
  { label: "Projects", href: "#projects" },
  { label: "GitHub Pulse", href: "#pulse" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  const [localTime, setLocalTime] = useState<string>("");
  const { scrollToAnchor, scrollToTop } = useLenisScroll();

  useEffect(() => {
    const sync = () => setLocalTime(formatIstClock(new Date()));
    const initial = setTimeout(sync, 0);
    const id = setInterval(sync, 1000);
    return () => {
      clearTimeout(initial);
      clearInterval(id);
    };
  }, []);

  return (
    <footer className="overflow-hidden bg-[var(--bg)] pt-16 pb-8 text-[var(--text)]">
      <div className="mx-auto max-w-[1440px] px-[var(--space-edge)]">
        {/* Top Closing CTA + Split Back-to-Top */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border)] pb-10 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-mono-data text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              DIRECT LINE · PUNE, IN
            </p>
            <h2
              className="mt-2 font-display font-bold tracking-tight text-[var(--text)]"
              style={{ fontSize: "var(--text-h2)", lineHeight: "var(--leading-tight)" }}
            >
              {content.footer.ctaHeading}
            </h2>
            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm">
              <a
                href={SITE_CONFIG.gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                onKeyDown={activateAnchorOnSpace}
                data-testid="footer-gmail-btn"
                className="hm-draw-underline font-mono-data font-semibold text-[var(--text)] hover:text-[var(--accent)]"
              >
                {SITE_CONFIG.email}
              </a>
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                onKeyDown={activateAnchorOnSpace}
                className="inline-flex items-center gap-1.5 font-mono-data text-xs uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
              >
                <Github className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={SITE_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                onKeyDown={activateAnchorOnSpace}
                data-testid="footer-linkedin-btn"
                className="inline-flex items-center gap-1.5 font-mono-data text-xs uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
              >
                <Linkedin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <SplitMagneticButton
            label={content.footer.backToTopLabel}
            variant="secondary"
            icon="arrow-up"
            onClick={scrollToTop}
            data-testid="back-to-top-btn"
            className="self-start md:self-auto"
          />
        </div>

        {/* Navigation + Availability + Live Pune Clock + Legal */}
        <div className="mt-7 flex flex-col justify-between gap-6 border-b border-[var(--border)] pb-8 lg:flex-row lg:items-center">
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {FOOTER_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  if (item.href === "#top") {
                    scrollToTop();
                  } else {
                    scrollToAnchor(item.href, { focusTarget: true, updateHistory: true });
                  }
                }}
                onKeyDown={activateAnchorOnSpace}
                className="font-mono-data text-xs uppercase tracking-[0.14em] text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/legal"
              className="font-mono-data text-xs uppercase tracking-[0.14em] text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
            >
              Legal
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-data text-xs text-[var(--text-muted)]">
            <span className="text-[var(--text)]">{content.footer.statusText}</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span className="tabular-nums">
              {SITE_CONFIG.cityLabel} · {localTime || "IST"}
            </span>
          </div>
        </div>

        {/* VS / Goods Giant Full-Width Wordmark Band */}
        <div className="pt-8 pb-4 select-none" data-testid="footer-giant-wordmark">
          <p
            aria-hidden="true"
            className="w-full text-center font-display font-extrabold leading-[0.84] tracking-[-0.045em] text-[var(--text)]"
            style={{ fontSize: "clamp(3.2rem, 13.8vw, 12.2rem)" }}
          >
            HEET <span className="text-[var(--accent)]">MEHTA</span>
          </p>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-2 border-t border-[var(--border)] pt-5 font-mono-data text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)] sm:flex-row sm:items-center">
          <span>© 2026 Heet Mehta · Pune, IN</span>
          <span>{content.footer.credits}</span>
        </div>
      </div>
    </footer>
  );
}
