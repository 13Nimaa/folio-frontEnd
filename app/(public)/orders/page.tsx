import type { Metadata } from 'next'
import { OrdersList } from '@/components/features/orders/OrdersList'

export const metadata: Metadata = {
  title: 'Your Orders',
}

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-ink">Your Orders</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Every order you have placed, newest first.
        </p>
      </div>
      <OrdersList />
    </div>
  )
}
