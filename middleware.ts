import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const USER_ROUTES = ['/profile', '/cart', '/wishlist', '/checkout', '/orders']
const ADMIN_ROUTES = ['/admin']
const AUTH_ROUTES = ['/login', '/register']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // The ASP.NET backend sets 'refresh_token' (httpOnly) and 'user_role' (readable)
  // alongside each other — middleware uses these as lightweight session signals.
  const hasSession = request.cookies.has('refresh_token')
  const userRole = request.cookies.get('user_role')?.value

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
