# Spec 02B — Executive Admin CRM, Unified Table ↔ Kanban Pipeline, Command Palette & CMS Polish

- **Status:** In Progress — Sprint 2B (`upgrade/v2-production`)
- **Priority:** P1 (Internal Operations Craft, CRM Data Integrity & Keyboard-First UX)
- **Prerequisites:** Phase 1 P0 Security Hardening (`3ea2365`) & Sprint 2A Public Redesign (`1fef0ff`)
- **Governance:** Strictly follows `AGENTS.md`, `DESIGN.md` (Part B — Surface B: Admin CRM & CMS), `.agents/skills/frontend-design/SKILL.md`, `.agents/skills/web-design-guidelines/SKILL.md`, `.agents/skills/vercel-react-best-practices/SKILL.md`, `.agents/skills/supabase-postgres-best-practices/SKILL.md`, `.agents/skills/salam-security-and-qa/SKILL.md`, and `.agent/skills/impeccable/reference/craft-floor.md`.

---

## 1. Audit Findings (Current Deficiencies)

1. **Split CRM State (`LeadsViewSwitcher.tsx` / `CrmPipeline.tsx` / `KanbanBoard.tsx`):**
   - Table View and Kanban Board each maintain separate `useState(initialLeads)` copies; mutating a lead status, name, or note in one view is lost upon switching views without a hard reload.
   - `KanbanBoard.tsx` lacks inline name editing and the Notes timeline entirely, and duplicates a 200-line slide-over drawer.
   - Both components duplicate a flawed `isVIP(email)` function (`.includes('admin')` false positive) instead of using the canonical `isVipEmail()` from `src/lib/sanitize.ts` combined with structured `[Pathfinder · B2B MoU]` classification.
2. **Limited Command Palette (`CommandPalette.tsx`):**
   - Only contains 4 static navigation links; cannot jump to the public site, switch Table ↔ Kanban views, or search live leads by name/email/subject/country.
3. **Fake KPIs, Fake Persistence & Hardcoded Copy:**
   - `admin/page.tsx`: hardcoded `+2.4%` growth badge, `animate-pulse` VIP chip, `animate-ping` dot, gradient bar, hardcoded English strings, missing Russian (`ru`) relative time handling.
   - `admin/settings/page.tsx`: no-op `setTimeout` save button, hardcoded `"Connected"` badges regardless of actual env vars, fake non-existent CLI command `npx @salam/cli init telegram`, missing server-side `requireAdminSession(locale)`.
   - `admin/layout.tsx`: missing `robots: { index: false, follow: false }` metadata and missing `RU` locale in the header switcher (`EN` / `TG` only).
   - `admin/login/page.tsx`: hardcoded English, generic `blue-600`, missing bound `<label htmlFor>` and rate-limit/503 feedback.
   - `admin/content/page.tsx`: uses `window.alert()` / `window.confirm()`, missing server-side `requireAdminSession(locale)`, missing live URL validation feedback matching `src/lib/url.ts`, missing `Escape` close on modals.

---

## 2. Target Architecture & Files to Create / Modify

### A. Canonical CRM Types, State Hook & Shared Lead Inspector
- **Create** `src/lib/crm.ts`:
  - Shared `Lead`, `LeadNote`, `LeadStatus` types, canonical `PIPELINE_STAGES` (`new`, `contacted`, `meeting`, `contract`, `mou`, `enrolled`, `rejected`) mapped strictly to `DESIGN.md` `crm_pipeline_status` hex tokens.
  - `isB2BOrVipLead(lead)`: uses `isVipEmail(lead.email)` OR `[Pathfinder · B2B MoU]` subject marker.
  - `parsePathfinderLead(lead)`: extracts structured Pathfinder fields (`track`, `focus`, `objective`, `timeline`, `contactHandle`, `clientNote`) cleanly when a lead originated from the Interactive Pathfinder.
  - `formatRelativeTime(dateString, locale)`: clean `Intl.RelativeTimeFormat` supporting `en`, `ru`, and `tg` cleanly with Tajik fallback strings.
- **Create** `src/components/admin/useLeadsStore.ts`:
  - Single canonical CRM state hook lifted in `LeadsViewSwitcher.tsx` and shared by Table View, Kanban Board, and `LeadDetailDrawer`:
    - Manages `leads`, `selectedLeadId`, `updatingStatusId`, `isUpdatingName`, `isSubmittingNote`, `toast` (success/error feedback).
    - `updateStatus(id, nextStatus)`: instant optimistic update → `PATCH /api/admin/leads` → automatic rollback + visible error banner on non-`res.ok` or network failure.
    - `updateName(id, nextName)`: instant optimistic update → `PATCH /api/admin/leads` → automatic rollback + error feedback.
    - `addNote(id, text)`: `POST /api/admin/leads/notes` → appends persisted note to canonical `leads` state (visible in both Table and Kanban immediately).
- **Create** `src/components/admin/LeadDetailDrawer.tsx`:
  - Single shared keyboard-accessible slide-over inspector (`Escape` to close, `overscroll-behavior: contain`, `role="dialog"`, `aria-modal="true"`).
  - Displays: Lead header with inline name edit (`Enter` saves, `Escape` cancels), Student (`#0B489A`) vs. VIP/B2B (`#9A6700` / `#FEF8E7`) badge, monospace lead ID & timestamp, quick mailto + copy email with visual confirmation, status selector, structured **Pathfinder Intake Brief** panel (when present), original message, UTM/geo/device/IP telemetry (`tabular-nums` + `IBM Plex Mono`), and full **Notes Timeline** wired to `/api/admin/leads/notes` (`Enter` submits, `Shift+Enter` newline).

