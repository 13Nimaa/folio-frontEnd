'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth.store'
import { login as apiLogin, logout as apiLogout, register as apiRegister } from '@/lib/api/auth'
import type { LoginCredentials, RegisterCredentials } from '@/types/auth'

export function useAuth() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user, isAuthenticated, isHydrating, refreshToken, setAuth, clearAuth } = useAuthStore()

  async function login(credentials: LoginCredentials): Promise<void> {
    const { user, accessToken, refreshToken } = await apiLogin(credentials)
    setAuth(user, accessToken, refreshToken)
    router.push('/')
    router.refresh()
  }

  async function register(credentials: RegisterCredentials): Promise<void> {
    const { user, accessToken, refreshToken } = await apiRegister(credentials)
    setAuth(user, accessToken, refreshToken)
    router.push('/')
    router.refresh()
  }

  async function logout(): Promise<void> {
    try {
      await apiLogout(refreshToken ?? '')
    } finally {
      clearAuth()
      queryClient.clear()
      router.push('/')
      router.refresh()
    }
  }

  return {
    user,
    isAuthenticated,
    isHydrating,
    isAdmin: user?.role === 'Admin',
    login,
    register,
    logout,
  }
}
