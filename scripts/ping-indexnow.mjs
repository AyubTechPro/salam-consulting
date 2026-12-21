#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_SITE_URL = 'https://www.salamconsultingedu.com';
const DEFAULT_INDEXNOW_KEY = 'b7f4c9a2e1d84360a5f29c8e14b6d307';
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

const LOCALES = ['en', 'ru', 'tg'];
const ROUTES = ['', '/study-abroad', '/partners-brief', '/contact'];

function resolveSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch {
    // Fall back to canonical production domain
  }
  return DEFAULT_SITE_URL;
}

async function run() {
  const dryRun = process.argv.includes('--dry-run');
  const siteUrl = resolveSiteUrl();
  const host = new URL(siteUrl).host;
  const key = (process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY).trim();

  if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
    console.error(
      `[ping-indexnow] Invalid INDEXNOW_KEY format: "${key}". Expected 8-128 alphanumeric/hyphen characters.`
    );
    process.exit(1);
  }

  const keyFilePath = path.resolve(process.cwd(), 'public', `${key}.txt`);
  if (!fs.existsSync(keyFilePath)) {
    console.error(
      `[ping-indexnow] Missing verification file public/${key}.txt. IndexNow requires the key file to be publicly reachable at ${siteUrl}/${key}.txt.`
    );
    process.exit(1);
  }

  const keyFileValue = fs.readFileSync(keyFilePath, 'utf8').trim();
  if (keyFileValue !== key) {
    console.error(
      `[ping-indexnow] Verification file public/${key}.txt content does not match INDEXNOW_KEY.`
    );
    process.exit(1);
  }

  const urlList = [];
  for (const locale of LOCALES) {
    for (const route of ROUTES) {
      urlList.push(`${siteUrl}/${locale}${route}`);
    }
  }

  const payload = {
    host,
    key,
    keyLocation: `${siteUrl}/${key}.txt`,
    urlList,
  };

  if (dryRun) {
    console.log('[ping-indexnow] Dry run payload:');
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (res.status === 200 || res.status === 202) {
      console.log(
        `[ping-indexnow] OK (HTTP ${res.status}): Submitted ${urlList.length} canonical URLs for ${host} to IndexNow.`
      );
      return;
    }

    const body = await res.text().catch(() => '');
    console.error(
      `[ping-indexnow] IndexNow returned HTTP ${res.status}: ${body.slice(0, 300)}`
    );
    process.exit(1);
  } catch (error) {
    console.error(
      `[ping-indexnow] Network error submitting to IndexNow: ${error.message || error}`
    );
    process.exit(1);
  } finally {
    clearTimeout(timeout);
  }
}

run();
