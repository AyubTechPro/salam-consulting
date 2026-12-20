# DESIGN.md — Salam Consulting Design System

> **Brand Identity:** Salam Consulting (Dushanbe, Tajikistan) — International Education Advisory & B2B University Partnerships across Central Asia, Korea, Türkiye, Malaysia, China, Azerbaijan, and Uzbekistan.  
> **Languages:** English (`en`), Russian (`ru`), Tajik (`tg` — Cyrillic with extended glyphs `қ, ғ, ӣ, ӯ, ҳ, ҷ`).  
> **Dual-Surface Architecture:** One coherent visual language powering **(A) an authoritative Editorial Consulting Marketing Site** and **(B) a high-density, keyboard-first Internal CRM & CMS ("Salam HQ")**.

---

## 1. Design Tokens (YAML)

```yaml
design_system:
  name: "Salam Consulting System"
  version: "1.0.0"
  mode: "light-first" # Do not inject broken prefers-color-scheme: dark overrides on :root

color:
  brand:
    cobalt_primary: "#0B489A"      # Authentic Salam Consulting SVG logo mark
    cobalt_hover: "#083675"        # Deep press/hover state
    cobalt_tint: "#EEF4FC"         # Subtle highlight surface (WCAG AAA with cobalt_primary)
    midnight_navy: "#0A192F"       # High-authority dark editorial band (CTA / Origin anchor)
    academic_gold: "#9A6700"       # VIP / Scholarship / University B2B distinction
    academic_gold_bg: "#FEF8E7"    # Subtle VIP row/badge fill
    academic_gold_border: "#F3D999"

  neutral:
    canvas_editorial: "#FBFBF9"    # Warm paper white for public storytelling bands
    surface_pure: "#FFFFFF"        # Crisp elevated cards, forms, CRM workspace
    surface_muted: "#F4F4F1"       # Secondary sections, CRM sidebar, table headers
    surface_subtle: "#ECECE7"      # Hover fills, segmented control tracks
    border_hairline: "#E5E5E0"     # 1px structural dividers
    border_strong: "#CFCFC7"       # Input borders, focused container outlines
    ink_primary: "#111827"         # Headings, primary table values (contrast > 15:1 on white)
    ink_secondary: "#4B5563"       # Body copy, metadata labels (contrast > 7:1 on white)
    ink_muted: "#6B7280"           # Captions, timestamps (contrast >= 4.6:1 on white)

  semantic:
    success: "#047857"
    success_bg: "#ECFDF5"
    warning: "#B45309"
    warning_bg: "#FFFBEB"
    danger: "#B91C1C"
    danger_bg: "#FEF2F2"
    info: "#0B489A"
    info_bg: "#EEF4FC"

  crm_pipeline_status:
    new:        { text: "#0B489A", bg: "#EEF4FC", border: "#C7DDF8" }
    contacted:  { text: "#9A6700", bg: "#FEF8E7", border: "#F3D999" }
    meeting:    { text: "#5B21B6", bg: "#F5F3FF", border: "#DDD6FE" }
    contract:   { text: "#1E40AF", bg: "#EFF6FF", border: "#BFDBFE" }
    mou:        { text: "#065F46", bg: "#ECFDF5", border: "#A7F3D0" }
    enrolled:   { text: "#115E59", bg: "#F0FDFA", border: "#99F6E4" }
    rejected:   { text: "#4B5563", bg: "#F3F4F6", border: "#D1D5DB" }

typography:
  # CRITICAL: Every font family MUST load subsets: ["latin", "cyrillic"]
  # so Tajik (қ, ғ, ӣ, ӯ, ҳ, ҷ) and Russian never fall back to mismatched system fonts.
  families:
    display: "'Source Serif 4', Georgia, serif"             # Public editorial H1/H2 authority
    sans: "'IBM Plex Sans', system-ui, sans-serif"          # Public body + Admin CRM UI
    mono: "'IBM Plex Mono', ui-monospace, monospace"        # IDs, IPs, shortcuts (⌘K), timestamps

  scale:
    hero:      { size: "clamp(2.5rem, 5.5vw, 4.75rem)", line_height: 1.06, tracking: "-0.025em", weight: 600 }
    h1:        { size: "clamp(2rem, 3.8vw, 3.25rem)",   line_height: 1.12, tracking: "-0.02em",  weight: 600 }
    h2:        { size: "clamp(1.5rem, 2.5vw, 2.25rem)", line_height: 1.2,  tracking: "-0.015em", weight: 600 }
    h3:        { size: "1.25rem",  line_height: 1.35, tracking: "-0.01em", weight: 600 }
    body_lg:   { size: "1.125rem", line_height: 1.65, tracking: "0em",     weight: 400 }
    body:      { size: "0.9375rem", line_height: 1.6, tracking: "0em",     weight: 400 }
    crm_cell:  { size: "0.875rem", line_height: 1.4,  tracking: "0em",     weight: 500 }
    micro:     { size: "0.75rem",  line_height: 1.35, tracking: "0.04em",  weight: 600 }

  numerals:
    crm_metrics: "tabular-nums" # Mandatory on all KPI numbers, dates, counts, percentages

spacing:
  base_unit: "4px"
  public_section_y: { mobile: "64px", desktop: "112px" }
  public_container_max: "1280px"
  admin_container_max: "1440px"
  admin_header_height: "56px"
  admin_sidebar_width: "248px"

radius:
  admin_control: "6px"      # Inputs, dropdowns, badges, segmented controls in CRM
  admin_card: "10px"        # CRM panels, KPI cards, drawers
  public_card: "16px"       # Destination photography cards, contact panels
  button_public: "8px"      # Sharp executive buttons (or 9999px only for primary pill CTA)
  button_admin: "6px"

elevation:
  none: "none"
  hairline: "0 1px 2px rgba(17, 24, 39, 0.04)"
  card_hover: "0 10px 28px -8px rgba(11, 72, 154, 0.10)"
  drawer: "0 24px 64px -12px rgba(10, 25, 47, 0.18)"

motion:
  fast: "120ms cubic-bezier(0.2, 0, 0, 1)"       # Admin state changes, dropdowns, hover
  standard: "220ms cubic-bezier(0.22, 1, 0.36, 1)" # Drawers, modals, route transitions
  editorial: "450ms cubic-bezier(0.22, 1, 0.36, 1)" # Public section reveals (respect reduced-motion)
  reduced_motion: "mandatory"                   # Disable transforms/marquees under prefers-reduced-motion
```

