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
import LabSection, { LAB_ITEMS } from "../components/LabSection";
import WritingSection, { WRITING_POSTS } from "../components/WritingSection";
import SelectedWorkSection, {
  SELECTED_WORK_CARDS,
} from "../components/SelectedWorkSection";
import AboutSection from "../components/AboutSection";
import ContactSection from "../components/ContactSection";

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

test("Hero remake: center exclusion zone, fixed-slot footer, visible side cards, lazy first paint", () => {
  const globalsCss = readProjectFile("app/globals.css");
  const heroSrc = readProjectFile("src/components/HeroSection.tsx");
  const wheelSrc = readProjectFile("src/components/ProjectWheel.tsx");

  // --- Defect 1: CENTER EXCLUSION ZONE (Aceternity + SaaS Hero Collage) ---
  // Thumbnails live ONLY inside .wheel-backdrop, which is overflow: hidden.
  assert.match(globalsCss, /\.wheel-backdrop\s*\{[^}]*overflow:\s*hidden;/);
  assert.match(globalsCss, /\.wheel-backdrop\s*\{[^}]*pointer-events:\s*none;/);
  // The backdrop is the only thumbnail container; thumbnails are .wheel-thumb.
  assert.match(globalsCss, /\.wheel-thumb\s*\{/);
  // Status bar is a full-width bar ABOVE the hero split (separate element),
  // so no thumbnail/card can cross it.
  assert.match(heroSrc, /hero-status-bar/);
  // HeroSection renders the wheel only inside the right 7/12 column.
  assert.match(heroSrc, /lg:col-span-7/);
  assert.match(heroSrc, /lg:col-span-5/);
  // ProjectWheel renders thumbnails inside .wheel-backdrop only.
  assert.match(wheelSrc, /className="wheel-backdrop"/);
  assert.match(wheelSrc, /wheel-thumb \$\{thumb\.positionClass\}/);

  // --- Defect 2: fixed-slot footer (repeated-component-alignment) ---
  // Footer uses min-height (never fixed height), title wraps and is never
  // ellipsised, meta wraps, Demo/Source pinned to bottom with margin-top: auto.
  assert.match(globalsCss, /\.wheel-card-footer\s*\{[^}]*min-height:\s*\d+px;/);
  assert.match(globalsCss, /\.wheel-card-title\s*\{[^}]*white-space:\s*normal;/);
  assert.match(globalsCss, /\.wheel-card-title\s*\{[^}]*overflow-wrap:\s*anywhere;/);
  assert.match(globalsCss, /\.wheel-card-meta-text\s*\{[^}]*overflow-wrap:\s*anywhere;/);
  assert.match(globalsCss, /\.wheel-card-actions\s*\{[^}]*margin-top:\s*auto;/);
  // No truncate on the wheel card title.
  assert.ok(!globalsCss.includes(".wheel-card-title.truncate"));
  // Footer rendered with the fixed-slot classes.
  assert.match(wheelSrc, /className="wheel-card-footer"/);
  assert.match(wheelSrc, /className="wheel-card-title"/);
  assert.match(wheelSrc, /className="wheel-card-actions"/);

  // --- Defect 3: side cards CLEARLY visible (carterogunsola wheel + Hero734 arc) ---
  // scale 0.82, rotate +-10deg, opacity 0.45, +-30% X.
  assert.match(globalsCss, /scale\(0\.82\)\s+rotate\(-10deg\)/);
  assert.match(globalsCss, /scale\(0\.82\)\s+rotate\(10deg\)/);
  assert.match(globalsCss, /opacity:\s*0\.45;/);
  assert.match(globalsCss, /calc\(-50%\s*-\s*30%\)/);
  assert.match(globalsCss, /calc\(-50%\s*\+\s*30%\)/);
  // Focused card is 568x398 with the amber 1px border.
  assert.match(globalsCss, /width:\s*568px;\s*height:\s*398px;/);
  assert.match(globalsCss, /\.wheel-card\[data-slot="focused"\][^}]*border-color:\s*var\(--accent\);/);

  // --- Defect 4: first paint — headline/status bar/CTAs render without waiting
  // for images; wheel images load lazy/async; no blank black area.
  // HeroSection copy + CTAs are plain text (no image dependency).
  assert.match(heroSrc, /hero-name/);
  assert.match(heroSrc, /View Work/);
  assert.match(heroSrc, /Contact/);
  // Wheel images are lazy + async (no priority on any wheel image).
  assert.match(wheelSrc, /loading="lazy"/);
  assert.match(wheelSrc, /decoding="async"/);
  assert.ok(!/priority=\{/.test(wheelSrc), "No priority image blocking first paint");
  // Thumbnail images also lazy/async.
  assert.match(wheelSrc, /loading="lazy"\s+decoding="async"/);

  // Rendered markup: backdrop present, 3 cards, footer titles wrap (full text).
  const wheelHtml = renderToStaticMarkup(React.createElement(ProjectWheel));
  assert.ok(wheelHtml.includes("wheel-backdrop"));
  assert.ok(wheelHtml.includes("wheel-thumb"));
  assert.ok(wheelHtml.includes("Slate Vision CLI"), "Full title never truncated");
  assert.ok(wheelHtml.includes("wheel-card-footer"));
  assert.ok(wheelHtml.includes("wheel-card-actions"));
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

test("Prompt 5: section order Home -> Selected Work -> Lab -> Writing -> About -> Open Source -> Contact", () => {
  const appSource = readProjectFile("src/components/PortfolioApp.tsx");
  const order = [
    "<HeroSection",
    "<SelectedWorkSection",
    "<LabSection",
    "<WritingSection",
    "<AboutSection",
    "<OpenSourceSection",
    "<ContactSection",
  ];
  let lastIndex = -1;
  for (const marker of order) {
    const index = appSource.indexOf(marker);
    assert.ok(index > lastIndex, `Expected ${marker} in PortfolioApp order`);
    lastIndex = index;
  }
  // Skills and Education sections are gone from the page
  assert.ok(!appSource.includes("SkillsSection"));
  assert.ok(!appSource.includes("EducationAchievementsSection"));
});

test("Prompt 5: type scale hero clamp(56px,8vw,96px), H2 clamp(32px,4vw,48px), body 16-18px / 1.6", () => {
  const tokensCss = readProjectFile("src/styles/tokens.css");
  const globalsCss = readProjectFile("app/globals.css");

  assert.match(tokensCss, /--text-hero:\s*clamp\(56px,\s*8vw,\s*96px\);/);
  assert.match(tokensCss, /--text-h2:\s*clamp\(32px,\s*4vw,\s*48px\);/);
  assert.match(tokensCss, /--leading-body:\s*1\.6;/);
  assert.match(globalsCss, /\.hero-name\s*\{[^}]*font-size:\s*clamp\(56px,\s*8vw,\s*96px\);/);
  // Contact end-card headline is the largest type after the hero
  assert.match(
    globalsCss,
    /\.contact-endcard-title\s*\{[^}]*font-size:\s*clamp\(40px,\s*5\.5vw,\s*64px\);/
  );
});

test("Prompt 5: Selected Work has exactly 3 wheel cards; Lab 3-6 items with Snake + Tetris; Writing <= 3 real posts", () => {
  assert.equal(SELECTED_WORK_CARDS.length, 3);
  assert.deepEqual(
    SELECTED_WORK_CARDS.map((c) => c.title),
    ["HackStack", "Slate Vision CLI", "Snugg"]
  );
  for (const card of SELECTED_WORK_CARDS) {
    assert.ok(card.tags.length <= 3, `${card.title} must have at most 3 tags`);
    assert.ok(card.sourceUrl.startsWith("https://github.com/"));
  }
  // Snugg ships Source only
  const snugg = SELECTED_WORK_CARDS.find((c) => c.title === "Snugg");
  assert.ok(snugg);
  assert.equal(snugg.demoUrl, null);

  // Lab: 3-6 items, Snake and Tetris present and playable, honest statuses
  assert.ok(LAB_ITEMS.length >= 3 && LAB_ITEMS.length <= 6);
  const labNames = LAB_ITEMS.map((i) => i.name);
  assert.ok(labNames.some((n) => n.includes("Snake")));
  assert.ok(labNames.some((n) => n.includes("Tetris")));
  for (const item of LAB_ITEMS) {
    assert.ok(
      ["ongoing", "failed", "shipped"].includes(item.status),
      `${item.name} must carry an honest status`
    );
    assert.ok(item.url.startsWith("https://github.com/"));
  }
  const labHtml = renderToStaticMarkup(React.createElement(LabSection));
  assert.match(labHtml, /Shipped|Ongoing|Failed/);

  // Writing: only real posts, max 3
  assert.ok(WRITING_POSTS.length <= 3);
  const writingHtml = renderToStaticMarkup(
    React.createElement(WritingSection)
  );
  assert.ok(writingHtml.includes("No published writing yet"));

  // About renders exactly one paragraph with the required facts
  const aboutHtml = renderToStaticMarkup(React.createElement(AboutSection));
  const aboutText = aboutHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.match(aboutText, /B\.Tech Computer Science \(AI &amp; Machine Learning\)/);
  assert.match(aboutText, /2026–2030/);
  assert.match(aboutText, /NST-ADYPU/);
  assert.match(aboutText, /Pune/);
  assert.match(aboutText, /AI tooling, full-stack systems, and terminal CLIs/);
  assert.match(aboutText, /Internships|internships/);
  assert.match(aboutText, /GSoC/);
  assert.match(aboutText, /hackathon/i);
  // No fake stats / percentages / invented achievements
  assert.ok(!/\d+%/.test(aboutText));
  assert.ok(!/achievement/i.test(aboutText));

  // Contact end-card: functional mailto + real profile links, zero href="#"
  const contactHtml = renderToStaticMarkup(
    React.createElement(ContactSection)
  );
  assert.ok(contactHtml.includes("mailto:heetmehta16@gmail.com"));
  assert.ok(contactHtml.includes("https://www.linkedin.com/in/heet-mehta-aab5a2417/"));
  assert.ok(contactHtml.includes("https://github.com/heetwave16"));
  assert.ok(!contactHtml.includes('href="#"'));
});
