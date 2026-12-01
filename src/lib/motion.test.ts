import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  ANCHOR_OFFSET_PX,
  CURSOR_DOT_PX,
  CURSOR_LAG,
  CURSOR_RING_PX,
  CURSOR_DISC_PX,
  EASE_OUT_CURVE,
  LENIS_LERP,
  MAGNETIC_MAX_PX,
  PAGE_TRANSITION_DURATION_S,
  REVEAL_DURATION_S,
  REVEAL_TRIGGER_TOP,
  REVEAL_Y_START_PX,
  clampMagneticOffset,
  getCursorLabel,
} from "./motion";

const ROOT = process.cwd();

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

test("motion constants lock the single easing, reveal band, and limits", () => {
  // One easing only: cubic-bezier(0.16, 1, 0.3, 1)
  assert.equal(EASE_OUT_CURVE, "0.16, 1, 0.3, 1");

  // Scroll reveal: trigger top 85%, y 24-40px, 0.7s
  assert.equal(REVEAL_TRIGGER_TOP, 0.85);
  assert.ok(REVEAL_Y_START_PX >= 24 && REVEAL_Y_START_PX <= 40);
  assert.equal(REVEAL_DURATION_S, 0.7);

  // Lenis lerp 0.09-0.10
  assert.ok(LENIS_LERP >= 0.09 && LENIS_LERP <= 0.10);

  // Page transition total <= 1.1s
  assert.ok(PAGE_TRANSITION_DURATION_S > 0);
  assert.ok(PAGE_TRANSITION_DURATION_S <= 1.1);

  // Cursor: dot 8px, ring 32-36px, disc 64-80px, lag 0.15-0.25
  assert.equal(CURSOR_DOT_PX, 8);
  assert.ok(CURSOR_RING_PX >= 32 && CURSOR_RING_PX <= 36);
  assert.ok(CURSOR_DISC_PX >= 64 && CURSOR_DISC_PX <= 80);
  assert.ok(CURSOR_LAG >= 0.15 && CURSOR_LAG <= 0.25);

  // Magnetic max displacement <= 10px
  assert.ok(MAGNETIC_MAX_PX <= 10);

  // Anchor offset matches the 96px scroll-margin-top
  assert.equal(ANCHOR_OFFSET_PX, -96);
});

test("clampMagneticOffset bounds displacement to +-10px", () => {
  assert.equal(clampMagneticOffset(40), 10);
  assert.equal(clampMagneticOffset(-40), -10);
  assert.equal(clampMagneticOffset(3.2), 3.2);
  assert.equal(clampMagneticOffset(-7.5), -7.5);
  assert.equal(clampMagneticOffset(Number.NaN), 0);
  assert.equal(clampMagneticOffset(Number.POSITIVE_INFINITY), 10);
  assert.equal(clampMagneticOffset(11, 5), 5);
});

test("getCursorLabel maps data-cursor values to View / Drag / Play", () => {
  assert.equal(getCursorLabel("view"), "View");
  assert.equal(getCursorLabel("drag"), "Drag");
  assert.equal(getCursorLabel("play"), "Play");
  assert.equal(getCursorLabel(null), null);
  assert.equal(getCursorLabel(undefined), null);
  assert.equal(getCursorLabel("hover"), null);
});

test("package.json pins GSAP and Lenis", () => {
  const pkg = JSON.parse(readProjectFile("package.json"));
  assert.equal(pkg.dependencies.gsap, "3.15.1");
  assert.equal(pkg.dependencies.lenis, "1.3.29");
});

