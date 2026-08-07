import { BookGridSkeleton } from '@/components/features/books/BookCardSkeleton'

export default function BooksLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="h-9 w-32 bg-surface-muted rounded-md animate-pulse" />
        <div className="h-4 w-24 mt-2 bg-surface-muted rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <BookGridSkeleton count={20} />
      </div>
    </div>
  )
}
