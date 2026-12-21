# Spec 07 — Global AI-Native Discoverability & 2026 Technical GEO/AEO Engineering

## 1. Objective

Make **Salam Consulting** (`https://www.salamconsultingedu.com`, Dushanbe, Tajikistan) reliably crawlable, parseable without JavaScript, accurately disambiguated, and recommendable across Google (Search, AI Overviews, AI Mode, Gemini) and all major 2026 global AI search & assistant engines (ChatGPT/OpenAI, Claude/Anthropic, Perplexity, Bing/Copilot, Apple Intelligence, Meta AI, Grok/xAI, DeepSeek, Qwen, Kimi, Mistral, Amazon, Naver, DuckDuckGo, and Yandex).

## 2. Hard Constraints

1. **Preserve Visual Craft:** Zero regressions to approved Editorial Consulting design (`DESIGN.md`), Winter 2027 edition, real Hero photography, Gallery framing, and native `en`/`ru`/`tg` copy.
2. **Truthful Entity Facts Only:** Zero invented quotes, zero invented SLAs, zero unverified metrics.
3. **Zero `"MoU"` Jargon:** Zero occurrences of `"MoU"` / `"MOU"` in public HTML, `/llms.txt`, `/llms-full.txt`, or `/.well-known/brand-facts.json`.
4. **Security Preservation:** `/api/` and all `/admin` routes remain strictly disallowed in `robots.txt` and protected by fail-closed auth.

## 3. Architecture & Deliverables (6 Layers)

### Layer 1 — Complete 2026 Global AI Crawler Allowlist & Canonical URL Alignment
- **Files:** `src/app/robots.ts`, `src/app/sitemap.ts`, `src/lib/seo.ts`, `.env.example`
- Normalize `SITE_URL` from `NEXT_PUBLIC_SITE_URL` with clean fallback `https://www.salamconsultingedu.com` (origin-only, no trailing slash, no double-hop redirects).
- Explicitly allow all 30 Search, AI Search Indexer, User-Fetcher, and Control-Token bots across public routes while disallowing `/api/`, `/admin`, `/*/admin`, `/*/admin/`:
  - Search & Regional: `Googlebot`, `Bingbot`, `YandexBot`, `Yeti`, `Applebot`, `DuckAssistBot`
  - OpenAI: `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`
  - Anthropic: `ClaudeBot`, `Claude-SearchBot`, `Claude-User`
  - Perplexity: `PerplexityBot`, `Perplexity-User`
  - Google AI: `Google-Extended`, `Google-CloudVertexBot`, `Google-Agent`
  - Apple / Meta / xAI / Mistral / Amazon / Asian AI: `Applebot-Extended`, `Meta-WebIndexer`, `Meta-ExternalAgent`, `Meta-ExternalFetcher`, `GrokBot`, `xAI-SearchBot`, `MistralAI-Index`, `MistralAI-User`, `Amazonbot`, `Amzn-SearchBot`, `DeepSeekBot`, `Qwenbot`, `Kimi-SearchBot`
- Align `x-default` hreflang in `src/app/sitemap.ts` with `buildLocalizedMetadata`.

### Layer 2 — Zero-JS Raw-HTML Extractability Audit & Semantic Fact Structures
- **Files:** `src/components/Faq.tsx`, `src/components/Hero.tsx`, `src/components/HomeAbout.tsx`, `src/components/Destinations.tsx`, `src/app/[locale]/partners-brief/page.tsx`, `messages/{en,ru,tg}.json`
- Refactor `Faq.tsx` from `hidden={!isOpen}` divs to semantic `<details>` / `<summary>` elements so 100% of FAQ questions and answers exist directly in raw SSR HTML without `hidden` attributes (and remain interactive even without JS), while preserving the exact hairline-ruled visual design.
- Audit `Hero.tsx`, `HomeAbout.tsx`, `EngagementModels.tsx`, `Destinations.tsx`, `Services.tsx`, and `partners-brief/page.tsx` to verify zero critical entity copy relies on `useEffect` or client-only fetches.
- Add semantic `<caption className="sr-only">` and `scope="col"` attributes to the destination comparison table on `/partners-brief` and add an editorial hairline-ruled semantic HTML `<table>` comparing all 6 destinations on `/study-abroad` alongside the existing `<dl>` destination cards.
- Add stable anchor IDs (`#hero-heading`, `#hero-summary`, `#about-heading`, `#about-summary`, `#partners-brief-title`, `#partners-brief-summary`) for `SpeakableSpecification`.

