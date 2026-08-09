'use client'

import Link from 'next/link'
import { useGenres } from '@/hooks/useGenres'
import { Skeleton } from '@/components/ui'

export function GenreGrid() {
  const { data: genres, isLoading, isError } = useGenres()

  if (isError) return null

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {isLoading
        ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16" />)
        : (genres ?? []).map((genre) => (
            <Link
              key={genre.id}
              href={`/books?genreId=${genre.id}`}
              className="flex items-center justify-center h-16 text-sm font-medium text-ink-secondary bg-surface-muted border border-border rounded-md hover:border-accent hover:text-accent hover:bg-accent-subtle transition-colors"
            >
              {genre.name}
            </Link>
          ))}
    </div>
  )
}
