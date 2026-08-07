import Link from 'next/link'
import { CartIcon } from './CartIcon'
import { UserMenu } from './UserMenu'

const navLinks = [
  { href: '/books', label: 'Books' },
  { href: '/categories', label: 'Categories' },
]

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface-elevated/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-8">

          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center gap-2">
            <span className="font-serif text-xl font-bold text-ink tracking-tight">
              Folio
            </span>
            <span className="hidden sm:block w-px h-4 bg-border" />
            <span className="hidden sm:block text-xs text-ink-tertiary tracking-widest uppercase">
              Books
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Search */}
          <div className="flex-1 max-w-sm hidden md:block">
            <Link
              href="/search"
              className="flex items-center gap-2 h-9 w-full px-3 text-sm text-ink-tertiary bg-surface-muted border border-border rounded-md hover:border-border-strong transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              Search books…
            </Link>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <CartIcon />
            <UserMenu />
          </div>

        </div>
      </div>
    </header>
  )
}
