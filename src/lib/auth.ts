import crypto from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';

const SUPPORTED_LOCALES = new Set(['en', 'ru', 'tg']);
const DEFAULT_LOCALE = 'en';

export const ADMIN_COOKIE_NAME = 'admin_token';
const MIN_JWT_SECRET_LENGTH = 32;

export function getJwtSecret(): Uint8Array {
  const raw = process.env.JWT_SECRET?.trim();
  if (!raw || raw.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be configured and at least ${MIN_JWT_SECRET_LENGTH} characters long.`
    );
  }
  return new TextEncoder().encode(raw);
}

export function isAuthConfigured(): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET?.trim();
  return (
    typeof adminPassword === 'string' &&
    adminPassword.length > 0 &&
    typeof jwtSecret === 'string' &&
    jwtSecret.length >= MIN_JWT_SECRET_LENGTH
  );
}

export function verifyAdminPassword(candidate: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (typeof expected !== 'string' || expected.length === 0) {
    return false;
  }
  if (typeof candidate !== 'string' || candidate.length === 0) {
    return false;
  }

  const candidateDigest = crypto
    .createHash('sha256')
    .update(candidate, 'utf8')
    .digest();
  const expectedDigest = crypto
    .createHash('sha256')
    .update(expected, 'utf8')
    .digest();

  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

export async function signAdminToken(): Promise<string> {
  const secret = getJwtSecret();
  return new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secret);
}

export async function verifyAdminToken(
  token: string | undefined | null
): Promise<boolean> {
  if (!token || typeof token !== 'string') {
    return false;
  }

  let secret: Uint8Array;
  try {
    secret = getJwtSecret();
  } catch {
    return false;
  }

  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    });
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

export function extractAdminTokenFromCookieHeader(
  cookieHeader: string | null
): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const name = trimmed.slice(0, eqIndex).trim();
    if (name === ADMIN_COOKIE_NAME) {
      const value = trimmed.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return null;
}

export async function verifyAdminRequest(req: Request): Promise<boolean> {
  const token = extractAdminTokenFromCookieHeader(req.headers.get('cookie'));
  return verifyAdminToken(token);
}

export async function requireAdminSession(locale: string): Promise<void> {
  const safeLocale = SUPPORTED_LOCALES.has(locale) ? locale : DEFAULT_LOCALE;

  const { cookies } = await import('next/headers');
  const { redirect } = await import('next/navigation');

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const valid = await verifyAdminToken(token);

  if (!valid) {
    redirect(`/${safeLocale}/admin/login`);
  }
}
