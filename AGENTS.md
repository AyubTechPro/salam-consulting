# AGENTS.md — Salam Consulting Engineering Harness

## 1. Mandatory Verification Gates (Run Before Claiming Done)

Every code change MUST pass all verification gates below with zero errors before claiming a task is complete or opening a PR:

```bash
npx tsc --noEmit                               # TypeScript strict check (0 errors)
npm run lint                                   # ESLint (0 errors, 0 new warnings)
npm run build                                  # Full Next.js production build & prerender
npm test                                       # Unit & API tests (once Vitest is wired)
npm audit --audit-level=high                   # Zero high/critical production CVEs
```

For UI, routing, auth, or i18n changes, also run **Playwright** verification across desktop (`1440x900`) and mobile (`390x844`) viewports in `en`, `ru`, and `tg`. Never report a check as passing unless you executed it after your final edit.

---

## 2. Tech Stack & Live Documentation Rule

- **Stack:** Next.js 16 (App Router, Turbopack, `src/proxy.ts`), React 19, TypeScript 5 (`strict: true`), Tailwind CSS 4 (`@import "tailwindcss";` + `@theme inline`), Supabase (`@supabase/supabase-js`), `next-intl` v4 (`en`, `ru`, `tg`), `jose`, Resend, PostHog.
- **Zero-Guessing Documentation Rule:** Framework APIs evolve faster than model weights. Before writing or refactoring Next.js 16, React 19, Tailwind 4, `next-intl`, or Supabase code:
  1. Consult bundled local docs in `node_modules/next/dist/docs/`.
  2. Query the **Context7 MCP** server (`context7` in `.agents/mcp_config.json`) for current official APIs.
- **Next.js 16 Conventions:**
  - Use `src/proxy.ts` (never deprecated `middleware.ts`).
  - Always `await params`, `await searchParams`, and `await cookies()`.
  - Maintain `src/app/global-error.tsx` and `src/app/[locale]/error.tsx` error boundaries so prerendering and runtime errors degrade cleanly.

---

## 3. Repository Map & Boundaries

- `src/app/[locale]/` — Public routes (`/`, `/study-abroad`, `/contact`) and Admin HQ (`/admin`, `/admin/leads`, `/admin/content`, `/admin/settings`, `/admin/login`).
- `src/app/api/` — Route Handlers (`auth/login`, `auth/logout`, `contact`, `admin/leads`, `admin/leads/notes`, `admin/content/*`).
- `src/lib/` — Shared server/client utilities (`auth.ts`, `supabase.ts`, `rate-limit.ts`, `sanitize.ts`, `url.ts`, `posthog.tsx`).
- `messages/` — Localization bundles (`en.json`, `ru.json`, `tg.json`).
- `supabase/migrations/` — Canonical SQL schema & RLS policies (single source of truth).
- `specs/` — Spec-Driven Development documents written before code changes.

---

## 4. Non-Negotiable Security & Architecture Rules

1. **Strict Admin Auth & JWT (Zero Bypasses):**
   - Centralize all cookie parsing and JWT verification in `src/lib/auth.ts` (zero duplicated `jwtVerify` helpers).
   - **Fail closed:** Never fall back to a hardcoded `JWT_SECRET` (ban `default_secret_for_development_only`) and never permit login when `ADMIN_PASSWORD` is unset or empty. Reject missing/non-string passwords before comparison.
   - Compare secrets with `crypto.timingSafeEqual` on equal-length digests and enforce per-IP rate limiting (`429`) on `POST /api/auth/login`.
   - **Defense in Depth:** Never rely solely on `src/proxy.ts`. Every `/api/admin/**` Route Handler AND every Admin Server Component must independently verify the admin session before querying or mutating Supabase.
