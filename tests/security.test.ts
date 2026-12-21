import fs from 'node:fs';
import path from 'node:path';
import { SignJWT } from 'jose';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  signAdminToken,
  verifyAdminPassword,
  verifyAdminToken,
} from '@/lib/auth';
import { resetRateLimitStore } from '@/lib/rate-limit';
import { escapeHtml, escapeTelegramHtml, isVipEmail } from '@/lib/sanitize';
import { isConfiguredImageUrl, isSafeHttpUrl } from '@/lib/url';
import { getSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase';
import { POST as loginPost } from '@/app/api/auth/login/route';
import {
  GET as leadsGet,
  PATCH as leadsPatch,
  DELETE as leadsDelete,
} from '@/app/api/admin/leads/route';
import { POST as leadNotesPost } from '@/app/api/admin/leads/notes/route';
import {
  GET as destinationsGet,
  POST as destinationsPost,
} from '@/app/api/admin/content/destinations/route';
import {
  GET as partnersGet,
  POST as partnersPost,
} from '@/app/api/admin/content/partners/route';
import {
  POST as contactPost,
  buildAdminEmailHtml,
  buildUserConfirmationEmail,
} from '@/app/api/contact/route';
import { proxy } from '@/proxy';

const TEST_JWT_SECRET =
  'test_super_secure_jwt_secret_minimum_32_characters_long_12345';
const TEST_ADMIN_PASSWORD = 'SalamTestAdminPassword!2026';

describe('P0-1 & P0-2: Admin Auth, JWT & Defense-in-Depth', () => {
  beforeEach(() => {
    resetRateLimitStore();
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    process.env.ADMIN_PASSWORD = TEST_ADMIN_PASSWORD;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.RESEND_API_KEY;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
  });

  afterEach(() => {
    resetRateLimitStore();
  });

  it('fails closed (503) when ADMIN_PASSWORD or JWT_SECRET is unset and never sets admin_token', async () => {
    delete process.env.ADMIN_PASSWORD;

    const req = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.1' },
      body: JSON.stringify({}),
    });

    const res = await loginPost(req);
    expect(res.status).toBe(503);
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('rejects empty body {} and empty password "" with 400 and never sets admin_token', async () => {
    for (const payload of [{}, { password: '' }, { password: 12345 }]) {
      const req = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': `10.0.0.${Math.floor(Math.random() * 200) + 10}`,
        },
        body: JSON.stringify(payload),
      });

      const res = await loginPost(req);
      expect(res.status).toBe(400);
      expect(res.headers.get('set-cookie')).toBeNull();
    }
  });

  it('rejects forged JWT signed with legacy default_secret_for_development_only across auth, API, and proxy', async () => {
    const forgedToken = await new SignJWT({ role: 'admin' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode('default_secret_for_development_only'));

    expect(await verifyAdminToken(forgedToken)).toBe(false);

    const cookieHeader = `${ADMIN_COOKIE_NAME}=${forgedToken}`;
    const apiEndpoints = [
      () =>
        leadsGet(
          new Request('http://localhost:3000/api/admin/leads', {
            headers: { cookie: cookieHeader },
          })
        ),
      () =>
        leadsPatch(
          new Request('http://localhost:3000/api/admin/leads', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              cookie: cookieHeader,
            },
            body: JSON.stringify({
              id: '00000000-0000-4000-8000-000000000000',
              status: 'contacted',
            }),
          })
        ),
      () =>
        leadsDelete(
          new Request(
            'http://localhost:3000/api/admin/leads?id=00000000-0000-4000-8000-000000000000',
            {
              method: 'DELETE',
              headers: { cookie: cookieHeader },
            }
          )
        ),
      () =>
        leadNotesPost(
          new Request('http://localhost:3000/api/admin/leads/notes', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              cookie: cookieHeader,
            },
            body: JSON.stringify({
              id: '00000000-0000-4000-8000-000000000000',
              text: 'Injected note',
            }),
          })
        ),
      () =>
        destinationsGet(
          new Request('http://localhost:3000/api/admin/content/destinations', {
            headers: { cookie: cookieHeader },
          })
        ),
      () =>
        partnersGet(
          new Request('http://localhost:3000/api/admin/content/partners', {
            headers: { cookie: cookieHeader },
          })
        ),
    ];

    for (const invoke of apiEndpoints) {
      const res = await invoke();
      expect(res.status).toBe(401);
    }

    const proxyReq = new NextRequest('http://localhost:3000/en/admin', {
      headers: { cookie: cookieHeader },
    });
    const proxyRes = await proxy(proxyReq);
    expect(proxyRes.status).toBe(307);
    expect(proxyRes.headers.get('location')).toContain('/en/admin/login');
  });

  it('redirects unauthenticated /admin and /ru/admin/leads to localized login via proxy', async () => {
    const bareRes = await proxy(new NextRequest('http://localhost:3000/admin'));
    expect(bareRes.status).toBe(307);
    expect(bareRes.headers.get('location')).toContain('/en/admin/login');

    const ruRes = await proxy(
      new NextRequest('http://localhost:3000/ru/admin/leads')
    );
    expect(ruRes.status).toBe(307);
    expect(ruRes.headers.get('location')).toContain('/ru/admin/login');
  });

  it('enforces IP brute-force rate limiting (6th login attempt returns 429 with Retry-After)', async () => {
    const attackerIp = '203.0.113.42';

    for (let i = 0; i < 5; i++) {
      const req = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': attackerIp,
        },
        body: JSON.stringify({ password: 'wrong-password' }),
      });
      const res = await loginPost(req);
      expect(res.status).toBe(401);
    }

    const blockedReq = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': attackerIp,
      },
      body: JSON.stringify({ password: TEST_ADMIN_PASSWORD }),
    });
    const blockedRes = await loginPost(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(Number(blockedRes.headers.get('retry-after'))).toBeGreaterThan(0);
  });

  it('issues a valid HttpOnly admin_token cookie on valid password verification', async () => {
    expect(verifyAdminPassword(TEST_ADMIN_PASSWORD)).toBe(true);
    expect(verifyAdminPassword('wrong')).toBe(false);
    expect(verifyAdminPassword('')).toBe(false);
    expect(verifyAdminPassword(undefined)).toBe(false);

    const req = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.7',
      },
      body: JSON.stringify({ password: TEST_ADMIN_PASSWORD }),
    });
    const res = await loginPost(req);
    expect(res.status).toBe(200);
    const setCookie = res.headers.get('set-cookie') ?? '';
    expect(setCookie).toContain(`${ADMIN_COOKIE_NAME}=`);
    expect(setCookie.toLowerCase()).toContain('httponly');
  });
});

