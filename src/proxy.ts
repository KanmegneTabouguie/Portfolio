import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { defaultLocale, locales } from '@/i18n-config';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (!pathnameHasLocale) {
    request.nextUrl.pathname = `/${defaultLocale}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  // Forward the active locale so the root layout (which owns <html>) can set
  // <html lang> correctly per page - otherwise /fr and /de wrongly inherit "en".
  const locale =
    locales.find((l) => pathname.startsWith(`/${l}/`) || pathname === `/${l}`) ??
    defaultLocale;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-locale', locale);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  // Exclude API routes, Next.js internals, static assets, and metadata routes
  // (manifest.webmanifest, robots.txt, sitemap.xml) so they are not
  // redirected into the /[lang] prefix and returned as 404. API routes live at
  // /api/* (not under /[lang]), so they must never be locale-prefixed.
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|webmanifest)$).*)',
  ],
};
