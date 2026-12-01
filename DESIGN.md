# DESIGN.md — Amber Terminal Design System

Single source of truth for visual identity, colour palette, typography, spacing, layout grid, radii, motion choreography, and hard guardrails across `heetwave16/portfolio`. Canonical CSS variables live in [`src/styles/tokens.css`](src/styles/tokens.css). Do not introduce new colours, typefaces, radii, or easing curves outside this specification.

---

## 1. Palette — Amber Terminal (Locked)

| Role | Hex | CSS Custom Property | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | `#0A0B0D` | `--bg` | Primary page canvas and deep terminal backdrop |
| **Surface** | `#111317` | `--surface` | Primary cards, terminal shells, and elevated containers |
| **Raised** | `#1C2027` | `--raised` | Hover states, nested input wells, and raised interactive rows |
| **Text** | `#F4F4EE` | `--text` | Primary foreground copy, display headings, and solid primary pill fills (`--bg` ink) |
| **Muted** | `#9C9690` | `--muted` | Secondary metadata, timestamps, inactive navigation, and supporting captions |
| **Accent** | `#F5A623` | `--accent` | Strictly `<5%` of viewport — high-signal terminal amber (see rules below) |
| **Border** | `#262B33` | `--border` | Hairline structural dividers, card strokes, and input outlines |

### Amber (`#F5A623`) `<5%` Discipline
- **Viewport budget:** Amber must occupy **less than `5%` of any viewport** at all times.
- **Permitted roles ONLY:**
  1. `$` terminal prompts
  2. Inline and interactive links
  3. Active navigation item / indicator
  4. Focused wheel card border / focus indicator
  5. Terminal / custom cursor
- **Strictly prohibited:**
  - **Never** use Amber as a warning or error state.
  - **Never** use Amber as a large surface or solid button fill (solid primary buttons use `#F4F4EE` fill with `#0A0B0D` text).
  - **Never** use Amber for body text or multi-line paragraphs.
  - **Never** use Amber in gradients or coloured glow shadows.

---

## 2. Typography & Roles (Locked)

| Role | Typeface | Allowed Weights | CSS Variable | Strict Role Rules |
| :--- | :--- | :--- | :--- | :--- |
| **Display** | `Bricolage Grotesque` | `700`, `800` | `--font-display` | **Strictly at `>= 32px` only** (`--text-hero`, `--text-h2`). Never use below `32px`, on nav links, buttons, wordmarks, or chips. |
| **Body** | `Switzer` | `400`, `500` | `--font-body` | All copy `< 32px`: subheadings (`--text-h3`), lead copy, paragraphs, UI controls, and buttons. |
| **Mono** | `JetBrains Mono` | `400`, `500` | `--font-mono` | **Strictly for terminal prompts/output, code blocks, and functional technical labels.** Never use as decorative ornament. |

- **Excluded fonts (hard ban):** No `Inter`, no `Space Grotesk`, no `Plus Jakarta Sans`, no `Geist`.

### Type Scale
| Token | Value | Line Height | Tracking | Font Family |
| :--- | :--- | :--- | :--- | :--- |
| `--text-hero` | `clamp(64px, 9vw, 96px)` | `0.98` (`--leading-hero`) | `-0.02em` (`--tracking-hero`) | `Bricolage Grotesque` (`700`/`800`) |
| `--text-h2` | `clamp(36px, 5vw, 44px)` | `1.05` (`--leading-h2`) | `-0.02em` (`--tracking-h2`) | `Bricolage Grotesque` (`700`/`800`) |
| `--text-h3` | `22px` | `1.2` (`--leading-h3`) | `-0.01em` (`--tracking-h3`) | `Switzer` (`500`) |
| `--text-lead` | `19px` | `1.65` (`--leading-body`) | `0` (`--tracking-body`) | `Switzer` (`400`) |
| `--text-body` | `17px` | `1.65` (`--leading-body`) | `0` (`--tracking-body`) | `Switzer` (`400`) |
| `--text-small` | `14px` | `1.5` | `0` | `Switzer` (`400`/`500`) |
| `--text-label` | `12px` | `1.4` (`--leading-label`) | `0.08em` (`--tracking-label`) | `JetBrains Mono` (`400`/`500`) |

---

## 3. Spacing & Section Rhythm (Locked)

### 8-Step Spacing Scale (`px`)
`8 / 16 / 24 / 32 / 48 / 64 / 96 / 128`

