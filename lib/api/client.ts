import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/store/auth.store'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api'

/** Authenticated client — attaches Bearer token and handles 401 refresh */
export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

/** Raw client used only for /auth/refresh — skips the response interceptor */
export const rawClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Attach access token to every request
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 401 → try refresh once, queue concurrent requests, then retry
let isRefreshing = false
type QueueEntry = { resolve: (t: string) => void; reject: (e: unknown) => void }
let queue: QueueEntry[] = []

function flushQueue(err: unknown, token: string | null) {
  queue.forEach((p) => (err ? p.reject(err) : p.resolve(token!)))
  queue = []
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    if (error.response?.status !== 401 || original._retry) return Promise.reject(error)

    // Only attempt refresh when the user is authenticated and has a refresh token.
    // If they were never logged in, a 401 is just an auth error — don't touch the store.
    const { isAuthenticated, refreshToken } = useAuthStore.getState()
    if (!isAuthenticated || !refreshToken) return Promise.reject(error)

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => queue.push({ resolve, reject }))
        .then((token) => {
          original.headers.Authorization = `Bearer ${token}`
          return apiClient(original)
        })
    }

    original._retry = true
    isRefreshing = true
    try {
      // Backend rotates refresh tokens: the old one is revoked and a new one
      // returned. Storing only the access token here would hard-log the user
      // out at the next access-token expiry.
      const { data } = await rawClient.post<{ accessToken: string; refreshToken: string }>(
        '/auth/refresh',
        { refreshToken },
      )
      useAuthStore.getState().setAccessToken(data.accessToken)
      if (data.refreshToken) {
        useAuthStore.getState().setRefreshToken(data.refreshToken)
      }
      flushQueue(null, data.accessToken)
      original.headers.Authorization = `Bearer ${data.accessToken}`
      return apiClient(original)
    } catch (err) {
      flushQueue(err, null)
      useAuthStore.getState().clearAuth()
      // Don't imperatively navigate here — middleware handles redirect on next
      // request, and components watching isAuthenticated react immediately.
      return Promise.reject(err)
    } finally {
      isRefreshing = false
    }
  },
)
