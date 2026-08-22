'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion, type Variants } from 'framer-motion'
import { AxiosError } from 'axios'
import toast from 'react-hot-toast'
import { useBook } from '@/hooks/useBooks'
import { useAuth } from '@/hooks/useAuth'
import { useCreateConversation } from '@/hooks/useChat'
import { useCartStore } from '@/store/cart.store'
import { useWishlistStore } from '@/store/wishlist.store'
import { getApiErrorMessage } from '@/lib/utils/api-error'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/utils/cn'

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
}

interface BookDetailsProps {
  bookId: number
}

export function BookDetails({ bookId }: BookDetailsProps) {
  const { data: book, isLoading, isError, error, refetch } = useBook(bookId)

  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const createConversation = useCreateConversation()

  const addItem = useCartStore((s) => s.addItem)
  const cartItem = useCartStore((s) => s.items.find((i) => i.book.id === bookId))

  const isWishlisted = useWishlistStore((s) => s.ids.includes(bookId))
  const toggleWishlist = useWishlistStore((s) => s.toggle)
  const hasSynced = useWishlistStore((s) => s.hasSynced)
  const syncWishlist = useWishlistStore((s) => s.syncFromServer)

  const [quantity, setQuantity] = useState(1)

  // Pull the server-side wishlist once per session. Until the backend
  // implements GET /wishlist this is a silent no-op (local mode).
  useEffect(() => {
    if (!hasSynced) syncWishlist()
  }, [hasSynced, syncWishlist])

  // Reset the quantity stepper when navigating between books
  useEffect(() => {
    setQuantity(1)
  }, [bookId])

  if (isLoading) return <BookDetailsSkeleton />

  if (isError) {
    const status = error instanceof AxiosError ? error.response?.status : undefined
    return status === 404 ? <NotFound /> : <LoadError onRetry={() => refetch()} />
  }

  if (!book) return null

  const outOfStock = book.StockQuantity <= 0

  function handleAddToCart() {
    if (!book || outOfStock) return
    addItem(book, quantity)
    toast.success(`Added to cart · ${book.title}`)
    setQuantity(1)
  }

  function handleWishlistToggle() {
    toggleWishlist(bookId)
    if (isWishlisted) {
      toast('Removed from wishlist', { icon: '🗑️' })
    } else {
      toast.success('Saved to wishlist', { icon: '❤️' })
    }
  }

  function handleChatWithPublisher() {
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/books/${bookId}`)}`)
      return
    }
    createConversation.mutate(bookId, {
      onSuccess: (conversation) => router.push(`/chat/${conversation.id}`),
      onError: (err) =>
        toast.error(getApiErrorMessage(err, 'Could not start a conversation. Please try again.')),
    })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Breadcrumb */}
      <nav className="mb-8" aria-label="Breadcrumb">
        <Link
          href="/books"
          className="inline-flex items-center gap-1.5 text-sm text-ink-secondary hover:text-ink transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          All books
        </Link>
      </nav>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-16">
        {/* Cover */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mx-auto w-full max-w-[320px] lg:sticky lg:top-24 lg:max-w-none"
        >
          <div className="group relative aspect-[2/3] overflow-hidden rounded-lg bg-surface-muted shadow-elevated ring-1 ring-border">
            {book.coverImage ? (
              <Image
                src={book.coverImage}
                alt={`Cover of ${book.title}`}
                fill
                priority
                sizes="(max-width: 1024px) 320px, 380px"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1} className="text-border-strong" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </div>
            )}
            {outOfStock && (
              <div className="absolute inset-x-0 bottom-0 bg-ink/80 px-4 py-2 text-center text-xs font-medium tracking-wide text-white">
                Out of stock
              </div>
            )}
          </div>
        </motion.div>

        {/* Info */}
        <motion.div variants={container} initial="hidden" animate="show" className="min-w-0">
          <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{book.genre ?? 'Uncategorised'}</Badge>
            {book.isbn && <Badge>ISBN {book.isbn}</Badge>}
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mt-4 font-serif text-3xl md:text-4xl font-bold leading-tight text-ink"
          >
            {book.title}
          </motion.h1>

          <motion.p variants={fadeUp} className="mt-2 text-ink-secondary">
            by <span className="font-medium text-ink">{book.author || 'Unknown author'}</span>
          </motion.p>

          {/* Rating */}
          {/* <motion.div variants={fadeUp} className="mt-4 flex items-center gap-2">
            <Stars rating={book.rating} />
            <span className="text-sm font-medium text-ink">{book.rating.toFixed(1)}</span>
            <span className="text-sm text-ink-tertiary">
              ({book.reviewCount.toLocaleString()} review{book.reviewCount !== 1 ? 's' : ''})
            </span>
          </motion.div> */}

          {/* Price + availability */}
          <motion.div variants={fadeUp} className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold tracking-tight text-ink">
              {formatCurrency(book.price)}
            </span>
            <StockBadge stock={book.StockQuantity} />
          </motion.div>

          {/* Purchase controls */}
          <motion.div variants={fadeUp} className="mt-6 flex flex-wrap items-center gap-3">
            {/* Quantity stepper */}
            <div className="flex h-11 items-center rounded-md border border-border-strong bg-surface-elevated">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={outOfStock || quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-full w-10 items-center justify-center text-ink-secondary transition-colors hover:text-ink disabled:opacity-40 disabled:pointer-events-none"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-medium text-ink" aria-live="polite">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => Math.min(book.StockQuantity, q + 1))}
                disabled={outOfStock || quantity >= book.StockQuantity}
                aria-label="Increase quantity"
                className="flex h-full w-10 items-center justify-center text-ink-secondary transition-colors hover:text-ink disabled:opacity-40 disabled:pointer-events-none"
              >
                +
              </button>
            </div>

            <Button
              size="lg"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="flex-1 sm:flex-none sm:min-w-52"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              {outOfStock ? 'Out of stock' : 'Add to cart'}
            </Button>

            {/* Wishlist toggle */}
            <motion.button
              key={isWishlisted ? 'wished' : 'unwished'}
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleWishlistToggle}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={isWishlisted}
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-md border transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1',
                isWishlisted
                  ? 'border-accent bg-accent-subtle text-accent'
                  : 'border-border-strong bg-surface-elevated text-ink-secondary hover:border-accent hover:text-accent',
              )}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill={isWishlisted ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth={1.75}
                className="h-5 w-5"
                aria-hidden
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </motion.button>
          </motion.div>

          {/* Chat with publisher */}
          <motion.div variants={fadeUp} className="mt-3">
            <Button
              variant="secondary"
              size="lg"
              loading={createConversation.isPending}
              onClick={handleChatWithPublisher}
              className="w-full sm:min-w-64"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
              </svg>
              Chat with publisher
            </Button>
          </motion.div>

          {cartItem && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-xs text-ink-secondary">
              <span className="font-semibold text-success">{cartItem.quantity}</span> already in your cart
            </motion.p>
          )}

          {/* Description */}
          <motion.div variants={fadeUp} className="mt-10 border-t border-border pt-8">
            <h2 className="font-serif text-xl font-semibold text-ink">About this book</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-secondary">
              {book.description}
            </p>
          </motion.div>

          {/* Details grid */}
          <motion.div
            variants={fadeUp}
            className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border "
          >
            <Detail label="Language" value={book.language} />
            {/* <Detail label="Pages" value={book.pages != null ? String(book.pages) : undefined} /> */}
            <Detail label="Published" value={book.publishedAt ? formatDate(book.publishedAt) : undefined} />
            {/* <Detail label="ISBN" value={book.isbn} /> */}
          </motion.div>

          {/* Author card */}
          {/* {book.author?.bio && (
            <motion.div
              variants={fadeUp}
              className="mt-8 flex items-start gap-4 rounded-lg border border-border bg-surface-elevated p-5 shadow-card"
            > */}
              {/* {book.author.avatarUrl ? (
                <Image
                  src={book.author.avatarUrl}
                  alt={book.author.name}
                  width={48}
                  height={48}
                  className="flex-shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-accent-subtle font-serif text-lg font-semibold text-accent">
                  {book.author.name?.charAt(0) ?? '?'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">About the author</p>
                <p className="mt-0.5 font-medium text-ink">{book.author.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{book.author.bio}</p>
              </div>
            </motion.div>
          )} */}
        </motion.div>
      </div>
    </div>
  )
}

