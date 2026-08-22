'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'

export function UserMenu() {
  const { user, isAuthenticated, isHydrating, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  if (isHydrating) {
    return <div className="w-8 h-8 rounded-full bg-surface-muted animate-pulse" />
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-3">
        <Link href="/login" className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors">Sign in</Link>
        <Link href="/register" className="h-8 px-3.5 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-md flex items-center transition-colors">
          Join
        </Link>
      </div>
    )
  }

  const initials = user?.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} className="flex items-center gap-2 group">
        {user?.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.profileImage} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <span className="w-8 h-8 rounded-full bg-accent text-white text-xs font-semibold flex items-center justify-center">
            {initials}
          </span>
        )}
        <span className="hidden md:block text-sm font-medium text-ink group-hover:text-accent transition-colors">
          {user?.name.split(' ')[0]}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 bg-surface-elevated border border-border rounded-lg shadow-elevated py-1 z-50">
          <div className="px-3 py-2 border-b border-border">
            <p className="text-sm font-medium text-ink truncate">{user?.name}</p>
            <p className="text-xs text-ink-tertiary truncate">{user!.email}</p>
          </div>
          <nav className="py-1">
            <Link href="/profile" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors">Profile</Link>
            <Link href="/books/my" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors">My Books</Link>
            <Link href="/orders" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors">Orders</Link>
            <Link href="/chat" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors">Messages</Link>
            <Link href="/wishlist" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors">Wishlist</Link>
            {user!.role === 'Admin' && (
              <Link href="/admin" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors">Admin</Link>
            )}
          </nav>
          <div className="border-t border-border py-1">
            <button onClick={() => { setOpen(false); logout() }} className="w-full text-left px-3 py-2 text-sm text-error hover:bg-error-subtle transition-colors">
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
