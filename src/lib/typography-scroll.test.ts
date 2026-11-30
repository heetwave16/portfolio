import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Reveal from "../components/Reveal";
import SectionHeader from "../components/SectionHeader";

const ROOT = path.resolve(import.meta.dirname, "../..");

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

test("tokens.css defines exact 7-size type scale, section-gap, and contrast tokens with no legacy competing tokens", () => {
  const tokensCss = readProjectFile("src/styles/tokens.css");

  const expectedScaleTokens = [
    ["--text-hero", "clamp(64px, 9vw, 96px)"],
    ["--text-h2", "clamp(36px, 5vw, 44px)"],
    ["--text-h3", "22px"],
    ["--text-lead", "19px"],
    ["--text-body", "17px"],
    ["--text-small", "14px"],
    ["--text-label", "12px"],
    ["--leading-hero", "0.98"],
    ["--leading-h2", "1.05"],
    ["--leading-h3", "1.2"],
    ["--leading-body", "1.65"],
    ["--leading-label", "1.4"],
    ["--tracking-hero", "-0.02em"],
    ["--tracking-h2", "-0.02em"],
    ["--tracking-h3", "-0.01em"],
    ["--tracking-body", "0"],
    ["--tracking-label", "0.08em"],
    ["--section-gap", "clamp(80px, 10vw, 120px)"],
  ] as const;

  for (const [token, value] of expectedScaleTokens) {
    assert.ok(
      tokensCss.includes(`${token}: ${value};`),
      `Expected tokens.css to define ${token}: ${value};`
    );
  }

  const removedLegacyTokens = [
    "--text-display:",
    "--text-h1:",
    "--text-sm:",
    "--text-xs:",
    "--text-mono:",
    "--section-y:",
    "--space-section:",
    "--leading-display:",
    "--leading-tight:",
    "--leading-snug:",
    "--tracking-display:",
    "--tracking-heading:",
    "--tracking-mono:",
  ];

  for (const legacy of removedLegacyTokens) {
    assert.ok(
      !tokensCss.includes(legacy),
      `Legacy competing token ${legacy} must be removed from tokens.css`
    );
  }

  assert.match(tokensCss, /--accent-fill:\s*#B81D2B;/);
  assert.match(tokensCss, /\[data-theme="light"\][\s\S]*--warning:\s*oklch\(46%\s+0\.12\s+75\);/);
});

test("globals.css enforces smooth scrolling, 96px scroll-margin-top, reduced motion, scrollbar theming, and clean reveal/section spacing", () => {
  const globalsCss = readProjectFile("app/globals.css");

  assert.match(globalsCss, /html\s*\{[\s\S]*?scroll-behavior:\s*smooth;/);
  assert.match(globalsCss, /section\[id\][\s\S]*?\{[\s\S]*?scroll-margin-top:\s*96px;/);

  assert.match(
    globalsCss,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?html\s*\{\s*scroll-behavior:\s*auto;\s*\}[\s\S]*?animation-duration:\s*0\.01ms\s*!important;[\s\S]*?transition-duration:\s*0\.01ms\s*!important;/
  );

  assert.match(globalsCss, /::-webkit-scrollbar\s*\{[\s\S]*?width:\s*10px;/);
  assert.match(globalsCss, /::-webkit-scrollbar-track\s*\{[\s\S]*?background:\s*var\(--bg\);/);
  assert.match(globalsCss, /::-webkit-scrollbar-thumb\s*\{[\s\S]*?background:\s*var\(--border-strong\);/);
  assert.match(
    globalsCss,
    /@supports not selector\(::-webkit-scrollbar\)\s*\{\s*html\s*\{[\s\S]*?scrollbar-width:\s*thin;[\s\S]*?scrollbar-color:\s*var\(--border-strong\)\s+var\(--bg\);/
  );

  assert.match(globalsCss, /\.section\s*\{[\s\S]*?padding-top:\s*var\(--section-gap\);\s*padding-bottom:\s*0;/);
  assert.match(globalsCss, /\.section:last-of-type\s*\{\s*padding-bottom:\s*var\(--section-gap\);/);

  assert.match(globalsCss, /\.reveal\s*\{[\s\S]*?opacity:\s*1;[\s\S]*?opacity\s+200ms\s+ease-out,[\s\S]*?transform\s+200ms\s+ease-out;/);
  assert.match(globalsCss, /\.reveal\.reveal-pending\s*\{\s*opacity:\s*0;\s*transform:\s*translate3d\(0,\s*8px,\s*0\);/);

  const forbiddenMotionPatterns = [
    /\.hero-enter\b/,
    /\.ambient-drift\b/,
    /\.status-pulse\b/,
    /@keyframes\s+heroRise\b/,
    /@keyframes\s+ambientDrift\b/,
    /@keyframes\s+statusRing\b/,
    /background-attachment:\s*fixed/,
    /data-kinetic-/,
    /gooey-/,
  ];

  for (const pattern of forbiddenMotionPatterns) {
    assert.ok(
      !pattern.test(globalsCss),
      `Forbidden rule matching ${pattern} found in globals.css`
    );
  }

  // Display font discipline in globals.css: not used on .h1, .h3, .metric-value, .wordmark, or mono labels
  assert.match(globalsCss, /\.h1\s*\{[\s\S]*?font-family:\s*var\(--font-body\);\s*font-size:\s*var\(--text-h2\);\s*font-weight:\s*600;/);
  assert.match(globalsCss, /\.metric-value\s*\{[\s\S]*?font-family:\s*var\(--font-body\);\s*font-size:\s*var\(--text-h3\);\s*font-weight:\s*600;/);
  assert.match(globalsCss, /\.wordmark\s*\{[\s\S]*?font-family:\s*var\(--font-body\);[\s\S]*?font-weight:\s*600;/);
  assert.match(globalsCss, /\.nav-link\s*\{[\s\S]*?font-family:\s*var\(--font-body\);\s*font-size:\s*var\(--text-small\);\s*font-weight:\s*500;\s*white-space:\s*nowrap;/);
});

test("app/layout.tsx loads only Bricolage (700), Plus Jakarta Sans (400/500/600), and JetBrains Mono (400/500)", () => {
  const layoutSource = readProjectFile("app/layout.tsx");

  assert.match(
    layoutSource,
    /import\s*\{\s*Bricolage_Grotesque,\s*Plus_Jakarta_Sans,\s*JetBrains_Mono\s*\}\s*from\s*"next\/font\/google"/
  );
  assert.match(layoutSource, /Bricolage_Grotesque\(\{[\s\S]*?weight:\s*\["700"\]/);
  assert.match(layoutSource, /Plus_Jakarta_Sans\(\{[\s\S]*?weight:\s*\["400",\s*"500",\s*"600"\]/);
  assert.match(layoutSource, /JetBrains_Mono\(\{[\s\S]*?weight:\s*\["400",\s*"500"\]/);
  assert.ok(!layoutSource.includes('"700",\n  variable: "--font-jakarta"'));
  assert.ok(!layoutSource.includes("axes:"));
});

test("Navbar has no scroll-progress bar and uses HM monogram without full-name truncation", () => {
  const navbarSource = readProjectFile("src/components/Navbar.tsx");

  assert.ok(!navbarSource.includes("scaleX("));
  assert.ok(!navbarSource.includes("setProgress"));
  assert.ok(!navbarSource.includes("scroll-progress"));

  const headerBrandMatch = navbarSource.match(/<header[\s\S]*?<nav/);
  assert.ok(headerBrandMatch, "Expected <header> brand block before <nav>");
  const headerBrand = headerBrandMatch[0];
  assert.ok(headerBrand.includes(">HM<") || headerBrand.includes("HM\n"), "Expected HM monogram in header");
  assert.ok(!headerBrand.includes(">Heet Mehta<") && !headerBrand.includes("Heet Mehta\n"), "Header brand must not render full Heet Mehta text next to HM");
  assert.ok(!headerBrand.includes("font-display"), "Header brand must not use font-display");
  assert.ok(navbarSource.includes("xl:gap-5"), "Expected 20px (gap-5) desktop nav link gap");
});

test("SectionHeader removes ghost numerals and numeric kicker prefix while rendering lead intro", () => {
  const sectionHeaderSource = readProjectFile("src/components/SectionHeader.tsx");
  assert.ok(!sectionHeaderSource.includes("{index}"));
  assert.ok(!sectionHeaderSource.includes("font-display"));

  const html = renderToStaticMarkup(
    React.createElement(SectionHeader, {
      index: "01",
      label: "About",
      title: "Building tools that hold up",
      intro: "Section intro copy.",
    })
  );

  assert.ok(html.includes('<p class="eyebrow">About</p>'));
  assert.ok(!html.includes("01 · About"));
  assert.ok(!html.includes(">01<"));
  assert.ok(html.includes('<h2 class="h2 mt-4">Building tools that hold up</h2>'));
  assert.ok(html.includes('<p class="lead measure">Section intro copy.</p>'));
});

test("Reveal renders visible by default on SSR and ignores stagger delays", () => {
  const revealSource = readProjectFile("src/components/Reveal.tsx");
  assert.ok(!revealSource.includes("transitionDelay"));
  assert.ok(revealSource.includes('classList.add("reveal-pending")'));
  assert.ok(revealSource.includes('classList.remove("reveal-pending")'));
  assert.ok(revealSource.includes("rect.top < window.innerHeight"));

  const RevealWithOptionalChildren = Reveal as React.ComponentType<{
    delay?: number;
    children?: React.ReactNode;
  }>;
  const html = renderToStaticMarkup(
    React.createElement(
      RevealWithOptionalChildren,
      { delay: 0.25 },
      React.createElement("p", null, "Visible content")
    )
  );

  assert.ok(html.includes('class="reveal"'));
  assert.ok(!html.includes("reveal-pending"));
  assert.ok(!html.includes("opacity:0"));
  assert.ok(!html.includes("opacity: 0"));
  assert.ok(!html.includes("0.25s"));
  assert.ok(html.includes("Visible content"));
});
