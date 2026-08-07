import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Folio Books — Find Your Next Read',
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative border-b border-border bg-surface-elevated">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-accent mb-4">
              Curated reading
            </p>
            <h1 className="font-serif text-5xl md:text-6xl font-bold text-ink leading-[1.1] tracking-tight">
              Books that stay
              <br />
              <span className="text-ink-secondary">with you.</span>
            </h1>
            <p className="mt-6 text-lg text-ink-secondary leading-relaxed max-w-md">
              A carefully curated collection across fiction, non-fiction, science, history, and more. Find your next great read.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/books"
                className="h-11 px-6 inline-flex items-center text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-md transition-colors"
              >
                Browse catalogue
              </Link>
              <Link
                href="/categories"
                className="h-11 px-6 inline-flex items-center text-sm font-medium text-ink border border-border hover:bg-surface-muted rounded-md transition-colors"
              >
                By category
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories strip */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="font-serif text-2xl font-bold text-ink mb-6">Browse by genre</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {['Fiction', 'Non-fiction', 'Science', 'History', 'Biography', 'Philosophy'].map((cat) => (
              <Link
                key={cat}
                href={`/categories`}
                className="flex items-center justify-center h-16 text-sm font-medium text-ink-secondary bg-surface-muted border border-border rounded-md hover:border-accent hover:text-accent hover:bg-accent-subtle transition-colors"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-ink">Ready to find your next book?</h2>
        <p className="mt-3 text-ink-secondary max-w-md mx-auto">
          Thousands of titles across every genre. Free shipping on orders over $40.
        </p>
        <Link
          href="/books"
          className="mt-6 inline-flex h-11 px-8 items-center text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-md transition-colors"
        >
          Explore all books
        </Link>
      </section>
    </div>
  )
}
