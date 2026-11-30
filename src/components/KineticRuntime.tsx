import React from "react";
import GooeyCursor from "./GooeyCursor";
import KineticScrollController from "./KineticScrollController";

/**
 * Global kinetic enhancement layer:
 * - Shared SVG filters for the elastic gooey cursor and RGB chromatic split
 * - 60fps requestAnimationFrame scroll physics + clip-path curtain scrubber
 * - Elastic magnetic/link-wrapping gooey cursor (fine pointer + non-reduced motion)
 */
export default function KineticRuntime() {
  return (
    <>
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed h-0 w-0 overflow-hidden"
        focusable="false"
      >
        <defs>
          <filter id="gooey-cursor-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>

          <filter id="kinetic-rgb-red" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            />
          </filter>

          <filter id="kinetic-rgb-cyan" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      <KineticScrollController />
      <GooeyCursor />
    </>
  );
}
