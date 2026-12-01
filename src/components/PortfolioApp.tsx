import React from "react";
import type { GitHubPayload } from "@/src/types/portfolio";
import { ThemeProvider } from "./ThemeProvider";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import AboutSection from "./AboutSection";
import SkillsSection from "./SkillsSection";
import OpenSourceSection from "./OpenSourceSection";
import SelectedWorkSection from "./SelectedWorkSection";
import EducationAchievementsSection from "./EducationAchievementsSection";
import ContactSection from "./ContactSection";
import SiteFooter from "./SiteFooter";

interface PortfolioAppProps {
  initialData: GitHubPayload | null;
}

/**
 * Server-composed page shell. Only the nav, theme toggle, clock, heatmap,
 * copy button, and reveal wrapper ship as client islands.
 */
export default function PortfolioApp({ initialData }: PortfolioAppProps) {
  return (
    <ThemeProvider>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar isHome />

      <main id="main-content">
        <HeroSection payload={initialData} />
        <AboutSection />
        <span id="lab" className="block scroll-mt-24" aria-hidden="true" />
        <SkillsSection />
        <OpenSourceSection payload={initialData} />
        <span id="work" className="block scroll-mt-24" aria-hidden="true" />
        <SelectedWorkSection />
        <span id="writing" className="block scroll-mt-24" aria-hidden="true" />
        <EducationAchievementsSection />
        <ContactSection />
      </main>

      <SiteFooter />
    </ThemeProvider>
  );
}
