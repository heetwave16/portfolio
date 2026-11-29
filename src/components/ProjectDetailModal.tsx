"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Braces,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Gamepad2,
  Github,
  Globe,
  Layers,
  Package,
  ShieldCheck,
  Sparkles,
  Terminal,
  Workflow,
  X,
} from "lucide-react";
import { getCaseStudyByRepoName } from "@/src/lib/case-studies";
import type { ProjectCardModel } from "@/src/types/portfolio";

interface ProjectDetailModalProps {
  project: ProjectCardModel | null;
  onClose: () => void;
}

function getTechIcon(label: string) {
  const normalized = label.toLowerCase();
  if (normalized.includes("next") || normalized.includes("web") || normalized.includes("vercel")) {
    return Globe;
  }
  if (normalized.includes("typescript") || normalized.includes("javascript") || normalized.includes("python")) {
    return Code2;
  }
  if (normalized.includes("react") || normalized.includes("tailwind") || normalized.includes("radix") || normalized.includes("framer") || normalized.includes("motion")) {
    return Layers;
  }
  if (normalized.includes("supabase") || normalized.includes("postgres") || normalized.includes("sql")) {
    return Database;
  }
  if (normalized.includes("zod") || normalized.includes("vitest") || normalized.includes("test") || normalized.includes("mit")) {
    return ShieldCheck;
  }
  if (normalized.includes("xterm") || normalized.includes("cli") || normalized.includes("posix") || normalized.includes("shell")) {
    return Terminal;
  }
  if (normalized.includes("vite") || normalized.includes("jszip") || normalized.includes("tanstack")) {
    return Package;
  }
  if (normalized.includes("game") || normalized.includes("grid") || normalized.includes("keyboard")) {
    return Gamepad2;
  }
  if (normalized.includes("state") || normalized.includes("workflow") || normalized.includes("api")) {
    return Workflow;
  }
  if (normalized.includes("ai") || normalized.includes("llm")) {
    return Sparkles;
  }
  if (normalized.includes("json")) {
    return Braces;
  }
  return Cpu;
}

function formatDateShort(iso: string | null | undefined): string {
  if (!iso) return "2026";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "2026";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
    triggerRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus?.();
    };
  }, [project, onClose]);

  const caseStudy = project ? getCaseStudyByRepoName(project.repoName) : undefined;
  const techList = project
    ? project.techStack.length > 0
      ? project.techStack
      : project.languages.map((lang) => lang.name)
    : [];

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          data-testid="project-detail-modal"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65"
            aria-hidden="true"
          />

          {/* Slide-over Panel */}
          <motion.div
            initial={{ x: "100%", opacity: 0.9 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.9 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 flex h-full w-full max-w-[640px] flex-col border-l border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-6 py-4">
              <div className="min-w-0">
                <p className="type-mono-label text-[var(--text-muted)]">
                  {project.category} · Updated {formatDateShort(project.latestCommitDate || project.pushedAt)}
                </p>
                <h2
                  id="project-modal-title"
                  className="font-display mt-1 truncate text-2xl text-[var(--text)]"
                >
                  {project.title}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                data-testid="project-modal-close"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--border-strong)] active:scale-[0.97]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 pt-6 pb-10">
              {project.image && (
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
                  <Image
                    src={project.image}
                    alt={`${project.title} preview screenshot`}
                    fill
                    sizes="(max-width: 640px) 100vw, 590px"
                    referrerPolicy="no-referrer"
                    className="object-cover object-top"
                  />
                </div>
              )}

              <div>
                <p className="type-mono-label mb-2 text-[var(--accent)]">{project.role}</p>
                <p className="text-[17px] leading-relaxed text-[var(--text)]">
                  {project.pitch}
                </p>
              </div>

              {/* Technology Stack with lucide-react icons */}
              {techList.length > 0 && (
                <div className="space-y-3 border-t border-[var(--border)] pt-5">
                  <h3 className="type-mono-label text-[var(--text-muted)]">
                    Technologies &amp; Stack
                  </h3>
                  <ul
                    className="flex flex-wrap gap-2"
                    data-testid="modal-tech-stack"
                  >
                    {techList.map((tech) => {
                      const Icon = getTechIcon(tech);
                      return (
                        <li
                          key={tech}
                          className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[13px] text-[var(--text)]"
                        >
                          <Icon
                            className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          <span className="font-mono-data">{tech}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Problem / Architecture / Contribution */}
              {project.problemStatement && (
                <div className="space-y-2 border-t border-[var(--border)] pt-5">
                  <h3 className="type-mono-label text-[var(--text-muted)]">Problem</h3>
                  <p className="text-[15px] leading-relaxed text-[var(--text-muted)]">
                    {project.problemStatement}
                  </p>
                </div>
              )}

              {project.solutionArchitecture && (
                <div className="space-y-2 border-t border-[var(--border)] pt-5">
                  <h3 className="type-mono-label text-[var(--text-muted)]">
                    Architecture &amp; Implementation
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[var(--text-muted)]">
                    {project.solutionArchitecture}
                  </p>
                </div>
              )}

              {project.individualContribution && (
                <div className="space-y-2 border-t border-[var(--border)] pt-5">
                  <h3 className="type-mono-label text-[var(--text-muted)]">
                    Individual Contribution
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[var(--text-muted)]">
                    {project.individualContribution}
                  </p>
                </div>
              )}

              {project.latestCommitMessage && (
                <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="type-mono-label mb-1 text-[var(--text-muted)]">
                    Latest Commit
                  </p>
                  <p className="font-mono-data text-[13px] text-[var(--text)]">
                    {project.latestCommitMessage}
                  </p>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  data-testid="modal-live-demo"
                >
                  <span>Live Demo</span>
                  <span className="btn-chip" aria-hidden="true">
                    <ExternalLink className="h-4 w-4" />
                  </span>
                </a>
              ) : (
                <span className="font-mono-data rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2 text-[12px] text-[var(--text-muted)]">
                  Source-only repository
                </span>
              )}

              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>GitHub</span>
              </a>

              {caseStudy && (
                <Link
                  href={`/projects/${caseStudy.slug}`}
                  onClick={onClose}
                  className="btn-text ml-auto"
                >
                  <span className="btn-text-label">Case Study</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
