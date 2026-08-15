import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addToWishlist, getWishlist, removeFromWishlist } from '@/lib/api/wishlist'
import { useAuthStore } from '@/store/auth.store'

interface WishlistState {
  /** Book IDs currently saved to the wishlist */
  ids: number[]
  /** True once a server sync has been attempted this session */
  hasSynced: boolean
  toggle: (bookId: number) => void
  remove: (bookId: number) => void
  syncFromServer: () => Promise<void>
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      hasSynced: false,

      toggle: (bookId) => {
        const adding = !get().ids.includes(bookId)
        set((state) => ({
          ids: adding ? [...state.ids, bookId] : state.ids.filter((id) => id !== bookId),
        }))

        // Keep the backend in sync when logged in. Fire-and-forget for now —
        // the wishlist endpoints may not exist yet, so failures are swallowed
        // and the localStorage copy stays the source of truth.
        if (useAuthStore.getState().isAuthenticated) {
          const request = adding ? addToWishlist(Number(bookId)) : removeFromWishlist(bookId)
          request.catch(() => {
            /* backend not ready yet — local wishlist still works */
          })
        }
      },

      remove: (bookId) => {
        set((state) => ({ ids: state.ids.filter((id) => id !== bookId) }))
      },

      syncFromServer: async () => {
        if (!useAuthStore.getState().isAuthenticated) {
          set({ hasSynced: true })
          return
        }
        try {
          const serverItems = await getWishlist()
          const serverIds = serverItems.map((item) => item.bookId)
          // Union of server + local so items added offline are not lost.
          set((state) => ({
            hasSynced: true,
            ids: Array.from(new Set([...serverIds, ...state.ids])),
          }))
        } catch {
          // Endpoints not implemented yet — continue in local-only mode.
          set({ hasSynced: true })
        }
      },
    }),
    {
      name: 'wishlist',
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
)