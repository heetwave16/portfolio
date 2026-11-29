import test from "node:test";
import assert from "node:assert/strict";
import { computeHairlineGridMetrics } from "./hairline-grid";
import { SITE_CONFIG } from "../config";

test("computeHairlineGridMetrics aligns outer hairlines strictly to container padding across all breakpoints", () => {
  const viewports = [390, 640, 768, 1024, 1440, 1920, 2560];

  for (const vw of viewports) {
    const metrics = computeHairlineGridMetrics(vw);
    const expectedCols = vw >= 768 ? 4 : 2;
    assert.equal(metrics.columns, expectedCols, `Expected ${expectedCols} cols at ${vw}px`);
    assert.equal(metrics.tracks.length, expectedCols);

    const firstTrack = metrics.tracks[0];
    const lastTrack = metrics.tracks[metrics.tracks.length - 1];

    // Leftmost and rightmost vertical lines match container content edges exactly
    assert.ok(
      Math.abs(firstTrack.left - metrics.contentLeftPx) < 0.01,
      `Left hairline mismatch at ${vw}px`
    );
    assert.ok(
      Math.abs(lastTrack.right - metrics.contentRightPx) < 0.01,
      `Right hairline mismatch at ${vw}px`
    );

    // Every inter-column gap equals dynamically calculated columnGapPx
    for (let i = 0; i < metrics.tracks.length - 1; i++) {
      const gap = metrics.tracks[i + 1].left - metrics.tracks[i].right;
      assert.ok(
        Math.abs(gap - metrics.columnGapPx) < 0.01,
        `Column gap mismatch between track ${i} and ${i + 1} at ${vw}px`
      );
    }
  }
});

test("computeHairlineGridMetrics scales column gaps proportionally with content margins and centers on ultrawide", () => {
  const mobile = computeHairlineGridMetrics(390);
  const desktop = computeHairlineGridMetrics(1440);
  const ultrawide = computeHairlineGridMetrics(1920);

  assert.equal(mobile.columnGapPx, 16);
  assert.equal(mobile.outerMarginPx, 0);

  assert.equal(desktop.edgePaddingPx, 43.2);
  assert.equal(desktop.columnGapPx, 29);
  assert.equal(desktop.outerMarginPx, 0);

  assert.equal(ultrawide.containerWidth, 1440);
  assert.equal(ultrawide.outerMarginPx, 240);
  assert.equal(ultrawide.edgePaddingPx, 48);
  assert.equal(ultrawide.columnGapPx, 32);
  assert.equal(ultrawide.contentLeftPx, 288);
  assert.equal(ultrawide.contentRightPx, 1632);
});

test("computeHairlineGridMetrics respects explicit measured container padding", () => {
  const custom = computeHairlineGridMetrics(1440, { measuredEdgePaddingPx: 48 });
  assert.equal(custom.edgePaddingPx, 48);
  assert.equal(custom.columnGapPx, 32);
  assert.equal(custom.tracks[0].left, 48);
  assert.equal(custom.tracks[3].right, 1392);
});

test("SITE_CONFIG.linkedinUrl matches updated LinkedIn profile URL", () => {
  assert.equal(
    SITE_CONFIG.linkedinUrl,
    "https://www.linkedin.com/in/heet-mehta-dev"
  );
});
