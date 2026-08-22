import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ChatDashboard } from '@/components/features/chat/ChatDashboard'

interface ChatConversationPageProps {
  params: Promise<{ conversationId: string }>
}

/** Guard so a non-numeric id 404s instead of rendering an eternal skeleton. */
function parseConversationId(raw: string): number {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : NaN
}

export async function generateMetadata({ params }: ChatConversationPageProps): Promise<Metadata> {
  const { conversationId } = await params
  return { title: `Conversation ${conversationId}` }
}

export default async function ChatConversationPage({ params }: ChatConversationPageProps) {
  const { conversationId } = await params
  const id = parseConversationId(conversationId)
  if (Number.isNaN(id)) notFound()
  return <ChatDashboard conversationId={id} />
}