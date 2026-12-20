# Spec 02A — Public Site Executive Redesign, Interactive Pathfinder, Asset Optimization & Localized SEO

- **Status:** In Progress — Sprint 2A (`upgrade/v2-production`)
- **Priority:** P1 (Public Experience, Conversion, Media Performance & SEO)
- **Prerequisite:** Phase 1 P0 Security Hardening (`3ea2365`)
- **Governance:** Strictly follows `AGENTS.md`, `DESIGN.md`, `.agents/skills/frontend-design/SKILL.md`, `.agents/skills/web-design-guidelines/SKILL.md`, `.agents/skills/vercel-react-best-practices/SKILL.md`, and `.agent/skills/impeccable/reference/craft-floor.md`.

---

## 1. Objectives & Design Direction

Transform the public-facing Salam Consulting platform (`/[locale]`, `/[locale]/study-abroad`, `/[locale]/contact`) from a generic SaaS template into an authoritative **Editorial International Education Advisory & B2B University Partnership** experience built for families in Tajikistan/Central Asia and international university admissions teams.

### Visual System (Anchored to `DESIGN.md`)
- **Typography (`next/font/google` with `['latin', 'cyrillic', 'cyrillic-ext']`):**
  - Display / Editorial Headings: **Source Serif 4** (`--font-display`) — crisp Tajik (`қ, ғ, ӣ, ӯ, ҳ, ҷ`), Russian, and English authority.
  - UI & Body Copy: **IBM Plex Sans** (`--font-sans`) with `tabular-nums` for step counters, dates, and numeric data.
  - Structured Tags & Coordinates: **IBM Plex Mono** (`--font-mono`) used strictly for real metadata (step indices `01 / 03`, postal code `734001`, route codes).
- **Palette (Light-First Editorial System):**
  - Canvas: `#FBFBF9` (Warm Paper) and `#FFFFFF` (Pure Surface) separated by `1px solid #E5E5E0`.
  - Muted Structural Panels: `#F4F4F1` / `#ECECE7`.
  - Brand Cobalt: `#0B489A` (hover `#083675`, tint `#EEF4FC`).
  - Executive Dark Anchor: `#0A192F` (Midnight Navy — single authoritative CTA band & photographic scrims).
  - Academic Gold (VIP / B2B University MoU Track only): `#9A6700`, bg `#FEF8E7`, border `#F3D999`.
  - Inks: `#111827` primary, `#4B5563` secondary, `#6B5563` / `#6B7280` muted.
  - Remove broken `@media (prefers-color-scheme: dark)` `:root` override in `src/app/globals.css`.
- **Anti-AI-Slop & Craft-Floor Compliance:**
  - Zero gradient text, zero floating glass badges, zero glowing ambient blobs, zero purple/neon gradients.
  - Zero ALL-CAPS eyebrow/kicker labels above headings.
  - Zero generic 3-column icon-circle card grids and zero colored one-sided card border bars.
  - Zero emoji flags standing in for UI icons; zero unbounded 36-tile infinite image marquees.
  - Zero fabricated/unverified KPI numbers (only verifiable institutional facts: Founded Feb 2024 in Dushanbe, 6 Core Study Corridors, 7-Stage Advisory Framework, Trilingual Support `TG / RU / EN`).
  - Zero `transition-all`; explicit CSS transition properties + full `prefers-reduced-motion` support.

---

## 2. Workstream Breakdown & Files to Create / Modify

### Workstream A — Asset Optimization & Garbage Collection (37 MB → < 3 MB)
- **Audit Findings (`public/` before optimization: ~37 MB):**
  - `public/partners/`: 12 camera JPG originals (1.0–4.1 MB each, ~23 MB total, including filename with spaces).
  - `public/destinations/`: 12 JPGs (~11.4 MB total, 6 duplicated pairs).
  - `public/logo parners/`: folder typo + space, ~2.4 MB including a 2.0 MB PNG.
  - Unused Next.js starter SVGs: `public/file.svg`, `public/globe.svg`, `public/window.svg`.
