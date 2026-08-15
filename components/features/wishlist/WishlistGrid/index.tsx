'use client'

import Link from 'next/link'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useWishlist, useRemoveFromWishlist } from '@/hooks/useWishlist'
import { useWishlistStore } from '@/store/wishlist.store'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { cn } from '@/lib/utils/cn'
import type { WishListItem } from '@/types/book'

export function WishlistGrid() {
  const { data: items, isLoading, isError, refetch } = useWishlist()
  const removeMutation = useRemoveFromWishlist()
  const removeFromStore = useWishlistStore((s) => s.remove)

  function handleRemove(item: WishListItem) {
    removeMutation.mutate(item.bookId, {
      onSuccess: () => {
        removeFromStore(item.bookId)
        toast('Removed from wishlist', { icon: '🗑️' })
      },
      onError: () => {
        toast.error('Could not remove this book. Please try again.')
      },
    })
  }

  if (isLoading) return <WishlistSkeleton />

  if (isError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="rounded-xl border border-border bg-surface-elevated p-10 text-center"
      >
        <p className="text-sm text-ink-secondary">
          Something went wrong while loading your wishlist.
        </p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </motion.div>
    )
  }

  if (!items || items.length === 0) return <EmptyState />

  return (
    <div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="mb-4 text-sm text-ink-tertiary"
      >
        {items.length} {items.length === 1 ? 'book' : 'books'} saved
      </motion.p>

      <ul className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((item) => {
            const removing =
              removeMutation.isPending && removeMutation.variables === item.bookId

            return (
              <motion.li
                key={item.bookId}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24, transition: { duration: 0.25 } }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              >
                <div className="group flex gap-4 rounded-xl border border-border bg-surface-elevated p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated sm:gap-5 sm:p-5">
                  {/* Cover */}
                  <Link
                    href={`/books/${item.bookId}`}
                    className="relative aspect-2/3 w-24 shrink-0 self-start overflow-hidden rounded-lg bg-surface-muted sm:w-28"
                  >
                    {item.coverImage ? (
                      <Image
                        src={item.coverImage}
                        alt={`Cover of ${item.title}`}
                        fill
                        sizes="112px"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="28"
                          height="28"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1}
                          className="text-border-strong"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                          />
                        </svg>
                      </div>
                    )}
                  </Link>

                  {/* Info */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs text-ink-secondary">
                        {item.genre}
                      </span>
                      {item.addedAt && !Number.isNaN(new Date(item.addedAt).getTime()) && (
                        <span className="text-xs text-ink-tertiary">
                          Added {formatDate(item.addedAt)}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 truncate text-xs text-ink-tertiary">{item.author}</p>
                    <Link href={`/books/${item.bookId}`}>
                      <h3 className="mt-0.5 text-base font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                        {item.title}
                      </h3>
                    </Link>

                    {item.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <span className="text-base font-semibold text-ink">
                        {formatCurrency(item.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        disabled={removing}
                        aria-label={`Remove ${item.title} from wishlist`}
                        className={cn(
                          'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-error/30 px-3 text-sm font-medium text-error',
                          'transition-all duration-200 hover:border-error hover:bg-error hover:text-white active:scale-[0.97]',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-1',
                          'disabled:pointer-events-none disabled:opacity-60',
                        )}
                      >
                        {removing ? (
                          <Spinner size="sm" />
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="15"
                            height="15"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                            />
                          </svg>
                        )}
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </div>
  )
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-xl border border-border bg-surface-elevated p-12 text-center"
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-error-subtle text-error">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="28"
          height="28"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
          />
        </svg>
      </div>
      <h2 className="mt-5 font-serif text-xl font-bold text-ink">Your wishlist is empty</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
        Browse the catalogue and tap the heart on any book to save it here for later.
      </p>
      <Link
        href="/books"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
      >
        Browse books
      </Link>
    </motion.div>
  )
}

function WishlistSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex gap-4 rounded-xl border border-border bg-surface-elevated p-4 sm:gap-5 sm:p-5"
        >
          <Skeleton className="aspect-2/3 w-24 shrink-0 self-start rounded-lg sm:w-28" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-full" />
            <div className="mt-auto flex items-center justify-between pt-4">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-8 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}