import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/auth'
import { syncSessionCookies, clearSessionCookies } from '@/lib/auth/session-cookies'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  /** True while the app is checking the refresh cookie on first load */
  isHydrating: boolean
  setAuth: (user: User, accessToken: string, refreshToken: string) => void
  setUser: (user: User) => void
  setAccessToken: (accessToken: string) => void
  setRefreshToken: (refreshToken: string) => void
  clearAuth: () => void
  setHydrating: (hydrating: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      // localStorage rehydrates synchronously, so no blocking spinner needed
      isHydrating: false,
      setAuth: (user, accessToken, refreshToken) => {
        syncSessionCookies(user)
        set({ user, accessToken, refreshToken, isAuthenticated: true, isHydrating: false })
      },
      setUser: (user) => set({ user }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setRefreshToken: (refreshToken) => set({ refreshToken }),
      clearAuth: () => {
        clearSessionCookies()
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, isHydrating: false })
      },
      setHydrating: (isHydrating) => set({ isHydrating }),
    }),
    {
      name: 'auth',
      // Only persist the session data, not UI state like isHydrating
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      // Re-sync the session cookie when a persisted session is restored on a
      // fresh page load (covers users who were already logged in).
      onRehydrateStorage: () => (state) => {
        if (state?.isAuthenticated && state.user) {
          syncSessionCookies(state.user)
        } else {
          clearSessionCookies()
        }
      },
    }
  )
)