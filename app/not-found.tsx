import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Page not found',
}

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-8xl font-bold text-border-strong select-none">404</p>
      <h1 className="mt-4 font-serif text-2xl font-bold text-ink">This page doesn't exist</h1>
      <p className="mt-2 text-ink-secondary text-sm max-w-sm">
        The page you're looking for may have been moved, deleted, or never existed.
      </p>
      <Link
        href="/"
        className="mt-8 h-10 px-6 inline-flex items-center text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-md transition-colors"
      >
        Back to home
      </Link>
    </div>
  )
}
