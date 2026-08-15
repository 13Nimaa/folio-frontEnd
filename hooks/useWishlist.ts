import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getWishlist, removeFromWishlist } from '@/lib/api/wishlist'
import type { WishListItem } from '@/types/book'

export const wishlistKeys = {
  all: ['wishlist'] as const,
}

export function useWishlist() {
  return useQuery({
    queryKey: wishlistKeys.all,
    queryFn: getWishlist,
    staleTime: 60 * 1000,
  })
}

export function useRemoveFromWishlist() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: removeFromWishlist,
    onSuccess: (_data, bookId) => {
   
      // Optimistically drop the item so the exit animation plays immediately,
      // then revalidate against the server.
      queryClient.setQueryData<WishListItem[]>(wishlistKeys.all, (old) =>
        old ? old.filter((item) => item.bookId !== bookId) : old,
      )
      queryClient.invalidateQueries({ queryKey: wishlistKeys.all })
    },
  })
}