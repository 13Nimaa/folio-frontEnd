'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth.store'
import { login as apiLogin, logout as apiLogout, register as apiRegister } from '@/lib/api/auth'
import type { LoginCredentials, RegisterCredentials } from '@/types/auth'

export function useAuth() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user, isAuthenticated, isHydrating, setAuth, clearAuth } = useAuthStore()

  async function login(credentials: LoginCredentials): Promise<void> {
    const { user, accessToken } = await apiLogin(credentials)
    setAuth(user, accessToken)
    router.push('/')
    router.refresh()
  }

  async function register(credentials: RegisterCredentials): Promise<void> {
    const { user, accessToken } = await apiRegister(credentials)
    setAuth(user, accessToken)
    router.push('/')
    router.refresh()
  }

  async function logout(): Promise<void> {
    try {
      await apiLogout()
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
