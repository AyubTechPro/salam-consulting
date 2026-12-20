import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';

const intlMiddleware = createMiddleware(routing);

const LOCALE_ADMIN_REGEX = /^\/(en|tg|ru)\/admin(?:\/|$)/;
const LOCALE_ADMIN_LOGIN_REGEX = /^\/(en|tg|ru)\/admin\/login(?:\/|$)/;
const UNPREFIXED_ADMIN_REGEX = /^\/admin(?:\/|$)/;
const UNPREFIXED_ADMIN_LOGIN_REGEX = /^\/admin\/login(?:\/|$)/;

export async function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // Exclude API routes and static files
  if (
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname.startsWith('/_next')
  ) {
    return NextResponse.next();
  }

  const localeMatch = pathname.match(/^\/(en|tg|ru)(?:\/|$)/);
  const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;

  const isAdminRoute =
    LOCALE_ADMIN_REGEX.test(pathname) || UNPREFIXED_ADMIN_REGEX.test(pathname);
  const isLoginRoute =
    LOCALE_ADMIN_LOGIN_REGEX.test(pathname) ||
    UNPREFIXED_ADMIN_LOGIN_REGEX.test(pathname);

  if (isAdminRoute && !isLoginRoute) {
    const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const isValid = await verifyAdminToken(token);

    if (!isValid) {
      const url = req.nextUrl.clone();
      url.pathname = `/${locale}/admin/login`;
      url.search = '';
      return NextResponse.redirect(url);
    }
  }

  // Redirect bare /admin/login to localized login
  if (UNPREFIXED_ADMIN_LOGIN_REGEX.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${routing.defaultLocale}/admin/login`;
    return NextResponse.redirect(url);
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ['/', '/(tg|ru|en)/:path*', '/admin', '/admin/:path*'],
};
