"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import reposConfigRaw from "@/src/content/repos.config.json";
import {
  buildProjectModels,
  deriveProjectCategories,
  shouldShowStarsSort,
  sortProjects,
} from "@/src/lib/github-transform";
import type { GitHubPayload, ProjectSortMode, ReposConfig } from "@/src/types/portfolio";
import { ThemeProvider } from "./ThemeProvider";
import Navbar from "./Navbar";
import ProjectsSection from "./ProjectsSection";

const reposConfig = reposConfigRaw as ReposConfig;

export default function LabWorkbenchClient({
  initialData,
}: {
  initialData: GitHubPayload | null;
}) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortMode, setSortMode] = useState<ProjectSortMode>("featured");

  const allProjects = useMemo(() => {
    if (!initialData?.repos) return [];
    return buildProjectModels(initialData.repos, reposConfig);
  }, [initialData]);

  const categories = useMemo(
    () => deriveProjectCategories(allProjects),
    [allProjects]
  );

  const visibleProjects = useMemo(() => {
    const filtered =
      activeCategory === "All"
        ? allProjects
        : allProjects.filter((p) => p.category === activeCategory);
    return sortProjects(filtered, sortMode);
  }, [allProjects, activeCategory, sortMode]);

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <Navbar isHome={false} />
        <main id="main-content" className="py-10">
          <div className="site-container mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
            <div>
              <p className="type-mono-label mb-1 text-[var(--accent)]">
                Unlinked Lab Experiment · Noindex
              </p>
              <h1 className="font-display text-3xl text-[var(--text)]">
                Repository Inspector Workbench
              </h1>
            </div>
            <Link href="/" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Portfolio</span>
            </Link>
          </div>

          <ProjectsSection
            projects={visibleProjects}
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            sortMode={sortMode}
            onSortChange={setSortMode}
            showStarsSort={shouldShowStarsSort(allProjects)}
            loading={false}
          />
        </main>
      </div>
    </ThemeProvider>
  );
}
