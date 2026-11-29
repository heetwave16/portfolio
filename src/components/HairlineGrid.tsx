"use client";

import React, { useEffect, useState } from "react";
import {
  computeHairlineGridMetrics,
  HAIRLINE_GRID_DEFAULTS,
  type HairlineGridMetrics,
} from "@/src/lib/hairline-grid";

/**
 * Dynamically aligned architectural hairline grid overlay.
 *
 * Reads the live container padding (`--space-edge`) and viewport width on resize,
 * computes exact inter-column gutters proportional to content margins, and publishes
 * `--grid-gutter` / `--grid-columns` on `:root` so `.hairline-grid` vertical lines
 * and aligned sections (such as the Projects list & inspector) share the exact same
 * pixel tracks across mobile, tablet, desktop, and ultrawide screens.
 */
export default function HairlineGrid() {
  const [metrics, setMetrics] = useState<HairlineGridMetrics>(() =>
    computeHairlineGridMetrics(1440)
  );

  useEffect(() => {
    const syncGridMetrics = () => {
      const root = document.documentElement;
      const viewportWidth = root.clientWidth || window.innerWidth;

      // Measure actual rendered container padding if a max-w-[1440px] section wrapper exists
      const sampleContainer = document.querySelector<HTMLElement>(
        "[data-grid-container], main section > div.max-w-\\[1440px\\]"
      );
      let measuredEdgePaddingPx: number | undefined;
      if (sampleContainer) {
        const cs = getComputedStyle(sampleContainer);
        const padLeft = Number.parseFloat(cs.paddingLeft);
        if (Number.isFinite(padLeft) && padLeft > 0) {
          measuredEdgePaddingPx = padLeft;
        }
      }

      const next = computeHairlineGridMetrics(viewportWidth, {
        containerMaxWidth: HAIRLINE_GRID_DEFAULTS.containerMaxWidth,
        measuredEdgePaddingPx,
      });

      root.style.setProperty("--grid-gutter", `${next.columnGapPx}px`);
      root.style.setProperty("--grid-columns", String(next.columns));
      root.style.setProperty("--grid-edge-px", `${next.edgePaddingPx.toFixed(2)}px`);

      setMetrics((prev) =>
        prev.columns === next.columns &&
        prev.columnGapPx === next.columnGapPx &&
        Math.abs(prev.edgePaddingPx - next.edgePaddingPx) < 0.25 &&
        Math.abs(prev.containerWidth - next.containerWidth) < 0.5
          ? prev
          : next
      );
    };

    syncGridMetrics();

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncGridMetrics) : null;
    ro?.observe(document.documentElement);
    window.addEventListener("resize", syncGridMetrics, { passive: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", syncGridMetrics);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="hairline-grid"
      data-columns={metrics.columns}
      data-gutter={metrics.columnGapPx}
      className="hairline-grid"
      style={{
        columnGap: `${metrics.columnGapPx}px`,
        paddingInline: `${metrics.edgePaddingPx}px`,
      }}
    >
      {Array.from({ length: metrics.columns }).map((_, idx) => (
        <div key={idx} data-testid={`hairline-track-${idx}`} />
      ))}
    </div>
  );
}
