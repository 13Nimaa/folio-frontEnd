import { AxiosError } from 'axios'

/** Shapes the ASP.NET backend may return in an error body. */
interface BackendErrorBody {
  message?: string
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

/**
 * Extract a user-facing message from an API error without leaking raw server
 * details. Caller supplies a context-specific fallback; 401/404/500 get
 * fixed, friendly messages.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AxiosError) {
    const status = error.response?.status
    if (status === 401) return 'Your session has expired. Please sign in again.'
    if (status === 404) return 'We could not find what you were looking for.'
    // Never surface 5xx bodies — they may contain raw exceptions.
    if (status !== undefined && status >= 500) return fallback

    const body = error.response?.data as BackendErrorBody | undefined
    if (body && typeof body === 'object') {
      if (typeof body.message === 'string' && body.message) return body.message
      if (typeof body.detail === 'string' && body.detail) return body.detail
      if (body.errors) {
        const first = Object.values(body.errors).flat().find(Boolean)
        if (first) return first
      }
    }
  }
  return fallback
}
