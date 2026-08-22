import { apiClient } from './client'
import type { Conversation, CreateMessageRequest, Message } from '@/types/chat'

/**
 * Chat API client (real-time user-to-user messaging).
 *
 * All requests are Bearer-authenticated through apiClient, and conversation
 * references use the current user's token server-side.
 */

/** List the current user's conversations, newest first. */
export async function getConversations(): Promise<Conversation[]> {
  const { data } = await apiClient.get<Conversation[]>('/conversations')
  return data
}

/** Messages for one conversation, in send order. */
export async function getConversationMessages(conversationId: number): Promise<Message[]> {
  const { data } = await apiClient.get<Message[]>(`/conversations/${conversationId}/messages`)
  return data
}

/** Open (or reuse) the conversation with the publisher of a book. */
export async function createConversation(bookId: number): Promise<Conversation> {
  const { data } = await apiClient.post<Conversation>(`/conversations/books/${bookId}`)
  return data
}

/** Send a message; the backend fans it out over SignalR on /hubs/chat. */
export async function sendMessage(
  conversationId: number,
  request: CreateMessageRequest,
): Promise<Message> {
  const { data } = await apiClient.post<Message>(
    `/conversations/${conversationId}/messages`,
    request,
  )
  return data
}

/** Mark all messages in a conversation as read. */
export async function markConversationMessagesAsRead(conversationId: number): Promise<void> {
  await apiClient.patch(`/conversations/${conversationId}/messages/read`)
}