/* ── Sub-components ─────────────────────────────────────────────── */

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          aria-hidden
          className={cn('h-4 w-4', i <= Math.round(rating) ? 'fill-warning' : 'fill-border')}
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.958a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.363 1.118l1.286 3.958c.3.922-.755 1.688-1.539 1.118l-3.367-2.446a1 1 0 00-1.175 0l-3.367 2.446c-.783.57-1.838-.196-1.539-1.118l1.286-3.958a1 1 0 00-.363-1.118L2.063 9.385c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.958z" />
        </svg>
      ))}
    </div>
  )
}

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge variant="error">Out of stock</Badge>
  if (stock <= 5) return <Badge variant="warning">Only {stock} left</Badge>
  return <Badge variant="success">In stock</Badge>
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div className="bg-surface-elevated px-4 py-3">
      <dt className="text-[11px] uppercase tracking-wider text-ink-tertiary">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

function BookDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <Skeleton className="mb-8 h-4 w-24" rounded="sm" />
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-16">
        <Skeleton className="mx-auto aspect-[2/3] w-full max-w-[320px] rounded-lg lg:max-w-none" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-28" rounded="sm" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-6 h-11 w-full max-w-md rounded-md" />
          <Skeleton className="mt-8 h-40 w-full rounded-lg" />
        </div>
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 text-center">
      <h1 className="font-serif text-3xl font-bold text-ink">Book not found</h1>
      <p className="mt-3 text-ink-secondary">This title may have been removed from the catalogue.</p>
      <Link
        href="/books"
        className="mt-6 inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
      >
        Browse all books
      </Link>
    </div>
  )
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 text-center">
      <h1 className="font-serif text-3xl font-bold text-ink">Something went wrong</h1>
      <p className="mt-3 text-ink-secondary">We could not load this book. Please try again.</p>
      <Button variant="secondary" className="mt-6" onClick={onRetry}>
        Retry
      </Button>
    </div>
  )
}