test("globals.css ships cursor, lenis, magnetic, button, and card-hover motion", () => {
  const css = readProjectFile("app/globals.css");

  // Custom cursor: dot/ring, difference blend, z-index 9999
  assert.ok(css.includes(".cursor-dot"));
  assert.ok(css.includes(".cursor-ring"));
  assert.match(css, /mix-blend-mode:\s*difference;/);
  assert.match(css, /z-index:\s*9999;/);
  assert.match(css, /\.cursor-ring\[data-cursor\][\s\S]*?width:\s*72px;/);
  assert.match(css, /content:\s*attr\(data-cursor\)/);

  // Lenis smooth-scroll rules
  assert.match(css, /\.lenis\.lenis-smooth\s*\{[^}]*scroll-behavior:\s*auto !important;/);
  assert.match(css, /html\.lenis,[\s\S]*?html\.lenis body\s*\{[^}]*height:\s*auto;/);

  // Button sizes: primary 48px pill, secondary 44px
  assert.match(css, /\.hero-cta-primary,[\s\S]*?\.btn-primary\s*\{[^}]*min-height:\s*48px;/);
  assert.match(css, /\.hero-cta-secondary,[\s\S]*?\.btn-secondary\s*\{[^}]*min-height:\s*44px;/);

  // Card hover translateY -4/-6px and image scale 1.04-1.06
  assert.match(css, /\.card-interactive:hover\s*\{[^}]*transform:\s*translateY\(-5px\);/);
  assert.match(css, /\.card-interactive:hover \.card-zoom-image\s*\{[^}]*transform:\s*scale\(1\.05\);/);
  assert.match(css, /\.wheel-card\[data-slot="focused"\]:hover \.wheel-card-image\s*\{[^}]*transform:\s*scale\(1\.05\);/);

  // Focus state = hover state + 2px outline
  assert.match(css, /\.card-interactive:focus-within\s*\{[^}]*transform:\s*translateY\(-5px\);/);
  assert.match(css, /\.card-interactive:focus-within\s*\{[^}]*outline:\s*2px solid var\(--accent\);/);

  // Reveal pending paints the 32px pre-trigger state
  assert.match(css, /\.reveal\.reveal-pending\s*\{[^}]*transform:\s*translate3d\(0,\s*32px,\s*0\);/);

  // Zero linear-gradient anywhere
  assert.ok(!css.includes("linear-gradient"));
});

test("motion components wire GSAP reveal, Lenis ticker, cursor, and transitions", () => {
  const reveal = readProjectFile("src/components/Reveal.tsx");
  assert.match(reveal, /gsap\.fromTo\(/);
  assert.match(reveal, /once:\s*true/);
  assert.match(reveal, /top \$\{Math\.round\(REVEAL_TRIGGER_TOP \* 100\)\}%/);
  assert.match(reveal, /autoAlpha:\s*0/);
  assert.match(reveal, /duration:\s*REVEAL_DURATION_S/);

  const smooth = readProjectFile("src/components/SmoothScroll.tsx");
  assert.match(smooth, /new Lenis\(\{\s*lerp:\s*LENIS_LERP/);
  assert.match(smooth, /lenis\.on\("scroll",\s*ScrollTrigger\.update\)/);
  assert.match(smooth, /gsap\.ticker\.add\(onTick\)/);

  const cursor = readProjectFile("src/components/CustomCursor.tsx");
  assert.match(cursor, /window\.matchMedia\("\(pointer: fine\)"\)/);
  assert.match(cursor, /getCursorLabel\(/);

  const transition = readProjectFile("src/components/PageTransition.tsx");
  assert.match(transition, /usePathname\(\)/);
  assert.match(transition, /duration:\s*PAGE_TRANSITION_DURATION_S/);

  const magnetic = readProjectFile("src/components/MagneticButton.tsx");
  assert.match(magnetic, /clampMagneticOffset\(/);
  assert.match(magnetic, /MAGNETIC_MAX_PX/);

  const layout = readProjectFile("app/layout.tsx");
  assert.match(layout, /<SmoothScroll \/>/);
  assert.match(layout, /<CustomCursor \/>/);
  assert.match(layout, /<PageTransition>\{children\}<\/PageTransition>/);
});
