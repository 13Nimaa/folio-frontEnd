import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils/cn'
import { formatCurrency } from '@/lib/utils/format'

/** Optional rich book data — messages carry only `bookId`, so the card falls
 * back to a generic "Book #id" row unless book info is supplied. */
interface ReferencedBook {
  id: number
  title?: string
  author?: string
  coverImage?: string | null
  price?: number
}

interface BookReferenceCardProps {
  bookId: number
  book?: ReferencedBook
  className?: string
}

/**
 * Compact card linking to a book referenced inside a chat message.
 *
 * Purely presentational — it never fetches book data on its own, so it is safe
 * to render for every message without triggering a request per bubble.
 */
export function BookReferenceCard({ bookId, book, className }: BookReferenceCardProps) {
  const title = book?.title ?? `Book #${bookId}`

  return (
    <Link
      href={`/books/${bookId}`}
      className={cn(
        'group flex items-center gap-3 rounded-lg border border-border bg-surface p-2 transition-colors hover:border-accent hover:bg-accent-subtle',
        className,
      )}
    >
      {book?.coverImage ? (
        <Image
          src={book.coverImage}
          alt={`Cover of ${title}`}
          width={40}
          height={53}
          className="h-[53px] w-10 shrink-0 rounded-sm object-cover"
        />
      ) : (
        <span className="flex h-[53px] w-10 shrink-0 items-center justify-center rounded-sm bg-surface-muted text-border-strong">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
            />
          </svg>
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-medium uppercase tracking-wide text-ink-tertiary">
          Referenced book
        </span>
        <span className="block truncate text-sm font-medium text-ink transition-colors group-hover:text-accent">
          {title}
        </span>
        {book?.author && <span className="block truncate text-xs text-ink-tertiary">{book.author}</span>}
      </span>

      {book?.price != null && (
        <span className="shrink-0 text-sm font-semibold text-ink">{formatCurrency(book.price)}</span>
      )}
    </Link>
  )
}