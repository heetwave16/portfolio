# Portfolio Status

## 2026-11-30 — Kinetic Scroll Physics, Curtain Reveals & Gooey Cursor (`polish` branch)
- Created branch `polish` and added a unified `requestAnimationFrame` kinetic runtime (`src/components/KineticRuntime.tsx`, `src/components/KineticScrollController.tsx`) driven by pure physics helpers (`src/lib/kinetic-physics.ts`).
- **Velocity-Based Scroll Physics**: Configured `Bricolage_Grotesque` in `app/layout.tsx` as a variable font (`opsz`, `wdth`, `wght`) and tied damped scroll velocity to dynamic `skewY`, variable heading `wght`/`wdth` stretching (`700–800`, `100–88`), and GPU-composited RGB chromatic aberration (`#kinetic-rgb-red` + `#kinetic-rgb-cyan` in `src/components/KineticThumbnail.tsx`) that settles cleanly to zero distortion at rest.
- **Clip-Path Curtain Reveals**: Replaced card reveal fades in `src/components/SelectedWorkSection.tsx` and case study hero media in `app/projects/[slug]/page.tsx` with scroll-scrubbed geometric `clip-path: polygon(...)` wipes and synchronized `1.2x` to `1.0x` inner image scaling.
- **Elastic Gooey Cursor**: Built `src/components/GooeyCursor.tsx` using a custom SVG filter (`feGaussianBlur` + `feColorMatrix`) with a 5-node liquid metaball trail on fast movement, elastic magnetic snapping onto interactive buttons, and smooth boundary wrapping around links.
- **Guardrails**: Batched DOM reads before writes with automatic RAF idling when settled, disabled cursor on coarse/touch pointers (`(pointer: fine)` + `(hover: hover)` + `pointerType === "touch"` fallback), and respected `prefers-reduced-motion: reduce` across CSS and JS.
- Added unit tests in `src/lib/kinetic-physics.test.ts` (49 total tests passing across 9 test files via `bun test src/lib/`). `npx tsc --noEmit`, `npm run lint`, and `npm run build` green.

## 2026-11-30 — Private GitHub Repo & Vercel Production Deployment
- Created private GitHub repository `heetwave16/portfolio` and updated local `origin` remote from `heetwave16/heetport` to `https://github.com/heetwave16/portfolio.git`.
- Removed unsupported `"toolbar": false` key from `vercel.json` (`{}`) so Vercel deployment validation succeeds.
- Linked Vercel project `heet-portfolio` (`prj_wr6VljLtGDhWrb1as4AINRaaW8Up`) and deployed `main` to production (`dpl_6FSrE46r7TiENiZbir3K5P1ecTsS`, `READY`): `https://heet-portfolio-ebon.vercel.app`.

## 2026-11-29 — Engineering Ledger Rebuild
- Rebuilt the UI around a calm, editorial "engineering ledger" direction: one grid, one type system (Bricolage Grotesque / Plus Jakarta Sans / JetBrains Mono), one accent (Scarlet), Silver rules. Dark/light themes preserved with semantic tokens only.
- Canonical IA: `00 Hero`, `01 About`, `02 Skills`, `03 Open Source`, `04 Projects`, `05 Education`, `06 Contact`.
- Hero replaced the 4-chapter scroll story with a real portrait (`/public/img/hero/portrait-real.jpg`), positioning copy, two CTAs, four sourced metrics, and a "Currently" block.
- Removed Lenis smooth-scroll, GSAP ScrollTrigger, the preloader, custom cursor, marquee, and all 3D/wireframe gimmicks. Native scrolling only; `motion` is used solely for the Navbar Index overlay.
- About uses only the medium bio (bio switcher, sticky index, and duplicate timeline removed). Skills is an evidence matrix from `SKILL_CATEGORIES` (byte chart removed). Open Source is a `<details>` PR ledger plus accessible heatmap and the real merged PR card.
- Projects curated to 2 documented case studies (HackStack, Slate Vision CLI) + 4 supporting builds; filters and modal duplication removed. No fabricated third case study.
- Reveal animations are JS-safe: content is visible on the server / with no JS; only below-fold elements hide after mount. `prefers-reduced-motion` respected.
- Deleted legacy systems and `/lab`; removed unused intro/aistudio assets, wireframe portraits, and picsum remote pattern.
- GitHub data now uses a lean `getGitHubSummary()` (contributions, repo count, merged PRs, latest push) with a 2.8s timeout and `revalidate = 3600` ISR, snapshot fallback. Removed hardcoded PR/repo count fallbacks and the live client-side retry.
- `npx tsc --noEmit`, `npm run lint`, and `npm run build` green (12 routes; home First Load JS 160 kB).

## 2026-11-25 — S&AI Project Portfolio Guidelines (Full 6-Section Alignment)
- Structured the portfolio around all six required S&AI rubric sections: `01 · About Me` (`#about`), `02 · Skills` (`#skills`), `03 · S&AI Open-Source Contributions` (`#open-source`), `04 · Technical Projects` (`#projects`), `05 · Education & Achievements` (`#education`), and `06 · Contact` (`#contact`).
- Populated `S-AI-Projects/awk` (upstream + `heetwave16/awk` fork) and all 10 verified pull requests (`R06-T051` through `R06-T060`, PRs `#75`–`#84`) with direct GitHub links, changed files, code modifications, and technical rationales.
- Added categorized skills (Languages, Frameworks & Libraries, Testing/Tooling) with direct GitHub code/PR evidence links per entry, structured Problem/Architecture/Stack/Contribution case studies on every featured project (suppressing the broken 404 Snugg Vercel URL), and an Education & Verified Achievements section for NST-ADYPU.
- Fixed the Next.js LCP warning and dark backdrop halo on the Hero wireframe portrait layer, and added `src/lib/rubric-data.test.ts` validating all six rubric sections.