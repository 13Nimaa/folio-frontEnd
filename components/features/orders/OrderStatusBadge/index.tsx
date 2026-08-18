import { Badge } from '@/components/ui/Badge'
import type { OrderStatus } from '@/types/order'

const variantByStatus: Record<
  OrderStatus,
  'default' | 'success' | 'warning' | 'error' | 'outline'
> = {
  Pending: 'warning',
  Processing: 'default',
  Shipped: 'outline',
  Delivered: 'success',
  Cancelled: 'error',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={variantByStatus[status]}>{status}</Badge>
}
