import type { Metadata } from 'next'
import { CartView } from '@/components/features/cart/CartView'

export const metadata: Metadata = {
  title: 'Your Cart',
}

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-ink">Your Cart</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Review your books before placing the order.
        </p>
      </div>
      <CartView />
    </div>
  )
}
