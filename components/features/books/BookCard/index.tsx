import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils/cn'
import { formatCurrency } from '@/lib/utils/format'
import { Badge } from '@/components/ui/Badge'
import type { Book } from '@/types/book'

interface BookCardProps {
  book: Book
  className?: string
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-1">
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="text-warning">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      <span className="text-xs font-medium text-ink-secondary">{rating.toFixed(1)}</span>
    </span>
  )
}

export function BookCard({ book, className }: BookCardProps) {
  const stockStatus =
    book.stock === 0 ? 'out' : book.stock <= 5 ? 'low' : 'in'

  return (
    <Link
      href={`/books/${book.id}`}
      className={cn(
        'group flex flex-col bg-surface-elevated border border-border rounded-lg overflow-hidden',
        'hover:-translate-y-0.5 hover:shadow-elevated transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      {/* Cover */}
      <div className="relative aspect-[2/3] bg-surface-muted overflow-hidden">
        {book.coverImageUrl ? (
          <Image
            src={book.coverImageUrl}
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
        {stockStatus === 'out' && (
          <div className="absolute inset-0 bg-surface-elevated/70 flex items-center justify-center">
            <Badge variant="error">Out of stock</Badge>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1 p-3 flex-1">
        <p className="text-xs text-ink-tertiary truncate">{book.author.name}</p>
        <h3 className="text-sm font-medium text-ink leading-snug line-clamp-2 group-hover:text-accent transition-colors">
          {book.title}
        </h3>
        <div className="flex items-center justify-between mt-auto pt-2">
          <span className="text-sm font-semibold text-ink">{formatCurrency(book.price)}</span>
          <StarRating rating={book.rating} />
        </div>
        {stockStatus === 'low' && (
          <Badge variant="warning" className="self-start mt-1">Only {book.stock} left</Badge>
        )}
      </div>
    </Link>
  )
}
