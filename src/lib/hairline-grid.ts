export const HAIRLINE_GRID_DEFAULTS = {
  containerMaxWidth: 1440,
  desktopBreakpointPx: 768,
  desktopColumns: 4,
  mobileColumns: 2,
  minEdgePaddingPx: 20, // 1.25rem
  maxEdgePaddingPx: 48, // 3rem
  edgeViewportRatio: 0.03, // 3vw
  minGutterPx: 16,
  maxGutterPx: 32,
} as const;

export interface HairlineTrack {
  index: number;
  left: number;
  right: number;
  width: number;
}

export interface HairlineGridMetrics {
  viewportWidth: number;
  containerMaxWidth: number;
  containerWidth: number;
  outerMarginPx: number;
  edgePaddingPx: number;
  contentLeftPx: number;
  contentRightPx: number;
  contentWidthPx: number;
  columns: number;
  columnGapPx: number;
  tracks: HairlineTrack[];
}

/**
 * Mirrors CSS `--space-edge: clamp(1.25rem, 3vw, 3rem)` in pixels when no measured
 * container padding is available yet (e.g. SSR or unit tests).
 */
export function computeFluidEdgePaddingPx(viewportWidth: number): number {
  const safeVw = Math.max(320, Number.isFinite(viewportWidth) ? viewportWidth : 1440);
  const raw = safeVw * HAIRLINE_GRID_DEFAULTS.edgeViewportRatio;
  const clamped = Math.max(
    HAIRLINE_GRID_DEFAULTS.minEdgePaddingPx,
    Math.min(HAIRLINE_GRID_DEFAULTS.maxEdgePaddingPx, raw)
  );
  return Math.round(clamped * 100) / 100;
}

/**
 * Dynamically calculates the `.hairline-grid` column gap, effective container bounds,
 * and column tracks so vertical hairlines strictly match the active container padding
 * (`--space-edge`) and content margins across mobile, tablet, desktop, and ultrawide viewports.
 */
export function computeHairlineGridMetrics(
  viewportWidth: number,
  options?: {
    containerMaxWidth?: number;
    measuredEdgePaddingPx?: number;
  }
): HairlineGridMetrics {
  const safeViewport = Math.max(320, Number.isFinite(viewportWidth) ? viewportWidth : 1440);
  const containerMaxWidth = Math.max(
    320,
    options?.containerMaxWidth ?? HAIRLINE_GRID_DEFAULTS.containerMaxWidth
  );

  const containerWidth = Math.min(safeViewport, containerMaxWidth);
  const outerMarginPx = (safeViewport - containerWidth) / 2;

  const edgePaddingPx =
    options?.measuredEdgePaddingPx !== undefined &&
    Number.isFinite(options.measuredEdgePaddingPx) &&
    options.measuredEdgePaddingPx >= 0
      ? options.measuredEdgePaddingPx
      : computeFluidEdgePaddingPx(safeViewport);

  const columns =
    safeViewport >= HAIRLINE_GRID_DEFAULTS.desktopBreakpointPx
      ? HAIRLINE_GRID_DEFAULTS.desktopColumns
      : HAIRLINE_GRID_DEFAULTS.mobileColumns;

  // Tie inter-column gap directly to content edge margin so gutters scale proportionally
  // with container padding: ~16px on mobile (20px pad), ~20-24px tablet, 32px on 1440px+ (48px pad).
  const proportionalGap = Math.round(edgePaddingPx * (2 / 3));
  const columnGapPx = Math.max(
    HAIRLINE_GRID_DEFAULTS.minGutterPx,
    Math.min(HAIRLINE_GRID_DEFAULTS.maxGutterPx, proportionalGap)
  );

  const contentLeftPx = outerMarginPx + edgePaddingPx;
  const contentRightPx = safeViewport - contentLeftPx;
  const contentWidthPx = Math.max(0, contentRightPx - contentLeftPx);

  const totalGapPx = columnGapPx * Math.max(0, columns - 1);
  const trackWidth = columns > 0 ? Math.max(0, (contentWidthPx - totalGapPx) / columns) : 0;

  const tracks: HairlineTrack[] = Array.from({ length: columns }, (_, idx) => {
    const left = contentLeftPx + idx * (trackWidth + columnGapPx);
    return {
      index: idx,
      left,
      right: left + trackWidth,
      width: trackWidth,
    };
  });

  return {
    viewportWidth: safeViewport,
    containerMaxWidth,
    containerWidth,
    outerMarginPx,
    edgePaddingPx,
    contentLeftPx,
    contentRightPx,
    contentWidthPx,
    columns,
    columnGapPx,
    tracks,
  };
}
