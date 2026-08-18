'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useOrders } from '@/hooks/useOrders'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { OrderStatusBadge } from '../OrderStatusBadge'

export function OrdersList() {
  const { data: orders, isLoading, isError, refetch } = useOrders()

  if (isLoading) return <OrdersSkeleton />

  if (isError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="rounded-xl border border-border bg-surface-elevated p-10 text-center"
      >
        <p className="text-sm text-ink-secondary">
          Something went wrong while loading your orders.
        </p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </motion.div>
    )
  }

  // Backend already returns newest first; sort defensively for presentation.
  const sorted = [...(orders ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  if (sorted.length === 0) return <EmptyOrders />

  return (
    <ul className="flex flex-col gap-3">
      {sorted.map((order, index) => (
        <motion.li
          key={order.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut', delay: index * 0.04 }}
        >
          <Link
            href={`/orders/${order.id}`}
            className="group flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-elevated p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated sm:p-5"
          >
            <div className="min-w-0">
              <p className="font-semibold text-ink transition-colors group-hover:text-accent">
                Order #{order.id}
              </p>
              <p className="mt-1 text-xs text-ink-tertiary">{formatDate(order.createdAt)}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              <OrderStatusBadge status={order.status} />
              <span className="text-base font-semibold text-ink">
                {formatCurrency(order.totalPrice)}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                className="hidden text-ink-tertiary transition-transform group-hover:translate-x-0.5 sm:block"
                aria-hidden
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </div>
          </Link>
        </motion.li>
      ))}
    </ul>
  )
}

function EmptyOrders() {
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
            d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
          />
        </svg>
      </div>
      <h2 className="mt-5 font-serif text-xl font-bold text-ink">No orders yet</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
        When you place your first order it will show up here with its status and total.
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

function OrdersSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-elevated p-4 sm:p-5"
        >
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
          <div className="flex items-center gap-4">
            <Skeleton className="h-5 w-20" rounded="sm" />
            <Skeleton className="h-5 w-16" />
          </div>
        </div>
      ))}
    </div>
  )
}
