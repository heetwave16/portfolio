# Portfolio Status

## 2026-11-30 — Typography Scale, Mono Reduction & Scrolling Pass (`fix/fonts-scrolling` branch)
- Created branch `fix/fonts-scrolling` off `main` (`c8f4419`), leaving `polish` (`96ba6b6`) and `main` untouched.
- Locked the 7-token typography scale in `src/styles/tokens.css` (`--text-hero`, `--text-h2`, `--text-h3`, `--text-lead`, `--text-body`, `--text-small`, `--text-label`) with exact line-height/tracking tokens; restricted Bricolage Grotesque (`700`) strictly to Hero `<h1>` and main section `<h2>` headings, with Plus Jakarta Sans (`400`/`500`/`600`) and JetBrains Mono (`400`/`500`) shipping `81,012 B` across 3 preloaded `.woff2` files (matching baseline).
- Reduced mono usage by 72% (`200 → 56` at `1670px`, `190 → 52` at `390px`), deleted ghost numerals `01`–`05` from `SectionHeader.tsx`, moved the portrait caption below the image in `HeroSection.tsx`, and fixed WCAG AA contrast for dark `.btn-primary` (`--accent-fill: #B81D2B`, `6.30:1` vs `--on-accent`) and light `--warning` (`oklch(46% 0.12 75)`, `6.42:1` on `--bg`, `>= 5.38:1` on `--surface-2`).
- Deleted the scroll-progress bar from `Navbar.tsx`; verified `"HM"` monogram + `14px` single-line nav links (`20px` gap) across `1280px`/`1440px`/`1670px`/`390px`; kept native smooth scrolling with `scroll-margin-top: 96px`; updated `Reveal.tsx` to JS-safe `200ms ease-out` / `8px` with zero stagger or delay; enforced `@media (prefers-reduced-motion: reduce)`; themed `10px` `::-webkit-scrollbar` + Firefox `scrollbar-color`; and standardized `--section-gap: clamp(80px, 10vw, 120px)` fixing the `256px`–`300px` Education gap (`120px` at `1670px`, `80px` at `390px`).
- Added `src/lib/typography-scroll.test.ts` (6 tests); `npx tsc --noEmit`, `npm run lint`, `bun test src/lib/` (`50 pass, 0 fail` across 9 files), and `npm run build` (`12/12` routes; `/` First Load JS `162 kB`) passing.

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