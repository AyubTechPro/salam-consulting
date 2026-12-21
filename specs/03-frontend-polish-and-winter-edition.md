# Spec 03 — Frontend Logic Cleanup, Visual Polish & New Year 2027 Winter Edition

- **Branch:** `upgrade/v2-production`
- **Scope:** Public marketing surfaces (`/[locale]`, `/[locale]/study-abroad`, `/[locale]/contact`), global navigation/footer, trilingual localization (`en`, `ru`, `tg`), and seasonal Winter 2027 experience.
- **Compliance:** `AGENTS.md`, `DESIGN.md`, and `.agents/skills/frontend-design/SKILL.md` (zero AI-slop, 100% i18n parity, full Cyrillic typography, `prefers-reduced-motion` support).

---

## 1. Objectives & Target Files

### 1.1 Navigation Cleanup & Single-Source Pathfinder
- **Problem:** Top navigation currently duplicates `Pathfinder` as a 4th link, and `Pathfinder` is rendered twice (both on `/` and on `/study-abroad`), creating redundant chrome and page weight.
- **Target Files:**
  - `src/components/Navbar.tsx`
  - `src/app/[locale]/study-abroad/page.tsx`
  - `src/components/Destinations.tsx`
  - `src/components/Pathfinder.tsx`
- **Changes:**
  - Remove `Pathfinder` from both desktop navbar and mobile slide-over drawer so navigation exposes exactly **3 links**: `Home`, `Study Abroad`, `Contact Us`, alongside the Language Switcher (`TG/RU/EN`) and `Book Consultation` CTA.
  - Convert top `<header>` (hosting the seasonal notice strip + `<nav>`) to `sticky top-0 z-50` so dismissing the notice strip never creates layout overlap or dead whitespace; adjust top padding in `Hero.tsx`, `Destinations.tsx`, and `Contact.tsx` accordingly.
  - Remove `<Pathfinder />` from `src/app/[locale]/study-abroad/page.tsx`, keeping it solely on `/[locale]/#pathfinder`.
  - Clicking `"Plan this destination"` on any destination card in `Destinations.tsx` navigates smoothly to `/?destination=<corridor>#pathfinder` (using `next-intl` `<Link>`), and `Pathfinder.tsx` parses both `window.location.search` (`?destination=...`) and `window.location.hash` (`#pathfinder?destination=...`) on mount to pre-select the matching corridor, jump to Step 2, and smoothly scroll `#pathfinder` into view.

### 1.2 Crisp, High-Contrast Partner Logos
- **Problem:** Faded `grayscale opacity-85` washes out partner marks; `MYAGENCY.` appears optically small due to internal padding; `Korea Pro Viza` has a dark burgundy background (`#260C10`) that clashes as a raw floating square on white.
- **Target Files:**
  - `src/components/PartnerLogos.tsx`
  - `messages/{en,ru,tg}.json`
- **Changes:**
  - Remove `grayscale` and low-opacity styling on all partner tiles so logos render sharp at 100% color and contrast.
  - Normalize optical sizing across `MYAGENCY.`, `KNU (Kangwon National University)`, `SalamScholarships`, `Korea Pro Viza`, and `Busan Women's College`.
  - Frame dark-background logos (`Korea Pro Viza`) inside an intentional dark rounded inner badge (`bg-[#260C10]` with hairline border) so all 5 tiles look cohesive and executive.
  - Show consistent partner labels below each mark so fallback and CMS partner tiles maintain identical height and hierarchy.

### 1.3 Curated 3×2 Editorial Gallery with Face-Safe Framing
- **Problem:** `event-02.webp` and `event-07.webp` are byte-for-byte duplicates; `event-10`, `event-11`, and `event-12` repeat the same black-wall TV ceremony; several portrait shots crop heads or signage awkwardly under default framing; photos lack descriptive captions.
- **Target Files:**
  - `src/components/Gallery.tsx`
  - `messages/{en,ru,tg}.json`
- **Changes:**
  - Curate the **6 strongest, sharpest, completely distinct photographs** in a clean 3×2 editorial grid (removing duplicate `event-02`/`event-07` and near-duplicate `event-10`/`event-11`):
    1. `event-01.webp` — Kangwon National University (KNU) MoU Exchange (`object-[50%_22%]`)
    2. `event-12.webp` — Busan Women's University MoU Signing Ceremony, Dushanbe (`object-[50%_38%]`)
    3. `event-09.webp` — Uzbekistan State World Languages University Partnership Meeting (`object-[50%_22%]`)
    4. `event-08.webp` — Tashkent Institute of Textile & Light Industry Delegation (`object-[50%_26%]`)
    5. `event-05.webp` — Global Education & Compassion Leadership Award (`object-[50%_18%]`)
    6. `event-04.webp` — International Higher Education & Youth Seminar (`object-center`)
  - Render short, authentic trilingual captions (`en`, `ru`, `tg`) cleanly below each image in `<figure>/<figcaption>` cards while preserving full keyboard-accessible Lightbox (`Escape`, `ArrowLeft`, `ArrowRight`, `object-contain` uncropped full-size image + caption).

