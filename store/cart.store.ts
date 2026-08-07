import { create } from 'zustand'
import type { Book } from '@/types/book'

export interface CartItem {
  book: Pick<Book, 'id' | 'title' | 'price' | 'coverImageUrl' | 'author' | 'stock'>
  quantity: number
}

interface CartState {
  items: CartItem[]
  addItem: (book: CartItem['book'], quantity?: number) => void
  removeItem: (bookId: string) => void
  updateQuantity: (bookId: string, quantity: number) => void
  clearCart: () => void
  itemCount: () => number
  total: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (book, quantity = 1) =>
    set((state) => {
      const existing = state.items.find((i) => i.book.id === book.id)
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.book.id === book.id
              ? { ...i, quantity: Math.min(i.quantity + quantity, book.stock) }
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
  total: () => get().items.reduce((sum, i) => sum + i.book.price * i.quantity, 0),
}))
