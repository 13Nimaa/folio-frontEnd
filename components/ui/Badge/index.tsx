import { cn } from '@/lib/utils/cn'

type Variant = 'default' | 'success' | 'warning' | 'error' | 'outline'

const variants: Record<Variant, string> = {
  default: 'bg-surface-muted text-ink-secondary',
  success: 'bg-success-subtle text-success',
  warning: 'bg-warning-subtle text-warning',
  error: 'bg-error-subtle text-error',
  outline: 'border border-border-strong text-ink-secondary bg-transparent',
}

interface BadgeProps {
  variant?: Variant
  className?: string
  children: React.ReactNode
}

export function Badge({ variant = 'default', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-xs font-medium tracking-wide rounded-sm',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
