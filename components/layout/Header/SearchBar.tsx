'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Header search box — submits to /books?search=<query>, where the books
 * page runs the actual search against GET /books.
 */
export function SearchBar() {
  const router = useRouter()
  const [query, setQuery] = useState('')

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    router.push(q ? `/books?search=${encodeURIComponent(q)}` : '/books')
  }

  return (
    <form onSubmit={onSubmit} role="search" className="flex-1 max-w-sm hidden md:block">
      <div className="relative">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14" height="14"
          fill="none" viewBox="0 0 24 24"
          stroke="currentColor" strokeWidth={2}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-tertiary pointer-events-none"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
          type="search"
          placeholder="Search books…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-9 pl-8 pr-3 text-sm text-ink bg-surface-muted border border-border rounded-md placeholder:text-ink-tertiary hover:border-border-strong focus:outline-none focus:border-accent focus:bg-surface-elevated transition-colors"
        />
      </div>
    </form>
  )
}