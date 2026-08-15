import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getBooks, getBook, getMyBooks, deleteBook, updateBook } from '@/lib/api/books'
import type { BooksQuery } from '@/types/book'

export const booksKeys = {
  all: ['books'] as const,
  lists: () => [...booksKeys.all, 'list'] as const,
  list: (params: BooksQuery) => [...booksKeys.lists(), params] as const,
  details: () => [...booksKeys.all, 'detail'] as const,
  detail: (id: number) => [...booksKeys.details(), id] as const,
  mine: () => [...booksKeys.all, 'mine'] as const,
}

export function useBooks(params: BooksQuery = {}) {
  return useQuery({
    queryKey: booksKeys.list(params),
    queryFn: () => getBooks(params),
  })
}

export function useBook(id: number) {
  return useQuery({
    queryKey: booksKeys.detail(id),
    queryFn: () => getBook(id),
    enabled: Boolean(id),
  })
}

export function useMyBooks() {
  return useQuery({
    queryKey: booksKeys.mine(),
    queryFn: getMyBooks,
  })
}

export function useDeleteBook() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: booksKeys.mine() })
    },
  })
}

export function useUpdateBook() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: import('@/types/book').UpdateBookDto }) =>
      updateBook(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: booksKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: booksKeys.mine() })
      queryClient.invalidateQueries({ queryKey: booksKeys.lists() })
    },
  })
}
