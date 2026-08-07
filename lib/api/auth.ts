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
    console.log('getMe response:', data)  
  return data
}



