# Spec 01 — P0 Security & Production Build Hardening

- **Status:** Draft — Awaiting Approval
- **Priority:** P0 (Release Blocker)
- **Source Audit:** `salam_360_audit_report.md` (Score: 38/100 → Target after Spec 01: all P0 blockers eliminated, `tsc` + `lint` + `build` + `npm audit` green)
- **Rules & Governance:** Follow `AGENTS.md` and `.agents/skills/salam-security-and-qa/SKILL.md`. No UI redesign in this spec (only safe fallback/error boundaries and broken-image guards).

---

## Scope

Resolve **all 7 P0 blockers** identified in the 360° audit before any feature or design work begins:

1. **P0-1:** Admin Login Authentication Bypass, Timing Attack & Brute-Force Exposure
2. **P0-2:** Hardcoded Fallback JWT Secret (`default_secret_for_development_only`) & Centralized Defense-in-Depth Auth
3. **P0-3:** Critical Supply-Chain CVEs (`next@16.3.4` 3× RCE, High SSRF, `sharp`, `dompurify`, `zod`, `cross-spawn`)
4. **P0-4:** Failing Production Build (`/_global-error` prerender `InvariantError`) & ESLint Gate Failures
5. **P0-5:** Catastrophic Open Supabase RLS Policies, Conflicting SQL Schemas & Missing `public.leads` DDL
6. **P0-6:** Guaranteed Runtime Crashes When CMS Contains External or Optional Images (`next/image`)
7. **P0-7:** `/api/contact` HTML/Markdown Injection, Spam/Email Bombing (No Rate Limit), Unawaited Serverless Alerts & Resend Response Leak

---

## Detailed Requirements & Exact Files to Change

### P0-1 & P0-2 — Fail-Closed Admin Auth, Single JWT Module & Defense-in-Depth

- **Exact Problems:**
  - `src/app/api/auth/login/route.ts:11`: `password !== process.env.ADMIN_PASSWORD` evaluates `false` when `ADMIN_PASSWORD` is unset and request body is `{}`, issuing a valid `admin_token` cookie (verified live: `HTTP 200` + `Set-Cookie`). No constant-time comparison; no IP rate limiting.
  - `default_secret_for_development_only` is duplicated across 6 files (`src/proxy.ts`, `src/app/api/auth/login/route.ts`, `src/app/api/admin/leads/route.ts`, `src/app/api/admin/leads/notes/route.ts`, `src/app/api/admin/content/destinations/route.ts`, `src/app/api/admin/content/partners/route.ts`).
  - Admin Server Components (`src/app/[locale]/admin/page.tsx`, `src/app/[locale]/admin/leads/page.tsx`) query Supabase leads without verifying the admin session themselves.
- **Files to Create / Change:**
  - **Create** `src/lib/auth.ts`:
    - `getJwtSecret(): Uint8Array` — reads `process.env.JWT_SECRET`; throws/fails closed if unset or `< 32` characters (never uses a hardcoded fallback).
    - `verifyAdminPassword(candidate: unknown): boolean` — rejects non-string/empty `candidate` or unset/empty `process.env.ADMIN_PASSWORD`; compares SHA-256 digests with `crypto.timingSafeEqual`.
    - `signAdminToken(): Promise<string>` — signs `HS256` JWT with 24h expiry.
    - `verifyAdminToken(token: string | undefined | null): Promise<boolean>` — verifies signature, algorithm `HS256`, and `role === 'admin'`.
    - `verifyAdminRequest(req: Request): Promise<boolean>` & `requireAdminSession(locale: string): Promise<void>` (reads `cookies()` from `next/headers` for Server Components and redirects to `/${locale}/admin/login` on failure).
  - **Create** `src/lib/rate-limit.ts`:
    - Lightweight sliding-window rate limiter supporting Upstash Redis when configured (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) with safe in-memory fallback for single-instance/dev, returning `{ allowed, remaining, retryAfterSeconds }`.
  - **Edit** `src/app/api/auth/login/route.ts`:
    - Apply rate limit (e.g., max 5 attempts per 15 min per IP → `429`).
    - Return `503 Service Unavailable` if `ADMIN_PASSWORD` or `JWT_SECRET` is unconfigured.
    - Validate JSON body via Zod (`{ password: z.string().min(1).max(256) }`) and verify with `verifyAdminPassword()`.
  - **Edit** `src/proxy.ts`:
    - Delegate JWT verification to `verifyAdminToken()` (fail closed if `JWT_SECRET` missing).
    - Also guard `/admin` without locale prefix by redirecting cleanly via `intlMiddleware` / login redirect.
  - **Edit** `src/app/api/admin/leads/route.ts`, `src/app/api/admin/leads/notes/route.ts`, `src/app/api/admin/content/destinations/route.ts`, `src/app/api/admin/content/partners/route.ts`:
    - Replace duplicated `extractAdminToken` / `verifyAdmin` with `verifyAdminRequest(req)` from `src/lib/auth.ts`.
    - Require admin auth on `GET` under `/api/admin/**` (or expose public read-only CMS data via Server Components / dedicated public cache, never leaking raw DB error messages).
  - **Edit** `src/app/[locale]/admin/page.tsx` and `src/app/[locale]/admin/leads/page.tsx`:
    - Call `await requireAdminSession(locale)` before querying Supabase.
