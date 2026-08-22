import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { SESSION_COOKIE, ROLE_COOKIE } from '@/lib/auth/session-cookies'

const USER_ROUTES = ['/profile', '/cart', '/wishlist', '/checkout', '/orders', '/books/my', '/chat']
const ADMIN_ROUTES = ['/admin']
const AUTH_ROUTES = ['/login', '/register']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // The backend returns tokens in the JSON body and sets no cookies, so the
  // client writes these session-signal cookies after login (see
  // lib/auth/session-cookies.ts). This is an optimistic UX gate only — real
  // authorization happens on the API via the Bearer token.
  const hasSession = request.cookies.has(SESSION_COOKIE)
  const userRole = request.cookies.get(ROLE_COOKIE)?.value

  // Already authenticated → keep away from auth pages
  if (AUTH_ROUTES.some((p) => pathname.startsWith(p)) && hasSession) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // Protect user-only routes
  if (USER_ROUTES.some((p) => pathname.startsWith(p))) {
    if (!hasSession) {
      const url = new URL('/login', request.url)
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }
  }

  // Protect admin routes — must be authenticated AND have Admin role
  if (ADMIN_ROUTES.some((p) => pathname.startsWith(p))) {
    if (!hasSession) {
      const url = new URL('/login', request.url)
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }
    if (userRole !== 'Admin') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public/).*)'],
}