import React from "react";
import Link from "next/link";
import { ArrowUp, Github, Linkedin, Rss } from "lucide-react";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer overflow-hidden" style={{
      borderTop: "1px solid var(--glass-border-strong)",
      background: "var(--glass-bg)",
      backdropFilter: "blur(20px) saturate(165%)",
      WebkitBackdropFilter: "blur(20px) saturate(165%)",
    }}>
      <div className="site-wrap">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center text-[10px] font-bold tracking-[0.08em] text-[var(--text)]"
              style={{
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--glass-border-strong)",
                background: "var(--glass-bg-strong)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                boxShadow: "inset 0 1px 0 var(--glass-highlight)",
              }}
            >
              HM
              <span className="absolute -right-[3px] -top-[3px] h-[5px] w-[5px] rounded-full bg-[var(--accent)]" />
            </span>
            <p className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
              © {year} Heet Mehta · 18.52°N 73.85°E · {SITE_CONFIG.cityLabel}
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              GitHub
            </a>
            <a
              href={SITE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              LinkedIn
            </a>
            <a
              href={SITE_CONFIG.rssPath}
              className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              <Rss className="h-3.5 w-3.5" aria-hidden="true" />
              RSS
            </a>
            <Link
              href="/legal"
              className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              Legal
            </Link>
            <a
              href="#top"
              className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>
        </div>

        <p className="mt-6 border-t border-[var(--border)] pt-5 text-[11px] leading-relaxed text-[var(--text-muted)]">
          {content.footer.credits}
        </p>

        <div
          aria-hidden="true"
          className="mt-8 select-none overflow-hidden border-t border-[var(--border)] pt-6"
        >
          <p className="wordmark text-center text-[clamp(2.6rem,11vw,8.75rem)] text-[color-mix(in_oklch,var(--text)_6%,transparent)]">
            Heet Mehta<span className="text-[color-mix(in_oklch,var(--accent)_35%,transparent)]">.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
