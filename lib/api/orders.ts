import { apiClient } from './client'
import { parseOrderStatus } from '@/types/order'
import type {
  CreateOrderRequest,
  CreateOrderResponse,
  OrderDetailsDto,
  OrderDto,
  OrderItemDto,
  OrderStatus,
} from '@/types/order'

/** Raw DTO shapes as the backend sends them (status may be numeric). */
interface RawOrderDto {
  id: number
  status: unknown
  totalPrice: number
  createdAt: string
}

interface RawOrderDetailsDto extends RawOrderDto {
  items: OrderItemDto[]
}

function toOrderDto(raw: RawOrderDto): OrderDto {
  return {
    id: raw.id,
    status: parseOrderStatus(raw.status),
    totalPrice: raw.totalPrice,
    createdAt: raw.createdAt,
  }
}

function toOrderDetailsDto(raw: RawOrderDetailsDto): OrderDetailsDto {
  return {
    ...toOrderDto(raw),
    items: raw.items,
  }
}

/**
 * Create an order. Sends ONLY bookId + quantity per item — the backend is the
 * source of truth for prices, stock and the order total. Never send price,
 * status or userId.
 */
export async function createOrder(
  request: CreateOrderRequest,
): Promise<CreateOrderResponse> {
  const { data } = await apiClient.post<RawOrderDto>('/orders', request)
  return toOrderDto(data)
}

/** Current user's orders, newest first. */
export async function getOrders(): Promise<OrderDto[]> {
  const { data } = await apiClient.get<RawOrderDto[]>('/orders')
  return data.map(toOrderDto)
}

/** One order with its line items. */
export async function getOrder(id: number): Promise<OrderDetailsDto> {
  const { data } = await apiClient.get<RawOrderDetailsDto>(`/orders/${id}`)
  return toOrderDetailsDto(data)
}

/** Cancel a Pending order. */
export async function cancelOrder(
  id: number,
): Promise<{ id: number; status: OrderStatus }> {
  const { data } = await apiClient.patch<{ id: number; status: unknown }>(
    `/orders/${id}/cancel`,
  )
  return { id: data.id, status: parseOrderStatus(data.status) }
}