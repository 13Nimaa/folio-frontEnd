import { apiClient, rawClient } from './client'
import { useAuthStore } from '@/store/auth.store'
import type {
  AuthResponse,
  LoginCredentials,
  RefreshResponse,
  RegisterCredentials,
  User,
} from '@/types/auth'

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials)
  return data
}

export async function register(credentials: RegisterCredentials): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/signup', credentials)
  return data
}

export async function logout(refreshToken:string): Promise<void> {
  await apiClient.post('/auth/logout',{
    refreshToken : refreshToken
  })
}

export async function refreshToken(): Promise<RefreshResponse> {
  const storedRefreshToken = useAuthStore.getState().refreshToken
  const { data } = await rawClient.post<RefreshResponse>('/auth/refresh', {
    refreshToken: storedRefreshToken,
  })
  return data
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<User>('/auth/me')
  return data
}

/** Convert a File to a base64 data URL — PUT /auth/me expects the image inline. */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export async function updateMe(payload: { name: string; profileImage?: File | null }): Promise<User> {
  const body: { name: string; profileImage?: string } = { name: payload.name }
  if (payload.profileImage) {
    body.profileImage = await fileToBase64(payload.profileImage)
  }
  const { data } = await apiClient.put<User>('/auth/me', body)
  return data
}



