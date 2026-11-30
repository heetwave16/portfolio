"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  FileDown,
  Github,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/src/config";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { getFocusableElements } from "@/src/lib/keyboard";
import { useTheme } from "./ThemeProvider";

const SECTIONS = [
  { index: "01", label: "About", href: "#about" },
  { index: "02", label: "Skills", href: "#skills" },
  { index: "03", label: "Open Source", href: "#open-source" },
  { index: "04", label: "Projects", href: "#projects" },
  { index: "05", label: "Education", href: "#education" },
  { index: "06", label: "Contact", href: "#contact" },
] as const;

const CASE_STUDY_LINKS = [
  { index: "CS01", label: "HackStack Case Study", href: "/projects/hackstack" },
  { index: "CS02", label: "Slate Vision CLI Case Study", href: "/projects/slate-vision-cli" },
] as const;

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface NavbarProps {
  isHome?: boolean;
}

export default function Navbar({ isHome = true }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("top");
  const progressBarRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const { theme, toggleTheme } = useTheme();

  const hrefFor = useCallback(
    (hash: string) => (isHome ? hash : `/${hash}`),
    [isHome]
  );

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
        progressBarRef.current.style.opacity = ratio > 0.01 ? "0.9" : "0";
      }
      if (isHome && window.scrollY < 100) {
        setActive((prev) => (prev === "top" ? prev : "top"));
      }
    };

    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  useEffect(() => {
    if (!isHome || typeof IntersectionObserver === "undefined") return;
    const ids = ["top", ...SECTIONS.map((s) => s.href.slice(1))];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const visibility = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibility.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        }
        if (window.scrollY < 100) {
          setActive("top");
          return;
        }
        let best = "top";
        let score = -1;
        for (const id of ids) {
          const value = visibility.get(id) ?? 0;
          if (value > score && value > 0) {
            score = value;
            best = id;
          }
        }
        if (score > 0) setActive(best);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.2, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    setQuery("");
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setQuery("");
            return false;
          }
          return true;
        });
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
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

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.index.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredCaseStudies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CASE_STUDY_LINKS;
    return CASE_STUDY_LINKS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.index.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-[var(--z-nav)] h-[var(--nav-height)]"
        style={{
          background: "var(--glass-header)",
          backdropFilter: "blur(32px) saturate(195%)",
          WebkitBackdropFilter: "blur(32px) saturate(195%)",
          borderBottom: "1px solid var(--glass-border)",
          boxShadow: "0 1px 0 var(--glass-highlight), 0 4px 24px -4px oklch(4% 0.025 320 / 0.18)",
        }}
      >
        <div className="site-wrap flex h-full items-center justify-between gap-4">
          <Link
            href={hrefFor("#top")}
            className="flex min-w-0 items-center gap-3"
            aria-label="Heet Mehta — back to top"
          >
            <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center text-[11px] font-bold tracking-[0.08em] text-[var(--text)]"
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
              <span className="absolute -right-[3px] -top-[3px] h-[6px] w-[6px] rounded-full bg-[var(--accent)]" />
            </span>
            <span className="font-display hidden truncate text-[17px] font-bold tracking-[-0.02em] text-[var(--text)] sm:block">
              Heet Mehta
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {SECTIONS.map((item) => {
              const target = hrefFor(item.href);
              const isActive = isHome && active === item.href.slice(1);
              const content = (
                <>
                  <span className="mono mr-1.5 text-[10px] text-[var(--text-muted)]">
                    {item.index}
                  </span>
                  <span>{item.label}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                      className="absolute bottom-[4px] left-[10px] right-[10px] h-[1.5px] bg-[var(--accent)]"
                    />
                  ) : null}
                </>
              );

              return isHome ? (
                <a
                  key={item.href}
                  href={target}
                  className="nav-link"
                  data-active={isActive}
                >
                  {content}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={target}
                  className="nav-link"
                  data-active={false}
                >
                  {content}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={SITE_CONFIG.resumePath}
              download="Heet-Mehta-Resume.pdf"
              className="btn btn-secondary hidden !min-h-[40px] !px-3.5 sm:inline-flex"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              Resume
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === "light"}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              title={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              className="btn-icon !h-[40px] !w-[40px] overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === "dark" ? (
                  <motion.span
                    key="sun"
                    initial={reduced ? { opacity: 1 } : { rotate: -45, opacity: 0, scale: 0.75 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={reduced ? { opacity: 0 } : { rotate: 45, opacity: 0, scale: 0.75 }}
                    transition={{ duration: reduced ? 0 : 0.16, ease: EASE }}
                    className="inline-flex"
                  >
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={reduced ? { opacity: 1 } : { rotate: 45, opacity: 0, scale: 0.75 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={reduced ? { opacity: 0 } : { rotate: -45, opacity: 0, scale: 0.75 }}
                    transition={{ duration: reduced ? 0 : 0.16, ease: EASE }}
                    className="inline-flex"
                  >
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-controls="site-menu"
              aria-label={open ? "Close navigation menu" : "Open navigation menu (Cmd+K)"}
              className="btn btn-secondary !min-h-[40px] !gap-2 !px-3"
            >
              <span className="hidden sm:inline">Index</span>
              <kbd className="mono hidden rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[9px] text-[var(--text-muted)] md:inline">
                ⌘K
              </kbd>
              {open ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div
          ref={progressBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-[var(--accent)]"
          style={{
            transform: "scaleX(0)",
            opacity: 0,
            willChange: "transform, opacity",
          }}
        />
      </header>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[var(--z-menu)] flex justify-end">
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              onClick={() => closeMenu(true)}
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            />

            <motion.div
              id="site-menu"
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site index"
              initial={reduced ? { opacity: 1 } : { x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { x: 32, opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.3, ease: EASE }}
              className="relative z-10 flex h-full w-full max-w-[440px] flex-col justify-between overflow-y-auto p-6 shadow-2xl sm:p-8"
              style={{
                background: "var(--glass-bg-strong)",
                backdropFilter: "blur(36px) saturate(200%)",
                WebkitBackdropFilter: "blur(36px) saturate(200%)",
                borderLeft: "1px solid var(--glass-border-strong)",
                boxShadow: "inset 1px 0 0 var(--glass-highlight), -24px 0 60px -12px oklch(4% 0.025 320 / 0.3)",
              }}
            >
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-5">
                  <span className="eyebrow !text-[var(--accent-text)]">
                    Portfolio index
                  </span>
                  <button
                    type="button"
                    onClick={() => closeMenu(true)}
                    className="btn-icon !h-[38px] !w-[38px]"
                    aria-label="Close menu"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="relative mt-4">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Jump to section or case study…"
                    aria-label="Filter sections and case studies"
                    className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-9 pr-3 text-[13px] text-[var(--text)] placeholder:text-[var(--text-muted)]"
                  />
                </div>

                <nav aria-label="All sections" className="mt-4">
                  {filteredSections.map((item, idx) => {
                    const target = hrefFor(item.href);
                    const rowClass =
                      "group flex min-h-[54px] items-center justify-between gap-4 border-b border-[var(--border)] py-2.5 transition-colors hover:text-[var(--accent-text)]";
                    const inner = (
                      <>
                        <span className="flex items-baseline gap-3">
                          <span className="mono text-[11px] text-[var(--accent-text)]">
                            {item.index}
                          </span>
                          <span className="font-display text-[24px] font-bold tracking-[-0.03em]">
                            {item.label}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]"
                          aria-hidden="true"
                        />
                      </>
                    );

                    return (
                      <motion.div
                        key={item.href}
                        initial={reduced ? false : { opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: reduced ? 0 : 0.24,
                          delay: reduced ? 0 : idx * 0.03,
                          ease: EASE,
                        }}
                      >
                        {isHome ? (
                          <a
                            href={target}
                            onClick={() => closeMenu(false)}
                            className={rowClass}
                          >
                            {inner}
                          </a>
                        ) : (
                          <Link
                            href={target}
                            onClick={() => closeMenu(false)}
                            className={rowClass}
                          >
                            {inner}
                          </Link>
                        )}
                      </motion.div>
                    );
                  })}

                  {filteredCaseStudies.length > 0 ? (
                    <div className="mt-5">
                      <p className="mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        Documented case studies
                      </p>
                      <div className="mt-2">
                        {filteredCaseStudies.map((study) => (
                          <Link
                            key={study.href}
                            href={study.href}
                            onClick={() => closeMenu(false)}
                            className="group flex min-h-[44px] items-center justify-between gap-3 border-b border-[var(--border)] py-2 text-[14px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
                          >
                            <span className="flex items-center gap-2.5">
                              <span className="mono text-[10px] text-[var(--accent-text)]">
                                {study.index}
                              </span>
                              <span>{study.label}</span>
                            </span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-text)]"
                              aria-hidden="true"
                            />
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {filteredSections.length === 0 && filteredCaseStudies.length === 0 ? (
                    <p className="py-6 text-[13px] text-[var(--text-muted)]">
                      No matching sections for &ldquo;{query}&rdquo;.
                    </p>
                  ) : null}
                </nav>
              </div>

              <div className="mt-8 border-t border-[var(--border)] pt-6">
                <p className="mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Direct line · {SITE_CONFIG.cityLabel}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="btn btn-primary !min-h-[44px] !px-3"
                    onClick={() => closeMenu(false)}
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email
                  </a>
                  <a
                    href={SITE_CONFIG.resumePath}
                    download="Heet-Mehta-Resume.pdf"
                    className="btn btn-secondary !min-h-[44px] !px-3"
                    onClick={() => closeMenu(false)}
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    Resume
                  </a>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link text-[13px]"
                    onClick={() => closeMenu(false)}
                  >
                    <Github className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                    GitHub
                  </a>
                  <a
                    href={SITE_CONFIG.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link text-[13px]"
                    onClick={() => closeMenu(false)}
                  >
                    <Linkedin className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                    LinkedIn
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
