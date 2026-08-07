import Link from 'next/link'

const links = {
  Shop: [
    { href: '/books', label: 'All Books' },
    { href: '/categories', label: 'Categories' },
  ],
  Account: [
    { href: '/login', label: 'Sign In' },
    { href: '/register', label: 'Create Account' },
    { href: '/orders', label: 'My Orders' },
    { href: '/wishlist', label: 'Wishlist' },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-elevated mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-2">
            <Link href="/" className="font-serif text-lg font-bold text-ink">Folio Books</Link>
            <p className="mt-2 text-sm text-ink-secondary leading-relaxed max-w-xs">
              A curated collection of books across every genre. Find your next favourite read.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h3 className="text-xs font-semibold tracking-widest uppercase text-ink-tertiary mb-3">
                {title}
              </h3>
              <ul className="space-y-2">
                {items.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="text-sm text-ink-secondary hover:text-ink transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-ink-tertiary">© {new Date().getFullYear()} Folio Books. All rights reserved.</p>
          <p className="text-xs text-ink-tertiary">Built with Next.js &amp; ASP.NET Core</p>
        </div>
      </div>
    </footer>
  )
}
