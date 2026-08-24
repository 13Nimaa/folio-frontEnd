'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useCartStore } from '@/store/cart.store'
import { useCreateOrder } from '@/hooks/useOrders'
import { useAuth } from '@/hooks/useAuth'
import { getApiErrorMessage } from '@/lib/utils/api-error'
import { formatCurrency } from '@/lib/utils/format'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/utils/cn'
import type { CartItem } from '@/store/cart.store'

const noopSubscribe = () => () => {}

/**
 * True once the component is running in the browser. `useSyncExternalStore`
 * with a server snapshot keeps the SSR HTML stable (always `false`) without
 * calling setState inside an effect.
 */
function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}

export function CartView() {
  // The cart is persisted to localStorage and only exists on the client.
  // Gate rendering until mount so the server HTML (always an empty cart)
  // never mismatches the hydrated client state.
  const mounted = useMounted()

  if (!mounted) return <CartSkeleton />
  return <CartContent />
}

function CartContent() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const items = useCartStore((s) => s.items)
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const clearCart = useCartStore((s) => s.clearCart)
  const subtotal = useCartStore((s) => s.total())

  const createOrder = useCreateOrder()

  function handlePlaceOrder() {
    if (items.length === 0 || createOrder.isPending) return

    if (!isAuthenticated) {
      // Middleware also gates /cart, but the session cookie can outlive the
      // client token state — route explicitly to login with a redirect back.
      toast('Please sign in to place your order.', { icon: '🔒' })
      router.push('/login?redirect=/cart')
      return
    }

    // ONLY bookId + quantity — the backend computes prices, stock and total.
    createOrder.mutate(
      { items: items.map((item) => ({ bookId: item.book.id, quantity: item.quantity })) },
      {
        onSuccess: (order) => {
          clearCart() // zustand persist writes the empty cart to localStorage
          toast.success(`Order #${order.id} placed`)
          router.push(`/orders/${order.id}`)
        },
        onError: (error) => {
          toast.error(
            getApiErrorMessage(error, 'Could not place your order. Please try again.'),
          )
        },
      },
    )
  }

  if (items.length === 0) return <EmptyCart />

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* Items */}
      <ul className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((item) => (
            <CartRow
              key={item.book.id}
              item={item}
              onRemove={() => {
                removeItem(item.book.id)
                toast(`Removed from cart`, { icon: '🗑️' })
              }}
              onUpdateQuantity={(quantity) => updateQuantity(item.book.id, quantity)}
            />
          ))}
        </AnimatePresence>
      </ul>

      {/* Summary */}
      <motion.aside
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="rounded-xl border border-border bg-surface-elevated p-6 lg:sticky lg:top-24"
      >
        <h2 className="font-serif text-lg font-semibold text-ink">Order summary</h2>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-ink-secondary">Subtotal</span>
          <span className="font-semibold text-ink">{formatCurrency(subtotal)}</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-tertiary">
          Final prices and the order total are confirmed by the server when you place the
          order.
        </p>

        <Button
          size="lg"
          className="mt-5 w-full"
          loading={createOrder.isPending}
          disabled={items.length === 0}
          onClick={handlePlaceOrder}
        >
          {createOrder.isPending ? 'Placing order…' : 'Place Order'}
        </Button>

        <Link
          href="/books"
          className="mt-3 block text-center text-sm text-ink-secondary transition-colors hover:text-ink"
        >
          Continue shopping
        </Link>
      </motion.aside>
    </div>
  )
}

function CartRow({
  item,
  onRemove,
  onUpdateQuantity,
}: {
  item: CartItem
  onRemove: () => void
  onUpdateQuantity: (quantity: number) => void
}) {
  const { book, quantity } = item
  const lineTotal = book.price * quantity

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.25 } }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <div className="flex gap-4 rounded-xl border border-border bg-surface-elevated p-4 transition-all duration-200 hover:border-border-strong hover:shadow-elevated sm:gap-5 sm:p-5">
        {/* Cover */}
        <Link
          href={`/books/${book.id}`}
          className="relative aspect-2/3 w-20 shrink-0 self-start overflow-hidden rounded-lg bg-surface-muted sm:w-24"
        >
          {book.coverImage ? (
            <Image
              src={book.coverImage}
              alt={`Cover of ${book.title}`}
              fill
              sizes="96px"
              className="object-cover transition-transform duration-300 hover:scale-[1.03]"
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
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link href={`/books/${book.id}`}>
                <h3 className="truncate text-base font-semibold text-ink transition-colors hover:text-accent">
                  {book.title}
                </h3>
              </Link>
              {book.author && (
                <p className="mt-0.5 truncate text-xs text-ink-tertiary">{book.author}</p>
              )}
            </div>
            <span className="shrink-0 text-sm font-medium text-ink">
              {formatCurrency(book.price)}
            </span>
          </div>

          <div className="mt-auto flex items-center justify-between pt-4">
            {/* Quantity stepper */}
            <div className="flex h-9 items-center rounded-md border border-border-strong bg-surface-elevated">
              <button
                type="button"
                onClick={() => onUpdateQuantity(quantity - 1)}
                disabled={quantity <= 1}
                aria-label={`Decrease quantity of ${book.title}`}
                className="flex h-full w-9 items-center justify-center text-ink-secondary transition-colors hover:text-ink disabled:pointer-events-none disabled:opacity-40"
              >
                −
              </button>
              <span
                className="w-8 text-center text-sm font-medium text-ink"
                aria-live="polite"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(quantity + 1)}
                disabled={book.stockQuantity !== undefined && quantity >= book.stockQuantity}
                aria-label={`Increase quantity of ${book.title}`}
                className="flex h-full w-9 items-center justify-center text-ink-secondary transition-colors hover:text-ink disabled:pointer-events-none disabled:opacity-40"
              >
                +
              </button>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-base font-semibold text-ink">
                {formatCurrency(lineTotal)}
              </span>
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${book.title} from cart`}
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
                Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.li>
  )
}

function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-xl border border-border bg-surface-elevated p-12 text-center"
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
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
            d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
          />
        </svg>
      </div>
      <h2 className="mt-5 font-serif text-xl font-bold text-ink">Your cart is empty</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
        Browse the catalogue and add a few books — they will be waiting for you here.
      </p>
      <Link
        href="/books"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
      >
        Continue Shopping
      </Link>
    </motion.div>
  )
}

function CartSkeleton() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="flex gap-4 rounded-xl border border-border bg-surface-elevated p-4 sm:p-5"
          >
            <Skeleton className="aspect-2/3 w-20 shrink-0 self-start rounded-lg sm:w-24" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-24" />
              <div className="mt-auto flex items-center justify-between pt-4">
                <Skeleton className="h-9 w-28" rounded="sm" />
                <Skeleton className="h-5 w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-56 w-full rounded-xl lg:sticky lg:top-24" />
    </div>
  )
}
