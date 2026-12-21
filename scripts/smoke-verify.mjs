#!/usr/bin/env node
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 3199;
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
      // Server still starting
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for Next.js server at ${baseUrl}`);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`[smoke-verify] ASSERTION FAILED: ${message}`);
  }
}

async function run() {
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = path.resolve(process.cwd(), 'node_modules/.bin/next');

  const server = spawn(nextBin, ['start', '-H', '127.0.0.1', '-p', String(port)], {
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
          : 'smoke_test_jwt_secret_minimum_32_characters_long_012345',
      ADMIN_PASSWORD:
        process.env.ADMIN_PASSWORD || 'SmokeTestAdminPassword!2026',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderrLog = '';
  server.stderr.on('data', (chunk) => {
    stderrLog += chunk.toString();
  });

  try {
    await waitForServer(baseUrl);

    // 1. Public pages, SEO/GEO endpoints, zero-MoU check & security headers
    const publicRoutes = [
      '/en',
      '/ru',
      '/tg',
      '/en/study-abroad',
      '/ru/study-abroad',
      '/tg/study-abroad',
      '/en/partners-brief',
      '/ru/partners-brief',
      '/tg/partners-brief',
      '/en/contact',
      '/ru/contact',
      '/tg/contact',
      '/en/admin/login',
      '/sitemap.xml',
      '/robots.txt',
      '/llms.txt',
    ];

    const noMouRoutes = new Set([
      '/en',
      '/ru',
      '/tg',
      '/en/study-abroad',
      '/ru/study-abroad',
      '/tg/study-abroad',
      '/en/partners-brief',
      '/ru/partners-brief',
      '/tg/partners-brief',
      '/en/contact',
      '/ru/contact',
      '/tg/contact',
      '/llms.txt',
    ]);

    for (const route of publicRoutes) {
      const res = await fetch(`${baseUrl}${route}`, { redirect: 'manual' });
      assert(
        res.status === 200,
        `Expected HTTP 200 on ${route}, got ${res.status}`
      );

      const text = await res.text();

      if (noMouRoutes.has(route)) {
        assert(
          !/\bMoU\b|\bMOU\b/.test(text),
          `Found forbidden MoU/MOU jargon on ${route}`
        );
      }

      if (route === '/en' || route === '/ru' || route === '/tg') {
        assert(
          text.includes('EducationalOrganization') &&
            text.includes('ProfessionalService'),
          `Missing connected Organization/ProfessionalService JSON-LD on ${route}`
        );
        assert(
          text.includes('FAQPage'),
          `Missing FAQPage JSON-LD on ${route}`
        );
        assert(
          text.includes('hrefLang="tg"') || text.includes('hreflang="tg"'),
          `Missing Tajik hreflang alternate on ${route}`
        );
      }

      if (route === '/robots.txt') {
        for (const bot of [
          'OAI-SearchBot',
          'GPTBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'Google-Extended',
        ]) {
          assert(
            text.includes(bot),
            `Missing AI crawler rule for ${bot} in /robots.txt`
          );
        }
        assert(
          text.includes('/admin') && text.includes('/api/'),
          'Missing /admin and /api/ disallow rules in /robots.txt'
        );
      }

      if (route === '/llms.txt') {
        assert(
          text.includes('Salam Consulting') &&
            text.includes('Abdurahmonbek Akhmedov') &&
            text.includes('/en/partners-brief'),
          'Missing canonical entity facts or /partners-brief URL in /llms.txt'
        );
      }

      if (route === '/en') {
        assert(
          Boolean(res.headers.get('content-security-policy')),
          'Missing Content-Security-Policy header on /en'
        );
        assert(
          res.headers.get('x-frame-options') === 'DENY',
          'Missing or weak X-Frame-Options header on /en'
        );
        assert(
          res.headers.get('x-content-type-options') === 'nosniff',
          'Missing X-Content-Type-Options: nosniff on /en'
        );
        assert(
          Boolean(res.headers.get('permissions-policy')),
          'Missing Permissions-Policy header on /en'
        );
        assert(
          !res.headers.get('x-xss-protection'),
          'Deprecated X-XSS-Protection header should not be set'
        );
      }
    }

    // 2. Unauthorized /admin page access MUST redirect to login
    for (const adminPath of ['/en/admin', '/ru/admin/leads', '/admin']) {
      const res = await fetch(`${baseUrl}${adminPath}`, { redirect: 'manual' });
      const location = res.headers.get('location') || '';
      assert(
        res.status === 307 || res.status === 302,
        `Expected redirect (307/302) on unauthenticated ${adminPath}, got ${res.status}`
      );
      assert(
        location.includes('/admin/login'),
        `Expected redirect to /admin/login for ${adminPath}, got "${location}"`
      );
    }

    // 3. Unauthorized /api/admin/** access MUST fail closed with 401
    const adminApiProbes = [
      { method: 'GET', path: '/api/admin/leads' },
      { method: 'PATCH', path: '/api/admin/leads', body: { id: '00000000-0000-4000-8000-000000000000', status: 'contacted' } },
      { method: 'DELETE', path: '/api/admin/leads?id=00000000-0000-4000-8000-000000000000' },
      { method: 'POST', path: '/api/admin/leads/notes', body: { id: '00000000-0000-4000-8000-000000000000', text: 'test' } },
      { method: 'GET', path: '/api/admin/content/destinations' },
      { method: 'GET', path: '/api/admin/content/partners' },
    ];

    for (const probe of adminApiProbes) {
      const res = await fetch(`${baseUrl}${probe.path}`, {
        method: probe.method,
        headers: probe.body ? { 'Content-Type': 'application/json' } : undefined,
        body: probe.body ? JSON.stringify(probe.body) : undefined,
      });
      assert(
        res.status === 401,
        `Expected 401 on unauthenticated ${probe.method} ${probe.path}, got ${res.status}`
      );
    }

    // 4. Empty login body MUST fail closed (400) and never set admin_token
    const emptyLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.11',
      },
      body: JSON.stringify({}),
    });
    assert(
      emptyLoginRes.status === 400,
      `Expected 400 on empty POST /api/auth/login, got ${emptyLoginRes.status}`
    );
    assert(
      !(emptyLoginRes.headers.get('set-cookie') || '').includes('admin_token'),
      'Empty POST /api/auth/login must never issue admin_token cookie'
    );

    // 5. Malformed & oversized /api/contact payloads MUST fail closed (400)
    const malformedContactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.21',
      },
      body: JSON.stringify({
        name: '<script>alert(1)</script>',
        email: 'not-valid-email',
        message: 'x'.repeat(5005),
      }),
    });
    assert(
      malformedContactRes.status === 400,
      `Expected 400 on malformed POST /api/contact, got ${malformedContactRes.status}`
    );

    // 6. Valid contact submission without Supabase or Resend MUST fail honestly with 503 (no silent 200)
    const noBackendContactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.22',
      },
      body: JSON.stringify({
        name: '<script>alert(1)</script>',
        email: 'student@example.com',
        subject: 'Study Abroad',
        message: '<img src=x onerror=alert(1)> Interested in Korea',
        locale: 'tg',
      }),
    });
    assert(
      noBackendContactRes.status === 503,
      `Expected 503 on POST /api/contact without Supabase/Resend, got ${noBackendContactRes.status}`
    );
    const noBackendBody = await noBackendContactRes.json();
    assert(
      typeof noBackendBody.error === 'string' && !('adminResult' in noBackendBody),
      `Unexpected POST /api/contact error shape: ${JSON.stringify(noBackendBody)}`
    );

    console.log(
      '[smoke-verify] OK: Live production server passed all route, zero-MoU, security header, auth fail-closed, and honest contact validation checks.'
    );
  } catch (error) {
    if (stderrLog.trim()) {
      console.error('[smoke-verify] Server stderr:\n', stderrLog);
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