- **Security Acceptance Criteria:**
  - `POST /api/auth/login` with `{}` or `{"password":""}` returns `400`/`401`/`503` and **never** sets `admin_token`.
  - Forged JWT signed with `'default_secret_for_development_only'` is rejected (`307` on admin pages, `401` on `/api/admin/**`).
  - 6th consecutive failed login from same IP returns `429` with `Retry-After`.
  - `grep -rn "default_secret_for_development_only" src/` returns 0 results.

---

### P0-3 & P0-4 — Supply-Chain CVE Remediation, Green `next build` & Green `eslint`

- **Exact Problems:**
  - `package.json` pins `next: "16.3.4"` (3 Critical RCEs: `GHSA-vcvr-r3jv-pc5j`, `GHSA-2464-fhr4-w9xw`, `GHSA-673q-mjm6-r5xr`; High SSRF `GHSA-cjq9-62q9-8jv4`; 15 total audit vulnerabilities).
  - `npm run build` fails prerendering `/_global-error` with `InvariantError: Expected workStore to be initialized`.
  - `npm run lint` fails with 6 `@typescript-eslint/no-explicit-any` errors in `src/app/[locale]/admin/content/page.tsx` and `src/app/[locale]/admin/page.tsx` (plus 8 warnings).
- **Files to Create / Change:**
  - **Edit** `package.json` & `package-lock.json`:
    - Upgrade `next` and `eslint-config-next` to `^16.5.3` (or latest patched 16.x), add `zod` and `server-only`, run `npm audit fix`.
  - **Create** `src/app/global-error.tsx` and `src/app/[locale]/error.tsx`:
    - Clean Next.js 16 error boundaries (proper `<html><body>` in `global-error.tsx`, reset action, no internal stack exposure).
  - **Edit** `src/app/[locale]/admin/content/page.tsx`, `src/app/[locale]/admin/page.tsx`, `src/app/[locale]/admin/login/page.tsx`, `src/components/Hero.tsx`, `src/components/Navbar.tsx`:
    - Replace all `any` types with explicit TypeScript interfaces (`Destination`, `Partner`, `Lead`, `TranslationFn`) and remove unused imports/variables.
  - **Create** `.env.example`:
    - Document every required and optional environment variable (`ADMIN_PASSWORD`, `JWT_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TO`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`).
- **Acceptance Criteria:**
  - `npx tsc --noEmit` exits `0`.
  - `npm run lint` exits `0` with 0 errors.
  - `npm run build` exits `0` cleanly (all routes & `/_global-error` succeed).
  - `npm audit --audit-level=high` reports 0 High/Critical vulnerabilities.

---

### P0-5 — Fail-Closed Supabase RLS & Single Canonical SQL Schema

- **Exact Problems:**
  - `database_schema.sql:58-62` grants `anon` `FOR ALL USING (true)` on `lead_notes`, `lead_tasks`, `destinations`, `partners`.
  - `database_update.sql:40,43` creates `USING (true) WITH CHECK (true)` without `TO service_role` (applies to `PUBLIC`/`anon`).
  - Conflicting column definitions for `destinations` (`slug, title_en...` vs `name, description, image_url`), and `CREATE TABLE public.leads` is missing entirely.
  - `src/lib/supabase.ts` silently falls back to `'https://placeholder-project.supabase.co'` and mixes service-role/anon keys without `server-only`.
- **Files to Create / Change:**
  - **Create** `supabase/migrations/001_initial_schema.sql`:
    - Canonical, idempotent DDL creating `public.leads` (all columns used by `/api/contact` and CRM), `public.destinations` (`id, name, description, image_url, created_at, updated_at`), and `public.partners` (`id, name, logo_url, website_url, created_at, updated_at`).
    - Enables RLS on all tables.
    - Drops any permissive `anon`/`PUBLIC` write policies.
    - Policies:
      - `public.leads`: ZERO `anon` policies; `ALL` restricted strictly `TO service_role`.
      - `public.destinations` & `public.partners`: `FOR SELECT TO anon, authenticated USING (true)`; `FOR ALL TO service_role USING (true) WITH CHECK (true)`.
  - **Remove or supersede** `database_schema.sql` and `database_update.sql` (replace with a pointer comment or delete after migrating so operators never run conflicting SQL).
  - **Edit** `src/lib/supabase.ts`:
    - Add `import 'server-only';` and export `getSupabaseAdmin()` (explicitly checks `NEXT_PUBLIC_SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`; returns `null` when unconfigured in local dev instead of hitting a fake placeholder host for 7s).
- **Acceptance Criteria:**
  - Zero `USING (true)` write/CRM policies exist for `anon` or `PUBLIC` across all `.sql` files.
  - Every `CREATE POLICY` includes an explicit `TO <role>` clause.
  - Fresh SQL execution creates `leads`, `destinations`, and `partners` cleanly without errors.
  - Unconfigured local dev calls do not hang waiting on `placeholder-project.supabase.co`.

---

### P0-6 — Safe `next/image` Configuration & CMS URL Validation

- **Exact Problems:**
  - `next.config.ts` lacks `images.remotePatterns`, causing an immediate unhandled crash when rendering any external CMS URL via `<Image>` in `src/components/PartnerLogos.tsx:62` or `src/components/Destinations.tsx:63`.
  - `Destinations.tsx:64` references `/destinations/placeholder.jpg` which does not exist in `public/destinations/`.
  - `PartnerLogos.tsx:62` renders `<Image src={partner.logo_url} />` even when `logo_url` is empty/null.
  - CMS POST routes accept arbitrary schemes (`javascript:`, `data:`).
- **Files to Create / Change:**
  - **Edit** `next.config.ts`:
    - Add `images.remotePatterns` supporting Supabase Storage (`*.supabase.co`) and explicitly approved HTTPS hosts (or validated asset helper) + strengthen security headers (`Content-Security-Policy`, `Permissions-Policy`, remove deprecated `X-XSS-Protection`).
  - **Create** `src/lib/url.ts`:
    - `isSafeHttpUrl(value: string): boolean` (allows only `https:` or safe relative `/...` paths; blocks `javascript:`, `data:`, `file:`, protocol-relative `//`).
    - `isConfiguredImageHost(url: string): boolean` so unapproved external hosts never crash `next/image`.
  - **Edit** `src/app/api/admin/content/destinations/route.ts` & `src/app/api/admin/content/partners/route.ts`:
    - Validate bodies with Zod (max lengths + `isSafeHttpUrl` on `image_url`, `logo_url`, `website_url`).
    - Never return raw `error.message` on `500`.
  - **Edit** `src/components/Destinations.tsx` & `src/components/PartnerLogos.tsx`:
    - Guard empty/invalid `image_url`/`logo_url` with verified existing fallback assets (e.g. `/destinations/korea-v2.jpg` or clean styled typographic fallback card — zero broken paths).
    - Render partner `website_url` only when validated by `isSafeHttpUrl`.
- **Acceptance Criteria:**
  - Adding a CMS partner with empty `logo_url` or an `https://` URL renders cleanly on `/en` without throwing `Invalid src prop`.
  - Adding a CMS destination with empty `image_url` renders cleanly on `/en/study-abroad` (zero 404 for `/destinations/placeholder.jpg`).
  - Submitting `website_url: "javascript:alert(1)"` to `/api/admin/content/partners` returns `400 Bad Request`.

---

### P0-7 — Hardening `POST /api/contact` Against Injection, Spam & Dropped Alerts

- **Exact Problems:**
  - `src/app/api/contact/route.ts` has no rate limit, no max-length limits, no HTML escaping on email templates, unescaped Telegram Markdown, fire-and-forget `sendTelegramAlert(tgMessage)` (line 115), client-spoofable geo telemetry, and returns `{ success: true, adminResult, userResult }` leaking internal Resend payloads.
- **Files to Create / Change:**
  - **Create** `src/lib/sanitize.ts`:
    - `escapeHtml(str: string): string` (`&`, `<`, `>`, `"`, `'`).
    - `escapeTelegramHtml(str: string): string` (switch Telegram alerts from brittle `Markdown` to `HTML` with escaped values).
    - `isVipEmail(email: string): boolean` (single source of truth using domain/local-part boundary checks, not `.includes('admin')`).
  - **Edit** `src/app/api/contact/route.ts`:
    - Enforce IP rate limit via `src/lib/rate-limit.ts` (e.g., max 5 requests per 10 minutes per IP → `429`).
    - Validate payload with Zod (`name`: 1–120 chars, `email`: valid email ≤ 254 chars, `subject`: 0–200 chars, `message`: 1–5000 chars, `locale`: `en | ru | tg`, capped `telemetry` fields).
    - Prioritize `x-vercel-ip-country` / `x-vercel-ip-city` over client-provided telemetry.
    - Escape every user/header value interpolated into Resend HTML emails and Telegram HTML messages.
    - `await` (or use Next.js `after()`) for `sendTelegramAlert` so VIP/DB-error alerts are never dropped in serverless execution.
    - Localize the user email CTA button and footer across `en`, `ru`, `tg`.
    - Return only `{ success: true }` (never expose `adminResult` or `userResult`).
- **Acceptance Criteria:**
  - Sending `<script>alert(1)</script>` in `name`/`message` escapes all `<` and `>` to `&lt;` / `&gt;` in generated HTML emails.
  - Exceeding 5 submissions within 10 minutes from the same IP returns `429`.
  - Oversized payloads (`message` > 5000 chars) return `400`.
  - Response JSON on success contains only `{ "success": true }` (no Resend metadata).
  - VIP Telegram alert is awaited/scheduled via `after()` and never fails due to underscores/asterisks in user input.

---

## Verification Plan & Commands

Run all commands below after implementing Spec 01:

```bash
# 1. Static & Build Gates
npx tsc --noEmit
npm run lint
npm run build
npm audit --audit-level=high

# 2. Zero Legacy Secret Fallback Check
! grep -rn "default_secret_for_development_only" src/

# 3. Unit & Security Tests (Vitest)
npm test

# 4. Live Security Smoke Verification (against local server)
# - POST /api/auth/login with {} -> must return 400/401/503, NO admin_token cookie
# - POST /api/auth/login with 6 wrong passwords -> 6th returns 429
# - GET /en/admin unauthenticated -> 307 to /en/admin/login
# - GET /api/admin/content/destinations unauthenticated -> 401
# - POST /api/contact with oversized message -> 400
# - POST /api/contact 6x rapidly -> 6th returns 429
```

---

## Out of Scope (Deferred to Spec 02 & Spec 03)

- Full visual refresh per `DESIGN.md` (fonts, cobalt `#0B489A` palette, mobile navbar language dropdown, footer 3-col layout) → **Spec 02**
- `messages/ru.json` key parity fix, Admin Settings real persistence, lifted state in `LeadsViewSwitcher`, 37 MB image compression to WebP/AVIF, Playwright E2E suite & GitHub Actions CI → **Spec 02 / Spec 03**
