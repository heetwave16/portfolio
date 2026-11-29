import test from "node:test";
import assert from "node:assert/strict";
import { buildProjectsRssXml, escapeXml, toRfc2822Date } from "./rss";
import type { ProjectCardModel } from "../types/portfolio";

function makeProject(overrides: Partial<ProjectCardModel>): ProjectCardModel {
  return {
    id: "hackstack",
    repoName: "HackStack",
    title: "HackStack",
    pitch: "Turns an idea into a Zod-validated codebase & deck.",
    role: "Lead Engineer",
    category: "AI",
    featured: true,
    featuredIndex: 0,
    stargazerCount: 2,
    pushedAt: "2026-11-20T10:00:00Z",
    url: "https://github.com/heetwave16/HackStack",
    liveUrl: "https://hack-stack-sooty.vercel.app",
    livePreview: null,
    image: "/img/projects/hackstack.png",
    screenshotAvailable: true,
    previewIframe: false,
    previewTier: "screenshot",
    primaryLanguage: { name: "TypeScript", color: "#3178C6" },
    languages: [],
    latestCommitMessage: "Add Zod repair & validation <strict>",
    latestCommitDate: "2026-11-20T10:00:00Z",
    weeklyCommitCounts: [0, 0, 0, 0, 0, 0, 1],
    readmeExcerpt: null,
    topics: [],
    problemStatement: null,
    solutionArchitecture: null,
    techStack: ["Next.js", "TypeScript"],
    individualContribution: null,
    ...overrides,
  };
}

test("escapeXml encodes XML reserved characters safely", () => {
  assert.equal(
    escapeXml(`A & B <tag attr="x"> 'single'`),
    "A &amp; B &lt;tag attr=&quot;x&quot;&gt; &apos;single&apos;"
  );
});

test("toRfc2822Date produces valid RFC-2822 UTC strings with fallback", () => {
  const fallback = new Date("2026-11-25T00:00:00Z");
  assert.equal(
    toRfc2822Date("2026-11-20T10:00:00Z", fallback),
    "Fri, 20 Nov 2026 10:00:00 GMT"
  );
  assert.equal(toRfc2822Date("invalid-date", fallback), fallback.toUTCString());
});

test("buildProjectsRssXml outputs valid RSS 2.0 XML sorted newest-first with escaped content", () => {
  const older = makeProject({
    id: "snugg",
    repoName: "Snugg",
    title: "Snugg",
    url: "https://github.com/heetwave16/Snugg",
    liveUrl: null,
    pushedAt: "2026-10-12T08:00:00Z",
    latestCommitDate: "2026-10-12T08:00:00Z",
    latestCommitMessage: "Mobile nav overhaul",
  });
  const newer = makeProject({});

  const xml = buildProjectsRssXml({
    projects: [older, newer],
    siteUrl: "https://portfolio-12-pi.vercel.app/",
    generatedAt: "2026-11-25T08:00:00Z",
  });

  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">'));
  assert.ok(
    xml.includes(
      '<atom:link href="https://portfolio-12-pi.vercel.app/rss.xml" rel="self" type="application/rss+xml" />'
    )
  );
  // Newer item should appear before older item
  assert.ok(xml.indexOf("<title>HackStack — AI</title>") < xml.indexOf("<title>Snugg — AI</title>"));
  // Special characters in description/commit message must be XML-escaped
  assert.ok(xml.includes("&amp; deck"));
  assert.ok(xml.includes("&lt;strict&gt;"));
  // Project without liveUrl falls back to GitHub repo URL
  assert.ok(xml.includes("<link>https://github.com/heetwave16/Snugg</link>"));
});
