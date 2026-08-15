'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useMyBooks, useDeleteBook } from '@/hooks/useBooks'
import { formatCurrency } from '@/lib/utils/format'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { cn } from '@/lib/utils/cn'
import type { UserBook } from '@/types/book'

export function MyBooksGrid() {
  const { data: books, isLoading, isError, refetch } = useMyBooks()
  const deleteMutation = useDeleteBook()
  const [confirmId, setConfirmId] = useState<number | null>(null)

  function handleDelete(book: UserBook) {
    deleteMutation.mutate(book.id, {
      onSuccess: () => {
        setConfirmId(null)
        toast.success('Book deleted')
      },
      onError: () => {
        toast.error('Could not delete this book. Please try again.')
      },
    })
  }

  if (isLoading) return <MyBooksSkeleton />

  if (isError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="rounded-xl border border-border bg-surface-elevated p-10 text-center"
      >
        <p className="text-sm text-ink-secondary">
          Something went wrong while loading your books.
        </p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </motion.div>
    )
  }

  if (!books || books.length === 0) return <EmptyState />

  return (
    <div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="mb-4 text-sm text-ink-tertiary"
      >
        {books.length} {books.length === 1 ? 'book' : 'books'} published
      </motion.p>

      <ul className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {books.map((book) => {
            const removing =
              deleteMutation.isPending && deleteMutation.variables === book.id
            const confirming = confirmId === book.id

            return (
              <motion.li
                key={book.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24, transition: { duration: 0.25 } }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              >
                <div className="group flex gap-4 rounded-xl border border-border bg-surface-elevated p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated sm:gap-5 sm:p-5">
                  {/* Cover */}
                  <Link
                    href={`/books/${book.id}`}
                    className="relative aspect-2/3 w-24 shrink-0 self-start overflow-hidden rounded-lg bg-surface-muted sm:w-28"
                  >
                    {book.coverImage ? (
                      <Image
                        src={book.coverImage}
                        alt={`Cover of ${book.title}`}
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
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs text-ink-secondary self-start">
                      {book.genre}
                    </span>

                    <p className="mt-2 truncate text-xs text-ink-tertiary">{book.author}</p>
                    <Link href={`/books/${book.id}`}>
                      <h3 className="mt-0.5 text-base font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                        {book.title}
                      </h3>
                    </Link>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                      <span className="text-base font-semibold text-ink">
                        {formatCurrency(book.price)}
                      </span>

                      <AnimatePresence mode="wait" initial={false}>
                        {confirming ? (
                          <motion.div
                            key="confirm"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="flex items-center gap-2"
                          >
                            <span className="text-xs text-ink-secondary">Delete?</span>
                            <button
                              type="button"
                              onClick={() => handleDelete(book)}
                              disabled={removing}
                              className={cn(
                                'inline-flex h-8 items-center gap-1.5 rounded-md bg-error px-3 text-sm font-medium text-white',
                                'transition-all duration-200 hover:opacity-90 active:scale-[0.97]',
                                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-1',
                                'disabled:pointer-events-none disabled:opacity-60',
                              )}
                            >
                              {removing ? <Spinner size="sm" /> : 'Yes, delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              className="inline-flex h-8 items-center rounded-md border border-border px-3 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-muted"
                            >
                              Cancel
                            </button>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="actions"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="flex items-center gap-2"
                          >
                            <Link
                              href={`/books/${book.id}`}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                            >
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
                                  d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                              </svg>
                              View
                            </Link>
                            <Link
                              href={`/books/add?edit=true&id=${book.id}`}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                            >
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
                                  d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                                />
                              </svg>
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setConfirmId(book.id)}
                              aria-label={`Delete ${book.title}`}
                              className={cn(
                                'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-error/30 px-3 text-sm font-medium text-error',
                                'transition-all duration-200 hover:border-error hover:bg-error hover:text-white active:scale-[0.97]',
                                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-1',
                              )}
                            >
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
                              Delete
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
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
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-subtle text-accent">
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
            d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
          />
        </svg>
      </div>
      <h2 className="mt-5 font-serif text-xl font-bold text-ink">You haven&apos;t published any books</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
        Add your first title to the store and it will show up here.
      </p>
      <Link
        href="/books/add"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
      >
        Add a book
      </Link>
    </motion.div>
  )
}

function MyBooksSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex gap-4 rounded-xl border border-border bg-surface-elevated p-4 sm:gap-5 sm:p-5"
        >
          <Skeleton className="aspect-2/3 w-24 shrink-0 self-start rounded-lg sm:w-28" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-5 w-1/2" />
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
