'use client'

import { useState } from 'react'
import { useBooks } from '@/hooks/useBooks'
import { BookGrid } from '@/components/features/books/BookGrid'
import { BookGridSkeleton } from '@/components/features/books/BookCardSkeleton'
import { Button } from '@/components/ui/Button'
import type { BooksQuery } from '@/types/book'

const PAGE_SIZE = 20

export default function BooksPage() {
  const [params, setParams] = useState<BooksQuery>({
    page: 1,
    pageSize: PAGE_SIZE,
    sortBy: 'newest',
  })

  const { data, isLoading, isError, isFetching } = useBooks(params)

  function handleSort(sortBy: BooksQuery['sortBy']) {
    setParams((p) => ({ ...p, sortBy, page: 1 }))
  }

  function handlePage(page: number) {
    setParams((p) => ({ ...p, page }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const sortOptions: { label: string; value: BooksQuery['sortBy'] }[] = [
    { label: 'Newest', value: 'newest' },
    { label: 'Best rated', value: 'rating' },
    { label: 'Price: low', value: 'price' },
    { label: 'Title A–Z', value: 'title' },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">All Books</h1>
          {data && (
            <p className="mt-1 text-sm text-ink-secondary">
              {data.totalCount.toLocaleString()} title{data.totalCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-ink-tertiary">Sort by</span>
          {sortOptions.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => handleSort(value)}
              className={`h-8 px-3 text-xs font-medium rounded-sm border transition-colors ${
                params.sortBy === value
                  ? 'border-accent bg-accent-subtle text-accent'
                  : 'border-border text-ink-secondary hover:border-border-strong hover:text-ink bg-transparent'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isError ? (
        <div className="py-20 text-center">
          <p className="text-ink-secondary text-sm">Failed to load books. Please try again.</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => setParams((p) => ({ ...p }))}>
            Retry
          </Button>
        </div>
      ) : (
        <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 transition-opacity ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
          {isLoading
            ? <BookGridSkeleton count={PAGE_SIZE} />
            : <BookGrid books={data?.items ?? []} />}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <Button
            variant="secondary"
            size="sm"
            disabled={params.page === 1}
            onClick={() => handlePage((params.page ?? 1) - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-ink-secondary px-3">
            Page {params.page} of {data.totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={params.page === data.totalPages}
            onClick={() => handlePage((params.page ?? 1) + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
