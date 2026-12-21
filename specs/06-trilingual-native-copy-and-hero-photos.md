# Spec 06: Trilingual Native Copywriting (360° Audit), Address Hygiene & Authentic Hero Collage

## Problem Statement
Executive review of `salamconsultingedu.com` identified three high-impact opportunities to elevate trust, readability, and visual authenticity:
1. **Generic Hero City Skylines:** The Hero right-hand 3-photo collage still used two generic skyline images (`korea.webp`, `turkiye.webp`) alongside one real photo, and repeated the full street address beneath the collage.
2. **Repetitive Street Address Spam:** The full street address (`Rudaki Avenue 53` / `Проспект Рудаки 53` / `Хиёбони Рӯдакӣ 53` / `734001`) was repeated 7+ times across `Hero`, `HomeAbout`, `Faq`, `Services`, and `Metadata` instead of appearing only in its 3 logical homes (`/contact`, `Footer`, `/partners-brief`).
3. **Stiff Literal Copy:** Several headings and paragraphs across `messages/tg.json`, `messages/ru.json`, and `messages/en.json` (plus `public/llms.txt` and `src/lib/seo.ts`) read like word-for-word academic/bureaucratic translations rather than native modern editorial copy.

## Target Files & Scope
- `src/components/Hero.tsx` — Replace skyline photos with 3 authentic Salam Consulting photos (`/partners/event-01.webp`, `/partners/event-09.webp`, `/partners/event-12.webp`) with face/folder-safe framing and remove the street address beneath the collage.
- `messages/tg.json` — Native modern Tajik transcreation (clean Tajik Cyrillic `қ, ғ, ӣ, ӯ, ҳ, ҷ`, natural phrasing, zero bureaucratic calques, zero `"MoU"`).
- `messages/ru.json` — Native modern business Russian (Maxim Ilyakhov "Infostyle", active verbs, zero канцелярит, zero `"MoU"`).
- `messages/en.json` — Crisp, warm, modern international business English (short scannable phrasing, zero `"MoU"`).
- `public/llms.txt` and `src/lib/seo.ts` — Align entity/service copy with the crisp business English standard while preserving structured JSON-LD & GEO requirements.

## Acceptance Criteria
1. Hero collage renders 3 authentic Salam Consulting photos (`event-01.webp` at `50%_68%`, `event-09.webp` at `50%_38%`, `event-12.webp` at `50%_94%`) with zero cut-off faces, heads, or agreement folders, and no street address beneath the collage.
2. Full street address (`Rudaki Avenue 53` / `Проспект Рудаки, 53` / `Хиёбони Рӯдакӣ, 53`) appears in rendered UI **only** on `/contact`, `Footer`, and `/partners-brief`.
3. Approved New Year 2027 Winter Edition, fixed Gallery per-photo framing, and zero `"MoU"` across all rendered public copy are 100% preserved.
4. `npm run verify` (all 6 gates, 100% i18n key & placeholder parity) and `npm audit --audit-level=high` pass with 0 errors and 0 vulnerabilities.
5. Playwright visual verification on desktop (`1440x900`) and mobile (`375x812`) across `/tg`, `/ru`, and `/en` confirms 0 console errors, 0 horizontal overflow, 0 broken images, sharp Hero framing, and zero address repetition.
