import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useChatStore } from '@/store/chat.store'
import {
  createConversation,
  getConversations,
  getConversationMessages,
  markConversationMessagesAsRead,
  sendMessage,
} from '@/lib/api/chat'
import type { Conversation, Message } from '@/types/chat'

export const conversationsKeys = {
  all: ['conversations'] as const,
}

export const conversationMessagesKeys = {
  all: ['conversations', 'messages'] as const,
  list: (conversationId: number) =>
    [...conversationMessagesKeys.all, conversationId] as const,
}

/**
 * The current user's conversations. Backend returns them ordered (newest
 * activity first) — the list is rendered in that exact order, never re-sorted.
 */
export function useConversations() {
  return useQuery({
    queryKey: conversationsKeys.all,
    queryFn: getConversations,
    staleTime: 30 * 1000,
  })
}

/**
 * Messages for one conversation. The backend returns them oldest-first
 * (chronological) — the window renders them in that exact order.
 */
export function useConversationMessages(conversationId: number) {
  return useQuery({
    queryKey: conversationMessagesKeys.list(conversationId),
    queryFn: () => getConversationMessages(conversationId),
    enabled: Number.isInteger(conversationId) && conversationId > 0,
    staleTime: 30 * 1000,
  })
}

/**
 * Reactive handle on the single shared SignalR connection.
 * Status comes from the chat store, updated by lib/api/chatHub.ts; consuming
 * components never create their own connection.
 */
export function useChatConnection() {
  const status = useChatStore((s) => s.status)

  return useMemo(
    () => ({
      status,
      isConnected: status === 'connected',
      isConnecting: status === 'connecting' || status === 'reconnecting',
    }),
    [status],
  )
}

/**
 * Open (or reuse) the publisher conversation for a book. The returned
 * Conversation is invalidated on success so the conversations list reflects
 * the new thread — the caller navigates to /chat/{id}.
 */
export function useCreateConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (bookId: number) => createConversation(bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conversationsKeys.all })
    },
  })
}

/**
 * Send a message in a conversation. bookId is always null for now — nothing
 * in the UI attaches a book reference to a message yet.
 *
 * On success the returned Message is appended to the in-memory message list
 * (no full refetch), and the conversation list row is bumped with the new
 * lastMessage/lastMessageAt — order stays as the backend returned it.
 */
export function useSendConversationMessage(conversationId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (content: string) => sendMessage(conversationId, { content, bookId: null }),
    onSuccess: (message: Message) => {
      const messagesKey = conversationMessagesKeys.list(conversationId)
      queryClient.setQueryData<Message[]>(messagesKey, (old) => {
        // The SignalR echo of the very same message may already be in the
        // cache (broadcast can beat the REST response) — never double-insert.
        if (old && old.some((m) => m.id === message.id)) return old
        return old ? [...old, message] : old
      })

      queryClient.setQueryData<Conversation[]>(conversationsKeys.all, (old) =>
        old?.map((c) =>
          c.id === conversationId
            ? { ...c, lastMessage: message.content, lastMessageAt: message.sentAt }
            : c,
        ),
      )
    },
  })
}

/**
 * Mark a conversation's messages as read (PATCH /conversations/{id}/messages/read).
 *
 * The PATCH is idempotent and the backend only allows the owning participant.
 * On success the conversation row's unreadCount is reset locally and every
 * cached message in that thread flips to isRead — the list updates immediately
 * without a refetch.
 */
export function useMarkConversationAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (conversationId: number) => markConversationMessagesAsRead(conversationId),
    onSuccess: (_data, conversationId) => {
      queryClient.setQueryData<Conversation[]>(conversationsKeys.all, (old) =>
        old?.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c)),
      )

      queryClient.setQueryData<Message[]>(
        conversationMessagesKeys.list(conversationId),
        (old) => old?.map((m) => ({ ...m, isRead: true })),
      )
    },
  })
}