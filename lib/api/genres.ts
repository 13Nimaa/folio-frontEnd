import { apiClient } from './client'
import type { Genre } from '@/types/book'

export async function getGenres(): Promise<Genre[]> {
  const { data } = await apiClient.get<Genre[]>('/genres')
  return data
}