### 1.4 Rich Study Destination Cards & Balanced 7-Stage Framework
- **Problem:** Destination cards show only a 1-sentence marketing blurb inside uneven stretched spans (`md:col-span-2`), and `Services.tsx` renders an awkward full-width orphan 7th card (`07 / 07`) in a 3-column grid.
- **Target Files:**
  - `src/components/Destinations.tsx`
  - `src/components/Services.tsx`
  - `messages/{en,ru,tg}.json`
- **Changes:**
  - Upgrade `Destinations.tsx` to a clean, consistent 3-column (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) architectural card grid with unobstructed city photography at the top (`aspect-[16/10]`), title + concise description, a scannable **Academic Fact Strip** (`Languages`, `Key Scholarships`, `Popular Fields`, `Intakes`) localized in `en/ru/tg`, and a `"Plan this destination"` link routing to `/#pathfinder` with the destination pre-selected.
  - Redesign `Services.tsx` into an asymmetric **2-column sticky editorial roadmap** (`lg:col-span-4` sticky left intro + consultation link; `lg:col-span-8` vertical 7-stage stepped timeline with crisp `01`–`07` tabular markers and hairline spine), eliminating all orphan rows across `1440px`, `768px`, and `375px`.

### 1.5 Executive Midnight Navy Footer
- **Problem:** Pale-grey `#F4F4F1` footer breaks visual momentum below the `#0A192F` CTA band.
- **Target Files:**
  - `src/components/Footer.tsx`
  - `src/components/Cta.tsx`
  - `messages/{en,ru,tg}.json`
- **Changes:**
  - Anchor `Footer.tsx` in **Midnight Navy (`#0A192F`)** directly beneath `Cta.tsx` with a crisp `border-t border-white/10` hairline divider.
  - Render the brand SVG logo cleanly inverted to crisp white (`brightness-0 invert`) so contrast exceeds WCAG AAA on `#0A192F`.
  - Organize into **4 balanced, content-rich columns**:
    1. Brand & Dushanbe HQ (white logo, mission summary, Rudaki Ave 53 address)
    2. Study Destinations (6 direct links pre-selecting each corridor in Pathfinder)
    3. Navigation (`Home`, `Study Abroad`, `Interactive Pathfinder`, `Contact Us`)
    4. Direct Advisory (WhatsApp, Telegram, Email, Mon–Sat office hours) with subtle Academic Gold (`#E5B95C`) & Cobalt accents.
  - Retain clean bottom copyright + accessible dark-surface social bar.

### 1.6 Tasteful New Year 2027 Winter Edition (Auto-Expires After Jan 15)
- **Target Files:**
  - `src/lib/winter.ts` (activation helper + date boundary logic)
  - `src/components/WinterSnowfall.tsx` (lightweight canvas snowfall + floating `❄️` toggle persisted in `localStorage`)
  - `src/components/Navbar.tsx` (editorial vector Santa hat on logo + slim dismissible Midnight Navy seasonal notice strip)
  - `src/app/[locale]/layout.tsx` (mount `WinterSnowfall`)
  - `messages/{en,ru,tg}.json` (100% trilingual winter notice & snow toggle copy)
  - `.env.example` (document `NEXT_PUBLIC_WINTER_THEME`)
  - `tests/winter.test.ts` (unit tests for auto-expiration & env toggle)
- **Rules:**
  - Active automatically from Dec 1 through Jan 15 (inclusive), or forced via `NEXT_PUBLIC_WINTER_THEME=true`, and disabled immediately when `NEXT_PUBLIC_WINTER_THEME=false` or after Jan 15.
  - Strictly suppressed on `/admin/**` routes.
  - Respects `prefers-reduced-motion: reduce` (pauses canvas snowfall by default).
  - ~28 soft translucent flakes via `requestAnimationFrame` canvas (`pointer-events-none z-40`), zero layout shift, zero console errors.

---

## 2. Acceptance Criteria & Verification

1. `npm run verify` passes ALL 6 gates (`tsc --noEmit`, `eslint`, `check-i18n`, `next build`, `vitest run`, `smoke-verify`) with **0 errors and 0 warnings**.
2. `npm run check:media` confirms asset budget compliance.
3. Playwright visual audit on a live local production server at `1440x900` and `375x812` across `/en`, `/tg`, `/en/study-abroad`, and `/en/contact` confirms:
   - Only 3 nav links (`Home`, `Study Abroad`, `Contact Us`); no Pathfinder duplicate on `/study-abroad`.
   - Clicking `"Plan this destination"` from `/study-abroad` pre-selects the destination in `/#pathfinder`.
   - Sharp full-color partner logos with balanced sizing and intentional dark badge on `Korea Pro Viza`.
   - 6 distinct curated gallery photos with zero face/banner cropping and trilingual captions + Lightbox.
   - Structured Academic Fact Strips on all 6 destination cards and zero orphan 7th card in the 7-stage roadmap.
   - High-contrast white logo & 4 balanced columns on `#0A192F` executive footer.
   - Crisp Santa hat alignment on brand logo, dismissible Winter 2027 notice strip, smooth snow with working `❄️` toggle, 0 console errors, and 0 horizontal overflow (`scrollWidth <= innerWidth`).