### B. Unified Table ↔ Kanban Pipeline & Keyboard-First Command Palette
- **Edit** `src/components/admin/LeadsViewSwitcher.tsx`:
  - Owns canonical `useLeadsStore(initialLeads)`, unified search + status/segment filter (`all` / `vip` / `student`), URL query deep-link support (`?lead=<id>` and `?view=table|kanban`), custom event listeners from `CommandPalette` (`salam:crm-view`, `salam:crm-open-lead`), and renders the single shared `<LeadDetailDrawer />`.
- **Edit** `src/components/admin/CrmPipeline.tsx`:
  - High-density Linear/Stripe-grade data table using `DESIGN.md` tokens (`1px solid #E5E5E0`, `rounded-[10px]`, `tabular-nums`, Cobalt `#0B489A` student badges, Academic Gold `#9A6700`/`#FEF8E7` VIP/B2B rows), keyboard-accessible row activation, inline status selector, and honest empty states.
- **Edit** `src/components/admin/KanbanBoard.tsx`:
  - 7-stage horizontal pipeline using exact `DESIGN.md` `crm_pipeline_status` tokens, smooth HTML5 drag-and-drop PLUS accessible inline stage-move select/controls for touch & keyboard users, connected directly to lifted state from `LeadsViewSwitcher` (zero duplicate state or duplicate drawer).
- **Edit** `src/components/admin/CommandPalette.tsx`:
  - Keyboard-first `⌘K` / `Ctrl+K` palette with `Escape` close and Arrow-key navigation:
    - Navigation: Dashboard, Leads CRM, Content CMS, Settings, Open Public Site (`/${locale}`).
    - Quick View Switching: Switch to Table View / Switch to Kanban Pipeline.
    - Live Lead Search: Lazily fetches `/api/admin/leads` on open, lets users search by name, email, subject, or country, and opens that exact lead directly in the drawer (`/admin/leads?lead=<id>`).

### C. Admin Shell, Login, Dashboard, CMS Content Manager & Honest Settings
- **Edit** `src/app/[locale]/admin/layout.tsx` + **Create** `src/components/admin/AdminShell.tsx`:
  - Server layout exports `metadata = { robots: { index: false, follow: false } }` so search engines never index `/admin/**`.
  - `AdminShell.tsx` enforces `DESIGN.md` Part B (`56px` sticky header, `248px` `#F4F4F1` sidebar, `#E5E5E0` borders, crisp Cobalt `#0B489A` brand mark, **all 3 locales `EN` / `RU` / `TG`** in the language switcher, accessible mobile drawer with `Escape` close).
- **Edit** `src/app/[locale]/admin/login/page.tsx`:
  - Executive auth card matching `DESIGN.md` (`#FBFBF9` canvas, `#FFFFFF` card, `1px solid #E5E5E0`, `#0B489A` Cobalt CTA), fully localized (`en`, `ru`, `tg`), bound `<label htmlFor>`, clear `401` / `429` / `503` feedback, and subtle locale switcher (`TG / RU / EN`).
- **Edit** `src/app/[locale]/admin/page.tsx` & `src/components/admin/LeadsChart.tsx`:
  - Parallel Supabase Server Component fetches (`leads`, `destinations` count, `partners` count via `Promise.all` with explicit columns).
  - **Zero fake KPIs:** removes `+2.4%`, `animate-pulse`, `animate-ping`, and gradient bars. Displays real computed KPIs: Total Leads, New Inquiries, VIP / B2B Leads, Real Pipeline Progress (Contacted + MoU/Enrolled), and Live CMS Inventory (Destinations & Partners).
  - `LeadsChart.tsx` styled with `#0B489A` Cobalt stroke, `#E5E5E0` grid, `IBM Plex Sans`, and honest empty-state caption when 0 leads exist in the last 7 days.
- **Edit** `src/app/[locale]/admin/content/page.tsx` + **Create** `src/components/admin/ContentManager.tsx`:
  - `content/page.tsx` becomes a Server Component calling `await requireAdminSession(locale)` and fetching initial `destinations` & `partners` in parallel via `Promise.all`.
  - `ContentManager.tsx` delivers clean hairline tabs, live safe image preview with real-time URL validation feedback matching `src/lib/url.ts` (`isSafeHttpUrl` + `isConfiguredImageUrl`), inline delete confirmation (zero `window.alert`/`window.confirm`), `Escape`-close modals, and honest empty states.
- **Edit** `src/app/[locale]/admin/settings/page.tsx`:
  - Server Component calling `await requireAdminSession(locale)` that inspects real server-side env configuration (Supabase CRM, Resend Transactional Email, Telegram Bot Alerts, PostHog Analytics, Upstash Redis Rate Limiting) and renders accurate, localized `Configured` / `Not Configured` status badges with exact environment variable documentation (zero fake `setTimeout` save, zero fake `"Connected"`, zero non-existent CLI commands).
- **Edit** `messages/en.json`, `messages/ru.json`, `messages/tg.json`:
  - 100% key and `{placeholder}` parity across all new Admin CRM, Kanban, Drawer, Command Palette, Login, Content, and Settings strings.

---

## 3. Verification Plan

1. Add unit tests in `tests/crm.test.ts` validating `parsePathfinderLead`, `isB2BOrVipLead`, `PIPELINE_STAGES`, and `formatRelativeTime` across `en`, `ru`, `tg`.
2. Run all mechanical gates with zero errors and zero warnings:
   ```bash
   npm run verify
   npm audit --audit-level=high
   ```
