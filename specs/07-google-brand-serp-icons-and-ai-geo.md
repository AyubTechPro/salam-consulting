# Spec 07 — Google Brand SERP Icons, Sitelinks, Entity Disambiguation & 2026 Global AI GEO

## 1. Problem Statement

A live Google Search audit for `"salam Consulting"` revealed three concrete discoverability and brand-presentation gaps:
1. **Cut-off Google Search Favicon:** The existing `src/app/icon.png` and `src/app/apple-icon.png` were center-cropped slices of the wide horizontal wordmark (`C 🌍 n / TIONAL CON`), rendering illegible inside Google's circular SERP icon crop, and `src/app/favicon.ico` + `public/site.webmanifest` + a `512x512` Knowledge Graph square logo were missing.
2. **Entity Collision with Unrelated US Firm:** A Virginia-based US business firm (`salam-consulting.com` / generic LinkedIn slug) is mixing into branded search results. We need unmistakable Entity Disambiguation and verified Dushanbe-only `sameAs` channels (`instagram.com/salamconsultingedu`, `t.me/salamconsultingedu`, plus optional env-driven Facebook/LinkedIn/Wikidata URLs).
3. **Structured Sitelinks & Zero-JS AI Search Readiness:** Google Sitelinks (`WebSite`, `SiteNavigationElement`, `BreadcrumbList`, concise localized titles/descriptions) and 2026 global AI search crawlers (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, plus 26 other search/AI agents) require crisp square brand assets, zero-JS HTML extractability, the AI Discovery Trio (`/llms.txt`, `/llms-full.txt`, `/.well-known/brand-facts.json`), and IndexNow support.

## 2. Strict Constraints

- Preserve approved visual design (`DESIGN.md`), Winter 2027 edition, real Hero photos, fixed Gallery framing, native `en`/`ru`/`tg` copy.
- **Zero occurrences of `"MoU"` / `"MOU"`** anywhere in public HTML or AI discovery files.
- Truthful, verified company facts only (zero fabricated quotes, zero unverified claims).

## 3. Target Files & 7 Upgrades

### 1. Crisp 1:1 Square Brand Emblem & Multi-Surface Icons
- Extract the authentic vector globe emblem from `public/logo/salamconsulting-logo-original.svg` onto a crisp `#0B489A` Cobalt canvas with generous ~14% safe padding so Google's circular crop never clips.
- Generate & wire:
  - `src/app/icon.svg` (crisp vector icon)
  - `src/app/icon.png` (`192x192` square PNG — primary Google Search ≥ 48px icon)
  - `src/app/apple-icon.png` (`180x180` square PNG — Apple Touch icon)
  - `src/app/favicon.ico` (multi-size `16x16`, `32x32`, `48x48` ICO)
  - `public/logo/salam-square-512.png` (`512x512` square PNG — Knowledge Graph & PWA)
  - `public/site.webmanifest` (`192x192` + `512x512`, theme `#0B489A`, background `#FBFBF9`), linked via `manifest: '/site.webmanifest'` in `src/lib/seo.ts`.
- Point `Organization.logo` (`ImageObject`, `width: 512`, `height: 512`) in `src/lib/seo.ts` to `${SITE_URL}/logo/salam-square-512.png`.

### 2. Google Sitelinks & Knowledge Graph Schema Upgrade (`src/lib/seo.ts`, `src/app/[locale]/layout.tsx`)
- `#organization` (`['Organization', 'EducationalOrganization', 'ProfessionalService']`): canonical `name`, `legalName`, `foundingDate: "2024-02"`, `founder: { '@id': '#founder' }`, Dushanbe `PostalAddress`, `512x512` `logo`, expanded `knowsAbout`, and verified `sameAs` (`https://www.instagram.com/salamconsultingedu`, `https://t.me/salamconsultingedu`, plus optional validated `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_LINKEDIN_URL`, `NEXT_PUBLIC_WIKIDATA_URL`).
- `#website` (`WebSite`) with clean canonical `url: SITE_URL` (`https://www.salamconsultingedu.com`).
- `SiteNavigationElement` nodes inside `@graph` for the 4 core pillars (`/`, `/study-abroad`, `/partners-brief`, `/contact`) plus `BreadcrumbList` on inner routes and `SpeakableSpecification` + `FAQPage` aligned 100% with visible copy.

### 3. Complete 2026 Global AI Crawler Allowlist (`src/app/robots.ts`)
- Explicitly allow all 30 Search, AI Search Indexer, and User-Fetcher bots on public routes while disallowing `/api/` and `/admin`.

### 4. Zero-JS Raw-HTML Extractability Audit & Semantic Tables
- `Faq.tsx` uses native `<details>` / `<summary>` so 100% of FAQ Q&As render directly in initial SSR HTML without `hidden` attributes or client-only conditionals.
- `/partners-brief` and `/study-abroad` both include clean semantic HTML `<table>` and `<dl>` fact structures.

### 5. The 2026 AI Discovery Trio (`/llms.txt`, `/llms-full.txt`, `/.well-known/brand-facts.json`)
- Include `512x512` logo URL, verified Dushanbe channels, verified agreements (KNU & Busan Women's University), and explicit `disambiguation` distinguishing `salamconsultingedu.com` (Dushanbe, Tajikistan, founded Feb 2024 by Abdurahmonbek Akhmedov) from unrelated US/business coaching firms such as `salam-consulting.com` or `@salamconsulting_`.
- Link all three files cleanly in `<head>` metadata via `alternates.types`.

### 6. IndexNow Real-Time Indexing Protocol
- Static 32-hex verification key file (`public/b7f4c9a2e1d84360a5f29c8e14b6d307.txt`, overridable via `INDEXNOW_KEY`) and `scripts/ping-indexnow.mjs` (`npm run ping:indexnow`).

### 7. Automated AI-Bot Visibility & Icon Gate (`scripts/check-ai-visibility.mjs`)
- Verify via raw HTTP `fetch` (zero JS!) under `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, and `Googlebot`:
  - `/icon.png` (`192x192`), `/apple-icon.png` (`180x180`), `/favicon.ico`, `/logo/salam-square-512.png` (`512x512`), `/site.webmanifest` all return HTTP 200 with verified square PNG dimensions ≥ 180px.
  - `/llms.txt`, `/llms-full.txt`, `/.well-known/brand-facts.json`, `/robots.txt`, `/sitemap.xml` return HTTP 200.
  - All FAQ answers and valid JSON-LD (`Organization`, `Person`, `WebSite`, `SiteNavigationElement`, `FAQPage`, `BreadcrumbList`, `SpeakableSpecification`) are present in raw SSR HTML without JS.
  - Zero occurrences of `"MoU"` anywhere in public HTML or AI discovery files.

## 4. Verification Commands

```bash
npm run verify
npm audit --audit-level=high
npm run ping:indexnow -- --dry-run
```
