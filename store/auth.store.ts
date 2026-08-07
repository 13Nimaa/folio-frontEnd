import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/auth'

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  /** True while the app is checking the refresh cookie on first load */
  isHydrating: boolean
  setAuth: (user: User, accessToken: string) => void
  setAccessToken: (accessToken: string) => void
  clearAuth: () => void
  setHydrating: (hydrating: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      // localStorage rehydrates synchronously, so no blocking spinner needed
      isHydrating: false,
      setAuth: (user, accessToken) =>
        set({ user, accessToken, isAuthenticated: true, isHydrating: false }),
      setAccessToken: (accessToken) => set({ accessToken }),
      clearAuth: () =>
        set({ user: null, accessToken: null, isAuthenticated: false, isHydrating: false }),
      setHydrating: (isHydrating) => set({ isHydrating }),
    }),
    {
      
      name: 'auth',
      // Only persist the session data, not UI state like isHydrating
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
