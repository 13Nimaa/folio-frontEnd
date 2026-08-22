import { cn } from '@/lib/utils/cn'

interface ChatAvatarProps {
  name: string
  image?: string | null
  unread?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
}

/** Round user avatar — image when available, accent initials circle otherwise. */
export function ChatAvatar({ name, image, unread = false, size = 'md', className }: ChatAvatarProps) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const ring = unread
    ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface'
    : ''

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name}
        className={cn('shrink-0 rounded-full object-cover', sizes[size], ring, className)}
      />
    )
  }

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-white',
        sizes[size],
        ring,
        className,
      )}
    >
      {initials}
    </span>
  )
}