describe('P0-6: Safe URL & CMS Image Validation', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    process.env.ADMIN_PASSWORD = TEST_ADMIN_PASSWORD;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });

  it('blocks javascript:, data:, http:, and protocol-relative URLs', () => {
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('http://example.com')).toBe(false);
    expect(isSafeHttpUrl('//evil.com/x.png', { allowRelative: true })).toBe(false);
    expect(isSafeHttpUrl('https://www.harvard.edu')).toBe(true);
    expect(isSafeHttpUrl('/destinations/korea-v2.jpg', { allowRelative: true })).toBe(true);
  });

  it('guards next/image against unconfigured external hosts', () => {
    expect(isConfiguredImageUrl('/destinations/korea-v2.jpg')).toBe(true);
    expect(
      isConfiguredImageUrl('https://xyzabc.supabase.co/storage/v1/object/public/cms/a.webp')
    ).toBe(true);
    expect(isConfiguredImageUrl('https://unconfigured-random-host.example/a.png')).toBe(false);
    expect(isConfiguredImageUrl('')).toBe(false);
    expect(isConfiguredImageUrl(null)).toBe(false);
  });

  it('rejects javascript: website_url on POST /api/admin/content/partners with 400', async () => {
    const token = await signAdminToken();
    const req = new Request('http://localhost:3000/api/admin/content/partners', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        cookie: `${ADMIN_COOKIE_NAME}=${token}`,
      },
      body: JSON.stringify({
        name: 'Malicious University',
        logo_url: '',
        website_url: 'javascript:alert(1)',
      }),
    });

    const res = await partnersPost(req);
    expect(res.status).toBe(400);
  });

  it('rejects data: image_url on POST /api/admin/content/destinations with 400', async () => {
    const token = await signAdminToken();
    const req = new Request(
      'http://localhost:3000/api/admin/content/destinations',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          cookie: `${ADMIN_COOKIE_NAME}=${token}`,
        },
        body: JSON.stringify({
          name: 'Test Country',
          description: 'Test',
          image_url: 'data:image/svg+xml,<svg onload=alert(1)>',
        }),
      }
    );

    const res = await destinationsPost(req);
    expect(res.status).toBe(400);
  });
});

