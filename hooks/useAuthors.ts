import { useQuery } from '@tanstack/react-query'
import { getAuthors } from '@/lib/api/authors'

export const authorKeys = {
  all: ['authors'] as const,
}

export function useAuthors() {
  return useQuery({
    queryKey: authorKeys.all,
    queryFn: getAuthors,
    staleTime: 5 * 60 * 1000,
  })
}