2. **Fail-Closed Supabase RLS & Canonical SQL:**
   - Never grant `anon` or `PUBLIC` read/write access to CRM tables (`leads`, `lead_notes`, `lead_tasks`) or write access to CMS tables (`destinations`, `partners`). Every `CREATE POLICY` MUST declare an explicit `TO <role>` clause (`TO service_role` for admin writes).
   - Maintain a single reproducible SQL schema including `CREATE TABLE public.leads` that matches API queries 1:1.
   - Guard `SUPABASE_SERVICE_ROLE_KEY` with `import 'server-only'`. Never fall back silently to placeholder Supabase URLs or keys.
3. **Strict API Input Validation, Encoding & Error Hygiene:**
   - Validate all payloads in `/api/contact` and `/api/admin/**` with Zod (types, trimmed non-empty strings, explicit `.max(...)` limits, and `https://`-only URL checks for CMS URLs).
   - Enforce IP rate limiting on `POST /api/contact` alongside the honeypot trap.
   - Escape all user-supplied values with `escapeHtml()` before rendering HTML emails; escape Telegram notifications and `await` them (or schedule via Next.js `after()`) so serverless functions never drop alerts.
   - Never expose raw Resend payloads (`adminResult`, `userResult`), raw Supabase `error.message`, or stack traces to callers.
   - Prioritize trusted server geo headers (`x-vercel-ip-country`, `x-vercel-ip-city`) over client telemetry.
4. **Safe `next/image` & Media Hygiene:**
   - Declare explicit `images.remotePatterns` in `next.config.ts` for CMS hosts before rendering external images via `next/image`.
   - Guard optional `image_url` / `logo_url` fields with verified fallback files that actually exist in `public/`.
   - Keep public media optimized (WebP/AVIF, hero/gallery images < 250 KB); never commit multi-MB camera originals or spaces/typos in `public/` paths.
5. **Complete i18n Parity (`en`, `ru`, `tg`):**
   - `messages/en.json`, `messages/ru.json`, and `messages/tg.json` MUST have 100% key and `{placeholder}` parity.
   - Zero hardcoded English copy in public UI, admin UI, emails, or error/404 screens.
   - Load fonts with `subsets: ["latin", "cyrillic"]` so Tajik (`қ, ғ, ӣ, ӯ, ҳ, ҷ`) and Russian render crisply.
6. **Zero Fake / Stubbed UI ("No AI Slop"):**
   - Never ship no-op `setTimeout` saves, hardcoded KPI deltas (`+2.4%`), hardcoded `"Connected"` badges, or non-existent CLI commands.
   - Always check `res.ok` before mutating UI state and lift shared CRM state across views (Table ↔ Kanban).
7. **HTTP Security Headers & Telemetry Hygiene:**
   - Maintain strict headers in `next.config.ts`: `Content-Security-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy` (do not use deprecated `X-XSS-Protection`).
   - Initialize PostHog only when `NEXT_PUBLIC_POSTHOG_KEY` is genuinely configured (never send 401 requests with `phc_placeholder_key`).
   - Add `robots: { index: false, follow: false }` on all `/admin/**` routes and `alternates` (`canonical` + `hreflang` for `en`/`ru`/`tg`) on public routes.

---

## 5. Spec-Driven Development & Quality Workflow

1. **Spec First:** Before modifying any application code in `src/`, create or update a specification in `specs/` detailing the exact problem, target files, acceptance criteria, and verification commands.
2. **Design System Compliance:** For all UI changes, follow `./DESIGN.md` strictly—including its YAML tokens, Public vs. Admin rules, and the **Anti-AI-Slop Ban List**.
3. **Pre-PR Security & QA Skill:** Run every check in `.agents/skills/salam-security-and-qa/SKILL.md` before opening a PR or merging.
4. **Repo Hygiene:** Keep `.env.example` synced with all env vars, remove dead components/unused npm packages immediately, and write clear conventional commits.
5. **Definition of Done:** Spec updated → code & tests written → all Section 1 gates pass → Playwright verified (for UI/routing/auth) → zero untracked build/secret artifacts.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