describe('P0-7: /api/contact Validation, XSS Escaping & Rate Limiting', () => {
  beforeEach(() => {
    resetRateLimitStore();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.RESEND_API_KEY;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
  });

  it('escapes HTML & XSS payloads completely in admin and user email templates', () => {
    const xssPayload = '<script>alert("xss")</script><img src=x onerror=alert(1)>';
    const adminHtml = buildAdminEmailHtml({
      name: xssPayload,
      email: 'attacker@example.com',
      subject: '<b>Injected</b>',
      message: xssPayload,
      ipAddress: '1.2.3.4',
      referrer: 'https://evil.test/?q=<script>',
      userAgent: 'Mozilla <script>',
    });

    expect(adminHtml).not.toContain('<script>');
    expect(adminHtml).not.toContain('<img src=x');
    expect(adminHtml).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');

    const userEmail = buildUserConfirmationEmail({
      name: '<script>alert(1)</script>',
      locale: 'tg',
    });
    expect(userEmail.html).not.toContain('<script>');
    expect(userEmail.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(userEmail.html).toContain('Ба сомонаи мо гузаред');
    expect(userEmail.html).not.toContain('Empowering global leaders');
    expect(userEmail.html).not.toMatch(/\bMoU\b|\bMOU\b/);

    expect(escapeHtml(`<&>"'`)).toBe('&lt;&amp;&gt;&quot;&#39;');
    expect(escapeTelegramHtml('<b>hello & bye</b>')).toBe(
      '&lt;b&gt;hello &amp; bye&lt;/b&gt;'
    );
  });

  it('rejects malformed and oversized payloads with 400', async () => {
    const invalidPayloads = [
      { name: '', email: 'user@example.com', message: 'Hello' },
      { name: 'Ali', email: 'not-an-email', message: 'Hello' },
      { name: 'Ali', email: 'user@example.com', message: '' },
      { name: 'Ali', email: 'user@example.com', message: 'a'.repeat(5001) },
    ];

    for (let i = 0; i < invalidPayloads.length; i++) {
      const req = new Request('http://localhost:3000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': `198.51.100.${50 + i}`,
        },
        body: JSON.stringify(invalidPayloads[i]),
      });
      const res = await contactPost(req);
      expect(res.status).toBe(400);
    }
  });

  it('fails closed with 503 when neither Supabase nor Resend is configured (no silent 200) and enforces 429 rate limit', async () => {
    const ip = '203.0.113.99';

    for (let i = 0; i < 5; i++) {
      const req = new Request('http://localhost:3000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': ip,
        },
        body: JSON.stringify({
          name: '<script>alert(1)</script>',
          email: 'student@example.com',
          subject: 'Study in Korea',
          message: 'Interested in Seoul scholarships',
          locale: 'tg',
        }),
      });
      const res = await contactPost(req);
      expect(res.status).toBe(503);
      const body = (await res.json()) as Record<string, unknown>;
      expect(typeof body.error).toBe('string');
      expect('adminResult' in body).toBe(false);
      expect('userResult' in body).toBe(false);
    }

    const sixthReq = new Request('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': ip,
      },
      body: JSON.stringify({
        name: 'Student',
        email: 'student@example.com',
        message: '6th rapid message',
      }),
    });
    const sixthRes = await contactPost(sixthReq);
    expect(sixthRes.status).toBe(429);
    expect(Number(sixthRes.headers.get('retry-after'))).toBeGreaterThan(0);
  });

  it('validates lead UUID on authenticated DELETE /api/admin/leads', async () => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    const token = await signAdminToken();

    const badReq = new Request(
      'http://localhost:3000/api/admin/leads?id=not-a-uuid',
      {
        method: 'DELETE',
        headers: { cookie: `${ADMIN_COOKIE_NAME}=${token}` },
      }
    );
    expect((await leadsDelete(badReq)).status).toBe(400);

    const noDbReq = new Request(
      'http://localhost:3000/api/admin/leads?id=00000000-0000-4000-8000-000000000000',
      {
        method: 'DELETE',
        headers: { cookie: `${ADMIN_COOKIE_NAME}=${token}` },
      }
    );
    expect((await leadsDelete(noDbReq)).status).toBe(503);
  });

  it('identifies institutional VIP emails accurately without false-positive substring bugs', () => {
    expect(isVipEmail('admissions@stanford.edu')).toBe(true);
    expect(isVipEmail('partnerships@seoul-university.kr')).toBe(true);
    expect(isVipEmail('dean@ox.ac.uk')).toBe(true);
    expect(isVipEmail('badminton.fan@gmail.com')).toBe(false);
    expect(isVipEmail('student@gmail.com')).toBe(false);
  });
});

