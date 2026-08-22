'use client'

import { useConversations } from '@/hooks/useChat'
import { cn } from '@/lib/utils/cn'
import { ConversationList } from '../ConversationList'
import { ChatWindow } from '../ChatWindow'

interface ChatDashboardProps {
  /** Conversation to open, if any (from the /chat/[conversationId] route). */
  conversationId?: number | null
}

/**
 * Chat page shell: persistent conversation sidebar + chat window.
 *
 * Desktop — sidebar and window side by side.
 * Mobile — either the list or the open chat (no selection shows the list;
 * the window has a back button), handled purely with responsive classes so
 * there is no duplicate state or matchMedia juggling.
 */
export function ChatDashboard({ conversationId = null }: ChatDashboardProps) {
  // Reused to enrich the chat header — the ConversationList's query shares the
  // same cache key, so this never triggers a second request.
  const { data: conversations } = useConversations()
  const conversation = conversations?.find((c) => c.id === conversationId) ?? null
  const hasSelection = conversationId != null

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-bold text-ink">Messages</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Chat with publishers about their books.
        </p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        {/* Conversation sidebar — hidden on mobile once a thread is open */}
        <aside
          className={cn(
            'flex flex-col overflow-hidden rounded-xl border border-border bg-surface-elevated md:h-[65vh] md:w-80 md:shrink-0',
            hasSelection ? 'hidden md:flex' : 'flex',
          )}
        >
          <h2 className="border-b border-border px-4 py-3 text-sm font-semibold text-ink">
            Conversations
          </h2>
          <div className="flex-1 overflow-y-auto p-3">
            <ConversationList activeConversationId={conversationId} />
          </div>
        </aside>

        {/* Chat area — hidden on mobile until a thread is selected */}
        <section className={cn('min-w-0 flex-1', hasSelection ? 'block' : 'hidden md:block')}>
          {hasSelection ? (
            <ChatWindow conversationId={conversationId} conversation={conversation} />
          ) : (
            <NoConversationSelected />
          )}
        </section>
      </div>
    </div>
  )
}

function NoConversationSelected() {
  return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface-elevated px-6 text-center sm:h-[65vh]">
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
      <p className="font-serif text-lg font-bold text-ink">Select a conversation</p>
      <p className="max-w-xs text-sm text-ink-secondary">
        Choose a conversation from the list to start reading messages.
      </p>
    </div>
  )
}