---

## 2. Editorial Visual Rationale

Salam Consulting sits at a rare intersection: **families trusting advisors with their child's academic future** and **international universities evaluating a Central Asian B2B recruitment partner**. Both audiences immediately distrust flashy, startup-cliché templates and instead respond to **institutional clarity, restraint, and verifiable proof**.

- **Anchor to the Real Logo (`#0B489A`):** Replace generic Tailwind `blue-600` (`#2563EB`) accents with Salam Consulting's own SVG logo cobalt (`#0B489A`) paired with Dushanbe Midnight (`#0A192F`) and warm architectural paper neutrals (`#FBFBF9` / `#FFFFFF`).
- **Editorial Serif + Precision Sans (Full Cyrillic):** `Source Serif 4` gives public headlines gravitas reminiscent of leading international universities and premier advisory firms, while `IBM Plex Sans` brings Swiss-grid legibility to long-form Tajik/Russian/English copy and high-density CRM tables.
- **Structure Over Decoration:** Let hairline `1px` borders (`#E5E5E0`), deliberate typographic hierarchy, and crisp photography carry the layout instead of heavy drop shadows or glowing background blobs.

---

## 3. Anti-AI-Slop Ban List (Strictly Forbidden)

Every PR and UI change is rejected if it introduces any of the following clichés:

1. **No Purple / Neon / Rainbow Gradients:** Never use indigo-to-purple gradients, glowing cyan/magenta blobs, or rainbow text gradients. Brand color is strictly `#0B489A` cobalt, `#0A192F` midnight, neutral inks, and `#9A6700` academic gold.
2. **No Cliché Floating Glass Badges:** No `"✨ AI-Powered"` or `"🚀 Shaping the Future"` floating frosted-glass pills hovering over hero headlines.
3. **No Generic Identical 3-Column Icon Cards:** Do not dump 3 identical white cards with centered colored icon circles and 2 lines of generic copy. Use asymmetric editorial grids, numbered process steps, or data-backed layouts.
4. **No Inter-Everywhere / Latin-Only Defaults:** Never default to Inter or Latin-only Geist when Tajik and Russian Cyrillic are first-class locales.
5. **No Gratuitous Animations:** Ban continuous `animate-pulse` / `animate-ping` dots on static badges, spring-bouncing cards on every scroll, or 36-tile unbounded image marquees that burn CPU/bandwidth. Always honor `prefers-reduced-motion`.
6. **No Fake Metrics or Decorative Chrome:** Never render hardcoded `+2.4%` growth badges, fake `"Connected"` dots, or non-functional toggle switches. Every visual indicator must reflect real system state.
7. **No Unmatched Dark-Mode CSS Leakage:** Do not set dark `:root` colors in `globals.css` `@media (prefers-color-scheme: dark)` while components hardcode `bg-white` / `text-slate-900`.

