export interface ScrollDistortionState {
  smoothedVelocity: number;
  velocityNorm: number;
  speedNorm: number;
  skewDeg: number;
  headingWeight: number;
  headingScaleY: number;
  chromaticOffsetPx: number;
  chromaticOpacity: number;
  isSettled: boolean;
}

export interface VirtualScrollStep {
  virtualScrollY: number;
  distortion: ScrollDistortionState;
}

export type CurtainVariant = "card" | "media";

export interface CurtainState {
  progress: number;
  eased: number;
  clipPath: string;
  imageScale: number;
}

export type CursorTargetMode = "default" | "magnet" | "wrap";

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CursorTargetFrame {
  mode: CursorTargetMode;
  targetX: number;
  targetY: number;
  width: number;
  height: number;
  borderRadius: number;
  magnetX: number;
  magnetY: number;
}

export interface KineticGuardrailInput {
  pointerFine: boolean;
  hoverCapable: boolean;
  reducedMotion: boolean;
  touchActive?: boolean;
}

const VIRTUAL_SCROLL_LAMBDA = 18;
const MAX_SCROLL_VELOCITY = 2400;
const VELOCITY_SETTLE_EPSILON = 6;
const POSITION_SETTLE_EPSILON = 0.35;
const MAX_SKEW_DEG = 2.4;
const BASE_HEADING_WEIGHT = 700;
const MAX_HEADING_WEIGHT_BOOST = 100;
const MAX_HEADING_SCALE_Y_BOOST = 0.032;
const MAX_CHROMATIC_OFFSET_PX = 6.5;
const MAX_CHROMATIC_OPACITY = 0.85;

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, alpha: number): number {
  return start + (end - start) * clamp(alpha, 0, 1);
}

/**
 * Frame-rate independent exponential smoothing toward a target value.
 */
export function damp(
  current: number,
  target: number,
  lambda: number,
  dtSec: number
): number {
  const safeDt = clamp(dtSec, 0, 0.15);
  const alpha = 1 - Math.exp(-lambda * safeDt);
  return lerp(current, target, alpha);
}

/**
 * Computes damped scroll distortion values from a smooth velocity value.
 * Width axis stays fixed so headings never jump horizontally or re-wrap.
 */
export function computeScrollDistortion(
  rawVelocityPxPerSec: number,
  prevSmoothedVelocity: number,
  dtSec: number
): ScrollDistortionState {
  const clampedRaw = clamp(rawVelocityPxPerSec, -MAX_SCROLL_VELOCITY, MAX_SCROLL_VELOCITY);
  let smoothedVelocity = damp(prevSmoothedVelocity, clampedRaw, 12, dtSec);

  const isSettled =
    Math.abs(clampedRaw) < VELOCITY_SETTLE_EPSILON &&
    Math.abs(smoothedVelocity) < VELOCITY_SETTLE_EPSILON;

  if (isSettled) {
    smoothedVelocity = 0;
  }

  return deriveDistortionFromVelocity(smoothedVelocity, isSettled);
}

function deriveDistortionFromVelocity(
  smoothedVelocity: number,
  isSettled: boolean
): ScrollDistortionState {
  const velocityNorm = clamp(smoothedVelocity / MAX_SCROLL_VELOCITY, -1, 1);
  const speedNorm = Math.abs(velocityNorm);
  // Quantize variable font weight to 20-unit steps (700..800) to avoid CPU glyph cache thrashing
  const rawWeight = BASE_HEADING_WEIGHT + speedNorm * MAX_HEADING_WEIGHT_BOOST;
  const headingWeight = Math.min(800, Math.round(rawWeight / 20) * 20);

  return {
    smoothedVelocity,
    velocityNorm,
    speedNorm,
    skewDeg: Number((velocityNorm * MAX_SKEW_DEG).toFixed(3)),
    headingWeight,
    headingScaleY: Number((1 + speedNorm * MAX_HEADING_SCALE_Y_BOOST).toFixed(4)),
    chromaticOffsetPx: Number((speedNorm * MAX_CHROMATIC_OFFSET_PX).toFixed(2)),
    chromaticOpacity: Number((speedNorm * MAX_CHROMATIC_OPACITY).toFixed(3)),
    isSettled,
  };
}

/**
 * Tracks a virtual damped scroll follower chasing `actualScrollY`.
 * Produces C1-continuous, spike-free velocity even when wheel/trackpad
 * events arrive unevenly across frames, and settles cleanly to zero at rest.
 */
export function stepVirtualScrollVelocity(
  actualScrollY: number,
  prevVirtualScrollY: number,
  dtSec: number
): VirtualScrollStep {
  let virtualScrollY = damp(
    prevVirtualScrollY,
    actualScrollY,
    VIRTUAL_SCROLL_LAMBDA,
    dtSec
  );
  const delta = actualScrollY - virtualScrollY;
  let velocity = clamp(delta * VIRTUAL_SCROLL_LAMBDA, -MAX_SCROLL_VELOCITY, MAX_SCROLL_VELOCITY);

  const isSettled =
    Math.abs(delta) < POSITION_SETTLE_EPSILON &&
    Math.abs(velocity) < VELOCITY_SETTLE_EPSILON;

  if (isSettled) {
    virtualScrollY = actualScrollY;
    velocity = 0;
  }

  return {
    virtualScrollY,
    distortion: deriveDistortionFromVelocity(velocity, isSettled),
  };
}

