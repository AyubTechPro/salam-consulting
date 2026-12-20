---
name: salam-security-and-qa
description: >-
  Repeatable pre-PR security, reliability, and QA verification checklist for the
  Salam Consulting Next.js 16 + Supabase + next-intl platform. Run before any
  PR, merge, or release to audit admin auth/JWT, Supabase RLS SQL, API
  validation/rate-limiting, i18n parity, image safety, and Playwright smoke tests.
---

# Salam Consulting — Pre-PR Security & QA Audit Skill

Use this runbook before opening a PR, merging to `main`, or deploying to production. Every section has an objective pass/fail check. Do not waive a failed check without an explicit follow-up issue.

---

## 1. Static & Supply-Chain Gates

Run from the repository root (`/Users/ayub/Desktop/salam-consulting`):

```bash
npx tsc --noEmit
npm run lint
npm run build
npm audit --audit-level=high
```

**Pass criteria:**
- `tsc --noEmit`: 0 errors.
- `eslint`: 0 errors and 0 newly introduced warnings.
- `next build`: exits 0 including prerendering `/_global-error` and all static routes.
- `npm audit --audit-level=high`: 0 High or Critical vulnerabilities in production dependencies.

---

## 2. Admin Authentication & JWT Audit

Inspect `src/lib/auth.ts`, `src/proxy.ts`, `src/app/api/auth/**`, `src/app/api/admin/**`, and `src/app/[locale]/admin/**`:

- [ ] **Single auth module:** All cookie extraction and JWT verification calls go through `src/lib/auth.ts` (zero duplicated `jwtVerify` / cookie regexes).
- [ ] **No fallback JWT secret:** Search for `default_secret` or `|| '` next to `JWT_SECRET` — must return 0 matches.
- [ ] **No empty-password bypass:** `POST /api/auth/login` explicitly rejects missing/empty `process.env.ADMIN_PASSWORD` and non-string/empty `password` before comparison.
- [ ] **Constant-time comparison:** Password verification uses `crypto.timingSafeEqual` on equal-length digests/buffers.
- [ ] **Brute-force protection:** `POST /api/auth/login` enforces per-IP rate limiting (returns `429 Too Many Requests` with `Retry-After`).
- [ ] **Defense in depth:** Every `/api/admin/**` route (`GET`, `POST`, `PATCH`, `DELETE`) AND every Admin Server Component (`admin/page.tsx`, `admin/leads/page.tsx`, etc.) independently verifies the admin session cookie — never relying solely on `src/proxy.ts`.
- [ ] **Cookie flags:** `admin_token` is set with `httpOnly: true`, `sameSite: 'lax'` (or `'strict'`), `path: '/'`, and `secure: process.env.NODE_ENV === 'production'`.

**Quick grep check:**
```bash
grep -rn "default_secret_for_development_only" src/
```
Must return 0 matches.

---

## 3. Supabase RLS & SQL Schema Audit

Inspect `supabase/migrations/` (and any root `*.sql` files) plus `src/lib/supabase*.ts`:

- [ ] **No `anon` / `PUBLIC` write or CRM policies:** Verify ZERO policies grant `FOR ALL USING (true)` or `INSERT`/`UPDATE`/`DELETE` without `TO service_role` on `leads`, `lead_notes`, `lead_tasks`, `destinations`, or `partners`.
- [ ] **Explicit `TO` role on every policy:** Every `CREATE POLICY` statement explicitly declares `TO anon, authenticated` (for public `SELECT` on CMS tables only) or `TO service_role`.
- [ ] **Canonical schema completeness:** A fresh Supabase database can be bootstrapped from scratch using the repo's SQL files — including `CREATE TABLE public.leads` and matching columns for `destinations` and `partners`.
- [ ] **Server-only service client:** `SUPABASE_SERVICE_ROLE_KEY` is only loaded inside a module guarded by `import 'server-only'`, never imported by `"use client"` components, and never silently falls back to `'https://placeholder-project.supabase.co'`.

---

## 4. API Validation, Injection & Rate-Limiting Audit

Inspect `src/app/api/contact/route.ts` and all `src/app/api/admin/**/route.ts`:

- [ ] **Schema validation:** All `POST` / `PATCH` / `DELETE` routes validate payloads with Zod (types, trimmed non-empty strings, explicit `.max(...)` length caps).
- [ ] **Rate limiting:** `POST /api/contact` enforces IP rate limiting (`429`) alongside honeypot validation.
- [ ] **HTML & Markdown output encoding:** All user fields interpolated into Resend HTML emails pass through `escapeHtml()`. Telegram alerts escape special characters or use plain text / HTML mode with escaped values.
- [ ] **Serverless notification reliability:** `sendTelegramAlert` and email calls are properly `await`ed (or scheduled via Next.js `after()`), never left fire-and-forget.
- [ ] **No internal error/object leaks:** API responses never return raw Resend objects (`adminResult`, `userResult`), raw Supabase `error.message`, or stack traces to callers.
- [ ] **URL scheme validation:** CMS endpoints (`destinations`, `partners`) validate `image_url`, `logo_url`, and `website_url` allow only `https://` (or approved relative `/...` paths) — blocking `javascript:` and `data:` URLs.
- [ ] **Trusted server telemetry:** `x-vercel-ip-country` / `x-vercel-ip-city` take precedence over untrusted client `telemetry` fields.
- [ ] **Security headers:** `next.config.ts` sets `Content-Security-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`.

