import type { Metadata } from 'next'
import { WishlistGrid } from '@/components/features/wishlist/WishlistGrid'

export const metadata: Metadata = {
  title: 'Your Wishlist',
}

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-ink">Your Wishlist</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Every book you have saved to read later.
        </p>
      </div>
      <WishlistGrid />
    </div>
  )
}