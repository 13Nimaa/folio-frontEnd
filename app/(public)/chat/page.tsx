import type { Metadata } from 'next'
import { ChatDashboard } from '@/components/features/chat/ChatDashboard'

export const metadata: Metadata = {
  title: 'Messages',
}

export default function ChatPage() {
  return <ChatDashboard />
}