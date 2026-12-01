import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import HeroSection from "../components/HeroSection";
import Navbar, { NAV_ITEMS } from "../components/Navbar";
import ProjectWheel, {
  DRAG_THRESHOLD_PX,
  FLOATING_THUMBNAILS,
  PARALLAX_MAX_PX,
  WHEEL_PROJECTS,
  clampParallaxOffset,
  getWheelSlot,
} from "../components/ProjectWheel";
import Reveal from "../components/Reveal";
import SectionHeader from "../components/SectionHeader";
import SiteFooter from "../components/SiteFooter";

const ROOT = process.cwd();

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

test("tokens.css and globals.css enforce Amber Terminal tokens, Switzer body font, and zero linear-gradient()", () => {
  const tokensCss = readProjectFile("src/styles/tokens.css");
  const globalsCss = readProjectFile("app/globals.css");

  for (const hex of [
    "#0A0B0D",
    "#111317",
    "#1C2027",
    "#F4F4EE",
    "#9C9690",
    "#F5A623",
    "#262B33",
  ]) {
    assert.ok(tokensCss.includes(hex), `Expected tokens.css to define ${hex}`);
  }

  assert.ok(tokensCss.includes('"Switzer"'));
  assert.ok(tokensCss.includes('"Bricolage Grotesque"'));
  assert.ok(tokensCss.includes('"JetBrains Mono"'));
  assert.ok(!tokensCss.includes("Plus Jakarta"));
  assert.ok(!tokensCss.includes("linear-gradient"));
  assert.ok(!globalsCss.includes("linear-gradient"));

  assert.match(globalsCss, /html\s*\{[\s\S]*?scroll-behavior:\s*smooth;/);
  assert.match(globalsCss, /section\[id\][\s\S]*?\{[\s\S]*?scroll-margin-top:\s*96px;/);
  assert.match(
    globalsCss,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?html\s*\{\s*scroll-behavior:\s*auto;\s*\}/
  );
});

test("app/layout.tsx and SiteFooter use Switzer and remove Plus Jakarta Sans", () => {
  const layoutSource = readProjectFile("app/layout.tsx");
  assert.ok(!layoutSource.includes("Plus_Jakarta_Sans"));
  assert.ok(!layoutSource.includes("--font-jakarta"));
  assert.match(layoutSource, /Bricolage_Grotesque\(\{[\s\S]*?weight:\s*\["700",\s*"800"\]/);
  assert.match(layoutSource, /JetBrains_Mono\(\{[\s\S]*?weight:\s*\["400",\s*"500"\]/);

  const footerHtml = renderToStaticMarkup(React.createElement(SiteFooter));
  assert.ok(footerHtml.includes("Switzer"));
  assert.ok(!footerHtml.includes("Plus Jakarta Sans"));
});

test("Fixed Navbar (68px in 64-72px) renders exact 7 items with zero href='#'", () => {
  assert.deepEqual(
    NAV_ITEMS.map((i) => i.label),
    ["Home", "Work", "Lab", "Writing", "About", "Open Source", "Contact"]
  );

  const navHtml = renderToStaticMarkup(React.createElement(Navbar, { isHome: true }));
  for (const label of ["Home", "Work", "Lab", "Writing", "About", "Open Source", "Contact"]) {
    assert.ok(navHtml.includes(`>${label}<`), `Expected Navbar to render ${label}`);
  }
  assert.ok(!navHtml.includes('href="#"'));
});

test("HeroSection renders status bar, 5/12 copy + 2 CTAs, and 7/12 ProjectWheel with <=1.4s entrance", () => {
  const globalsCss = readProjectFile("app/globals.css");

  // Layout min-height 100svh, min 640px; status bar 52px (48-56px); fixed nav 68px (64-72px)
  assert.match(globalsCss, /\.hero-shell\s*\{[\s\S]*?min-height:\s*max\(100svh,\s*640px\);/);
  assert.match(globalsCss, /\.site-nav\s*\{[\s\S]*?height:\s*68px;/);
  assert.match(globalsCss, /\.hero-status-bar\s*\{[\s\S]*?min-height:\s*52px;/);

  // Entrance timing strictly <= 1.40s total, masked lines 110% -> 0
  assert.match(globalsCss, /@keyframes\s+heroLineMaskUp[\s\S]*?translate3d\(0,\s*110%,\s*0\)/);
  assert.match(globalsCss, /\.hero-enter-nav\s*\{\s*animation:\s*heroFadeIn\s+0\.25s\s+var\(--ease-out\)\s+0s\s+both;/);
  assert.match(globalsCss, /\.hero-enter-eyebrow\s*\{\s*animation:\s*heroRiseSubtle\s+0\.45s\s+var\(--ease-out\)\s+0\.1s\s+both;/);
  assert.match(globalsCss, /\.hero-enter-line-1\s*\{\s*animation:\s*heroLineMaskUp\s+0\.6s\s+var\(--ease-out\)\s+0\.2s\s+both;/);
  assert.match(globalsCss, /\.hero-enter-line-2\s*\{\s*animation:\s*heroLineMaskUp\s+0\.6s\s+var\(--ease-out\)\s+0\.3s\s+both;/);
  assert.match(globalsCss, /\.hero-enter-subtext\s*\{\s*animation:\s*heroRiseSubtle\s+0\.45s\s+var\(--ease-out\)\s+0\.7s\s+both;/);
  assert.match(globalsCss, /\.hero-enter-ctas\s*\{\s*animation:\s*heroRiseSubtle\s+0\.35s\s+var\(--ease-out\)\s+0\.9s\s+both;/);
  assert.match(globalsCss, /\.hero-enter-wheel\s*\{\s*animation:\s*heroRiseSubtle\s+0\.3s\s+var\(--ease-out\)\s+1\.1s\s+both;/);

  const heroHtml = renderToStaticMarkup(React.createElement(HeroSection, { payload: null }));
  const plainText = heroHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  assert.match(plainText, /Heet Mehta \/ CS AI\/ML/);
  assert.match(plainText, /Pune 18\.52N 73\.85E/);
  assert.match(plainText, /IST/);
  assert.match(plainText, /Open to internships · GSoC 2027 · Hackathons/);
  assert.match(plainText, /I build AI developer tools, terminal systems, and full-stack products\./);
  assert.ok(heroHtml.includes(">View Work<"));
  assert.ok(heroHtml.includes(">Contact<"));
  assert.ok(!heroHtml.includes('href="#"'));
});

test("ProjectWheel enforces HackStack -> Slate -> Snugg order, 0.7s wheel geometry, focused-only Demo+Source, <=5 thumbnails, and +-12px parallax", () => {
  assert.deepEqual(
    WHEEL_PROJECTS.map((p) => p.name),
    ["HackStack", "Slate", "Snugg"]
  );
  assert.equal(DRAG_THRESHOLD_PX, 60);
  assert.equal(PARALLAX_MAX_PX, 12);
  assert.ok(FLOATING_THUMBNAILS.length <= 5);
  assert.equal(clampParallaxOffset(40), 12);
  assert.equal(clampParallaxOffset(-40), -12);
  assert.equal(clampParallaxOffset(7.5), 7.5);

  assert.equal(getWheelSlot(0, 0), "focused");
  assert.equal(getWheelSlot(1, 0), "next");
  assert.equal(getWheelSlot(2, 0), "prev");

  const globalsCss = readProjectFile("app/globals.css");
  assert.match(globalsCss, /transform\s+0\.7s\s+var\(--ease-out\)/);
  assert.match(globalsCss, /scale\(0\.82\)\s+rotate\(-10deg\)/);
  assert.match(globalsCss, /scale\(0\.82\)\s+rotate\(10deg\)/);
  assert.match(globalsCss, /opacity:\s*0\.45;/);
  assert.match(globalsCss, /calc\(-50%\s*-\s*30%\)/);
  assert.match(globalsCss, /calc\(-50%\s*\+\s*30%\)/);
  assert.match(globalsCss, /width:\s*568px;\s*height:\s*398px;/);

  // Only the focused card (HackStack on initial render) shows Demo + Source
  const wheelHtml = renderToStaticMarkup(React.createElement(ProjectWheel));
  const demoMatches = wheelHtml.match(/>Demo</g) ?? [];
  const sourceMatches = wheelHtml.match(/>Source</g) ?? [];
  assert.equal(demoMatches.length, 1, "Only the single focused card may render Demo");
  assert.equal(sourceMatches.length, 1, "Only the single focused card may render Source");
  assert.ok(wheelHtml.includes("https://hack-stack-sooty.vercel.app"));
  assert.ok(wheelHtml.includes("https://github.com/heetwave16/HackStack"));
  assert.ok(!wheelHtml.includes("snugg-xi.vercel.app"));
});

test("SectionHeader and Reveal remain clean and SSR-visible", () => {
  const html = renderToStaticMarkup(
    React.createElement(SectionHeader, {
      index: "01",
      label: "About",
      title: "Building tools that hold up",
      intro: "Section intro copy.",
    })
  );
  assert.ok(html.includes('<p class="eyebrow">About</p>'));

  const RevealWithOptionalChildren = Reveal as React.ComponentType<{
    delay?: number;
    children?: React.ReactNode;
  }>;
  const revealHtml = renderToStaticMarkup(
    React.createElement(
      RevealWithOptionalChildren,
      { delay: 0.25 },
      React.createElement("p", null, "Visible content")
    )
  );
  assert.ok(revealHtml.includes('class="reveal"'));
  assert.ok(!revealHtml.includes("reveal-pending"));
});
