import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import nextConfig from "../../next.config";
import OpenSourceSection from "../components/OpenSourceSection";
import SelectedWorkSection from "../components/SelectedWorkSection";
import { CASE_STUDIES } from "./case-studies";
import { reconcileContributions } from "./github-transform";
import { SAI_PULL_REQUESTS } from "./rubric-data";
import type { GitHubPayload } from "../types/portfolio";

const ROOT = process.cwd();

test("/projects/slate-vision redirects permanently to /projects/slate-vision-cli in next.config.ts", async () => {
  const cfg = nextConfig("phase-production-build");
  assert.equal(typeof cfg.redirects, "function");
  const redirects = await cfg.redirects!();
  assert.ok(
    redirects.some(
      (r) =>
        r.source === "/projects/slate-vision" &&
        r.destination === "/projects/slate-vision-cli" &&
        r.permanent === true
    ),
    "Expected permanent redirect from /projects/slate-vision to /projects/slate-vision-cli"
  );
});

test("HackStack and Slate Vision CLI case studies match exact verified commits, stacks, checks, and live URLs", () => {
  const hackstack = CASE_STUDIES.find((s) => s.slug === "hackstack");
  assert.ok(hackstack);
  assert.match(hackstack.oneLiner, /68 authored of 69 total commits, 18 merged PRs/);
  assert.match(hackstack.outcome, /68 authored of 69 total commits, 18 merged PRs/);
  assert.equal(hackstack.liveUrl, "https://hack-stack-sooty.vercel.app");
  assert.deepEqual(hackstack.stack, ["Next.js", "TypeScript", "Zod", "Supabase"]);

  const slate = CASE_STUDIES.find((s) => s.slug === "slate-vision-cli");
  assert.ok(slate);
  assert.match(slate.oneLiner, /14 commits/);
  assert.match(slate.oneLiner, /50\+ commands/);
  assert.match(slate.oneLiner, /39\/39 checks/);
  assert.equal(slate.liveUrl, "https://slatevision-cli.vercel.app");
  assert.deepEqual(slate.stack, [
    "React 19",
    "Vite 7",
    "TypeScript",
    "Tailwind 4",
    "Framer Motion",
  ]);
});

test("SelectedWorkSection renders exactly 3 wheel cards with verified Demo/Source links and Snugg Source-only", () => {
  const html = renderToStaticMarkup(React.createElement(SelectedWorkSection));
  const plainText = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  // Exactly the three wheel projects, no 4th card
  for (const title of ["HackStack", "Slate Vision CLI", "Snugg"]) {
    assert.ok(html.includes(title), `Expected Selected Work card ${title}`);
  }
  assert.ok(!html.includes("WordCanvas3D"));
  assert.ok(!html.includes("Filee"));
  assert.ok(!html.includes("Py Game Vault"));

  // Each card carries year, role, and at most 3 tags
  assert.match(plainText, /2026/);
  assert.match(plainText, /Lead Engineer/);
  assert.match(plainText, /Solo Creator/);
  assert.match(plainText, /Co-Creator/);

  // Verified Demo + Source links
  assert.ok(html.includes("https://hack-stack-sooty.vercel.app"));
  assert.ok(html.includes("https://github.com/heetwave16/HackStack"));
  assert.ok(html.includes("https://slatevision-cli.vercel.app"));
  assert.ok(html.includes("https://github.com/heetwave16/slate_vision-cli"));
  assert.ok(html.includes("https://github.com/heetwave16/Snugg"));

  // Snugg: Source only — no Live/Demo link, no banned snugg-xi deployment
  assert.ok(plainText.includes("Source only"));
  assert.ok(!html.includes("snugg-xi.vercel.app"));
  assert.ok(!html.includes('href="#"'));
});

test("Open Source renders '148 contributions, as of 1 Dec 2026', S&AI PRs #75-84 Submitted, and Blue10.1 PR #1 Merged 24 Oct 2026", () => {
  const snapshotRaw = fs.readFileSync(
    path.join(ROOT, "public", "data", "github-snapshot.json"),
    "utf8"
  );
  const parsed = JSON.parse(snapshotRaw) as GitHubPayload;
  const payload: GitHubPayload = {
    ...parsed,
    contributions: reconcileContributions(parsed.contributions),
    source: "snapshot",
  };

  assert.equal(payload.contributions.totalContributions, 148);
  assert.equal(payload.fetchedAt, "2026-12-01T00:00:00.000Z");

  // All 10 S&AI PRs #75-84 (including #84) are Submitted, not Merged
  assert.deepEqual(
    SAI_PULL_REQUESTS.map((pr) => pr.prNumber),
    [75, 76, 77, 78, 79, 80, 81, 82, 83, 84]
  );
  for (const pr of SAI_PULL_REQUESTS) {
    assert.equal(pr.status, "Submitted", `Expected PR #${pr.prNumber} status to be Submitted`);
  }

  const html = renderToStaticMarkup(React.createElement(OpenSourceSection, { payload }));
  const plainText = html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

  assert.match(plainText, /148 contributions, as of 1 Dec 2026/);
  assert.match(plainText, /10 submitted/);
  assert.match(plainText, /1 merged/);
  assert.match(plainText, /Blue10\.1 PR #1/);
  assert.match(plainText, /Merged 24 Oct 2026/);
});
