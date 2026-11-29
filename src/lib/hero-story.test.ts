import test from "node:test";
import assert from "node:assert/strict";
import {
  computeChapterTargetScrollY,
  computeHeroStoryProgress,
  formatIstClock,
  getActiveChapterIndex,
  HERO_CHAPTERS,
} from "./hero-story";

test("HERO_CHAPTERS defines 4 distinct chapters with sequential indices", () => {
  assert.equal(HERO_CHAPTERS.length, 4);
  assert.deepEqual(
    HERO_CHAPTERS.map((c) => c.index),
    ["01", "02", "03", "04"]
  );
});

test("computeHeroStoryProgress clamps accurately across top, middle, and bottom of runway", () => {
  assert.equal(computeHeroStoryProgress(100, 3000, 1000), 0);
  assert.equal(computeHeroStoryProgress(0, 3000, 1000), 0);
  assert.equal(computeHeroStoryProgress(-1000, 3000, 1000), 0.5);
  assert.equal(computeHeroStoryProgress(-2000, 3000, 1000), 1);
  assert.equal(computeHeroStoryProgress(-2800, 3000, 1000), 1);
  assert.equal(computeHeroStoryProgress(-100, 900, 1000), 0);
});

test("getActiveChapterIndex maps 0..1 progress cleanly to chapters 0..3", () => {
  assert.equal(getActiveChapterIndex(0, 4), 0);
  assert.equal(getActiveChapterIndex(0.24, 4), 0);
  assert.equal(getActiveChapterIndex(0.25, 4), 1);
  assert.equal(getActiveChapterIndex(0.49, 4), 1);
  assert.equal(getActiveChapterIndex(0.5, 4), 2);
  assert.equal(getActiveChapterIndex(0.75, 4), 3);
  assert.equal(getActiveChapterIndex(1, 4), 3);
});

test("computeChapterTargetScrollY lands inside each target chapter band", () => {
  const sectionHeight = 3200;
  const viewportHeight = 800;
  const scrollable = sectionHeight - viewportHeight;

  for (let i = 0; i < 4; i++) {
    const targetY = computeChapterTargetScrollY(0, sectionHeight, viewportHeight, i, 4);
    const resultingProgress = computeHeroStoryProgress(-targetY, sectionHeight, viewportHeight);
    assert.equal(getActiveChapterIndex(resultingProgress, 4), i);
    assert.ok(targetY >= 0 && targetY <= scrollable);
  }
});

test("formatIstClock formats UTC timestamp into HH:MM:SS IST (+05:30)", () => {
  const sample = new Date("2026-11-25T10:00:05.000Z");
  assert.equal(formatIstClock(sample), "15:30:05 IST");
});