describe('Static Security Invariants (Repo-wide)', () => {
  it('contains zero occurrences of legacy default_secret_for_development_only in src/', () => {
    const srcRoot = path.resolve(process.cwd(), 'src');
    const walk = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
      });

    const matches = walk(srcRoot).filter((file) =>
      fs.readFileSync(file, 'utf8').includes('default_secret_for_development_only')
    );
    expect(matches).toEqual([]);
  });

  it('ensures every CREATE POLICY in supabase/migrations/ declares explicit TO role and blocks anon CRM access', () => {
    const sqlPath = path.resolve(
      process.cwd(),
      'supabase/migrations/001_initial_schema.sql'
    );
    const sql = fs.readFileSync(sqlPath, 'utf8');
    const policyStatements = sql.match(/CREATE POLICY[\s\S]*?;/gi) ?? [];

    expect(policyStatements.length).toBeGreaterThanOrEqual(5);
    for (const stmt of policyStatements) {
      expect(stmt).toMatch(/\bTO\s+(service_role|anon|authenticated)/i);
      if (/ON\s+public\.leads\b/i.test(stmt)) {
        expect(stmt).toMatch(/\bTO\s+service_role\b/i);
        expect(stmt).not.toMatch(/\banon\b/i);
      }
      if (/FOR\s+(ALL|INSERT|UPDATE|DELETE)\b/i.test(stmt)) {
        expect(stmt).toMatch(/\bTO\s+service_role\b/i);
      }
    }
  });

  it('contains zero human-facing MoU/MOU jargon in messages/{en,ru,tg}.json and public/llms.txt', () => {
    for (const relPath of [
      'messages/en.json',
      'messages/ru.json',
      'messages/tg.json',
      'public/llms.txt',
    ]) {
      const content = fs.readFileSync(
        path.resolve(process.cwd(), relPath),
        'utf8'
      );
      expect(content, `${relPath} contains forbidden MoU/MOU copy`).not.toMatch(
        /\bMoU\b|\bMOU\b/
      );
    }
  });

  it('rejects non-ASCII or placeholder Supabase service keys so undici never throws ByteString 500s', () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    try {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example-project.supabase.co';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'Калиди_сервиси_supabase_placeholder';
      expect(isSupabaseAdminConfigured()).toBe(false);
      expect(getSupabaseAdmin()).toBeNull();

      process.env.SUPABASE_SERVICE_ROLE_KEY = 'short';
      expect(isSupabaseAdminConfigured()).toBe(false);

      process.env.SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.valid_ascii_key';
      expect(isSupabaseAdminConfigured()).toBe(true);
    } finally {
      if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
      else process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
    }
  });
});
