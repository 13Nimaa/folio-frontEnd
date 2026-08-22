'use client'

import { Fragment, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils/cn'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { ChatAvatar } from '../ChatAvatar'
import { BookReferenceCard } from '../BookReferenceCard'
import { formatDate, formatTime } from '@/lib/utils/format'
import type { Message } from '@/types/chat'

interface MessageListProps {
  messages?: Message[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  /** Current authenticated user's id (string) — compared stringified with senderId. */
  currentUserId: string | null
  otherUserName: string
  otherUserProfileImage: string | null
  className?: string
}

/**
 * Scrollable chat history.
 *
 * The backend returns messages oldest-first, so they are rendered in that
 * order (chronological). A message is "own" when its senderId matches the
 * current user's id from the auth store. The auth user id is stored as a
 * string while the backend DTOs emit numeric ids, so both sides are
 * stringified before comparing — the match holds for either format.
 */
export function MessageList({
  messages,
  isLoading,
  isError,
  onRetry,
  currentUserId,
  otherUserName,
  otherUserProfileImage,
  className,
}: MessageListProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const hasDoneInitialScroll = useRef(false)
  const messageCount = messages?.length ?? 0
console.log(currentUserId);

  // Scroll to the latest message on first load; after that, only when the user
  // is already near the bottom so appended/older messages never yank the view.
  useEffect(() => {
    if (isLoading || isError || messageCount === 0) return

    if (!hasDoneInitialScroll.current) {
      hasDoneInitialScroll.current = true
      messagesEndRef.current?.scrollIntoView()
      return
    }

    const el = scrollContainerRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    if (distanceFromBottom < 120) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messageCount, isLoading, isError])

  if (isLoading) return <MessageListSkeleton className={className} />

  if (isError) {
    return (
      <div
        className={cn(
          'flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center',
          className,
        )}
      >
        <p className="text-sm text-ink-secondary">
          Something went wrong while loading messages.
        </p>
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    )
  }

  if (!messages || messages.length === 0) return <EmptyMessages className={className} />

  const currentUserIdValue = currentUserId?.trim() ?? ''

  return (
    <div
      ref={scrollContainerRef}
      className={cn('flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-5', className)}
    >
      <ul className="flex flex-col gap-1.5">
        {messages.map((message, index) => {
          const isOwn =
            currentUserIdValue !== '' && String(message.senderId) === currentUserIdValue
          const showDateDivider =
            index === 0 || !isSameDay(messages[index - 1].sentAt, message.sentAt)

          return (
            <Fragment key={message.id}>
              {showDateDivider && <DateDivider label={formatDate(message.sentAt)} />}
              <motion.li
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <MessageBubble
                  message={message}
                  isOwn={isOwn}
                  otherUserName={otherUserName}
                  otherUserProfileImage={otherUserProfileImage}
                />
              </motion.li>
            </Fragment>
          )
        })}
        <div ref={messagesEndRef} />
      </ul>
    </div>
  )
}

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
  otherUserName: string
  otherUserProfileImage: string | null
}

function MessageBubble({ message, isOwn, otherUserName, otherUserProfileImage }: MessageBubbleProps) {
  return (
    <div className={cn('flex items-end gap-2', isOwn && 'justify-end')}>
      {!isOwn && (
        <ChatAvatar name={otherUserName} image={otherUserProfileImage} size="sm" />
      )}

      <div className={cn('min-w-0 max-w-[80%] sm:max-w-[72%]', isOwn && 'text-right')}>
        <div
          className={cn(
            'inline-block max-w-full rounded-2xl px-3.5 py-2 text-left shadow-card',
            isOwn
              ? 'rounded-br-sm bg-accent text-white'
              : 'rounded-bl-sm border border-border bg-surface-elevated text-ink',
          )}
        >
          {message.bookId != null && (
            <BookReferenceCard bookId={message.bookId} className="mb-2" />
          )}
          {/* [overflow-wrap:anywhere] guarantees unbroken tokens (URLs, long
              words) wrap inside the bubble instead of overflowing the layout. */}
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-sm">{message.content}</p>
        </div>
        <time className="mt-1 block text-xs text-ink-tertiary">
          {formatTime(message.sentAt)}
        </time>
      </div>
    </div>
  )
}

function isSameDay(a: string, b: string): boolean {
  const da = new Date(a)
  const db = new Date(b)
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  )
}

function DateDivider({ label }: { label: string }) {
  return (
    <li className="mt-3 mb-1 flex justify-center">
      <span className="rounded-full border border-border bg-surface-muted px-3 py-0.5 text-xs text-ink-tertiary">
        {label}
      </span>
    </li>
  )
}

function EmptyMessages({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center',
        className,
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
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
            d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
          />
        </svg>
      </div>
      <p className="font-serif text-lg font-bold text-ink">No messages yet</p>
      <p className="max-w-xs text-sm text-ink-secondary">
        Messages in this conversation will appear here.
      </p>
    </div>
  )
}

function MessageListSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('flex flex-1 flex-col gap-3 px-4 py-4 sm:px-5', className)}
      aria-hidden
    >
      {Array.from({ length: 4 }).map((_, i) => {
        const isOwn = i % 2 === 1
        return (
          <div key={i} className={cn('flex items-end gap-2', isOwn && 'justify-end')}>
            {!isOwn && <Skeleton className="h-8 w-8 shrink-0" rounded="full" />}
            <div className={cn('w-40 sm:w-56', isOwn && 'text-right')}>
              <Skeleton className="h-10 w-full rounded-2xl" rounded="lg" />
              <Skeleton className="mt-1 ml-auto h-3 w-10" rounded="sm" />
            </div>
          </div>
        )
      })}
    </div>
  )
}