import type { Metadata } from 'next'
import { CategoryGrid } from '@/components/features/books/CategoryGrid'

export const metadata: Metadata = {
  title: 'Browse Categories',
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-ink">Browse Categories</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Pick a genre to see every book in it.
        </p>
      </div>
      <CategoryGrid />
    </div>
  )
}
