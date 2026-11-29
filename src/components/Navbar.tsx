"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Menu,
  X,
  ArrowUpRight,
  FileDown,
  Mail,
  Sun,
  Moon,
  Github,
  Linkedin,
} from "lucide-react";
import { SITE_CONFIG } from "@/src/config";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  activateAnchorOnSpace,
  getFocusableElements,
  getNextRovingIndex,
} from "@/src/lib/keyboard";
import { useLenisScroll, useTheme } from "./ShellProviders";

const SECTION_LINKS = [
  { index: "01", label: "Intro", href: "#top", id: "top" },
  { index: "02", label: "About", href: "#about", id: "about" },
  { index: "03", label: "What I Build", href: "#what-i-build", id: "what-i-build" },
  { index: "04", label: "Skills & Open Source", href: "#open-source", id: "open-source" },
  { index: "05", label: "Projects", href: "#projects", id: "projects" },
  { index: "06", label: "GitHub Pulse", href: "#pulse", id: "pulse" },
  { index: "07", label: "Education", href: "#education", id: "education" },
  { index: "08", label: "Contact", href: "#contact", id: "contact" },
];

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>("top");
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pendingFocusTargetRef = useRef<"first" | "last" | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollToAnchor, scrollToTop } = useLenisScroll();
  const { theme, toggleTheme } = useTheme();

  // Track currently visible section via IntersectionObserver for active nav indicator
  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const observedIds = SECTION_LINKS.map((s) => s.id);
    const elements = observedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const visibility = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibility.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = "top";
        let bestScore = -1;
        for (const id of observedIds) {
          const score = visibility.get(id) ?? 0;
          if (score > bestScore && score > 0) {
            bestScore = score;
            bestId = id;
          }
        }
        if (bestScore > 0) {
          setActiveSectionId(bestId);
        }
      },
      {
        rootMargin: "-18% 0px -48% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const targetEdge = pendingFocusTargetRef.current;
    pendingFocusTargetRef.current = null;
    const rafId = requestAnimationFrame(() => {
      const items = getFocusableElements(menuRef.current);
      if (items.length === 0) return;
      if (targetEdge === "last") {
        items[items.length - 1].focus();
      } else {
        items[0].focus();
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }

      // Focus trap inside open menu panel
      if (e.key === "Tab" && menuRef.current) {
        const items = getFocusableElements(menuRef.current);
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeMenu]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        pendingFocusTargetRef.current = "first";
        setOpen(true);
      } else {
        const items = getFocusableElements(menuRef.current);
        items[0]?.focus();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        pendingFocusTargetRef.current = "last";
        setOpen(true);
      } else {
        const items = getFocusableElements(menuRef.current);
        items[items.length - 1]?.focus();
      }
    }
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = getFocusableElements(menuRef.current);
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    const nextIndex = getNextRovingIndex(currentIndex, items.length, e.key, "vertical");
    if (nextIndex !== null) {
      e.preventDefault();
      items[nextIndex]?.focus();
    }
  };

  const handleAnchorLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    closeOverlay = false
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (closeOverlay) {
      setOpen(false);
    }
    if (href === "#top") {
      scrollToTop();
      return;
    }
    scrollToAnchor(href, { focusTarget: true, updateHistory: true });
  };

  const activeSection = SECTION_LINKS.find((s) => s.id === activeSectionId) ?? SECTION_LINKS[0];

  return (
    <>
      <header
        data-testid="site-navbar"
        style={{ backgroundColor: "var(--bg)" }}
        className="fixed top-0 right-0 left-0 z-[var(--z-nav)] h-[var(--nav-height)] border-b border-[var(--border)] transition-colors duration-200"
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-[var(--space-edge)]">
          {/* Left: Monogram + Active Section Indicator */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#top"
              onClick={(e) => handleAnchorLinkClick(e, "#top")}
              onKeyDown={activateAnchorOnSpace}
              className="font-mono-data inline-flex items-center gap-2 rounded-[var(--radius-sm)] text-sm font-semibold tracking-[var(--tracking-mono)] text-[var(--text)] transition-colors hover:text-[var(--accent)] whitespace-nowrap shrink-0"
              aria-label="Back to top"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-bold text-[var(--text)]">
                H<span className="text-[var(--accent)]">M</span>
              </span>
            </a>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[var(--border)] md:inline-block"
            />

            <span
              data-testid="nav-active-section"
              className="font-mono-data hidden items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)] md:inline-flex"
            >
              <span className="text-[var(--accent)] tabular-nums">{activeSection.index}</span>
              <span>{activeSection.label}</span>
            </span>
          </div>

          {/* Center: Name */}
          <a
            href="#top"
            onClick={(e) => handleAnchorLinkClick(e, "#top")}
            onKeyDown={activateAnchorOnSpace}
            className="font-display rounded-[var(--radius-sm)] px-1 text-base font-bold tracking-tight text-[var(--text)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--accent)] sm:text-lg"
          >
            {SITE_CONFIG.fullName}
          </a>

          {/* Right: Theme toggle + MENU button */}
          <div className="relative flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="theme-toggle"
              onClick={toggleTheme}
              aria-pressed={theme === "light"}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="font-mono-data inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-2 text-xs font-medium tracking-[var(--tracking-mono)] text-[var(--text)] transition-colors duration-200 hover:border-[var(--accent)] hover:bg-[var(--surface-2)] whitespace-nowrap shrink-0 cursor-pointer sm:px-3"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[var(--text)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--text)]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{theme === "dark" ? "LIGHT" : "DARK"}</span>
            </button>

            <button
              ref={triggerRef}
              type="button"
              data-testid="menu-toggle"
              onClick={() => {
                if (!open) {
                  pendingFocusTargetRef.current = "first";
                }
                setOpen((prev) => !prev);
              }}
              onKeyDown={handleTriggerKeyDown}
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-controls="site-menu-dropdown"
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              className="font-mono-data inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium tracking-[var(--tracking-mono)] text-[var(--text)] transition-colors duration-200 hover:border-[var(--accent)] hover:bg-[var(--surface-2)] whitespace-nowrap shrink-0 cursor-pointer sm:px-4"
            >
              <span>{open ? "CLOSE" : "MENU"}</span>
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Right-side overlay panel (full-screen on mobile) with staggered links + focus trap */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[var(--z-menu)] flex justify-end">
            {/* Backdrop */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.25 }}
              onClick={() => closeMenu(true)}
              className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            />

            {/* Slide-over panel */}
            <motion.div
              id="site-menu-dropdown"
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              onKeyDown={handleMenuKeyDown}
              initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 32 }}
              transition={{ duration: reducedMotion ? 0 : 0.35, ease: EDITORIAL_EASE }}
              style={{ backgroundColor: "var(--bg)" }}
              className="relative z-10 flex h-full w-full flex-col justify-between overflow-y-auto border-l border-[var(--border-strong)] p-6 shadow-2xl sm:max-w-[420px] sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-5">
                  <span className="font-mono-data text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                    PORTFOLIO INDEX
                  </span>
                  <button
                    type="button"
                    onClick={() => closeMenu(true)}
                    className="font-mono-data inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs uppercase tracking-[0.14em] text-[var(--text)] transition-colors hover:border-[var(--accent)] cursor-pointer"
                  >
                    <span>CLOSE</span>
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Section navigation" className="mt-4 flex flex-col">
                  {SECTION_LINKS.map((item, idx) => {
                    const isActive = activeSectionId === item.id;
                    return (
                      <motion.a
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? "location" : undefined}
                        onClick={(e) => handleAnchorLinkClick(e, item.href, true)}
                        onKeyDown={activateAnchorOnSpace}
                        initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: reducedMotion ? 0 : 0.42,
                          delay: reducedMotion ? 0 : idx * 0.06,
                          ease: EDITORIAL_EASE,
                        }}
                        className={`group flex min-h-[48px] items-center justify-between border-b border-[var(--border)] py-3 transition-colors ${
                          isActive
                            ? "text-[var(--accent)]"
                            : "text-[var(--text)] hover:text-[var(--accent)]"
                        }`}
                      >
                        <span className="font-display text-xl font-semibold tracking-tight">
                          {item.label}
                        </span>
                        <span
                          className={`font-mono-data text-xs tabular-nums transition-transform duration-200 group-hover:translate-x-0.5 ${
                            isActive ? "font-bold text-[var(--accent)]" : "text-[var(--text-muted)]"
                          }`}
                        >
                          {item.index}
                        </span>
                      </motion.a>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom fast-reach actions */}
              <div className="mt-8 flex flex-col gap-3 border-t border-[var(--border)] pt-6">
                <p className="font-mono-data text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Internships · GSoC · Hackathons
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={SITE_CONFIG.gmailComposeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    onClick={() => setOpen(false)}
                    onKeyDown={activateAnchorOnSpace}
                    data-testid="menu-gmail-btn"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-2.5 font-mono-data text-xs font-bold uppercase tracking-[0.12em] text-[var(--on-accent)] transition-opacity hover:opacity-90 whitespace-nowrap"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Email</span>
                  </a>
                  <a
                    href={SITE_CONFIG.resumePath}
                    download="Heet-Mehta-Resume.pdf"
                    onClick={() => setOpen(false)}
                    onKeyDown={activateAnchorOnSpace}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 font-mono-data text-xs font-bold uppercase tracking-[0.12em] text-[var(--text)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume</span>
                  </a>
                </div>

                <div className="flex items-center justify-between pt-2 font-mono-data text-xs text-[var(--text-muted)]">
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    onKeyDown={activateAnchorOnSpace}
                    className="inline-flex items-center gap-1.5 py-1 transition-colors hover:text-[var(--text)]"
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
                    data-testid="menu-linkedin-btn"
                    className="inline-flex items-center gap-1.5 py-1 transition-colors hover:text-[var(--text)]"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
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
