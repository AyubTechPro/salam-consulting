#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const AI_BOT_AGENTS = [
  {
    name: 'OAI-SearchBot',
    ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
  },
  {
    name: 'Claude-SearchBot',
    ua: 'Claude-SearchBot/1.0; +https://www.anthropic.com',
  },
  {
    name: 'PerplexityBot',
    ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot',
  },
  {
    name: 'Googlebot',
    ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  },
];

const REQUIRED_ROBOTS_BOTS = [
  'Googlebot',
  'Bingbot',
  'YandexBot',
  'Yeti',
  'Applebot',
  'DuckAssistBot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Google-CloudVertexBot',
  'Google-Agent',
  'Applebot-Extended',
  'Meta-WebIndexer',
  'Meta-ExternalAgent',
  'Meta-ExternalFetcher',
  'GrokBot',
  'xAI-SearchBot',
  'MistralAI-Index',
  'MistralAI-User',
  'Amazonbot',
  'Amzn-SearchBot',
  'DeepSeekBot',
  'Qwenbot',
  'Kimi-SearchBot',
];

const INDEXNOW_KEY = (
  process.env.INDEXNOW_KEY || 'b7f4c9a2e1d84360a5f29c8e14b6d307'
).trim();

function assert(condition, message) {
  if (!condition) {
    throw new Error(`[ai-visibility] ASSERTION FAILED: ${message}`);
  }
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 3299;
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
}

async function waitForServer(baseUrl, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/en`, { redirect: 'manual' });
      if (res.status > 0) return;
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for Next.js server at ${baseUrl}`);
}

function stripScriptsAndStyles(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function parsePngDimensions(buffer, route) {
  const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert(
    buffer.length >= 24 && buffer.subarray(0, 8).equals(PNG_SIG),
    `${route} is not a valid PNG binary`
  );
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { width, height };
}

function extractJsonLdBlocks(html, route) {
  const regex =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const blocks = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    try {
      blocks.push(JSON.parse(match[1]));
    } catch (error) {
      throw new Error(
        `[ai-visibility] Invalid JSON-LD block on ${route}: ${error.message}`
      );
    }
  }
  return blocks;
}

function collectGraphNodes(blocks) {
  const nodes = [];
  for (const block of blocks) {
    if (Array.isArray(block['@graph'])) {
      nodes.push(...block['@graph']);
    } else {
      nodes.push(block);
    }
  }
  return nodes;
}

function hasType(node, typeName) {
  const t = node?.['@type'];
  if (Array.isArray(t)) return t.includes(typeName);
  return t === typeName;
}

async function fetchAsBot(baseUrl, route, bot, binary = false) {
  const res = await fetch(`${baseUrl}${route}`, {
    redirect: 'manual',
    headers: {
      'User-Agent': bot.ua,
      Accept: binary
        ? 'image/*,*/*'
        : 'text/html,application/json,text/plain,application/xml,*/*',
    },
  });
  if (binary) {
    const buffer = Buffer.from(await res.arrayBuffer());
    return { status: res.status, headers: res.headers, buffer };
  }
  const body = await res.text();
  return { status: res.status, headers: res.headers, body };
}

