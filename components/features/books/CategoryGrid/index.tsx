'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useGenres } from '@/hooks/useGenres'
import { getGenreImage } from '@/lib/utils/genreArt'
import { Skeleton } from '@/components/ui'

export function CategoryGrid() {
  const { data: genres, isLoading, isError } = useGenres()

  if (isError) {
    return (
      <p className="py-20 text-center text-sm text-ink-secondary">
        Failed to load categories. Please try again.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      {isLoading
        ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-52" />)
        : (genres ?? []).map((genre, i) => (
            <motion.div
              key={genre.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.4), ease: 'easeOut' }}
            >
              <Link
                href={`/books?genreId=${genre.id}`}
                className="group block overflow-hidden rounded-lg border border-border bg-surface-elevated shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="relative aspect-[400/260] overflow-hidden">
                  <Image
                    src={getGenreImage(genre)}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  />
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="font-serif text-lg font-bold text-ink group-hover:text-accent transition-colors">
                    {genre.name}
                  </span>
                  <span className="text-xs text-ink-tertiary group-hover:text-accent transition-colors">
                    Browse →
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
    </div>
  )
}