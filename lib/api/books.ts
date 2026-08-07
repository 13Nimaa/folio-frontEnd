import { apiClient } from './client'
import type { Book, BooksQuery } from '@/types/book'
import type { PaginatedResponse } from '@/types/api'

export async function getBooks(params: BooksQuery = {}): Promise<PaginatedResponse<Book>> {
  const { data } = await apiClient.get<PaginatedResponse<Book>>('/books', { params })
  return data
}

export async function getBook(id: string): Promise<Book> {
  const { data } = await apiClient.get<Book>(`/books/${id}`)
  return data
}

export async function getBookBySlug(slug: string): Promise<Book> {
  const { data } = await apiClient.get<Book>(`/books/slug/${slug}`)
  return data
}
