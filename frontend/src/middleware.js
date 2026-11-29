import { NextResponse } from 'next/server';

const locales = ['rw', 'en'];
const defaultLocale = 'rw';

// Sends visitors from "/library" to "/rw/library" (or "/en/library").
// Uses the language they picked before (cookie), then their browser language.
export function middleware(request) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return NextResponse.next();

  const saved = request.cookies.get('NEXT_LOCALE')?.value;
  const browser = (request.headers.get('accept-language') || '').toLowerCase();
  let locale = defaultLocale;
  if (locales.includes(saved)) locale = saved;
  else if (browser.startsWith('en')) locale = 'en';

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!api|uploads|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'],
};
