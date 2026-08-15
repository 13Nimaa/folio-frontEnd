/**
 * Order types for the ASP.NET Core backend (BooksProject).
 *
 * The backend has NO JsonStringEnumConverter configured, so OrderStatus is
 * serialized as a NUMBER matching the C# enum declaration order:
 *
 *   Pending = 0, Processing = 1, Shipped = 2, Delivered = 3, Cancelled = 4
 *
 * `parseOrderStatus` accepts both numbers and strings so the frontend keeps
 * working if the backend ever switches to string serialization.
 */

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

const ORDER_STATUS_VALUES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

/** Normalize the backend enum (numeric or string) into an OrderStatus. */
export function parseOrderStatus(value: unknown): OrderStatus {
  if (typeof value === 'number') {
    return ORDER_STATUS_VALUES[value] ?? 'Pending'
  }
  if (typeof value === 'string') {
    const byName = ORDER_STATUS_VALUES.find((s) => s === value)
    if (byName) return byName
    const byIndex = Number(value)
    if (!Number.isNaN(byIndex)) return ORDER_STATUS_VALUES[byIndex] ?? 'Pending'
  }
  return 'Pending'
}

/** Matches POST /api/orders request body — bookId + quantity only. */
export interface CreateOrderItemRequest {
  bookId: number
  quantity: number
}

export interface CreateOrderRequest {
  items: CreateOrderItemRequest[]
}

/** Matches POST /api/orders response body (status normalized). */
export interface CreateOrderResponse {
  id: number
  status: OrderStatus
  totalPrice: number
  createdAt: string
}

/** Matches GET /api/orders response items (status normalized). */
export interface OrderDto {
  id: number
  status: OrderStatus
  totalPrice: number
  createdAt: string
}

/** Matches GET /api/orders/{id} line items. */
export interface OrderItemDto {
  bookId: number
  title: string
  quantity: number
  unitPrice: number
}

/** Matches GET /api/orders/{id} response (status normalized). */
export interface OrderDetailsDto {
  id: number
  status: OrderStatus
  totalPrice: number
  createdAt: string
  items: OrderItemDto[]
}