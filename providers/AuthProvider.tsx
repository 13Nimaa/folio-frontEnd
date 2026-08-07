'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/store/auth.store'
import { hydrateSession } from '@/lib/api/auth'

/**
 * Runs once on app boot. Calls /auth/refresh (sends httpOnly cookie automatically),
 * gets a fresh access token, then fetches the current user. Stores both in Zustand.
 * If refresh fails the user is simply treated as unauthenticated.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setAuth } = useAuthStore()

  useEffect(() => {
    // Silently try to get a fresh access token from the httpOnly refresh cookie.
    // On success: update the store with fresh user data + token.
    // On failure: leave the persisted session intact — the 401 interceptor in
    // apiClient will call clearAuth() when the stored token actually expires.
    hydrateSession().then((session) => {
      if (session) setAuth(session.user, session.accessToken)
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <>{children}</>
}