---

## 5. `next-intl` Translation Parity & Typography Audit

Run the automated key & placeholder parity script:

```bash
node -e '
const fs = require("fs");
const langs = ["en", "ru", "tg"];
const flatten = (o, p = "") => Object.entries(o).reduce((a, [k, v]) => {
  const key = p ? `${p}.${k}` : k;
  return v && typeof v === "object" && !Array.isArray(v) ? { ...a, ...flatten(v, key) } : { ...a, [key]: v };
}, {});
const flat = Object.fromEntries(langs.map(l => [l, flatten(JSON.parse(fs.readFileSync(`messages/${l}.json`, "utf8")))]));
const all = [...new Set(langs.flatMap(l => Object.keys(flat[l])))].sort();
let failed = false;
for (const l of langs) {
  const missing = all.filter(k => !(k in flat[l]));
  const empty = all.filter(k => k in flat[l] && String(flat[l][k]).trim() === "");
  if (missing.length || empty.length) {
    failed = true;
    console.error(`[${l}] missing=${missing.length}`, missing, `empty=${empty.length}`, empty);
  }
}
for (const k of all) {
  const ph = langs.map(l => (String(flat[l][k] || "").match(/\{[^}]+\}/g) || []).sort().join(","));
  if (new Set(ph).size > 1) {
    failed = true;
    console.error(`Placeholder mismatch on ${k}:`, Object.fromEntries(langs.map((l, i) => [l, ph[i]])));
  }
}
if (failed) process.exit(1);
console.log(`i18n parity OK: ${all.length} keys across ${langs.join(", ")}`);
'
```

**Additional checks:**
- [ ] No hardcoded English UI strings in `Contact.tsx`, `Gallery.tsx`, `admin/**`, `not-found.tsx`, or user confirmation emails.
- [ ] Admin header language switcher supports all 3 locales (`EN`, `RU`, `TG`).
- [ ] Google Fonts loaded in `src/app/[locale]/layout.tsx` include `"cyrillic"` subset for Tajik and Russian glyphs.

---

## 6. Image Safety & Media Performance Audit

- [ ] `next.config.ts` configures `images.remotePatterns` for every external CMS image host (or uses Supabase Storage domain).
- [ ] Every `<Image src={...} />` reading dynamic CMS data guards empty/null URLs and falls back to a file verified to exist under `public/`.
- [ ] Check `public/` disk usage:
  ```bash
  du -sh public public/*
  ```
  Target: total `public/` < 5 MB, no raw > 500 KB camera JPEGs, no unused duplicate files, no spaces/typos in folder names.
- [ ] Zero raw `<img>` warnings from `@next/next/no-img-element` unless intentionally justified for unconfigured admin preview.

---

## 7. Playwright Browser Verification (Desktop & Mobile)

Using the `playwright` MCP server (or Playwright test runner) against a running local server:

1. **Public Routes (`en`, `ru`, `tg`):**
   - Load `/en`, `/ru`, `/tg`, `/en/study-abroad`, `/en/contact` — assert HTTP 200, 0 console errors, 0 failed network requests (`status >= 400`).
   - Test language switcher on **mobile viewport (`390x844`)** via click/tap (not hover) and on desktop via keyboard (`Tab` → `Enter` → `Escape`).
2. **Contact Form Flow:**
   - Submit empty/invalid email → verify localized error alert.
   - Submit valid payload → verify HTTP 200 and localized confirmation screen.
   - Submit XSS string `<script>alert(1)</script>` → verify sanitized handling and zero script execution.
3. **Admin Auth & CRM Smoke Test:**
   - Visit `/en/admin` unauthenticated → verify redirect to `/en/admin/login`.
   - Send `POST /api/auth/login` with `{}` and wrong password → verify `401` and no `admin_token` cookie.
   - Log in with valid test credentials → verify `/en/admin`, `/ru/admin/leads`, `/en/admin/content`, `/en/admin/settings` load with 0 `MISSING_MESSAGE` or runtime errors.
   - Mutate a lead status in Table View → switch to Kanban View → verify state persists without reload.
4. **Anti-AI-Slop & `DESIGN.md` Check:**
   - Capture desktop & mobile screenshots; confirm zero purple/neon gradients, zero broken dark-mode contrast, clean Cyrillic rendering, and zero fake UI actions.
