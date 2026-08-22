/** Matches ConversationDto returned by the backend chat API. */
export interface Conversation {
  id: number
  customerId: number
  publisherId: number
  otherUserId: number
  otherUserName: string
  otherUserProfileImage: string
  lastMessage: string | null
  createdAt: string
  lastMessageAt: string | null
  unreadCount: number
}

/** Matches MessageDto returned by the backend chat API. */
export interface Message {
  id: number
  conversationId: number
  senderId: number
  content: string
  bookId: number | null
  sentAt: string
  isRead: boolean
}

/** Body for POST /conversations/{conversationId}/messages. */
export interface CreateMessageRequest {
  content: string
  bookId?: number | null
}