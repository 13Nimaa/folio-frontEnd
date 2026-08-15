import { Skeleton } from '@/components/ui/Skeleton'

export default function BookDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <Skeleton className="mb-8 h-4 w-24" rounded="sm" />
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-16">
        <Skeleton className="mx-auto aspect-[2/3] w-full max-w-[320px] rounded-lg lg:max-w-none" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-28" rounded="sm" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-6 h-11 w-full max-w-md rounded-md" />
          <Skeleton className="mt-8 h-40 w-full rounded-lg" />
        </div>
      </div>
    </div>
  )
}
