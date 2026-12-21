# Spec 04 — B2B Institutional Narrative, Zero-AI-Trace Editorial Craft, Printable Partner Fact Sheet & GEO/AEO Layer

## 1. Strategic Positioning & Problem Statement

`salamconsultingedu.com` serves as Salam Consulting's **B2B Corporate & International University Partnership Platform**. Its primary audience consists of university rectors, vice-rectors for international affairs, international admissions offices, and institutional partnership directors evaluating a vetted Central Asian partner in Tajikistan. A dedicated student-facing portal will launch separately.

Prior sprints established security, build hygiene, trilingual parity, and visual polish, but three gaps remain before launch:
1. **Mixed B2C/B2B Narrative & AI Copy Tells:** Hero, corridor descriptions, and services still open with generic student-facing clichés (*"Your Journey to Studying Abroad Starts Here"*, *"vibrant mix of ancient tradition and advanced technology"*, *"bridges Eastern and Western traditions"*, *"tailored"*, excessive em-dashes) and decorative template micro-badges (`TJ · 734001`, `EDU`).
2. **No Instant Executive Deliverable for University Leadership:** International directors need a crisp, 1-click printable/PDF institutional dossier they can forward to a rector or legal office without emailing back and forth.
3. **Incomplete GEO / AEO Readiness:** `robots.txt` lacks explicit AI search crawler rules, there is no `/llms.txt` entity profile, JSON-LD is a flat single node rather than a connected `@id` knowledge graph, and there is no answer-first B2B FAQ with `FAQPage` schema.

---

## 2. Editorial & Anti-AI-Slop Rules

1. **Zero AI Clichés (`en`, `ru`, `tg`):** Eliminate *"Your Journey Starts Here"*, *"vibrant mix"*, *"bridges Eastern and Western"*, *"seamless"*, *"elevate"*, *"unlock"*, *"tailored"*, *"world-class"*, *"life-changing"*, *"transformative"*, and superfluous em-dashes. Use calm, factual, Managing-Director prose.
2. **Zero Badge Spam & Uniform Card Monotony:**
   - Remove decorative micro-pills (`TJ · 734001`, `EDU`, redundant track pill badges).
   - Build two flagship sections using **asymmetric 40/60 hairline-ruled editorial layouts** (`1px solid #E5E5E0`, zero boxed SaaS cards, zero circular icon badges):
     - **Four B2B Engagement Models** (`src/components/EngagementModels.tsx`)
     - **Quality Assurance & Compliance Standards** (`src/components/ComplianceStandards.tsx` and refactored `src/components/Services.tsx`)
3. **Grounded Institutional Proof:**
   - Attribute a concise leadership statement in `src/components/HomeAbout.tsx` to **Abdurahmonbek Akhmedov, Founder & Managing Director**, citing Rudaki Avenue 53 (Dushanbe HQ), founded February 2024, **Kangwon National University CIS Higher Education Cooperation (January 2026)**, and **Busan Women's University MoU (September 2026)**.
4. **Executive 3-Link Navbar:** `Overview` (`/`), `Partnerships` (`/study-abroad`), `Contact` (`/contact`), plus Language Switcher (`TG`/`RU`/`EN`) and `Partner With Us` CTA. Preserve Sprint 3's New Year 2027 Santa hat, toggleable snowfall, and slim seasonal strip (updated with executive B2B New Year 2027 greeting).
5. **B2B-First Interactive Brief (`Pathfinder.tsx`):** Focus the home interactive brief on **B2B Institutional Partnership & MoU Inquiries** (engagement model, target corridor/scope, intake window, institution handoff), with a concise, polite secondary route for individual students and families directing them to `/contact` while the separate student portal is prepared.

---

## 3. Printable Institutional Fact Sheet (`/[locale]/partners-brief`)

