import React from "react";
import Link from "next/link";
import { ArrowUp, Github, Linkedin, Rss } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="footer overflow-hidden"
      style={{
        borderTop: "1px solid var(--glass-border-strong)",
        background: "var(--glass-bg)",
      }}
    >
      <div className="site-wrap">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span
              className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center font-body text-[length:var(--text-small)] font-semibold text-[var(--text)]"
              style={{
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--glass-border-strong)",
                background: "var(--glass-bg-strong)",
                boxShadow: "inset 0 1px 0 var(--glass-highlight)",
              }}
            >
              HM
              <span className="absolute -right-[3px] -top-[3px] h-[5px] w-[5px] rounded-full bg-[var(--accent)]" />
            </span>
            <p className="flex flex-wrap items-center gap-x-1.5 text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
              <span>©</span>
              <span className="mono-data">{year}</span>
              <span>Heet Mehta</span>
              <span aria-hidden="true">·</span>
              <span className="mono-data">18.52°N 73.85°E</span>
              <span aria-hidden="true">·</span>
              <span>{SITE_CONFIG.cityLabel}</span>
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[length:var(--text-small)] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              GitHub
            </a>
            <a
              href={SITE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[length:var(--text-small)] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              LinkedIn
            </a>
            <a
              href={SITE_CONFIG.rssPath}
              className="inline-flex items-center gap-1.5 text-[length:var(--text-small)] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              <Rss className="h-3.5 w-3.5" aria-hidden="true" />
              RSS
            </a>
            <Link
              href="/legal"
              className="inline-flex items-center text-[length:var(--text-small)] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              Legal
            </Link>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 text-[length:var(--text-small)] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>
        </div>

        <p className="small-copy mt-6 border-t border-[var(--border)] pt-5">
          {content.footer.credits}
        </p>

        <div
          aria-hidden="true"
          className="mt-8 select-none overflow-hidden border-t border-[var(--border)] pt-6"
        >
          <p className="wordmark text-center text-[color-mix(in_oklch,var(--text)_6%,transparent)] max-sm:whitespace-normal">
            Heet Mehta<span className="text-[color-mix(in_oklch,var(--accent)_35%,transparent)]">.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