---

## 4. Surface A: Public Marketing Site (`/[locale]`, `/study-abroad`, `/contact`)

- **Goal:** High-conversion student inquiry capture and instant institutional credibility for B2B university partners.
- **Layout Rhythm:**
  - Generous vertical breathing room (`py-16 md:py-28`), clear container max-width (`1280px`), alternating `#FBFBF9` warm paper and `#FFFFFF` bands separated by `1px solid #E5E5E0`, anchored by a single `#0A192F` executive CTA band before the footer.
  - **Footer Grid:** Match column count to actual content (`grid-cols-1 md:grid-cols-3`, never `md:grid-cols-4` with a blank column).
- **Navigation & Trilingual UX:**
  - Language switcher (`EN` / `RU` / `TG`) MUST work via **click/tap, keyboard (`Enter`/`Space`/`Escape`), and click-outside**—never hover-only (`onMouseEnter` with hover gaps is forbidden).
  - Reserve bottom safe-area padding on mobile for `MobileNav` only on public routes (never leak onto `/admin`).
- **Photography & Media Craft:**
  - Destination cards use subtle bottom scrims (`from-[#0A192F]/85 via-[#0A192F]/35 to-transparent`) so titles remain WCAG AA legible without requiring hover to discover descriptions on touchscreens.
  - Partner logos render clean monochrome-to-color on white/hairline tiles with real click-through links when `website_url` is a validated `https://` URL.
  - Gallery lightbox MUST support keyboard `Escape`, accessible `<button>` triggers, and explicit `aria-label` on controls.
- **Conversion Forms (`/contact`):**
  - Every `<label>` explicitly bound via `htmlFor`/`id`; localized placeholders, validation messages, and confirmation screen in `en`, `ru`, `tg`; visible focus rings (`focus-visible:ring-2 focus-visible:ring-[#0B489A]`).

---

## 5. Surface B: Admin CRM & CMS (`/[locale]/admin/*`)

- **Goal:** High-density, zero-friction daily operations for counselors managing student leads, VIP B2B university inquiries, and CMS entries.
- **Visual Density & Hierarchy:**
  - Compact `56px` sticky top bar, `248px` `#F4F4F1` left sidebar, crisp `1px solid #E5E5E0` borders, `10px` card radius, `6px` control radius, zero decorative blur blobs.
  - All counts, percentages, dates, and IPs use `tabular-nums` (`IBM Plex Sans` / `IBM Plex Mono`).
  - Language switcher in Admin header MUST include all 3 supported locales: `EN`, `RU`, `TG`.
- **Keyboard-First Interaction:**
  - `⌘K` / `Ctrl+K` Command Palette (`cmdk`) navigates views and searches leads.
  - `Escape` closes drawers, modals, and inline edits; `Enter` commits inline name edits and note submissions (`Shift+Enter` for newline).
- **Pipeline Clarity & State Integrity:**
  - Status badges strictly follow the 7 `crm_pipeline_status` tokens (high-contrast text + light tint + 1px border).
  - VIP indicators (`.edu`, verified university/institutional domains) use subtle `academic_gold` styling—never flashing `animate-pulse`.
  - **Single Source of Truth:** Table View (`CrmPipeline`) and Kanban Board (`KanbanBoard`) MUST share lifted state in `LeadsViewSwitcher` and offer identical drawer capabilities (status, inline edit, telemetry, notes).
  - Drag-and-drop on Kanban MUST support touch/keyboard (via `@dnd-kit` if kept, or remove `@dnd-kit` and provide accessible move controls alongside drag).
- **Honest System States:**
  - Every mutation shows inline loading state, checks `res.ok`, rolls back optimistic state on error, and surfaces clear `role="alert"` banners.
  - Settings and Integrations display real server-verified configuration status (configured vs. unconfigured) and never fake persistence.
