import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/src/config";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col justify-between bg-[var(--bg)] px-[var(--space-edge)] py-10 text-[var(--text)]">
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between border-b border-[var(--border)] pb-5">
        <Link
          href="/"
          className="font-display text-lg font-extrabold tracking-tight text-[var(--text)] hover:text-[var(--accent)]"
        >
          HEET<span className="text-[var(--accent)]">.</span>MEHTA
        </Link>
        <span className="font-mono-data text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
          STATUS 404 · PUNE, IN
        </span>
      </header>

      <section className="mx-auto my-16 flex w-full max-w-[1440px] flex-col items-start">
        <span className="font-mono-data text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
          ROUTE NOT FOUND
        </span>

        <h1
          className="mt-4 font-display font-extrabold leading-[0.86] tracking-[-0.05em] text-[var(--text)]"
          style={{ fontSize: "clamp(6.5rem, 22vw, 15rem)" }}
        >
          404<span className="text-[var(--accent)]">.</span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
          This route isn&apos;t in the portfolio index. Head back to the start or jump straight to
          projects and direct contact.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="hm-btn-sheen inline-flex items-stretch border border-[var(--accent)] bg-[var(--accent)] font-mono-data text-xs font-bold uppercase tracking-[0.16em] text-[var(--on-accent)] transition-opacity hover:opacity-95"
          >
            <span className="flex items-center px-5 py-3.5">Back to Home</span>
            <span className="flex items-center border-l border-white/25 px-3.5 py-3.5">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/#projects"
            className="inline-flex items-stretch border border-[var(--border-strong)] bg-[var(--surface)] font-mono-data text-xs uppercase tracking-[0.16em] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
          >
            <span className="flex items-center px-5 py-3.5">View Projects</span>
            <span className="flex items-center border-l border-[var(--border)] px-3.5 py-3.5 text-[var(--accent)]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <a
            href={SITE_CONFIG.gmailComposeUrl}
            target="_blank"
            rel="noopener noreferrer"
            referrerPolicy="no-referrer"
            className="inline-flex items-center gap-2 border border-[var(--border)] px-4 py-3.5 font-mono-data text-xs uppercase tracking-[0.14em] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <Mail className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>Email Heet</span>
          </a>
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5 font-mono-data text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
        <span>© 2026 Heet Mehta · Pune, IN</span>
        <span>Internships · GSoC · Hackathons</span>
      </footer>
    </main>
  );
}
