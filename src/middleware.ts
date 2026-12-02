import { NextRequest, NextResponse } from 'next/server';

const NON_LOCALIZED_PREFIXES = [
  '/admin',
  '/api',
  '/uploads',
  '/_next',
  '/donate/success',
  '/donate/fail',
  '/donate/cancel',
  '/donate/invoice',
];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (
    pathname === '/sitemap.xml' ||
    pathname === '/robots.txt' ||
    pathname === '/favicon.ico' ||
    pathname === '/icon.png' ||
    pathname === '/apple-icon.png' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  if (NON_LOCALIZED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  if (
    pathname === '/en' ||
    pathname.startsWith('/en/') ||
    pathname === '/bn' ||
    pathname.startsWith('/bn/')
  ) {
    return NextResponse.next();
  }

  const targetUrl = new URL(`/en${pathname === '/' ? '' : pathname}${search}`, request.url);
  return NextResponse.redirect(targetUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|.*\\..*).*)'],
};
