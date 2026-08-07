import { apiClient } from './client'
import type { Book, BookListItem, BooksQuery, CreateBookDto } from '@/types/book'
import type { PaginatedResponse } from '@/types/api'

export async function getBooks(params: BooksQuery = {}): Promise<PaginatedResponse<BookListItem>> {
  const { data } = await apiClient.get<PaginatedResponse<BookListItem>>('/books', { params })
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

export async function createBook(dto: CreateBookDto): Promise<Book> {
  const { data } = await apiClient.post<Book>('/books', dto)
  return data
}
