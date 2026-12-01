import React from "react";
import content from "@/src/content/content.json";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

export default function AboutSection() {
  const { about } = content;

  return (
    <section id="about" className="section">
      <div className="site-wrap">
        <SectionHeader
          label={about.eyebrow}
          title={about.heading}
        />

        <Reveal>
          <p className="measure font-body text-[length:var(--text-lead)] font-normal leading-[var(--leading-body)] text-[var(--muted)]">
            {about.paragraph}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
