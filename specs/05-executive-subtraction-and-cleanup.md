# Spec 05: Executive Subtraction, Fact-Check & Data-Lineage Cleanup

## Problem Statement
Following the independent 360-degree Executive Product Audit (`9df53a7` vs `90bb179`), several stakeholder-blocking issues were identified prior to presenting `salamconsultingedu.com` to company leadership:
1. Overuse of `"MoU"` / `"MOU"` jargon across human-facing pages instead of clear executive terminology.
2. Unrequested Winter 2027 visual bloat (Santa hat on official logo, continuous Canvas snowfall, seasonal banners).
3. Fact-check failures: an unapproved 100-word AI-fabricated founder quote, two mislabeled India (*Satyarthi Movement*) photos in the gallery, an informal leather-jacket photo in the Hero, unused duplicate images, and unverified SLA/timeline/portal promises.
4. Structural bloat and repetition: 9 homepage sections repeating compliance/services 3x, an 828-line 3-step `Pathfinder` wizard duplicating `/contact`, and an identity mismatch on `/study-abroad`.
5. Data-lineage gaps: `/api/contact` silently returning HTTP `200` when neither Supabase nor Resend succeeded, Telegram alerts skipping non-`.edu` inquiries, legacy AI slogan in confirmation emails, CMS mutations missing `revalidatePath` and wiping built-in items on first insert, and missing Delete Lead / Export CSV tools in `/admin/leads`.
6. Dead code and 6 completely unused npm packages in `package.json`.

## Target Files & Scope
- **Delete:** `src/components/WinterSnowfall.tsx`, `src/components/WinterOrnaments.tsx`, `src/lib/winter.ts`, `tests/winter.test.ts`, `src/components/ComplianceStandards.tsx`, `src/components/Pathfinder.tsx`, `public/partners/event-{02,04,05,07,10,11}.webp`, `./EXECUTIVE_PRODUCT_AUDIT.md`.
- **Uninstall packages:** `framer-motion`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `clsx`, `tailwind-merge`.
- **Public UI & Content:** `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/study-abroad/page.tsx`, `src/app/[locale]/partners-brief/page.tsx`, `src/components/{Navbar,Hero,HomeAbout,EngagementModels,PartnerLogos,Gallery,Destinations,Services,Faq,Contact,Cta,Footer}.tsx`, `src/lib/seo.ts`, `public/llms.txt`, `messages/{en,ru,tg}.json`, `.env.example`.
- **API & Admin CRM/CMS:** `src/app/api/contact/route.ts`, `src/app/api/admin/leads/route.ts`, `src/app/api/admin/content/{destinations,partners}/route.ts`, `src/lib/crm.ts`, `src/components/admin/{useLeadsStore,LeadsViewSwitcher,LeadDetailDrawer}.tsx`, `src/app/[locale]/admin/page.tsx`.
- **Tests & Smoke Harness:** `tests/security.test.ts`, `tests/crm.test.ts`, `scripts/smoke-verify.mjs`.

## Acceptance Criteria
1. Zero occurrences of `"MoU"` or `"MOU"` in rendered public HTML, `messages/{en,ru,tg}.json`, `public/llms.txt`, `src/lib/seo.ts`, and email templates (DB enum `'mou'` preserved internally with UI label `"Agreement"` / `"Соглашение"` / `"Шартнома"`).
2. Zero winter UI (no Santa hat, no snowfall canvas, no seasonal banner).
3. Authentic photos only: Hero uses `event-12.webp`, Gallery displays 6 verified photos (`event-03`, `event-01`, `event-12`, `event-08`, `event-09`, `event-06`) with accurate trilingual captions and face-safe framing.
4. Factual third-person `HomeAbout` profile with zero fabricated founder quotes or unverified SLAs.
5. Streamlined 6-section homepage; `/study-abroad` authentically serves students & families; `/partners-brief` serves foreign universities.
6. `/api/contact` fails closed with HTTP `503` if neither Supabase nor Resend succeeds, sends Telegram alerts for all leads when configured, and removes legacy AI slogan from confirmation emails.
7. CMS API calls `revalidatePath` across locales, and public pages merge custom CMS items with built-in items without wiping defaults.
8. Admin CRM supports authenticated `DELETE /api/admin/leads?id=<uuid>` with inline confirmation and formula-safe UTF-8 CSV export.
9. All verification gates pass (`npm run verify`, `npm audit --audit-level=high`) and Playwright visual audit passes on desktop (`1440x900`) and mobile (`375x812`).

## Addendum: Leadership-Approved Winter 2027 Restoration & Gallery Framing Fix
- **Approved Seasonal Edition:** Restored `src/components/WinterSnowfall.tsx`, `src/components/WinterOrnaments.tsx`, `src/lib/winter.ts`, `tests/winter.test.ts`, `.env.example` (`NEXT_PUBLIC_WINTER_THEME`), and their integration across `src/app/[locale]/layout.tsx`, `Navbar.tsx`, `Hero.tsx`, `Cta.tsx`, and `messages/{en,ru,tg}.json` — strictly preserving **zero `"MoU"` text** (`Official Partnerships` / `Официальное партнёрство` / `Шарикии расмӣ`).
- **Per-Photo Gallery Framing:** Updated `src/components/Gallery.tsx` from blanket `object-top` to per-photo framing (`event-03` `object-contain bg-[#F4F4F1]`, `event-01` `object-[50%_75%]`, `event-12` `object-[50%_82%]`, `event-08` `object-[50%_80%]`, `event-09` `object-[50%_40%]`, `event-06` `object-[50%_55%]`) so zero faces, folders, or banner edges are clipped.
