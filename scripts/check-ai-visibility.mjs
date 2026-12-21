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

async function fetchAsBot(baseUrl, route, bot) {
  const res = await fetch(`${baseUrl}${route}`, {
    redirect: 'manual',
    headers: {
      'User-Agent': bot.ua,
      Accept: 'text/html,application/json,text/plain,application/xml,*/*',
    },
  });
  const body = await res.text();
  return { status: res.status, headers: res.headers, body };
}

function loadLocaleMessages(locale) {
  const filePath = path.resolve(process.cwd(), 'messages', `${locale}.json`);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

async function verifyServer(baseUrl) {
  // 1. Verify all core endpoints return HTTP 200 across all 4 AI/Search bot User-Agents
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

  // Also check localized subpages under OAI-SearchBot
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

  // 2. Verify /robots.txt allows all 30 global AI/search bots and protects /admin & /api/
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

  // 3. Verify /sitemap.xml includes all 12 canonical routes & x-default alternates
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

  // 4. Verify AI Discovery Trio (/llms.txt, /llms-full.txt, /.well-known/brand-facts.json)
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
      llmsFullTxt.includes('Disambiguation'),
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
  let brandFacts;
  try {
    brandFacts = JSON.parse(brandFactsRaw);
  } catch (error) {
    throw new Error(
      `[ai-visibility] /.well-known/brand-facts.json is not valid JSON: ${error.message}`
    );
  }
  assert(
    brandFacts?.organization?.name === 'Salam Consulting' &&
      brandFacts?.organization?.foundingDate === '2024-02' &&
      brandFacts?.organization?.founder?.name === 'Abdurahmonbek Akhmedov',
    '/.well-known/brand-facts.json missing canonical organization identity fields'
  );
  assert(
    Array.isArray(brandFacts?.organization?.languages) &&
      ['tg', 'ru', 'en'].every((l) =>
        brandFacts.organization.languages.includes(l)
      ),
    '/.well-known/brand-facts.json must list ["tg", "ru", "en"] languages'
  );
  assert(
    typeof brandFacts?.disambiguation?.summary === 'string' &&
      brandFacts.disambiguation.summary.includes('Dushanbe'),
    '/.well-known/brand-facts.json missing disambiguation statement'
  );

  // 5. Verify IndexNow verification key file
  const indexNowKeyBody = htmlCache.get(`/${INDEXNOW_KEY}.txt`).trim();
  assert(
    indexNowKeyBody === INDEXNOW_KEY,
    `IndexNow key file /${INDEXNOW_KEY}.txt content mismatch`
  );

  // 6. Verify Zero-JS raw HTML extractability, ALL FAQ answers, <head> discovery links, JSON-LD & zero-MoU
  for (const locale of ['en', 'ru', 'tg']) {
    const messages = loadLocaleMessages(locale);
    const homeRoute = `/${locale}`;
    const rawHtml = htmlCache.get(homeRoute);
    const visibleHtml = decodeHtmlEntities(stripScriptsAndStyles(rawHtml));

    // Zero MoU in both raw HTML (case-sensitive for jargon) and visible DOM (case-insensitive)
    assert(
      !/\bMoU\b|\bMOU\b/.test(rawHtml) && !/\bmou\b/i.test(visibleHtml),
      `Found forbidden "MoU" in ${homeRoute}`
    );

    // Headlines & identity present in raw visible HTML without JS
    assert(
      visibleHtml.includes(messages.Hero.title),
      `Missing Hero headline in raw SSR HTML on ${homeRoute}`
    );
    assert(
      visibleHtml.includes('Salam Consulting'),
      `Missing "Salam Consulting" in raw SSR HTML on ${homeRoute}`
    );

    // Head discovery links to /llms.txt, /llms-full.txt, /.well-known/brand-facts.json
    assert(
      rawHtml.includes('/llms.txt') &&
        rawHtml.includes('/llms-full.txt') &&
        rawHtml.includes('/.well-known/brand-facts.json'),
      `Missing AI discovery <link rel="alternate"> tags in <head> on ${homeRoute}`
    );

    // ALL 4 FAQ questions AND ALL 4 FAQ answers rendered directly in visible SSR HTML (no hidden attribute!)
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

    // Valid JSON-LD graph checks on Home
    const blocks = extractJsonLdBlocks(rawHtml, homeRoute);
    const nodes = collectGraphNodes(blocks);
    const orgNode = nodes.find((n) => hasType(n, 'EducationalOrganization'));
    const personNode = nodes.find((n) => hasType(n, 'Person'));
    const faqNode = nodes.find((n) => hasType(n, 'FAQPage'));
    const speakablePageNode = nodes.find(
      (n) => hasType(n, 'WebPage') && n?.speakable?.['@type'] === 'SpeakableSpecification'
    );

    assert(Boolean(orgNode), `Missing Organization JSON-LD on ${homeRoute}`);
    assert(
      Array.isArray(orgNode.sameAs) && orgNode.sameAs.length >= 3,
      `Organization JSON-LD missing sameAs profiles on ${homeRoute}`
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
      Array.isArray(faqNode?.mainEntity) && faqNode.mainEntity.length === 4,
      `FAQPage JSON-LD must have 4 Question entries on ${homeRoute}`
    );
    assert(
      Boolean(speakablePageNode),
      `Missing SpeakableSpecification WebPage JSON-LD on ${homeRoute}`
    );
  }

  // 7. Verify BreadcrumbList, SpeakableSpecification, semantic <table>, and zero-MoU on inner pages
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
    `[ai-visibility] OK: Verified zero-JS raw-HTML extractability, 30-bot robots.txt allowlist, AI Discovery Trio, valid JSON-LD graphs, semantic tables, and zero-MoU across ${AI_BOT_AGENTS.map((b) => b.name).join(', ')}.`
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
