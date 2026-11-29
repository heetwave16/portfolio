"use client";

import React, { useCallback, useMemo, useState } from "react";
import { SITE_CONFIG } from "@/src/config";
import reposConfigRaw from "@/src/content/repos.config.json";
import { buildProjectModels } from "@/src/lib/github-transform";
import type { GitHubPayload, ProjectCardModel, ReposConfig } from "@/src/types/portfolio";
import { ThemeProvider } from "./ThemeProvider";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import SelectedWorkSection from "./SelectedWorkSection";
import GitHubPulseOpenSourceSection from "./GitHubPulseOpenSourceSection";
import AboutSection from "./AboutSection";
import ContactFooterSection from "./ContactFooterSection";
import ProjectDetailModal from "./ProjectDetailModal";

const reposConfig = reposConfigRaw as ReposConfig;

interface PortfolioAppProps {
  initialData: GitHubPayload | null;
}

export default function PortfolioApp({ initialData }: PortfolioAppProps) {
  const [payload, setPayload] = useState<GitHubPayload | null>(initialData);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectCardModel | null>(null);

  const projects = useMemo(() => {
    if (!payload?.repos) return [];
    return buildProjectModels(payload.repos, reposConfig);
  }, [payload]);

  const handleRefreshGitHub = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(SITE_CONFIG.apiEndpoint, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`GitHub sync returned HTTP ${response.status}. Showing cached data.`);
      }
      const nextPayload = (await response.json()) as GitHubPayload;
      setPayload(nextPayload);
    } catch {
      setErrorMessage("Could not refresh live GitHub data right now. Displaying cached snapshot.");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <Navbar isHome />
        <main id="main-content">
          <HeroSection />
          <SelectedWorkSection
            projects={projects}
            onSelectProject={setSelectedProject}
          />
          <GitHubPulseOpenSourceSection
            payload={payload}
            loading={loading}
            errorMessage={errorMessage}
            onRetry={handleRefreshGitHub}
          />
          <AboutSection />
        </main>
        <ContactFooterSection />
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </ThemeProvider>
  );
}
