import { useQuery } from '@tanstack/react-query'
import { getBooks, getBook } from '@/lib/api/books'
import type { BooksQuery } from '@/types/book'

export const booksKeys = {
  all: ['books'] as const,
  lists: () => [...booksKeys.all, 'list'] as const,
  list: (params: BooksQuery) => [...booksKeys.lists(), params] as const,
  details: () => [...booksKeys.all, 'detail'] as const,
  detail: (id: string) => [...booksKeys.details(), id] as const,
}

export function useBooks(params: BooksQuery = {}) {
  return useQuery({
    queryKey: booksKeys.list(params),
    queryFn: () => getBooks(params),
  })
}

export function useBook(id: string) {
  return useQuery({
    queryKey: booksKeys.detail(id),
    queryFn: () => getBook(id),
    enabled: Boolean(id),
  })
}
