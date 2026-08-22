'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import {
  useChatConnection,
  useConversationMessages,
  useMarkConversationAsRead,
} from '@/hooks/useChat'
import { useChatStore } from '@/store/chat.store'
import { cn } from '@/lib/utils/cn'
import { ChatAvatar } from '../ChatAvatar'
import { MessageComposer } from '../MessageComposer'
import { MessageList } from '../MessageList'
import type { Conversation } from '@/types/chat'

interface ChatWindowProps {
  conversationId: number
  /** Conversation details for the header (name + profile image). Optional —
   * the parent may pass the row object it already has from the list. */
  conversation?: Conversation | null
  className?: string
}

/**
 * Chat window: header (other participant + back on mobile) + message history
 * + composer. One shared SignalR connection (see lib/api/chatHub.ts) feeds
 * new messages into the cached history while it is open.
 */
export function ChatWindow({ conversationId, conversation, className }: ChatWindowProps) {
  const { user } = useAuth()
  const { status: connectionStatus } = useChatConnection()
  const { data: messages, isLoading, isError, refetch } = useConversationMessages(conversationId)
  const { mutate: markRead } = useMarkConversationAsRead()
  const lastMarkedReadRef = useRef<number | null>(null)

  // Tell the sharing layer which thread is open so incoming SignalR messages
  // append here (and don't bump unread) vs. merely updating the list.
  useEffect(() => {
    useChatStore.getState().setActiveConversationId(conversationId)
    return () => useChatStore.getState().setActiveConversationId(null)
  }, [conversationId])

  // Mark messages as read once the thread's history has loaded. Fires on open
  // and again when the user switches back to an already-opened thread (the
  // ref tracks the last marked id), but never on every render.
  useEffect(() => {
    if (!Number.isInteger(conversationId) || conversationId <= 0) return
    if (isLoading || isError) return
    if (lastMarkedReadRef.current === conversationId) return

    lastMarkedReadRef.current = conversationId
    markRead(conversationId, {
      // If the PATCH fails, unlock the thread so opening it again (or a later
      // dep change) retries instead of leaving the unread badge stuck.
      onError: () => {
        lastMarkedReadRef.current = null
      },
    })
  }, [conversationId, isLoading, isError, markRead])

  const otherUserName = conversation?.otherUserName.trim() ? conversation.otherUserName : 'Conversation'
  const otherUserProfileImage = conversation?.otherUserProfileImage ?? null

  const liveStatusLabel =
    connectionStatus === 'reconnecting'
      ? 'Reconnecting…'
      : connectionStatus === 'connecting'
        ? 'Connecting…'
        : connectionStatus === 'disconnected'
          ? 'Offline'
          : null

  return (
    <section
      className={cn(
        'flex h-[60vh] min-h-0 flex-col rounded-xl border border-border bg-surface-elevated sm:h-[65vh] sm:rounded-2xl',
        className,
      )}
    >
      <header className="flex items-center gap-2 border-b border-border px-3 py-3 sm:gap-3 sm:px-4">
        {/* Mobile-only back to the conversation list */}
        <Link
          href="/chat"
          aria-label="Back to conversations"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98] md:hidden"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </Link>

        <ChatAvatar name={otherUserName} image={otherUserProfileImage} size="lg" />
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-ink">{otherUserName}</h2>
          {liveStatusLabel ? (
            <p
              role="status"
              aria-live="polite"
              className="flex items-center gap-1.5 text-xs text-ink-tertiary"
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 shrink-0 rounded-full',
                  connectionStatus === 'disconnected' ? 'bg-error' : 'bg-warning',
                )}
                aria-hidden
              />
              {liveStatusLabel}
            </p>
          ) : (
            <p className="text-xs text-ink-tertiary">Messages</p>
          )}
        </div>
      </header>

      <MessageList
        // Remount per conversation so scroll state and the "first load" flag
        // reset cleanly when the thread changes.
        key={conversationId}
        messages={messages}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        currentUserId={user?.id ?? null}
        otherUserName={otherUserName}
        otherUserProfileImage={otherUserProfileImage}
      />

      <MessageComposer conversationId={conversationId} />
    </section>
  )
}