/**
 * Prompt 4 — Motion system constants and pure helpers.
 *
 * Single easing curve across every motion surface: cubic-bezier(0.16, 1, 0.3, 1).
 * All GSAP animation uses transform/opacity only — never layout properties.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

/** Exact curve string registered as the one shared GSAP ease. */
export const EASE_OUT_CURVE = "0.16, 1, 0.3, 1";
/** Name the curve is registered under inside GSAP. */
export const EASE_OUT = "amberOut";

/** Scroll reveal: fires when the element top reaches 85% of the viewport. */
export const REVEAL_TRIGGER_TOP = 0.85;
/** Scroll reveal start offset (24-40px band -> 32px). */
export const REVEAL_Y_START_PX = 32;
/** Scroll reveal duration (0.7s), autoAlpha 0 -> 1. */
export const REVEAL_DURATION_S = 0.7;

/** Lenis smooth-scroll lerp (0.09-0.10 band -> 0.095). */
export const LENIS_LERP = 0.095;

/** Anchor scroll offset matching section scroll-margin-top (96px). */
export const ANCHOR_OFFSET_PX = -96;

/** Route transition total (<= 1.1s ceiling -> 0.6s). */
export const PAGE_TRANSITION_DURATION_S = 0.6;

/** Magnetic button max displacement (<= 10px). */
export const MAGNETIC_MAX_PX = 10;

/** Custom cursor: dot 8px, ring 32-36px (-> 34px), disc 64-80px (-> 72px). */
export const CURSOR_DOT_PX = 8;
export const CURSOR_RING_PX = 34;
export const CURSOR_DISC_PX = 72;
/** Cursor ring follow lag (0.15-0.25 band -> 0.2 per frame). */
export const CURSOR_LAG = 0.2;

export type CursorLabel = "View" | "Drag" | "Play";

/** Accepted values for the data-cursor attribute on interactive targets. */
export type CursorTarget = "view" | "drag" | "play";

/** Maps a data-cursor attribute value to its disc label. */
export function getCursorLabel(
  value: string | null | undefined
): CursorLabel | null {
  if (value === "view") return "View";
  if (value === "drag") return "Drag";
  if (value === "play") return "Play";
  return null;
}

/** Clamps a magnetic displacement to +-max (default 10px). */
export function clampMagneticOffset(
  value: number,
  max: number = MAGNETIC_MAX_PX
): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(-max, Math.min(max, value));
}

let registered = false;

/**
 * Registers the shared GSAP plugins and the single easing curve exactly once.
 * Idempotent and safe to call from any client component.
 */
export function registerMotionPlugins(): void {
  if (registered) return;
  if (typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, CustomEase);
  CustomEase.create(EASE_OUT, EASE_OUT_CURVE);
  registered = true;
}
