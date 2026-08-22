'use client'

import { useEffect } from 'react'
import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth.store'
import { useChatStore } from '@/store/chat.store'
import {
  connectChatHub,
  disconnectChatHub,
  subscribeToChatMessages,
} from '@/lib/api/chatHub'
import { conversationMessagesKeys, conversationsKeys } from '@/hooks/useChat'
import type { Conversation, Message } from '@/types/chat'

const RETRY_DELAY_MS = 5000

/**
 * Owns the single SignalR chat connection for the authenticated user.
 *
 * - Connects as soon as the auth store reports an authenticated user with a
 *   token; disconnects on logout or unmount.
 * - Dispatches ReceiveMessage payloads into the React Query cache:
 *   the open conversation's message list is appended to (deduplicated by id),
 *   every conversation row is bumped with lastMessage/lastMessageAt, and the
 *   unread count is incremented only for inactive threads and messages not
 *   sent by the current user.
 * - REST stays the persistence layer; this only handles real-time delivery.
 */
export function ChatProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()

  useEffect(() => {
    const unsubscribeMessages = subscribeToChatMessages((message) => {
      onIncomingMessage(queryClient, message)
    })

    /**
     * Connect only when auth says we may and no attempt is already running.
     * Failure is left to the watchdog — nothing sensitive is logged.
     */
    function ensureConnection() {
      const { isAuthenticated, accessToken } = useAuthStore.getState()
      if (!isAuthenticated || !accessToken) return

      const { status } = useChatStore.getState()
      if (status === 'connected' || status === 'connecting' || status === 'reconnecting') return

      connectChatHub().catch(() => {
        // Retried on the next watchdog tick.
      })
    }

    /** React immediately to login/logout instead of waiting for the watchdog. */
    function handleAuthChange() {
      const { isAuthenticated } = useAuthStore.getState()
      if (isAuthenticated) {
        ensureConnection()
      } else {
        void disconnectChatHub()
      }
    }

    // Watchdog: covers failed initial starts and connections that drop after
    // SignalR's automatic-reconnect window exhausts. No-ops once connected.
    const watchdog = setInterval(ensureConnection, RETRY_DELAY_MS)

    ensureConnection()
    const unsubscribeAuth = useAuthStore.subscribe(handleAuthChange)

    return () => {
      unsubscribeMessages()
      unsubscribeAuth()
      clearInterval(watchdog)
      void disconnectChatHub()
    }
  }, [queryClient])

  return <>{children}</>
}

/** Append a received message to the open conversation's cached list, deduped. */
function appendToOpenConversation(queryClient: QueryClient, message: Message) {
  const { activeConversationId } = useChatStore.getState()
  if (message.conversationId !== activeConversationId) return

  queryClient.setQueryData<Message[]>(
    conversationMessagesKeys.list(message.conversationId),
    (old) => {
      // Never duplicate a message that REST already returned (e.g. our own
      // send echoes back through SignalR with the same id) or that a previous
      // SignalR delivery added.
      if (old && old.some((m) => m.id === message.id)) return old

      // The thread is open and on screen, so an incoming message is read in
      // the current UI state — mirror that locally (the backend is told via
      // the mark-as-read PATCH when messages load).
      const viewable = { ...message, isRead: true }
      return old ? [...old, viewable] : [viewable]
    },
  )
}

/** Bump the conversation list row: lastMessage/lastMessageAt + unread when due. */
function updateConversationRow(queryClient: QueryClient, message: Message) {
  // Auth user id is a string while senderId is numeric — stringify both sides
  // so the "was this sent by me?" check holds for either format.
  const currentUserId = useAuthStore.getState().user?.id?.toString().trim() ?? ''
  const isOwn = currentUserId !== '' && message.senderId.toString() === currentUserId
  const { activeConversationId } = useChatStore.getState()
  const isActive = message.conversationId === activeConversationId

  queryClient.setQueryData<Conversation[]>(conversationsKeys.all, (old) => {
    if (!old) return old
    const index = old.findIndex((c) => c.id === message.conversationId)
    if (index === -1) return old

    const row = old[index]

    // Guard a reconnect redelivery of the very same message — don't re-bump.
    if (row.lastMessageAt === message.sentAt && row.lastMessage === message.content) {
      return old
    }

    const next = [...old]
    next[index] = {
      ...row,
      lastMessage: message.content,
      lastMessageAt: message.sentAt,
      // Unread counts only messages from the other side in threads that are
      // not currently open. Own messages are never marked unread.
      unreadCount: !isOwn && !isActive ? row.unreadCount + 1 : row.unreadCount,
    }
    return next
  })
}

function onIncomingMessage(queryClient: QueryClient, message: Message) {
  appendToOpenConversation(queryClient, message)
  updateConversationRow(queryClient, message)
}