| Step Token | Pixel Token | Value |
| :--- | :--- | :--- |
| `--space-1` | `--s-8` | `8px` |
| `--space-2` | `--s-16` | `16px` |
| `--space-3` | `--s-24` | `24px` |
| `--space-4` | `--s-32` | `32px` |
| `--space-5` | `--s-48` | `48px` |
| `--space-6` | `--s-64` | `64px` |
| `--space-7` | `--s-96` | `96px` |
| `--space-8` | `--s-128` | `128px` |

### Section Vertical Padding (`--section-padding-y`)
- **Mobile (`< 1024px`):** `64px`
- **Desktop (`>= 1024px`):** `96px–128px` (`clamp(96px, 9vw, 128px)`)

---

## 4. Border Radius (Locked — Role-Specific)

Never apply a uniform border radius across all elements:

| Component Role | CSS Token | Value |
| :--- | :--- | :--- |
| **Cards & Panels** | `--radius-card` | `12px` |
| **Inputs, Terminal Fields & Code Blocks** | `--radius-input` | `8px` |
| **Interactive Buttons & Pill Controls** | `--radius-pill` | `9999px` (pill) |

---

## 5. Layout Grid (Locked)

- **Max Container Width:** `1280px` (`--grid-max-width`)
- **Columns:** `12` (`--grid-columns`)
- **Grid Gap:** `24px` (`--grid-gap`)
- **Outer Horizontal Padding (`--grid-padding-x`):**
  - **Mobile (`< 768px`):** `24px`
  - **Tablet (`768px–1023px`):** `32px`
  - **Desktop (`>= 1024px`):** `64px`

---

## 6. Motion Tokens (Locked)

- **Primary Easing:** `cubic-bezier(0.16, 1, 0.3, 1)` (`--ease-out`) — crisp exponential deceleration, zero bounce or elastic overshoot.
- **Durations:**
  - `--dur-micro`: `0.25s` — micro-interactions (links, focus rings, button states)
  - `--dur-reveal`: `0.6s` — element and content reveals
  - `--dur-large`: `0.9s` — large structural, wheel, or panel transitions
  - `--dur-hero-max`: `1.4s` — hard ceiling for full hero entrance choreography
- **Stagger Intervals:**
  - `--stagger-chars`: `0.018s` — character-level split reveals
  - `--stagger-words`: `0.045s` — word-level reveals
  - `--stagger-cards`: `0.10s` — sequential card or row entrances
- **Reduced Motion:** Honour `@media (prefers-reduced-motion: reduce)` across all transitions and animations; never gate content visibility behind client-only motion.

---

## 7. Figma Reference Rule

When a Figma file is linked in a prompt, treat it strictly as a **structural layout reference** — never copy its colours or fonts, and never use Figma Sites generated code. If no Figma link is provided, skip Figma.

---

## 8. Standing Hard Bans (Enforced on Every Prompt)

BANNED in every prompt: NO linear-gradient() anywhere; NO purple/indigo/violet/fuchsia; NO gradient text; NO glassmorphism on text; NO coloured glow shadows; NO orbs/blobs/aurora; NO cream #F4F1EA + terracotta #D97757; NO near-black + acid-green/lime/vermilion as whole system; NO emerald #34D399 as reflex accent; NO Inter/Roboto/Arial as only font; NO Geist untouched; NO Space Grotesk as only design gesture; NO serif-italic accent word; NO ALL-CAPS eyebrow above every heading; NO mono labels as decoration; NO centred hero + 2 buttons; NO 3 identical feature cards; NO bento grid by trend; NO cards inside cards; NO same radius/shadow on everything; NO untouched shadcn defaults; NO coloured border-accent cards; NO Lucide chip icons; NO emoji icons; NO stock effect-library components; NO fake window/terminal hero; NO 01/02/03 on non-sequences; NO fade-up on every section; NO bounce/elastic easing; NO hover lift on non-clickable cards; NO kinetic type everywhere; NO whole-site WebGL/particles; NO count-up stats; NO pulsing status dot; NO auto-scrolling logo marquee; NO filler words unlock/seamless/elevate/revolutionize/powerful/cutting-edge; NO fake stats/testimonials/logos; NO lorem/placeholder; NO href="#"; NO hover-only content; NO new colours/fonts mid-build; NO whole-site regeneration. Follow DESIGN.md exactly.
