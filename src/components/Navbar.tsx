"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/src/config";
import { getFocusableElements } from "@/src/lib/keyboard";

export const NAV_ITEMS = [
  { id: "top", label: "Home", href: "#top" },
  { id: "work", label: "Work", href: "#work" },
  { id: "lab", label: "Lab", href: "#lab" },
  { id: "writing", label: "Writing", href: "#writing" },
  { id: "about", label: "About", href: "#about" },
  { id: "open-source", label: "Open Source", href: "#open-source" },
  { id: "contact", label: "Contact", href: "#contact" },
] as const;

const CASE_STUDY_LINKS = [
  { label: "HackStack Case Study", href: "/projects/hackstack" },
  { label: "Slate Vision CLI Case Study", href: "/projects/slate-vision-cli" },
] as const;

interface NavbarProps {
  isHome?: boolean;
}

export default function Navbar({ isHome = true }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("top");
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const hrefFor = useCallback(
    (hash: string) => (isHome ? hash : `/${hash}`),
    [isHome]
  );

  useEffect(() => {
    if (!isHome) return;

    const resolveActiveSection = () => {
      if (window.scrollY < 140) {
        setActive("top");
        return;
      }

      const probeY = window.scrollY + 180;
      let current = "top";
      let bestTop = -Infinity;

      for (const item of NAV_ITEMS) {
        if (item.id === "top") continue;
        const el = document.getElementById(item.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (probeY >= top && top >= bestTop) {
          bestTop = top;
          current = item.id;
        }
      }

      setActive((prev) => (prev === current ? prev : current));
    };

    resolveActiveSection();
    window.addEventListener("scroll", resolveActiveSection, { passive: true });
    window.addEventListener("resize", resolveActiveSection, { passive: true });
    return () => {
      window.removeEventListener("scroll", resolveActiveSection);
      window.removeEventListener("resize", resolveActiveSection);
    };
  }, [isHome]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      const first = menuRef.current
        ? getFocusableElements(menuRef.current)[0]
        : undefined;
      first?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }
      if (event.key !== "Tab" || !menuRef.current) return;
      const items = getFocusableElements(menuRef.current);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeMenu]);

  return (
    <>
      <header className="site-nav hero-enter-nav">
        <div className="site-wrap flex h-full items-center justify-between gap-4">
          <Link
            href={hrefFor("#top")}
            className="inline-flex shrink-0 items-center gap-2 font-mono text-[13px] font-medium text-[var(--text)]"
            aria-label="Heet Mehta — Home"
          >
            <span className="text-[var(--accent)]" aria-hidden="true">
              $
            </span>
            <span>HM</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex xl:gap-3"
          >
            {NAV_ITEMS.map((item) => {
              const target = hrefFor(item.href);
              const isActive = isHome && active === item.id;

              return isHome ? (
                <a
                  key={item.id}
                  href={target}
                  onClick={() => setActive(item.id)}
                  className="nav-link"
                  data-active={isActive}
                  aria-current={isActive ? "location" : undefined}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.id}
                  href={target}
                  className="nav-link"
                  data-active={false}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <a
              href={SITE_CONFIG.resumePath}
              download="Heet-Mehta-Resume.pdf"
              className="hidden min-h-[36px] items-center rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--surface)] px-3.5 font-mono text-[12px] font-medium text-[var(--text)] transition-colors duration-[250ms] sm:inline-flex"
            >
              Resume.pdf
            </a>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-controls="site-menu"
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--surface)] px-3.5 font-mono text-[12px] font-medium text-[var(--text)] lg:hidden"
            >
              <span className="text-[var(--accent)]" aria-hidden="true">
                $
              </span>
              <span>{open ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-[var(--z-menu)] flex justify-end lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => closeMenu(true)}
            className="absolute inset-0 bg-[#0A0B0D]/80"
          />

          <div
            id="site-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="relative z-10 flex h-full w-full max-w-[360px] flex-col justify-between overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-6"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <span className="font-mono text-[12px] text-[var(--muted)]">
                  <span className="text-[var(--accent)]">$</span> navigation
                </span>
                <button
                  type="button"
                  onClick={() => closeMenu(true)}
                  className="inline-flex min-h-[34px] items-center rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--raised)] px-3 font-mono text-[12px] text-[var(--text)]"
                >
                  Esc
                </button>
              </div>

              <nav aria-label="Mobile navigation" className="mt-4">
                {NAV_ITEMS.map((item) => {
                  const target = hrefFor(item.href);
                  const isActive = isHome && active === item.id;
                  const className = `flex min-h-[48px] items-center justify-between border-b border-[var(--border)] py-2 font-body text-[17px] font-medium ${
                    isActive ? "text-[var(--accent)]" : "text-[var(--text)]"
                  }`;

                  return isHome ? (
                    <a
                      key={item.id}
                      href={target}
                      onClick={() => {
                        setActive(item.id);
                        closeMenu(false);
                      }}
                      className={className}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[12px] text-[var(--muted)]">
                        ↵
                      </span>
                    </a>
                  ) : (
                    <Link
                      key={item.id}
                      href={target}
                      onClick={() => closeMenu(false)}
                      className={className}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[12px] text-[var(--muted)]">
                        ↵
                      </span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-6">
                <p className="font-mono text-[11px] text-[var(--muted)]">
                  Case studies
                </p>
                <div className="mt-2">
                  {CASE_STUDY_LINKS.map((study) => (
                    <Link
                      key={study.href}
                      href={study.href}
                      onClick={() => closeMenu(false)}
                      className="flex min-h-[42px] items-center justify-between border-b border-[var(--border)] py-2 text-[14px] text-[var(--muted)]"
                    >
                      <span>{study.label}</span>
                      <span className="font-mono text-[12px] text-[var(--accent)]">
                        ↗
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                onClick={() => closeMenu(false)}
                className="hero-cta-primary flex-1 !min-h-[42px] !px-3 text-center"
              >
                Email
              </a>
              <a
                href={SITE_CONFIG.resumePath}
                download="Heet-Mehta-Resume.pdf"
                onClick={() => closeMenu(false)}
                className="hero-cta-secondary flex-1 !min-h-[42px] !px-3 text-center"
              >
                Resume.pdf
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
