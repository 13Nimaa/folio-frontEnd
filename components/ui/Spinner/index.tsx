import { cn } from '@/lib/utils/cn'

type Size = 'sm' | 'md' | 'lg'

const sizeClasses: Record<Size, string> = {
  sm: 'w-4 h-4 border-2',
  md: 'w-5 h-5 border-2',
  lg: 'w-6 h-6 border-[3px]',
}

export function Spinner({ size = 'md', className }: { size?: Size; className?: string }) {
  return (
    <span
      aria-label="Loading"
      className={cn(
        'block rounded-full border-current border-t-transparent animate-spin',
        sizeClasses[size],
        className,
      )}
    />
  )
}
