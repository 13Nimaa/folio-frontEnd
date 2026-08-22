import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import { QueryProvider } from '@/providers/QueryProvider'
import { AuthProvider } from '@/providers/AuthProvider'
import { ChatProvider } from '@/providers/ChatProvider'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: 'Folio Books', template: '%s — Folio Books' },
  description: 'A curated online bookstore. Find your next favourite read.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col">
        <QueryProvider>
          <AuthProvider>
            <ChatProvider>
              {children}
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    background: '#ffffff',
                    color: '#0f0f0e',
                    border: '1px solid #e5e4e0',
                    borderRadius: '8px',
                    fontSize: '14px',
                  },
                }}
              />
            </ChatProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
