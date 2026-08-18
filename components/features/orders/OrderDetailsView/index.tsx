'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useOrder, useCancelOrder } from '@/hooks/useOrders'
import { getApiErrorMessage } from '@/lib/utils/api-error'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { OrderStatusBadge } from '../OrderStatusBadge'

interface OrderDetailsViewProps {
  orderId: number
}

export function OrderDetailsView({ orderId }: OrderDetailsViewProps) {
  const { data: order, isLoading, isError, error, refetch } = useOrder(orderId)
  const cancelMutation = useCancelOrder()
  const [confirmingCancel, setConfirmingCancel] = useState(false)

  if (!Number.isInteger(orderId) || orderId <= 0) return <NotFound />

  if (isLoading) return <OrderDetailsSkeleton />

  if (isError) {
    const status =
      error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { status?: number } }).response?.status
        : undefined
    return status === 404 ? (
      <NotFound />
    ) : (
      <LoadError onRetry={() => refetch()} />
    )
  }

  if (!order) return null

  function handleCancel() {
    cancelMutation.mutate(order!.id, {
      onSuccess: () => {
        setConfirmingCancel(false)
        toast.success('Order cancelled')
        // The mutation invalidates ['orders'] and ['order', id]; the refetch
        // shows the authoritative Cancelled status from the backend.
      },
      onError: (err) => {
        setConfirmingCancel(false)
        toast.error(getApiErrorMessage(err, 'This order could not be cancelled.'))
      },
    })
  }

  const canCancel = order.status === 'Pending'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {/* Breadcrumb */}
      <nav className="mb-6" aria-label="Breadcrumb">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm text-ink-secondary transition-colors hover:text-ink"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          All orders
        </Link>
      </nav>

      <div className="rounded-xl border border-border bg-surface-elevated p-6 sm:p-8">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              Order #{order.id}
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Items */}
        <div className="mt-8 border-t border-border">
          <h2 className="pt-6 font-serif text-lg font-semibold text-ink">Items</h2>
          <ul className="mt-4 flex flex-col divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.bookId} className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <Link
                    href={`/books/${item.bookId}`}
                    className="truncate text-sm font-medium text-ink transition-colors hover:text-accent"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-ink-tertiary">
                    {formatCurrency(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-ink">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Total — always the backend's authoritative value */}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-5">
          <span className="text-sm font-medium text-ink-secondary">Total</span>
          <span className="text-xl font-bold tracking-tight text-ink">
            {formatCurrency(order.totalPrice)}
          </span>
        </div>

        {/* Cancel — only for Pending orders */}
        {canCancel && (
          <div className="mt-6 border-t border-border pt-6">
            <AnimatePresence mode="wait" initial={false}>
              {confirmingCancel ? (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-wrap items-center gap-3"
                >
                  <p className="text-sm text-ink-secondary">Cancel this order?</p>
                  <Button
                    variant="destructive"
                    size="sm"
                    loading={cancelMutation.isPending}
                    onClick={handleCancel}
                  >
                    Yes, cancel order
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={cancelMutation.isPending}
                    onClick={() => setConfirmingCancel(false)}
                  >
                    Keep order
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="action"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setConfirmingCancel(true)}
                  >
                    Cancel Order
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  )
}

function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="font-serif text-3xl font-bold text-ink">Order not found</h1>
      <p className="mt-3 text-ink-secondary">
        This order may not exist or may belong to another account.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
      >
        Back to orders
      </Link>
    </div>
  )
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="py-24 text-center">
      <h1 className="font-serif text-3xl font-bold text-ink">Something went wrong</h1>
      <p className="mt-3 text-ink-secondary">We could not load this order. Please try again.</p>
      <Button variant="secondary" className="mt-6" onClick={onRetry}>
        Retry
      </Button>
    </div>
  )
}

function OrderDetailsSkeleton() {
  return (
    <div>
      <Skeleton className="mb-6 h-4 w-24" rounded="sm" />
      <div className="rounded-xl border border-border bg-surface-elevated p-6 sm:p-8">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-5 w-24" rounded="sm" />
        </div>
        <div className="mt-8 space-y-4 border-t border-border pt-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-5">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-6 w-24" />
        </div>
      </div>
    </div>
  )
}