/**
 * Computes scroll-scrubbed geometric clip-path reveal progress and inner media
 * scale (1.2x down to 1.0x).
 * - "card": completes early (72% viewport height) so headers are never cut mid-screen.
 * - "media": longer diagonal curtain wipe (48% viewport height) with 1.2x -> 1.0x mask zoom.
 */
export function computeCurtainProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
  variant: CurtainVariant = "media"
): CurtainState {
  if (viewportHeight <= 0 || rectTop + rectHeight <= 0) {
    return { progress: 1, eased: 1, clipPath: "none", imageScale: 1 };
  }

  const startY = viewportHeight * (variant === "card" ? 0.98 : 0.96);
  const endY = viewportHeight * (variant === "card" ? 0.72 : 0.48);
  const span = Math.max(1, startY - endY);
  const rawProgress = clamp((startY - rectTop) / span, 0, 1);
  const eased = 1 - Math.pow(1 - rawProgress, 3);

  if (eased >= 0.998) {
    return {
      progress: 1,
      eased: 1,
      clipPath: "none",
      imageScale: 1,
    };
  }

  if (variant === "card") {
    const topInset = Number(((1 - eased) * 14).toFixed(2));
    const leftTop = Number(((1 - eased) * 18).toFixed(2));
    const clipPath = `polygon(0% ${leftTop}%, 100% ${topInset}%, 100% 100%, 0% 100%)`;
    return {
      progress: Number(rawProgress.toFixed(4)),
      eased: Number(eased.toFixed(4)),
      clipPath,
      imageScale: 1,
    };
  }

  const leftTop = Number(((1 - eased) * 100).toFixed(2));
  const rightTop = Number(clamp((1 - eased) * 116 - 16, 0, 100).toFixed(2));
  const clipPath = `polygon(0% ${leftTop}%, 100% ${rightTop}%, 100% 100%, 0% 100%)`;
  const imageScale = Number((1.2 - 0.2 * eased).toFixed(4));

  return {
    progress: Number(rawProgress.toFixed(4)),
    eased: Number(eased.toFixed(4)),
    clipPath,
    imageScale,
  };
}

/**
 * Computes subtle magnetic pull translation for interactive buttons.
 */
export function computeMagneticOffset(
  pointerX: number,
  pointerY: number,
  rect: RectLike,
  maxPullPx = 6
): { x: number; y: number } {
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0 };
  }
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const normX = clamp((pointerX - centerX) / (rect.width / 2), -1, 1);
  const normY = clamp((pointerY - centerY) / (rect.height / 2), -1, 1);

  return {
    x: Number((normX * maxPullPx).toFixed(2)),
    y: Number((normY * maxPullPx).toFixed(2)),
  };
}

/**
 * Computes target cursor dimensions and center for default, magnetic button,
 * and link-wrapping states.
 */
export function computeCursorTargetFrame(
  pointerX: number,
  pointerY: number,
  mode: CursorTargetMode,
  rect: RectLike | null,
  targetRadius = 14
): CursorTargetFrame {
  if (mode === "default" || !rect || rect.width <= 0 || rect.height <= 0) {
    return {
      mode: "default",
      targetX: pointerX,
      targetY: pointerY,
      width: 20,
      height: 20,
      borderRadius: 9999,
      magnetX: 0,
      magnetY: 0,
    };
  }

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  if (mode === "magnet") {
    const pull = computeMagneticOffset(pointerX, pointerY, rect, 6);
    const snapX = lerp(centerX + pull.x * 0.5, pointerX, 0.16);
    const snapY = lerp(centerY + pull.y * 0.5, pointerY, 0.16);

    return {
      mode: "magnet",
      targetX: snapX,
      targetY: snapY,
      width: rect.width + 8,
      height: rect.height + 8,
      borderRadius: targetRadius > 0 ? targetRadius + 4 : 9999,
      magnetX: pull.x,
      magnetY: pull.y,
    };
  }

  return {
    mode: "wrap",
    targetX: centerX,
    targetY: centerY,
    width: rect.width + 14,
    height: rect.height + 8,
    borderRadius: targetRadius > 0 ? targetRadius + 4 : 10,
    magnetX: 0,
    magnetY: 0,
  };
}

export function shouldEnableScrollPhysics(reducedMotion: boolean): boolean {
  return !reducedMotion;
}

export function shouldEnableKineticCursor({
  pointerFine,
  hoverCapable,
  reducedMotion,
  touchActive = false,
}: KineticGuardrailInput): boolean {
  return pointerFine && hoverCapable && !reducedMotion && !touchActive;
}
