# Salam Consulting

Salam Consulting is a multilingual education-partnership and study-abroad platform based in Dushanbe, Tajikistan. It helps international universities connect with students across Tajikistan and Central Asia, while giving students and families information about studying abroad.

[Visit the live site](https://salam-consulting-nh7w.vercel.app)

## What the platform includes

- Public pages for university partnerships, study-abroad destinations, contact, and a printable partner brief.
- English, Russian, and Tajik localization.
- An admin workspace for managing leads, content, and settings.
- Supabase-backed content and CRM features, with transactional email and optional Telegram alerts.
- Localized metadata, structured data, sitemap, and crawler-discovery endpoints.

## Tech stack

- Next.js 16 App Router, React 19, and TypeScript
- Tailwind CSS 4 and `next-intl`
- Supabase for data, `jose` for admin sessions, and Zod for input validation
- Resend for email, with optional Telegram notifications and PostHog analytics
- Vitest for automated tests

## Run locally

```bash
git clone https://github.com/AyubTechPro/salam-consulting.git
cd salam-consulting
npm install
cp .env.example .env.local
```

Set the required values in `.env.local` for the features you want to run. Admin authentication requires `ADMIN_PASSWORD` and a strong `JWT_SECRET`. Supabase-backed features require the Supabase URL and appropriate keys. Optional integrations are documented in `.env.example`.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The default locale is English; the site also supports Russian and Tajik.

## Useful routes

| Route | Purpose |
| --- | --- |
| `/en` | Public home page |
| `/en/study-abroad` | Study-abroad information |
| `/en/contact` | Contact and inquiry form |
| `/en/partners-brief` | Printable university partner brief |
| `/en/admin` | Admin workspace |
| `/en/admin/leads` | Lead management |
| `/en/admin/content` | Content management |
| `/en/admin/settings` | Admin settings |

Replace `en` with `ru` or `tg` to view another language.

## Verification

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
npm run verify
```

`npm run verify` runs the repository's complete verification sequence, including TypeScript, lint, translation parity, production build, tests, a production-server smoke check, and the AI-crawler visibility check.

## Environment and secrets

Use `.env.example` as the configuration reference. Keep real credentials in `.env.local` or your deployment provider's secret store; never commit them or backup copies of environment files.
