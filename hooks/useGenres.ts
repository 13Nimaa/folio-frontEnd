import { useQuery } from '@tanstack/react-query'
import { getGenres } from '@/lib/api/genres'

export const genreKeys = {
  all: ['genres'] as const,
}

export function useGenres() {
  return useQuery({
    queryKey: genreKeys.all,
    queryFn: getGenres,
    staleTime: 5 * 60 * 1000, // genres rarely change — cache for 5 min
  })
}
