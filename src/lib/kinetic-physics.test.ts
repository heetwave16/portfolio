import test from "node:test";
import assert from "node:assert/strict";
import {
  computeCurtainProgress,
  computeCursorTargetFrame,
  computeMagneticOffset,
  computeScrollDistortion,
  shouldEnableKineticCursor,
  shouldEnableScrollPhysics,
  stepVirtualScrollVelocity,
} from "./kinetic-physics";

test("computeScrollDistortion scales skew, weight/scaleY, and RGB split with velocity and settles cleanly", () => {
  const fastDown = computeScrollDistortion(2400, 2400, 0.016);
  assert.equal(fastDown.isSettled, false);
  assert.ok(fastDown.skewDeg > 2.0 && fastDown.skewDeg <= 2.4);
  assert.equal(fastDown.headingWeight, 800);
  assert.equal(fastDown.headingScaleY, 1.032);
  assert.equal(fastDown.chromaticOffsetPx, 6.5);
  assert.equal(fastDown.chromaticOpacity, 0.85);

  const midDown = computeScrollDistortion(1200, 1200, 0.016);
  assert.equal(midDown.headingWeight % 20, 0);

  const fastUp = computeScrollDistortion(-2400, -2400, 0.016);
  assert.ok(fastUp.skewDeg < -2.0 && fastUp.skewDeg >= -2.4);
  assert.equal(fastUp.headingWeight, 800);
  assert.equal(fastUp.chromaticOffsetPx, 6.5);

  const rest = computeScrollDistortion(0, 2, 0.016);
  assert.equal(rest.isSettled, true);
  assert.equal(rest.smoothedVelocity, 0);
  assert.equal(rest.skewDeg, 0);
  assert.equal(rest.headingWeight, 700);
  assert.equal(rest.headingScaleY, 1);
  assert.equal(rest.chromaticOffsetPx, 0);
  assert.equal(rest.chromaticOpacity, 0);
});

test("stepVirtualScrollVelocity produces smooth monotonic decay without spikes", () => {
  const step1 = stepVirtualScrollVelocity(400, 200, 0.016);
  assert.equal(step1.distortion.isSettled, false);
  assert.ok(step1.virtualScrollY > 200 && step1.virtualScrollY < 400);
  assert.ok(step1.distortion.smoothedVelocity > 0);
  assert.ok(step1.distortion.skewDeg > 0);

  // When scroll position stays constant, virtual scroll converges smoothly to settled
  const step2 = stepVirtualScrollVelocity(400, 399.9, 0.016);
  assert.equal(step2.distortion.isSettled, true);
  assert.equal(step2.virtualScrollY, 400);
  assert.equal(step2.distortion.smoothedVelocity, 0);
  assert.equal(step2.distortion.skewDeg, 0);
});

test("computeCurtainProgress scrubs media clip-path (1.2x -> 1.0x) and finishes card wipe cleanly", () => {
  const belowFoldMedia = computeCurtainProgress(980, 400, 1000, "media");
  assert.equal(belowFoldMedia.progress, 0);
  assert.equal(belowFoldMedia.imageScale, 1.2);
  assert.equal(
    belowFoldMedia.clipPath,
    "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)"
  );

  const midMedia = computeCurtainProgress(720, 400, 1000, "media");
  assert.ok(midMedia.progress > 0.45 && midMedia.progress < 0.55);
  assert.ok(midMedia.imageScale > 1.0 && midMedia.imageScale < 1.2);
  assert.match(midMedia.clipPath, /^polygon\(/);

  const revealedMedia = computeCurtainProgress(450, 400, 1000, "media");
  assert.equal(revealedMedia.progress, 1);
  assert.equal(revealedMedia.imageScale, 1);
  assert.equal(revealedMedia.clipPath, "none");

  const cardBeforeCenter = computeCurtainProgress(700, 500, 1000, "card");
  assert.equal(cardBeforeCenter.progress, 1);
  assert.equal(cardBeforeCenter.clipPath, "none");
});

test("computeMagneticOffset clamps pull within maxPullPx", () => {
  const rect = { left: 100, top: 200, width: 160, height: 48 };
  const center = computeMagneticOffset(180, 224, rect, 6);
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);

  const farCorner = computeMagneticOffset(500, -100, rect, 6);
  assert.equal(farCorner.x, 6);
  assert.equal(farCorner.y, -6);
});

test("computeCursorTargetFrame handles default, magnetic button snap, and link boundary wrap", () => {
  const def = computeCursorTargetFrame(300, 400, "default", null);
  assert.equal(def.mode, "default");
  assert.equal(def.targetX, 300);
  assert.equal(def.targetY, 400);
  assert.equal(def.width, 20);
  assert.equal(def.magnetX, 0);

  const btnRect = { left: 100, top: 100, width: 120, height: 44 };
  const magnet = computeCursorTargetFrame(200, 122, "magnet", btnRect, 9999);
  assert.equal(magnet.mode, "magnet");
  assert.equal(magnet.width, 128);
  assert.equal(magnet.height, 52);
  assert.ok(magnet.magnetX > 0);
  assert.ok(magnet.targetX > 160 && magnet.targetX < 200);

  const linkRect = { left: 200, top: 300, width: 90, height: 24 };
  const wrap = computeCursorTargetFrame(210, 305, "wrap", linkRect, 6);
  assert.equal(wrap.mode, "wrap");
  assert.equal(wrap.targetX, 245);
  assert.equal(wrap.targetY, 312);
  assert.equal(wrap.width, 104);
  assert.equal(wrap.height, 32);
  assert.equal(wrap.borderRadius, 10);
  assert.equal(wrap.magnetX, 0);
});

test("guardrails disable kinetic cursor on touch devices and respect prefers-reduced-motion", () => {
  assert.equal(shouldEnableScrollPhysics(false), true);
  assert.equal(shouldEnableScrollPhysics(true), false);

  assert.equal(
    shouldEnableKineticCursor({
      pointerFine: true,
      hoverCapable: true,
      reducedMotion: false,
      touchActive: false,
    }),
    true
  );

  assert.equal(
    shouldEnableKineticCursor({
      pointerFine: false,
      hoverCapable: false,
      reducedMotion: false,
    }),
    false
  );

  assert.equal(
    shouldEnableKineticCursor({
      pointerFine: true,
      hoverCapable: true,
      reducedMotion: true,
    }),
    false
  );

  assert.equal(
    shouldEnableKineticCursor({
      pointerFine: true,
      hoverCapable: true,
      reducedMotion: false,
      touchActive: true,
    }),
    false
  );
});