- **Route:** `src/app/[locale]/partners-brief/page.tsx` + client print trigger `src/components/PartnerBriefPrintBar.tsx`.
- **Capabilities:**
  - 1-click **"Print / Save as PDF"** button invoking `window.print()`.
  - Clean `@media print` CSS in `src/app/globals.css` (`@page { size: A4; margin: 14mm; }`, hiding site navigation, footer, winter snowfall, and print action bar).
  - Summarizes corporate identity, founder & leadership, Dushanbe HQ, 4 B2B engagement models, 4-stage applicant screening & compliance protocol, active partner corridors table, signed institutional MoU milestones, and direct executive contacts.
- **Discovery:** Linked from Hero, HomeAbout, Footer, and registered in `src/app/sitemap.ts` with full `en`/`ru`/`tg` hreflang alternates.

---

## 4. GEO / AEO & Technical SEO Architecture

1. **`src/app/robots.ts`:** Explicitly allow `Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, and `*` on `/` while disallowing `/api/`, `/admin`, `/*/admin`, and `/*/admin/`.
2. **`public/llms.txt`:** Authoritative Markdown entity profile at domain root summarizing canonical B2B facts, founder, address, services, compliance protocol, active corridors, MoU milestones, and localized URLs.
3. **`src/lib/seo.ts`:** Connected `@id` JSON-LD Knowledge Graph (`@graph`) linking:
   - `#organization` (`EducationalOrganization` + `ProfessionalService`) with B2B `Service` catalog (`hasOfferCatalog`)
   - `#founder` (`Person` — Abdurahmonbek Akhmedov)
   - `#website` (`WebSite`)
   - `FAQPage` linked to `#website` and `#organization`
4. **`src/components/Faq.tsx`:** Accessible hairline-ruled B2B FAQ accordion answering 6 concrete university partnership questions in `en`, `ru`, and `tg`, paired with matching `FAQPage` JSON-LD on the home page.

---

## 5. Target Files

- **New:**
  - `specs/04-b2b-narrative-zero-ai-trace-and-geo.md`
  - `public/llms.txt`
  - `src/components/EngagementModels.tsx`
  - `src/components/ComplianceStandards.tsx`
  - `src/components/Faq.tsx`
  - `src/components/PartnerBriefPrintBar.tsx`
  - `src/app/[locale]/partners-brief/page.tsx`
- **Updated:**
  - `messages/en.json`, `messages/ru.json`, `messages/tg.json`
  - `src/lib/seo.ts`
  - `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/globals.css`
  - `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/study-abroad/page.tsx`
  - `src/components/Navbar.tsx`, `src/components/Hero.tsx`, `src/components/HomeAbout.tsx`, `src/components/Pathfinder.tsx`, `src/components/Destinations.tsx`, `src/components/Services.tsx`, `src/components/Cta.tsx`, `src/components/Footer.tsx`, `src/components/Contact.tsx`, `src/components/WinterSnowfall.tsx`
  - `scripts/smoke-verify.mjs`

---

## 6. Verification & Acceptance Criteria

1. `npm run verify` (all 6 gates: `tsc --noEmit`, `eslint`, `check:i18n`, `next build`, `vitest`, `smoke-verify`) passes with **0 errors and 0 warnings**.
2. `npm audit --audit-level=high` reports **0 high/critical vulnerabilities**.
3. `scripts/smoke-verify.mjs` asserts HTTP 200 on `/llms.txt`, `/en/partners-brief`, `/tg/partners-brief`, presence of `FAQPage` JSON-LD on `/en`, `/ru`, `/tg`, and AI crawler allow rules (`OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot`) in `/robots.txt`.
4. Live Playwright visual & functional audit at `1440x900` and `375x812` across `/en`, `/tg`, `/en/study-abroad`, `/en/partners-brief`, and `/en/contact` confirms zero console errors, zero horizontal overflow, clean print brief layout, working FAQ accordion, crisp partner logos, face-safe gallery, dark navy footer, and working Winter 2027 edition.
