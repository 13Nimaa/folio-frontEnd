'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useConversations } from '@/hooks/useChat'
import { formatRelativeDate, truncate } from '@/lib/utils/format'
import { cn } from '@/lib/utils/cn'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { ChatAvatar } from '../ChatAvatar'
import type { Conversation } from '@/types/chat'

interface ConversationListProps {
  /** Id of the conversation currently open — gets the accent highlight state. */
  activeConversationId?: number | null
  /** Fired when a conversation is selected (in addition to routing). */
  onSelect?: (conversation: Conversation) => void
}

const NO_MESSAGES_TEXT = 'No messages yet — start the conversation'
const MAX_PREVIEW_LENGTH = 80

/**
 * List of the current user's conversations.
 *
 * Content and order come from GET /conversations — the backend is the source
 * of truth, so rows are rendered in the exact order returned. Each row links
 * to the conversation route the main chat page will mount at later.
 */
export function ConversationList({ activeConversationId, onSelect }: ConversationListProps) {
  const { data: conversations, isLoading, isError, refetch } = useConversations()

  if (isLoading) return <ConversationListSkeleton />

  if (isError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="rounded-xl border border-border bg-surface-elevated p-10 text-center"
      >
        <p className="text-sm text-ink-secondary">
          Something went wrong while loading your conversations.
        </p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </motion.div>
    )
  }

  if (!conversations || conversations.length === 0) return <EmptyConversations />

  return (
    <ul className="flex flex-col gap-2">
      {conversations.map((conversation, index) => (
        <motion.li
          key={conversation.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut', delay: index * 0.04 }}
        >
          <ConversationItem
            conversation={conversation}
            isActive={conversation.id === activeConversationId}
            onSelect={onSelect}
          />
        </motion.li>
      ))}
    </ul>
  )
}

interface ConversationItemProps {
  conversation: Conversation
  isActive: boolean
  onSelect?: (conversation: Conversation) => void
}

function ConversationItem({ conversation, isActive, onSelect }: ConversationItemProps) {
  const { id, otherUserName, otherUserProfileImage, lastMessage, lastMessageAt, unreadCount } =
    conversation
  const unread = (unreadCount ?? 0) > 0
  const preview = lastMessage ? truncate(lastMessage, MAX_PREVIEW_LENGTH) : NO_MESSAGES_TEXT

  return (
    <Link
      href={`/chat/${id}`}
      onClick={() => onSelect?.(conversation)}
      aria-current={isActive ? 'true' : undefined}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 sm:p-4',
        isActive
          ? 'border-accent bg-accent-subtle ring-1 ring-accent'
          : unread
            ? 'border-border-strong bg-accent-subtle hover:border-accent'
            : 'border-border bg-surface-elevated hover:border-border-strong hover:shadow-card',
      )}
    >
      <ChatAvatar name={otherUserName} image={otherUserProfileImage} unread={unread} />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p
            className={cn(
              'truncate text-sm',
              unread || isActive ? 'font-semibold text-ink' : 'font-medium text-ink',
            )}
          >
            {otherUserName}
          </p>
          {lastMessageAt && (
            <span
              className={cn(
                'shrink-0 text-xs',
                unread ? 'font-medium text-accent' : 'text-ink-tertiary',
              )}
            >
              {formatRelativeDate(lastMessageAt)}
            </span>
          )}
        </div>

        <div className="mt-0.5 flex items-center justify-between gap-3">
          <p
            className={cn(
              'truncate text-sm',
              lastMessage
                ? unread
                  ? 'text-ink-secondary'
                  : 'text-ink-tertiary'
                : 'italic text-ink-tertiary',
            )}
          >
            {preview}
          </p>
          {unread && <UnreadCountBadge count={unreadCount} />}
        </div>
      </div>
    </Link>
  )
}

function UnreadCountBadge({ count }: { count: number }) {
  return (
    <Badge className="shrink-0 bg-accent text-white" aria-label={`${count} unread messages`}>
      {count > 99 ? '99+' : count}
    </Badge>
  )
}

function EmptyConversations() {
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
            d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
          />
        </svg>
      </div>
      <h2 className="mt-5 font-serif text-xl font-bold text-ink">No conversations yet</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-ink-secondary">
        When you message a publisher about one of their books, your conversations
        will show up here.
      </p>
    </motion.div>
  )
}

function ConversationListSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated p-3 sm:p-4"
        >
          <Skeleton className="h-10 w-10 shrink-0" rounded="full" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-12" />
            </div>
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-3 w-44 sm:w-56" />
              <Skeleton className="h-4 w-6" rounded="sm" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}