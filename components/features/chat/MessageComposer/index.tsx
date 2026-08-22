'use client'

import { useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { useSendConversationMessage } from '@/hooks/useChat'
import { Button } from '@/components/ui/Button'
import { getApiErrorMessage } from '@/lib/utils/api-error'

const MAX_MESSAGE_LENGTH = 4000
const SEND_FAILED_FALLBACK = 'Your message could not be sent. Please try again.'

interface MessageComposerProps {
  conversationId: number
}

/**
 * Single-line composer matching the app's default input conventions
 * (Input look: surface-muted, border, rounded-md). Enter submits via the
 * surrounding form; the send button submits too. No fake/optimistic message is
 * created — the input clears only after the POST succeeds. On failure the
 * draft is kept and an error toast is shown.
 */
export function MessageComposer({ conversationId }: MessageComposerProps) {
  const [draft, setDraft] = useState('')
  const send = useSendConversationMessage(conversationId)

  const trimmed = draft.trim()
  const canSend =
    trimmed.length > 0 &&
    trimmed.length <= MAX_MESSAGE_LENGTH &&
    !send.isPending

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSend) return

    send.mutate(trimmed, {
      onSuccess: () => setDraft(''),
      onError: (error) => toast.error(getApiErrorMessage(error, SEND_FAILED_FALLBACK)),
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-border p-3 sm:px-4"
    >
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Type a message…"
          aria-label="Message"
          autoComplete="off"
          required
          className="h-10 min-w-0 flex-1 rounded-md border border-border bg-surface-muted px-3 text-sm text-ink transition-colors duration-150 placeholder:text-ink-tertiary focus:border-accent focus:bg-surface-elevated focus:outline-none disabled:opacity-50"
        />
        <Button
          type="submit"
          iconOnly
          size="md"
          loading={send.isPending}
          disabled={!canSend}
          aria-label="Send message"
          title="Send message"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
            />
          </svg>
        </Button>
      </div>
    </form>
  )
}