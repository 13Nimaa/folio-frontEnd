import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr'
import { useAuthStore } from '@/store/auth.store'
import { useChatStore } from '@/store/chat.store'
import type { Message } from '@/types/chat'

/**
 * Singleton SignalR chat connection for the *current* logged-in user.
 *
 * The hub URL is derived from the same base URL the REST client uses
 * (NEXT_PUBLIC_API_URL or the localhost fallback in lib/api/client.ts) so the
 * realtime layer talks to the same backend as the REST layer. Trailing
 * slashes are stripped — unlike axios (which normalizes joins), string
 * interpolation here would otherwise produce "//hubs/chat".
 */
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5097'
).replace(/\/+$/, '')

const HUB_URL = `${API_BASE}/hubs/chat`

type MessageHandler = (message: Message) => void

let connection: HubConnection | null = null
let startPromise: Promise<HubConnection> | null = null
const messageHandlers = new Set<MessageHandler>()

/**
 * Subscribe to incoming chat messages. Returns an unsubscribe function.
 * Registration survives automatic reconnects — the handler set lives for the
 * lifetime of the module, not the connection.
 */
export function subscribeToChatMessages(handler: MessageHandler): () => void {
  messageHandlers.add(handler)
  return () => {
    messageHandlers.delete(handler)
  }
}

function attachEventHandlers(hub: HubConnection) {
  hub.on('ReceiveMessage', (message: Message) => {
    messageHandlers.forEach((handler) => {
      try {
        handler(message)
      } catch {
        // A consumer error must not break delivery to other consumers.
      }
    })
  })

  // Reconnecting (automatic reconnect window) / reconnected / closed.
  // Every callback checks it still owns the live slot: an older hub that
  // disconnectChatHub already tore down (stop-during-start, logout, teardown)
  // must not clobber the store status of the current connection.
  hub.onreconnecting(() => {
    if (connection === hub) useChatStore.getState().setStatus('reconnecting')
  })
  hub.onreconnected(() => {
    if (connection === hub) useChatStore.getState().setStatus('connected')
  })
  hub.onclose(() => {
    if (connection === hub) {
      useChatStore.getState().setStatus('disconnected')
      connection = null
    }
  })
}

/**
 * Start the single shared connection. The access token is read from the
 * existing auth store on every (re)connect via accessTokenFactory — no new
 * token storage. Idempotent: concurrent callers share the same start.
 */
export async function connectChatHub(): Promise<HubConnection> {
  if (startPromise) return startPromise

  const { isAuthenticated, accessToken } = useAuthStore.getState()
  if (!isAuthenticated || !accessToken) {
    return Promise.reject(new Error('Not authenticated — cannot open the chat connection.'))
  }

  const hub = new HubConnectionBuilder()
    .withUrl(HUB_URL, {
      accessTokenFactory: () => useAuthStore.getState().accessToken ?? '',
    })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build()

  connection = hub
  attachEventHandlers(hub)
  useChatStore.getState().setStatus('connecting')

  // Start the hub. Guards protect the shared `connection` slot and `status`
  // from a stale attempt settling after a disconnect/restart took over.
  const attempt = (async () => {
    try {
      await hub.start()
      if (connection === hub) useChatStore.getState().setStatus('connected')
      return hub
    } catch (error) {
      if (connection === hub) {
        useChatStore.getState().setStatus('disconnected')
        connection = null
      }
      throw error
    }
  })()

  startPromise = attempt
  attempt
    .catch(() => {
      // Swallowed — the caller owns error handling.
    })
    .then(() => {
      // Only clear the slot we still own; a newer connect may have replaced us.
      if (startPromise === attempt) startPromise = null
    })

  return startPromise
}

/**
 * Stop the connection and clean up. Safe to call when nothing is connected —
 * used on logout and provider unmount.
 */
export async function disconnectChatHub(): Promise<void> {
  startPromise = null
  const hub = connection
  connection = null
  if (hub && hub.state !== HubConnectionState.Disconnected) {
    hub.off('ReceiveMessage')
    try {
      await hub.stop()
    } catch {
      // Stopping an already-stopped/errored hub is fine to ignore.
    }
  }
  useChatStore.getState().setStatus('idle')
}