function loadLocaleMessages(locale) {
  const filePath = path.resolve(process.cwd(), 'messages', `${locale}.json`);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

async function verifyServer(baseUrl) {
  // 1. Verify square brand icons & manifest across all 4 bots
  const binaryIconChecks = [
    { route: '/icon.png', kind: 'png', expectedSize: 192 },
    { route: '/apple-icon.png', kind: 'png', expectedSize: 180 },
    { route: '/logo/salam-square-512.png', kind: 'png', expectedSize: 512 },
    { route: '/favicon.ico', kind: 'ico' },
  ];

  for (const bot of AI_BOT_AGENTS) {
    for (const icon of binaryIconChecks) {
      const res = await fetchAsBot(baseUrl, icon.route, bot, true);
      assert(
        res.status === 200,
        `Expected HTTP 200 on ${icon.route} for ${bot.name}, got ${res.status}`
      );
      if (bot === AI_BOT_AGENTS[0]) {
        if (icon.kind === 'png') {
          const { width, height } = parsePngDimensions(res.buffer, icon.route);
          assert(
            width === height && width >= 180 && width === icon.expectedSize,
            `Expected ${icon.route} to be square ${icon.expectedSize}x${icon.expectedSize} PNG (>=180px), got ${width}x${height}`
          );
        } else if (icon.kind === 'ico') {
          assert(
            res.buffer.length > 100 &&
              res.buffer.readUInt16LE(0) === 0 &&
              res.buffer.readUInt16LE(2) === 1 &&
              res.buffer.readUInt16LE(4) >= 3,
            `/favicon.ico must be a valid multi-size ICO (>=3 sizes)`
          );
        }
      }
    }
  }

  // Verify vector icon.svg and site.webmanifest
  const iconSvgRes = await fetchAsBot(baseUrl, '/icon.svg', AI_BOT_AGENTS[3]);
  assert(
    iconSvgRes.status === 200 &&
      iconSvgRes.body.includes('<svg') &&
      iconSvgRes.body.includes('#0B489A'),
    'Expected /icon.svg to return HTTP 200 with valid #0B489A SVG vector emblem'
  );

  const manifestRes = await fetchAsBot(
    baseUrl,
    '/site.webmanifest',
    AI_BOT_AGENTS[3]
  );
  assert(
    manifestRes.status === 200,
    `Expected HTTP 200 on /site.webmanifest, got ${manifestRes.status}`
  );
  const manifest = JSON.parse(manifestRes.body);
  const manifestSizes = (manifest.icons || []).map((i) => i.sizes);
  assert(
    manifestSizes.includes('192x192') && manifestSizes.includes('512x512'),
    '/site.webmanifest must include 192x192 and 512x512 square icons'
  );

  // 2. Verify all core text/HTML/discovery endpoints return HTTP 200 across all 4 AI/Search bots
  const multiBotEndpoints = [
    '/en',
    '/ru',
    '/tg',
    '/en/study-abroad',
    '/en/partners-brief',
    '/en/contact',
    '/llms.txt',
    '/llms-full.txt',
    '/.well-known/brand-facts.json',
    '/robots.txt',
    '/sitemap.xml',
    `/${INDEXNOW_KEY}.txt`,
  ];

  const htmlCache = new Map();

  for (const bot of AI_BOT_AGENTS) {
    for (const route of multiBotEndpoints) {
      const result = await fetchAsBot(baseUrl, route, bot);
      assert(
        result.status === 200,
        `Expected HTTP 200 on ${route} for ${bot.name}, got ${result.status}`
      );
      if (!htmlCache.has(route)) {
        htmlCache.set(route, result.body);
      }
    }
  }

  const extraLocalizedRoutes = [
    '/ru/study-abroad',
    '/tg/study-abroad',
    '/ru/partners-brief',
    '/tg/partners-brief',
    '/ru/contact',
    '/tg/contact',
  ];
  for (const route of extraLocalizedRoutes) {
    const result = await fetchAsBot(baseUrl, route, AI_BOT_AGENTS[0]);
    assert(
      result.status === 200,
      `Expected HTTP 200 on ${route} for ${AI_BOT_AGENTS[0].name}, got ${result.status}`
    );
    htmlCache.set(route, result.body);
  }

  // 3. Verify /robots.txt allows all 30 global AI/search bots and protects /admin & /api/
  const robotsTxt = htmlCache.get('/robots.txt');
  for (const bot of REQUIRED_ROBOTS_BOTS) {
    assert(
      robotsTxt.includes(`User-Agent: ${bot}`) ||
        robotsTxt.includes(`User-agent: ${bot}`),
      `Missing explicit allowlist entry for ${bot} in /robots.txt`
    );
  }
  assert(
    robotsTxt.includes('Disallow: /api/') &&
      robotsTxt.includes('Disallow: /admin'),
    'Missing /api/ and /admin disallow rules in /robots.txt'
  );
  assert(
    robotsTxt.includes('/sitemap.xml'),
    'Missing sitemap reference in /robots.txt'
  );

  // 4. Verify /sitemap.xml includes all 12 canonical routes & x-default alternates
  const sitemapXml = htmlCache.get('/sitemap.xml');
  for (const loc of ['en', 'ru', 'tg']) {
    for (const sub of ['', '/study-abroad', '/partners-brief', '/contact']) {
      assert(
        sitemapXml.includes(`/${loc}${sub}</loc>`),
        `Missing /${loc}${sub} in /sitemap.xml`
      );
    }
  }
  assert(
    sitemapXml.includes('hreflang="x-default"'),
    'Missing x-default hreflang in /sitemap.xml'
  );

  // 5. Verify AI Discovery Trio (/llms.txt, /llms-full.txt, /.well-known/brand-facts.json)
  const llmsTxt = htmlCache.get('/llms.txt');
  assert(
    llmsTxt.includes('Salam Consulting') &&
      llmsTxt.includes('Abdurahmonbek Akhmedov') &&
      llmsTxt.includes('/llms-full.txt') &&
      llmsTxt.includes('/.well-known/brand-facts.json') &&
      llmsTxt.includes('/en/partners-brief') &&
      llmsTxt.includes('/en/study-abroad'),
    '/llms.txt is missing required canonical links or company facts'
  );
  assert(!/\bmou\b/i.test(llmsTxt), 'Found forbidden "MoU" term in /llms.txt');

  const llmsFullTxt = htmlCache.get('/llms-full.txt');
  const llmsFullWordCount = llmsFullTxt.trim().split(/\s+/).length;
  assert(
    llmsFullWordCount > 400 && llmsFullWordCount < 4000,
    `/llms-full.txt word count (${llmsFullWordCount}) must be between 400 and 4,000 words`
  );
  assert(
    llmsFullTxt.includes('Kangwon National University') &&
      llmsFullTxt.includes("Busan Women's University") &&
      llmsFullTxt.includes('Abdurahmonbek Akhmedov') &&
      llmsFullTxt.includes('Rudaki Avenue 53') &&
      llmsFullTxt.includes('salam-consulting.com'),
    '/llms-full.txt is missing required verified facts or disambiguation'
  );
  assert(
    !/\bmou\b/i.test(llmsFullTxt),
    'Found forbidden "MoU" term in /llms-full.txt'
  );

  const brandFactsRaw = htmlCache.get('/.well-known/brand-facts.json');
  assert(
    !/\bmou\b/i.test(brandFactsRaw),
    'Found forbidden "MoU" term in /.well-known/brand-facts.json'
  );
  const brandFacts = JSON.parse(brandFactsRaw);
  assert(
    brandFacts?.organization?.name === 'Salam Consulting' &&
      brandFacts?.organization?.foundingDate === '2024-02' &&
      brandFacts?.organization?.founder?.name === 'Abdurahmonbek Akhmedov' &&
      brandFacts?.organization?.logo?.width === 512 &&
      brandFacts?.organization?.logo?.url?.endsWith('/logo/salam-square-512.png'),
    '/.well-known/brand-facts.json missing canonical organization identity or 512x512 logo fields'
  );
  assert(
    Array.isArray(brandFacts?.organization?.languages) &&
      ['tg', 'ru', 'en'].every((l) =>
        brandFacts.organization.languages.includes(l)
      ),
    '/.well-known/brand-facts.json must list ["tg", "ru", "en"] languages'
  );
  assert(
    typeof brandFacts?.disambiguation?.notAffiliatedWith === 'string' &&
      brandFacts.disambiguation.notAffiliatedWith.includes('salam-consulting.com') &&
      brandFacts.disambiguation.notAffiliatedWith.includes('@salamconsulting_'),
    '/.well-known/brand-facts.json missing explicit disambiguation against salam-consulting.com / @salamconsulting_'
  );

  // 6. Verify IndexNow verification key file
  const indexNowKeyBody = htmlCache.get(`/${INDEXNOW_KEY}.txt`).trim();
  assert(
    indexNowKeyBody === INDEXNOW_KEY,
    `IndexNow key file /${INDEXNOW_KEY}.txt content mismatch`
  );

  // 7. Verify Zero-JS raw HTML extractability, ALL FAQ answers, <head> links, JSON-LD & zero-MoU
  for (const locale of ['en', 'ru', 'tg']) {
    const messages = loadLocaleMessages(locale);
    const homeRoute = `/${locale}`;
    const rawHtml = htmlCache.get(homeRoute);
    const visibleHtml = decodeHtmlEntities(stripScriptsAndStyles(rawHtml));

    assert(
      !/\bMoU\b|\bMOU\b/.test(rawHtml) && !/\bmou\b/i.test(visibleHtml),
      `Found forbidden "MoU" in ${homeRoute}`
    );

    assert(
      visibleHtml.includes(messages.Hero.title),
      `Missing Hero headline in raw SSR HTML on ${homeRoute}`
    );
    assert(
      visibleHtml.includes('Salam Consulting'),
      `Missing "Salam Consulting" in raw SSR HTML on ${homeRoute}`
    );

    assert(
      rawHtml.includes('/llms.txt') &&
        rawHtml.includes('/llms-full.txt') &&
        rawHtml.includes('/.well-known/brand-facts.json') &&
        rawHtml.includes('/site.webmanifest'),
      `Missing AI discovery or webmanifest links in <head> on ${homeRoute}`
    );

    for (const key of ['q1', 'q2', 'q3', 'q4']) {
      const q = messages.Faq.items[key].question;
      const a = messages.Faq.items[key].answer;
      assert(
        visibleHtml.includes(q),
        `Missing FAQ question ${key} in zero-JS visible HTML on ${homeRoute}`
      );
      assert(
        visibleHtml.includes(a),
        `Missing FAQ answer ${key} in zero-JS visible HTML on ${homeRoute}`
      );
      const panelTagMatch = rawHtml.match(
        new RegExp(`<div[^>]*id=["']faq-panel-${key}["'][^>]*>`, 'i')
      );
      assert(
        panelTagMatch && !/\bhidden\b/i.test(panelTagMatch[0]),
        `FAQ panel ${key} on ${homeRoute} must NOT use HTML hidden attribute`
      );
    }

    const blocks = extractJsonLdBlocks(rawHtml, homeRoute);
    const nodes = collectGraphNodes(blocks);
    const orgNode = nodes.find((n) => hasType(n, 'Organization'));
    const personNode = nodes.find((n) => hasType(n, 'Person'));
    const websiteNode = nodes.find((n) => hasType(n, 'WebSite'));
    const navNodes = nodes.filter((n) => hasType(n, 'SiteNavigationElement'));
    const faqNode = nodes.find((n) => hasType(n, 'FAQPage'));
    const speakablePageNode = nodes.find(
      (n) =>
        hasType(n, 'WebPage') &&
        n?.speakable?.['@type'] === 'SpeakableSpecification'
    );

    assert(Boolean(orgNode), `Missing Organization JSON-LD on ${homeRoute}`);
    assert(
      orgNode?.logo?.url?.endsWith('/logo/salam-square-512.png') &&
        orgNode?.logo?.width === 512 &&
        orgNode?.logo?.height === 512,
      `Organization.logo must be 512x512 /logo/salam-square-512.png on ${homeRoute}`
    );
    assert(
      Array.isArray(orgNode.sameAs) &&
        orgNode.sameAs.includes('https://www.instagram.com/salamconsultingedu') &&
        orgNode.sameAs.includes('https://t.me/salamconsultingedu'),
      `Organization JSON-LD missing verified sameAs channels on ${homeRoute}`
    );
    assert(
      Array.isArray(orgNode.knowsAbout) && orgNode.knowsAbout.length >= 8,
      `Organization JSON-LD missing expanded knowsAbout topics on ${homeRoute}`
    );
    assert(
      personNode?.name === 'Abdurahmonbek Akhmedov',
      `Missing Founder Person JSON-LD on ${homeRoute}`
    );
    assert(
      Boolean(websiteNode?.url),
      `Missing WebSite JSON-LD on ${homeRoute}`
    );
    assert(
      navNodes.length === 4,
      `Expected 4 SiteNavigationElement nodes for Google Sitelinks on ${homeRoute}, got ${navNodes.length}`
    );
    assert(
      Array.isArray(faqNode?.mainEntity) && faqNode.mainEntity.length === 4,
      `FAQPage JSON-LD must have 4 Question entries on ${homeRoute}`
    );
    assert(
      Boolean(speakablePageNode),
      `Missing SpeakableSpecification WebPage JSON-LD on ${homeRoute}`
    );
  }

  // 8. Verify BreadcrumbList, SpeakableSpecification, semantic <table>, and zero-MoU on inner pages
  const innerChecks = [
    { route: '/en/study-abroad', expectTable: true, expectSpeakable: false },
    { route: '/ru/study-abroad', expectTable: true, expectSpeakable: false },
    { route: '/tg/study-abroad', expectTable: true, expectSpeakable: false },
    { route: '/en/partners-brief', expectTable: true, expectSpeakable: true },
    { route: '/ru/partners-brief', expectTable: true, expectSpeakable: true },
    { route: '/tg/partners-brief', expectTable: true, expectSpeakable: true },
    { route: '/en/contact', expectTable: false, expectSpeakable: false },
    { route: '/ru/contact', expectTable: false, expectSpeakable: false },
    { route: '/tg/contact', expectTable: false, expectSpeakable: false },
  ];

  for (const check of innerChecks) {
    const rawHtml = htmlCache.get(check.route);
    const visibleHtml = decodeHtmlEntities(stripScriptsAndStyles(rawHtml));

    assert(
      !/\bMoU\b|\bMOU\b/.test(rawHtml) && !/\bmou\b/i.test(visibleHtml),
      `Found forbidden "MoU" on ${check.route}`
    );

    if (check.expectTable) {
      assert(
        /<table\b/i.test(visibleHtml) &&
          /<thead\b/i.test(visibleHtml) &&
          /<tbody\b/i.test(visibleHtml),
        `Expected semantic HTML <table> with <thead>/<tbody> in raw SSR HTML on ${check.route}`
      );
    }

    const blocks = extractJsonLdBlocks(rawHtml, check.route);
    const nodes = collectGraphNodes(blocks);
    const breadcrumbNode = nodes.find((n) => hasType(n, 'BreadcrumbList'));
    assert(
      Array.isArray(breadcrumbNode?.itemListElement) &&
        breadcrumbNode.itemListElement.length >= 2,
      `Missing valid BreadcrumbList JSON-LD on ${check.route}`
    );

    if (check.expectSpeakable) {
      const speakableNode = nodes.find(
        (n) =>
          hasType(n, 'WebPage') &&
          n?.speakable?.['@type'] === 'SpeakableSpecification'
      );
      assert(
        Boolean(speakableNode),
        `Missing SpeakableSpecification JSON-LD on ${check.route}`
      );
    }
  }

  console.log(
    `[ai-visibility] OK: Verified square icons (192/180/512/ICO/SVG/manifest), zero-JS raw-HTML extractability, 30-bot robots.txt allowlist, AI Discovery Trio, Sitelinks/Knowledge Graph JSON-LD, semantic tables, and zero-MoU across ${AI_BOT_AGENTS.map((b) => b.name).join(', ')}.`
  );
}

async function run() {
  const externalBaseUrl = process.env.AI_VISIBILITY_BASE_URL?.trim();
  if (externalBaseUrl) {
    await verifyServer(externalBaseUrl.replace(/\/+$/, ''));
    return;
  }

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = path.resolve(process.cwd(), 'node_modules/.bin/next');

  const server = spawn(
    nextBin,
    ['start', '-H', '127.0.0.1', '-p', String(port)],
    {
      env: {
        ...process.env,
        NODE_ENV: 'production',
        NEXT_PUBLIC_SUPABASE_URL: '',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
        SUPABASE_SERVICE_ROLE_KEY: '',
        RESEND_API_KEY: '',
        JWT_SECRET:
          process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32
            ? process.env.JWT_SECRET
            : 'ai_visibility_jwt_secret_minimum_32_characters_long_012345',
        ADMIN_PASSWORD:
          process.env.ADMIN_PASSWORD || 'AiVisibilityAdminPassword!2026',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );

  let stderrLog = '';
  server.stderr.on('data', (chunk) => {
    stderrLog += chunk.toString();
  });

  try {
    await waitForServer(baseUrl);
    await verifyServer(baseUrl);
  } catch (error) {
    if (stderrLog.trim()) {
      console.error('[ai-visibility] Server stderr:\n', stderrLog);
    }
    throw error;
  } finally {
    server.kill('SIGTERM');
  }
}

run().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
