# Portfolio Status

## 2026-11-21 — Scroll-Driven Hero Story (Removed Initial Video Intro)
- Removed `<IntroOverlay />` and all initial video autoplay on load so visitors arrive directly into the Hero section with zero blocking overlay and zero video downloads.
- Upgraded `<HeroSection />` into a 4-chapter scroll-driven editorial story (`01. Arrival` -> `02. The Craft` -> `03. Under the Hood` -> `04. Next Chapter`) inside a CSS `sticky` viewport runway (`260vh` mobile / `340vh` desktop), driven by compositor-only rAF updates synced smoothly with Lenis.
- Tied scroll progress to subtle portrait zoom/parallax, a scroll-reactive architectural wireframe reveal peaking in Chapter 03 ("Under the Hood"), and a vertical/horizontal chapter progress rail (`01`–`04`) with direct chapter jump controls and a `"Skip to work"` shortcut.
- Preserved instant access to Contact and Resume CTAs on arrival, Light/Dark mode contrast, and a `prefers-reduced-motion: reduce` mode that collapses the runway into an interactive 4-chapter stepper with zero scroll parallax.

## 2026-11-25 — S&AI Project Portfolio Guidelines (Full 6-Section Alignment)
- Structured the portfolio around all six required S&AI rubric sections: `01 · About Me` (`#about`), `02 · Skills` (`#skills`), `03 · S&AI Open-Source Contributions` (`#open-source`), `04 · Technical Projects` (`#projects`), `05 · Education & Achievements` (`#education`), and `06 · Contact` (`#contact`).
- Populated `S-AI-Projects/awk` (upstream + `heetwave16/awk` fork) and all 10 verified pull requests (`R06-T051` through `R06-T060`, PRs `#75`–`#84`) with direct GitHub links, changed files, code modifications, and technical rationales.
- Added categorized skills (Languages, Frameworks & Libraries, Testing/Tooling) with direct GitHub code/PR evidence links per entry, structured Problem/Architecture/Stack/Contribution case studies on every featured project (suppressing the broken 404 Snugg Vercel URL), and an Education & Verified Achievements section for NST-ADYPU.
- Fixed the Next.js LCP warning and dark backdrop halo on the Hero wireframe portrait layer, and added `src/lib/rubric-data.test.ts` validating all six rubric sections.
