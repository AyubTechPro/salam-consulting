This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## AI Discoverability & IndexNow

This site exposes machine-readable AI discovery endpoints and real-time search indexing:

- `/robots.txt` — explicit allowlist for major search and AI crawlers (while disallowing `/api/` and `/admin`).
- `/sitemap.xml` — localized canonical URLs with `en`, `ru`, `tg`, and `x-default` alternates.
- `/llms.txt` & `/llms-full.txt` — concise and full single-fetch Markdown entity dossiers.
- `/.well-known/brand-facts.json` — structured JSON brand facts and entity disambiguation.
- **IndexNow real-time indexing** (Bing, ChatGPT Search, Copilot, Yandex):
  - Key file: `public/b7f4c9a2e1d84360a5f29c8e14b6d307.txt` (override via `INDEXNOW_KEY` with a matching `public/<INDEXNOW_KEY>.txt`).
  - Submit all canonical public URLs after a production deployment:
    ```bash
    npm run ping:indexnow
    ```
  - Preview payload without network calls:
    ```bash
    npm run ping:indexnow -- --dry-run
    ```

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