- **Actions:**
  1. Convert 6 active destination photos to `public/destinations/{korea,turkiye,malaysia,china,azerbaijan,uzbekistan}.webp` (`<= 1600px` wide, WebP quality 80, `< 200 KB` each) and delete all 12 unoptimized `.jpg` files.
  2. Convert 12 partner/delegation event photos to `public/partners/event-01.webp` … `event-12.webp` (EXIF auto-rotated, `<= 1400px` wide, WebP quality 78, `< 200 KB` each) and delete legacy camera `.jpg`/`.JPG` files.
  3. Move & optimize 5 partner logos into `public/partner-logos/partner-01.webp` … `partner-05.webp` (clean path without spaces/typos) and delete `public/logo parners/`.
  4. Re-compress `public/logo/salamconsulting-logo-original.png` in place (preserving exact URL used by email confirmations & OpenGraph metadata) and keep `public/logo/salamconsulting-logo-original.svg`.
  5. Remove unused boilerplate `public/file.svg`, `public/globe.svg`, `public/window.svg`.
  6. **Create** `scripts/check-media-budget.mjs` and `tests/media-budget.test.ts` enforcing:
     - Total `public/` size `< 3.0 MB`.
     - Every raster photo in `public/destinations/` and `public/partners/` `< 250 KB`.
     - Zero spaces or uppercase legacy camera extensions in `public/` paths.
  7. Update `src/lib/url.ts` with a `resolveAssetUrl()` helper that gracefully maps legacy `/destinations/*-v2.jpg` paths to `/destinations/*.webp` so existing CMS rows never break.

### Workstream B — Executive Editorial Public Redesign & Mobile UX
- **Files to Modify:**
  - `src/app/globals.css` — Light-first editorial design tokens, `@theme inline` wiring `--font-display`, `--font-sans`, `--font-mono`, selection styling, focus-visible ring standards, smooth anchor `scroll-margin-top`, `prefers-reduced-motion` safety, remove global mobile bottom-padding leakage.
  - `src/app/[locale]/layout.tsx` — Load `Source_Serif_4`, `IBM_Plex_Sans`, `IBM_Plex_Mono` with `subsets: ['latin', 'cyrillic', 'cyrillic-ext']`; add skip-to-content link; localized `generateMetadata` with `alternates` (`canonical` + `hreflang` for `en`, `ru`, `tg`, `x-default`), OpenGraph, Twitter, and localized `EducationalOrganization` JSON-LD. Remove `MobileNav` bottom bar in favor of the accessible mobile drawer.
  - `src/components/Navbar.tsx` — Architectural sticky header (`#FBFBF9/95`, `1px solid #E5E5E0`), active route states, click/tap + keyboard (`Escape`, click-outside) language switcher (`TG / RU / EN` with `Globe` icon — no hover-only dropdown, no emoji flags), accessible slide-over Mobile Drawer (`375px` clean, zero horizontal overflow, `overscroll-behavior: contain`, `Escape` close, direct `TG / RU / EN` switcher in mobile bar and drawer).
  - `src/components/Footer.tsx` — Strict 3-column grid (`grid-cols-1 md:grid-cols-3`), semantic `<a href="mailto:...">` (replace `<span onClick>`), `aria-label` on social icon links, clean editorial typography.
  - `src/components/Hero.tsx` — Asymmetric 12-column editorial opening on `#FBFBF9`: `Source Serif 4` headline, clear institutional narrative, Cobalt primary CTA (`#pathfinder` / `/contact`) + refined secondary link (`/study-abroad`), verifiable institutional facts strip (zero fake stats), and composed editorial photographic frame (`/partners/event-01.webp`) with architectural caption bar.
  - `src/components/HomeAbout.tsx` — Editorial two-column origin & dual-mandate spread honoring founder Abdurahmonbek Akhmedov (Feb 2024, Dushanbe) + Student Advisory & B2B Institutional Partnership mandates.
  - `src/components/PartnerLogos.tsx` — Structured institutional partner showcase grid (replacing CPU-heavy infinite marquee), verified `https://` click-throughs, clean fallback tiles, crisp monochrome-to-color presentation.
  - `src/components/Gallery.tsx` — Curated editorial photography showcase (replacing 36-tile infinite marquee) with accessible `<button>` triggers, expand/collapse toggle, and keyboard-accessible Lightbox (`Escape`, `ArrowLeft`, `ArrowRight`, `aria-label`, `overscroll-behavior: contain`).
  - `src/components/Cta.tsx` — Single Midnight Navy (`#0A192F`) executive consultation band above the footer.
  - `src/components/Destinations.tsx` — Asymmetric editorial destination photography grid on `/study-abroad`, permanent WCAG AA bottom scrim (`#0A192F`), always-legible descriptions on mobile/touch, and 1-click "Plan this destination" link into `#pathfinder`.
  - `src/components/Services.tsx` — 7-stage sequential advisory matrix (`01`–`07`) with hairline editorial borders and `IBM Plex Mono` step numbering (legitimate sequence).
  - `src/components/Contact.tsx` — Fully localized (`en`, `ru`, `tg`) consultation form with bound `<label htmlFor>` + `id`, `autoComplete`, `spellCheck={false}` on email, localized placeholders (`…`), localized success state (eliminating hardcoded English), and localized Headquarters/Email/WhatsApp/Telegram cards + accessible iframe `title`.
  - `src/app/[locale]/page.tsx`, `src/app/[locale]/study-abroad/page.tsx`, `src/app/[locale]/contact/page.tsx` — Per-route localized `generateMetadata` with `alternates` (`canonical` + `hreflang`), parallel Supabase public queries (`Promise.all` where multiple fetches exist), and integrated `Pathfinder`.
  - `src/app/[locale]/not-found.tsx`, `src/app/[locale]/error.tsx` — Fully localized editorial error & 404 states across `en`, `ru`, `tg`.
  - `src/app/sitemap.ts` & `src/app/robots.ts` — Full `alternates.languages` hreflang sitemap across `en`, `ru`, `tg` and strict robots policy excluding `/api/` and `/*/admin*`.