### Layer 3 — The 2026 AI Discovery Trio
- **Files:** `public/llms.txt`, `public/llms-full.txt`, `public/.well-known/brand-facts.json`, `src/lib/seo.ts`
- Upgrade `public/llms.txt` as a concise English index pointing to `/en`, `/ru`, `/tg`, `/study-abroad`, `/partners-brief`, `/contact`, `/llms-full.txt`, `/.well-known/brand-facts.json`, and `/sitemap.xml`.
- Create `public/llms-full.txt` (< 4,000 words) containing verified company identity, disambiguation, leadership, Dushanbe HQ, B2B partnership formats, student screening workflow, verified agreements (Kangwon National University, Jan 2026; Busan Women's University, Sep 2026), Tashkent university visits, 6 study corridors table, 7-step student process, trilingual FAQs (`en`/`ru`/`tg`), and direct contact channels.
- Create `public/.well-known/brand-facts.json` with machine-readable brand identity, `foundingDate: "2024-02"`, founder `Abdurahmonbek Akhmedov`, headquarters, `languages: ["tg", "ru", "en"]`, verified agreements, official profiles, and explicit `disambiguation` metadata.
- Link `/llms.txt`, `/llms-full.txt`, and `/.well-known/brand-facts.json` via Next.js `Metadata.alternates.types` (`<link rel="alternate" ...>` in `<head>`).

### Layer 4 — Schema.org 2026 Knowledge Graph Upgrade
- **Files:** `src/lib/seo.ts`, `src/app/[locale]/page.tsx`, `src/app/[locale]/study-abroad/page.tsx`, `src/app/[locale]/partners-brief/page.tsx`, `src/app/[locale]/contact/page.tsx`
- Upgrade `#organization` `sameAs` (verified Instagram without `?igsh=`, LinkedIn, Telegram, plus optional validated `NEXT_PUBLIC_LINKEDIN_URL` and `NEXT_PUBLIC_WIKIDATA_URL`) and expanded `knowsAbout` topics.
- Add `buildBreadcrumbJsonLd()` and render `BreadcrumbList` JSON-LD on `/study-abroad`, `/partners-brief`, and `/contact` using localized navigation labels.
- Add `buildSpeakableWebPageJsonLd()` (`WebPage` + `SpeakableSpecification`) on Home (`/[locale]`) and `/partners-brief` targeting answer-first headings and summaries.

### Layer 5 — IndexNow Real-Time Indexing Protocol
- **Files:** `public/b7f4c9a2e1d84360a5f29c8e14b6d307.txt`, `scripts/ping-indexnow.mjs`, `package.json`, `.env.example`, `README.md`
- Publish standard 32-hex IndexNow verification key file in `public/`.
- Create `scripts/ping-indexnow.mjs` (wired as `npm run ping:indexnow`) submitting all 12 canonical localized public URLs to `https://api.indexnow.org/indexnow` with `--dry-run` support and clear HTTP 200/202 reporting.

### Layer 6 — Automated Zero-JS AI-Bot Visibility Gate
- **Files:** `scripts/check-ai-visibility.mjs`, `scripts/verify.mjs`, `package.json`, `tests/seo.test.ts`
- Fetch the live production server via raw HTTP `fetch` (zero JS) impersonating `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, and `Googlebot`.
- Assert HTTP 200 across public pages and discovery endpoints, raw-HTML extractability of headlines, entity identity, all 4 FAQ Q&As (without `hidden`), valid JSON-LD (`EducationalOrganization`, `Person`, `FAQPage`, `BreadcrumbList`, `SpeakableSpecification`), semantic `<table>` presence, complete 30-bot `/robots.txt` allowlist, and zero `"MoU"` anywhere.
- Wire `scripts/check-ai-visibility.mjs` into `scripts/verify.mjs` and add unit tests in `tests/seo.test.ts`.

## 4. Verification Commands

```bash
npm run verify
npm audit --audit-level=high
npm run ping:indexnow -- --dry-run
```
