import React from "react";
import type { GitHubPayload } from "@/src/types/portfolio";
import { ThemeProvider } from "./ThemeProvider";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import SelectedWorkSection from "./SelectedWorkSection";
import LabSection from "./LabSection";
import WritingSection from "./WritingSection";
import AboutSection from "./AboutSection";
import OpenSourceSection from "./OpenSourceSection";
import ContactSection from "./ContactSection";
import SiteFooter from "./SiteFooter";

interface PortfolioAppProps {
  initialData: GitHubPayload | null;
}

/**
 * Server-composed page shell. Section order (Prompt 5):
 * Home → Selected Work → Lab → Writing → About → Open Source → Contact.
 * Only the nav, theme toggle, clock, heatmap, copy button, and reveal
 * wrapper ship as client islands.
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

        <span id="work" className="block scroll-mt-24" aria-hidden="true" />
        <SelectedWorkSection />

        <LabSection />

        <WritingSection />

        <AboutSection />

        <OpenSourceSection payload={initialData} />

        <ContactSection />
      </main>

      <SiteFooter />
    </ThemeProvider>
  );
}
