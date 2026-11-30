import test from "node:test";
import assert from "node:assert/strict";
import {
  computeCurtainProgress,
  computeCursorTargetFrame,
  computeMagneticOffset,
  computeScrollDistortion,
  shouldEnableKineticCursor,
  shouldEnableScrollPhysics,
} from "./kinetic-physics";

test("computeScrollDistortion scales skew, variable axes, and RGB split with velocity and settles cleanly", () => {
  const fastDown = computeScrollDistortion(2800, 2800, 0.016);
  assert.equal(fastDown.isSettled, false);
  assert.ok(fastDown.skewDeg > 2.5 && fastDown.skewDeg <= 3);
  assert.equal(fastDown.headingWeight, 800);
  assert.equal(fastDown.headingWidth, 88);
  assert.equal(fastDown.chromaticOffsetPx, 4.5);
  assert.equal(fastDown.chromaticOpacity, 0.72);

  const fastUp = computeScrollDistortion(-2800, -2800, 0.016);
  assert.ok(fastUp.skewDeg < -2.5 && fastUp.skewDeg >= -3);
  assert.equal(fastUp.headingWeight, 800);
  assert.equal(fastUp.chromaticOffsetPx, 4.5);

  const rest = computeScrollDistortion(0, 2, 0.016);
  assert.equal(rest.isSettled, true);
  assert.equal(rest.smoothedVelocity, 0);
  assert.equal(rest.skewDeg, 0);
  assert.equal(rest.headingWeight, 700);
  assert.equal(rest.headingWidth, 100);
  assert.equal(rest.chromaticOffsetPx, 0);
  assert.equal(rest.chromaticOpacity, 0);
});

test("computeCurtainProgress scrubs geometric clip-path and 1.2x -> 1.0x scale cleanly", () => {
  const belowFold = computeCurtainProgress(980, 400, 1000);
  assert.equal(belowFold.progress, 0);
  assert.equal(belowFold.imageScale, 1.2);
  assert.equal(belowFold.clipPath, "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)");

  const mid = computeCurtainProgress(700, 400, 1000);
  assert.ok(mid.progress > 0.45 && mid.progress < 0.55);
  assert.ok(mid.imageScale > 1.0 && mid.imageScale < 1.2);
  assert.match(mid.clipPath, /^polygon\(/);

  const revealed = computeCurtainProgress(400, 400, 1000);
  assert.equal(revealed.progress, 1);
  assert.equal(revealed.imageScale, 1);
  assert.equal(revealed.clipPath, "none");

  const scrolledPast = computeCurtainProgress(-500, 300, 1000);
  assert.equal(scrolledPast.progress, 1);
  assert.equal(scrolledPast.clipPath, "none");
  assert.equal(scrolledPast.imageScale, 1);
});

test("computeMagneticOffset clamps pull within maxPullPx", () => {
  const rect = { left: 100, top: 200, width: 160, height: 48 };
  const center = computeMagneticOffset(180, 224, rect, 10);
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);

  const farCorner = computeMagneticOffset(500, -100, rect, 10);
  assert.equal(farCorner.x, 10);
  assert.equal(farCorner.y, -10);
});

test("computeCursorTargetFrame handles default, magnetic button snap, and link boundary wrap", () => {
  const def = computeCursorTargetFrame(300, 400, "default", null);
  assert.equal(def.mode, "default");
  assert.equal(def.targetX, 300);
  assert.equal(def.targetY, 400);
  assert.equal(def.width, 24);
  assert.equal(def.magnetX, 0);

  const btnRect = { left: 100, top: 100, width: 120, height: 44 };
  const magnet = computeCursorTargetFrame(200, 122, "magnet", btnRect, 9999);
  assert.equal(magnet.mode, "magnet");
  assert.equal(magnet.width, 130);
  assert.equal(magnet.height, 54);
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
