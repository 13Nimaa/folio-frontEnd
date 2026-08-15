import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils/cn'
import { formatCurrency } from '@/lib/utils/format'
import type { BookListItem } from '@/types/book'

interface BookCardProps {
  book: BookListItem
  className?: string
}

export function BookCard({ book, className }: BookCardProps) {
  return (
    <div
      className={cn(
        'group flex flex-col bg-surface-elevated border border-border rounded-lg overflow-hidden',
        'hover:-translate-y-0.5 hover:shadow-elevated transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      {/* Cover */}
      <Link href={`/books/${book.id}`} className="relative aspect-2/3 bg-surface-muted overflow-hidden block">
        {book.coverImage ? (
          <Image
            src={book.coverImage}
            alt={`Cover of ${book.title}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-muted">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1} className="text-border-strong">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-col gap-1 p-3 flex-1">
        <p className="text-xs text-ink-tertiary truncate">{book.author}</p>
        <Link href={`/books/${book.id}`}>
          <h3 className="text-sm font-medium text-ink leading-snug line-clamp-2 group-hover:text-accent transition-colors">
            {book.title}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-auto pt-2">
          <span className="text-sm font-semibold text-ink">{formatCurrency(book.price)}</span>
          <span className="text-xs text-ink-tertiary">{book.genre}</span>
        </div>
      </div>

      {/* Edit button */}
      <div className="px-3 pb-3">
        <Link
          href={`/books/add?edit=true&id=${book.id}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-center gap-1.5 w-full px-3 py-1.5 text-xs font-medium text-ink-secondary bg-surface-muted border border-border rounded-md hover:bg-surface-elevated hover:text-accent transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
          </svg>
          Edit
        </Link>
      </div>
    </div>
  )
}
