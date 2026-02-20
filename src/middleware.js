import { NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { createMiddlewareClient } from '@/lib/supabase/middleware'
import { locales, defaultLocale } from '@/i18n/request'

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
})

const PUBLIC_PATHS = ['/login']

export async function middleware(request) {
  const { pathname } = request.nextUrl

  // Strip locale from pathname for matching
  const pathnameWithoutLocale = locales.reduce(
    (path, locale) => path.replace(new RegExp(`^/${locale}`), '') || '/',
    pathname
  )

  const isPublic = PUBLIC_PATHS.some(
    (p) => pathnameWithoutLocale === p || pathnameWithoutLocale.startsWith(`${p}/`)
  )

  const intlResponse = intlMiddleware(request)

  const response = intlResponse || NextResponse.next()

  const supabase = createMiddlewareClient(request, response)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user && !isPublic) {
    const locale = locales.find((l) => pathname.startsWith(`/${l}`)) || defaultLocale
    const loginUrl = new URL(`/${locale}/login`, request.url)
    return NextResponse.redirect(loginUrl)
  }

  if (user && pathnameWithoutLocale === '/login') {
    const locale = locales.find((l) => pathname.startsWith(`/${l}`)) || defaultLocale
    return NextResponse.redirect(new URL(`/${locale}`, request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
