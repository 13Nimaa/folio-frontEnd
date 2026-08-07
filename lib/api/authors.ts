import { apiClient } from './client'
import type { AuthorListItem } from '@/types/book'

export async function getAuthors(): Promise<AuthorListItem[]> {
  const { data } = await apiClient.get<AuthorListItem[]>('/authors')
  return data
}
