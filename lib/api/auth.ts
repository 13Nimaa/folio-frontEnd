import { apiClient, rawClient } from './client'
import { useAuthStore } from '@/store/auth.store'
import type {
  AuthResponse,
  LoginCredentials,
  RefreshResponse,
  RegisterCredentials,
  User,
} from '@/types/auth'

/** Raw user shape the backend emits — the id comes back as `userId`, not `id`. */
interface ApiUser {
  userId: number
  name: string
  email: string
  profileImage: string
  role: User['role']
}

interface ApiAuthResponse {
  user: ApiUser
  accessToken: string
  refreshToken: string
}

/** Map backend fields into the frontend `User` contract (`userId` → `id`). */
function toUser(apiUser: ApiUser): User {
  return {
    id: String(apiUser.userId),
    name: apiUser.name,
    email: apiUser.email,
    role: apiUser.role,
    profileImage: apiUser.profileImage || undefined,
    createdAt: '',
  }
}

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const { data } = await apiClient.post<ApiAuthResponse>('/auth/login', credentials)
  return { user: toUser(data.user), accessToken: data.accessToken, refreshToken: data.refreshToken }
}

export async function register(credentials: RegisterCredentials): Promise<AuthResponse> {
  const { data } = await apiClient.post<ApiAuthResponse>('/auth/signup', credentials)
  return { user: toUser(data.user), accessToken: data.accessToken, refreshToken: data.refreshToken }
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
  const { data } = await apiClient.get<ApiUser>('/auth/me')
  return toUser(data)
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
  const { data } = await apiClient.put<ApiUser>('/auth/me', body)
  return toUser(data)
}



