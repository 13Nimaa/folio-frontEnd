import { create } from 'zustand'

export type ChatConnectionStatus =
  | 'idle' // no connection started this session
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'

interface ChatState {
  status: ChatConnectionStatus
  /** Conversation currently open in the ChatWindow, if any. */
  activeConversationId: number | null
  setStatus: (status: ChatConnectionStatus) => void
  setActiveConversationId: (conversationId: number | null) => void
}

/** Connection status + which thread is open — pure UI/state, no tokens here. */
export const useChatStore = create<ChatState>()((set) => ({
  status: 'idle',
  activeConversationId: null,
  setStatus: (status) => set({ status }),
  setActiveConversationId: (conversationId) => set({ activeConversationId: conversationId }),
}))