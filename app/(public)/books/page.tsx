'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useBooks } from '@/hooks/useBooks'
import { useGenres } from '@/hooks/useGenres'
import { BookGrid } from '@/components/features/books/BookGrid'
import { BookGridSkeleton } from '@/components/features/books/BookCardSkeleton'
import { Button } from '@/components/ui/Button'
import type { BooksQuery } from '@/types/book'

const PAGE_SIZE = 20

export default function BooksPage() {
  return (
    <Suspense>
      <BooksPageContent />
    </Suspense>
  )
}

function BooksPageContent() {
  const searchParams = useSearchParams()
  const urlGenreId = Number(searchParams.get('genreId')) || undefined

  const [params, setParams] = useState<BooksQuery>({
    page: 1,
    pageSize: PAGE_SIZE,
    sortBy: 'newest',
  })

  // Genre from ?genreId= (category links) — applied on mount and on URL change
  useEffect(() => {
    setParams((p) => (p.genreId === urlGenreId ? p : { ...p, genreId: urlGenreId, page: 1 }))
  }, [urlGenreId])

  // Search — debounced 350ms so we don't fire on every keystroke
  const [searchInput, setSearchInput] = useState('')
  useEffect(() => {
    const id = setTimeout(() => {
      setParams((p) => ({ ...p, search: searchInput.trim() || undefined, page: 1 }))
    }, 350)
    return () => clearTimeout(id)
  }, [searchInput])

  // Price range — applied on blur / Enter
  const [minInput, setMinInput] = useState('')
  const [maxInput, setMaxInput] = useState('')

  function applyPriceRange() {
    const min = minInput !== '' ? Number(minInput) : undefined
    const max = maxInput !== '' ? Number(maxInput) : undefined
    setParams((p) => ({ ...p, minPrice: min, maxPrice: max, page: 1 }))
  }

  function handleSort(sortBy: BooksQuery['sortBy']) {
    setParams((p) => ({ ...p, sortBy, page: 1 }))
  }

  function handlePage(page: number) {
    setParams((p) => ({ ...p, page }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const { data, isLoading, isError, isFetching } = useBooks(params)

  const { data: genres } = useGenres()
  const activeGenre = params.genreId ? genres?.find((g) => g.id === params.genreId) : undefined

  const sortOptions: { label: string; value: BooksQuery['sortBy'] }[] = [
    { label: 'Newest', value: 'newest' },
    { label: 'Best rated', value: 'rating' },
    { label: 'Price: low', value: 'price' },
    { label: 'Title A–Z', value: 'title' },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-bold text-ink">All Books</h1>
        {data && (
          <p className="mt-1 text-sm text-ink-secondary">
            {data.totalCount.toLocaleString()} title{data.totalCount !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Filters + sort row */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16" height="16"
            fill="none" viewBox="0 0 24 24"
            stroke="currentColor" strokeWidth={2}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-tertiary pointer-events-none"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
          <input
            type="search"
            placeholder="Search titles and descriptions…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full h-9 pl-9 pr-3 text-sm bg-surface-elevated border border-border rounded-md text-ink placeholder:text-ink-tertiary focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
        </div>

        {/* Price range */}
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min={0}
            placeholder="Min $"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            onBlur={applyPriceRange}
            onKeyDown={(e) => e.key === 'Enter' && applyPriceRange()}
            className="w-24 h-9 px-2.5 text-sm bg-surface-elevated border border-border rounded-md text-ink placeholder:text-ink-tertiary focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
          <span className="text-ink-tertiary text-sm">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max $"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            onBlur={applyPriceRange}
            onKeyDown={(e) => e.key === 'Enter' && applyPriceRange()}
            className="w-24 h-9 px-2.5 text-sm bg-surface-elevated border border-border rounded-md text-ink placeholder:text-ink-tertiary focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs text-ink-tertiary">Sort</span>
          {sortOptions.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => handleSort(value)}
              className={`h-9 px-3 text-xs font-medium rounded-md border transition-colors ${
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
      {activeGenre && (
        <div className="-mt-4 mb-6">
          <span className="inline-flex items-center gap-2 h-8 px-3 text-xs font-medium text-accent bg-accent-subtle border border-accent rounded-md">
            Genre: {activeGenre.name}
            <button
              onClick={() => setParams((p) => ({ ...p, genreId: undefined, page: 1 }))}
              className="hover:text-accent-hover"
              aria-label="Clear genre filter"
            >
              ✕
            </button>
          </span>
        </div>
      )}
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
            disabled={!data.hasPreviousPage}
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
            disabled={!data.hasNextPage}
            onClick={() => handlePage((params.page ?? 1) + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
