import React from "react";

interface SectionHeaderProps {
  index?: string;
  label: string;
  title: string;
  intro?: string;
  aside?: React.ReactNode;
}

/**
 * Editorial section header with eyebrow label, display title,
 * deck copy, and optional right-hand aside.
 */
export default function SectionHeader({
  label,
  title,
  intro,
  aside,
}: SectionHeaderProps) {
  return (
    <div className="section-head">
      <div>
        <p className="eyebrow">{label}</p>
        <h2 className="h2 mt-4">{title}</h2>
      </div>
      <div className="flex flex-col gap-4">
        {intro ? <p className="lead measure">{intro}</p> : null}
        {aside}
      </div>
    </div>
  );
}