- **Dead Component Cleanup:**
  - Remove unused `src/components/MobileNav.tsx` and `src/components/About.tsx` (verified unused in `src/`).

### Workstream C — Signature Feature: Interactive Study & Partnership Pathfinder
- **Create** `src/components/Pathfinder.tsx` (Client Component) + `src/lib/telemetry.ts` (shared lightweight client telemetry collector reused by both `Contact.tsx` and `Pathfinder.tsx` for DRY maintainability):
  - **Step 1 — Track Selection:**
    - `student`: Student / Family — Study Abroad (Cobalt `#0B489A` styling).
    - `partner`: University / Institution — B2B MoU Partnership (Academic Gold `#9A6700` / `#FEF8E7` styling).
  - **Step 2 — Focus, Goal & Target Timeline:**
    - Dynamically consumes live CMS `destinations` prop (falling back to the 6 localized core corridors + "Multiple / Open to Guidance").
    - Adapts academic goals (`bachelor`, `master`, `foundation`, `scholarship`) vs. institutional B2B goals (`mou`, `recruitment`, `delegation`, `exchange`).
    - Target intake / launch window (`upcoming`, `next_year`, `exploring`).
  - **Step 3 — Tailored Readiness Brief & 1-Click CRM Handoff:**
    - Renders an immediate, concrete readiness brief (3–4 practical steps matched to track + goal + corridor — zero generic filler or fake percentages).
    - Embedded minimal handoff form (Full Name, Email, optional Phone/Telegram, editable note, invisible `_botTrap` honeypot) posting directly to hardened `POST /api/contact` with structured `subject` and `message` for Supabase CRM & Telegram VIP alerts.
    - Supports deep-link/event pre-selection from destination cards on `/study-abroad`.
- **Localization (`messages/en.json`, `messages/ru.json`, `messages/tg.json`):**
  - 100% natural, culturally fluent translations across English, Russian, and Tajik Cyrillic for all new Pathfinder, Hero, Navigation, Contact, Metadata, Error, and 404 keys — verified to 100% key and `{placeholder}` parity via `node scripts/check-i18n.mjs`.

---

## 3. Acceptance Criteria & Verification Commands

1. `public/` total size drops from **37 MB → < 3.0 MB**, with zero broken image paths and every hero/destination/gallery photo `< 250 KB`.
2. `Source Serif 4`, `IBM Plex Sans`, and `IBM Plex Mono` load with `latin`, `cyrillic`, and `cyrillic-ext` subsets; Tajik glyphs (`қ, ғ, ӣ, ӯ, ҳ, ҷ`) render cleanly.
3. Mobile navigation drawer and `TG / RU / EN` language switcher work via click/tap and keyboard (`Escape`) at `375px` with zero horizontal overflow.
4. Interactive Pathfinder completes all 3 steps for both Student and B2B tracks and posts valid structured leads to `POST /api/contact`.
5. Localized metadata (`canonical`, `hreflang`), OpenGraph, Twitter, `sitemap.xml`, `robots.txt`, and `EducationalOrganization` JSON-LD are active across `en`, `ru`, `tg`.
6. **All 6 verification gates + media budget test pass with 0 errors and 0 warnings:**
   ```bash
   node scripts/check-media-budget.mjs
   npm run verify
   ```
