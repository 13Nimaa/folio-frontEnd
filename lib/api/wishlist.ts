import { WishListItem } from '@/types/book'
import { apiClient } from './client'

/**
 * Wishlist API client.
 *
 * Backend contract to implement in BooksProject (all Bearer-authenticated):
 *
 *   GET    /wishlist           → 200, body: { bookIds: string[] } (or a raw string[])
 *   POST   /wishlist/{bookId}  → 200/204, adds the book to the user's wishlist
 *   DELETE /wishlist/{bookId}  → 200/204, removes the book from the user's wishlist
 *
 * Until these endpoints exist on the backend, store/wishlist.store.ts degrades
 * gracefully to localStorage-only mode — failed calls are swallowed there.
 */

export async function getWishlist(): Promise<WishListItem[]> {
  const { data } = await apiClient.get<{ items: WishListItem[] }>('/wishlist')

  return data.items
}
export async function addToWishlist(bookId: number): Promise<void> {
  await apiClient.post(`/wishlist/${bookId}`)
}

export async function removeFromWishlist(bookId: number): Promise<void> {
  await apiClient.delete(`/wishlist/${bookId}`)
}
