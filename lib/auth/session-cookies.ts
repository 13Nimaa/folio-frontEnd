/**
 * Session-signal cookies for the optimistic route gate in middleware.ts.
 *
 * The backend returns tokens only in the JSON body (no Set-Cookie), so the
 * client writes these lightweight, non-secret markers after a successful
 * login. middleware.ts reads them to decide whether to redirect protected
 * routes to /login. Real authorization still happens server-side via the
 * Bearer token on each API call — these cookies are a UX hint only.
 */
export const SESSION_COOKIE = 'bs_session'
export const ROLE_COOKIE = 'bs_role'

/** 7 days — matches a typical refresh-token lifetime. */
const MAX_AGE = 60 * 60 * 24 * 7

export function syncSessionCookies(user: { role: string }): void {
  if (typeof document === 'undefined') return
  document.cookie = `${SESSION_COOKIE}=1; path=/; max-age=${MAX_AGE}; samesite=lax`
  document.cookie = `${ROLE_COOKIE}=${encodeURIComponent(user.role)}; path=/; max-age=${MAX_AGE}; samesite=lax`
}

export function clearSessionCookies(): void {
  if (typeof document === 'undefined') return
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0`
}