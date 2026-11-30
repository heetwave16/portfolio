# Heet Mehta — Portfolio (`heetwave16`)

Personal engineering portfolio for a 1st-year CS (AI/ML) student, built with Next.js App Router, Tailwind CSS v4, and live GitHub data. The UI follows an "engineering ledger" direction: calm, editorial, evidence-first, one grid, one type system, one accent.

## Architecture & Data Flow

1. **Design Tokens (`src/styles/tokens.css`)**: Single source of truth for the five-color palette (`#210124` Midnight Violet, `#0B3C49` Dark Teal, `#DF2A36` Scarlet Rush as the only accent, `#E6EED6` Beige, `#B3B6B7` Silver as rules), fluid type scale, spacing, and `[data-theme="light"]` overrides. Bricolage Grotesque for display, Plus Jakarta Sans for body, JetBrains Mono for metadata only.
2. **Content & Repo Config**:
   - `src/content/content.json` holds all editorial copy (hero, about, skills, education, contact) and the `about.now` block.
   - `src/content/repos.config.json` controls repository visibility (`mode`, `includeForks`, `includeArchived`, `hide`, `featured`, and `overrides`).
   - `src/lib/rubric-data.ts` holds the S&AI skill matrix, verified pull requests, education record, and achievements.
   - `src/lib/case-studies.ts` holds the two documented project case studies.
3. **GitHub Data (`src/lib/github-service.ts`)**:
   - `getGitHubSummary()` returns a lean summary payload (contributions, repo count, merged PRs, latest push) consumed by the hero, open-source ledger, and heatmap.
   - Reads optional `GITHUB_TOKEN` from server environment variables (never exposed to the browser) to query GitHub GraphQL, falling back to live public REST + contributions HTML, then to `public/data/github-snapshot.json` when GitHub is unreachable or rate-limited.
   - `app/page.tsx` fetches with a 2.8s timeout and `revalidate = 3600` (ISR), falling back to the snapshot.

## Local Development

```bash
npm install
npm run snapshot   # Optional: refresh public/data/github-snapshot.json
npm run dev        # Starts on http://localhost:3000
```

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```