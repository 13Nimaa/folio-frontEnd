import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Book } from '@/types/book'

export interface CartItem {
  book: Pick<Book, 'id' | 'title' | 'price' | 'coverImage' | 'author' | 'StockQuantity'>
  quantity: number
}

interface CartState {
  items: CartItem[]
  addItem: (book: CartItem['book'], quantity?: number) => void
  removeItem: (bookId: number) => void
  updateQuantity: (bookId: number, quantity: number) => void
  clearCart: () => void
  itemCount: () => number
  total: () => number
  getItemQuantity: (bookId: number) => number
}

/**
 * Validate a value parsed from localStorage. Accepts only the exact shape we
 * write: an array of { book: {...}, quantity: number }. Anything else falls
 * back to an empty cart so corrupted data can never crash the app.
 */
function isValidStoredItems(value: unknown): value is CartItem[] {
  if (!Array.isArray(value)) return false
  return value.every((item) => {
    if (typeof item !== 'object' || item === null) return false
    const { book, quantity } = item as { book?: unknown; quantity?: unknown }
    if (typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity < 1) {
      return false
    }
    if (typeof book !== 'object' || book === null) return false
    const b = book as Record<string, unknown>
    return (
      typeof b.id === 'number' &&
      typeof b.title === 'string' &&
      typeof b.price === 'number' &&
      Number.isFinite(b.price)
    )
  })
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (book, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.book.id === book.id)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.book.id === book.id
                  ? { ...i, quantity: Math.min(i.quantity + quantity, book.StockQuantity) }
                  : i,
              ),
            }
          }
          return { items: [...state.items, { book, quantity }] }
        }),

      removeItem: (bookId) =>
        set((state) => ({ items: state.items.filter((i) => i.book.id !== bookId) })),

      updateQuantity: (bookId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.book.id !== bookId)
              : state.items.map((i) => (i.book.id === bookId ? { ...i, quantity } : i)),
        })),

      clearCart: () => set({ items: [] }),

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      // Display-only subtotal. The backend recalculates the authoritative
      // total when the order is created — never send this value to the API.
      total: () => get().items.reduce((sum, i) => sum + i.book.price * i.quantity, 0),

      getItemQuantity: (bookId) =>
        get().items.find((i) => i.book.id === bookId)?.quantity ?? 0,
    }),
    {
      name: 'bookstore_cart',
      // zustand persist uses localStorage only on the client — safe for SSR
      // (the store starts empty on the server and hydrates after mount).
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }) as unknown as CartState,
      merge: (persisted, current) => {
        const items = (persisted as { items?: unknown } | undefined)?.items
        return { ...current, items: isValidStoredItems(items) ? items : [] }
      },
    },
  ),
)