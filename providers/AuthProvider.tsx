'use client'

/**
 * Auth state is persisted to localStorage by Zustand and rehydrates synchronously
 * on mount — no boot-time refresh needed. The 401 interceptor in apiClient handles
 * token refresh automatically whenever the access token expires or is revoked.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
