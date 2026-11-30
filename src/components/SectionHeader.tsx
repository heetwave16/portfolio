import React from "react";

interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  intro?: string;
  aside?: React.ReactNode;
}

/**
 * Editorial section header with architectural index mark, display title,
 * deck copy, and optional right-hand aside.
 */
export default function SectionHeader({
  index,
  label,
  title,
  intro,
  aside,
}: SectionHeaderProps) {
  return (
    <div className="section-head relative">
      <div className="relative">
        <span
          aria-hidden="true"
          className="font-display pointer-events-none -top-7 left-0 hidden select-none text-[clamp(3.5rem,7vw,5.5rem)] font-bold leading-none tracking-[-0.05em] text-[color-mix(in_oklch,var(--text)_4.5%,transparent)] sm:absolute sm:block"
        >
          {index}
        </span>
        <p className="eyebrow relative">
          {index} · {label}
        </p>
        <h2 data-kinetic-heading="" className="h2 relative mt-4">{title}</h2>
      </div>
      <div className="flex flex-col gap-4">
        {intro ? <p className="body-copy measure">{intro}</p> : null}
        {aside}
      </div>
    </div>
  );
}
