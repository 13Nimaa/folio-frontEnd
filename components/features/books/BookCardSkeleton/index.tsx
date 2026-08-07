import { Skeleton } from '@/components/ui/Skeleton'

export function BookCardSkeleton() {
  return (
    <div className="flex flex-col bg-surface-elevated border border-border rounded-lg overflow-hidden">
      <Skeleton className="aspect-[2/3] w-full" rounded="sm" />
      <div className="flex flex-col gap-2 p-3">
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex justify-between mt-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-10" />
        </div>
      </div>
    </div>
  )
}

export function BookGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <BookCardSkeleton key={i} />
      ))}
    </>
  )
}
