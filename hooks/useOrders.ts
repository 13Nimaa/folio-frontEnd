import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelOrder, createOrder, getOrder, getOrders } from '@/lib/api/orders'
import type { CreateOrderRequest } from '@/types/order'

export const ordersKeys = {
  all: ['orders'] as const,
  detail: (id: number) => [...ordersKeys.all, id] as const,
}

/** Current user's orders (backend returns them for the authenticated user only). */
export function useOrders() {
  return useQuery({
    queryKey: ordersKeys.all,
    queryFn: getOrders,
    staleTime: 30 * 1000,
  })
}

/** One order with its line items. */
export function useOrder(id: number) {
  return useQuery({
    queryKey: ordersKeys.detail(id),
    queryFn: () => getOrder(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

/**
 * Create an order from the local cart. The request carries ONLY bookId and
 * quantity — the backend is the source of truth for prices, stock and total.
 * Invalidates the orders list so history reflects the new order immediately.
 */
export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateOrderRequest) => createOrder(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all })
    },
  })
}

/**
 * Cancel a Pending order. Invalidates both the list and the detail so the
 * Cancelled status shows up everywhere without manual synchronization.
 */
export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => cancelOrder(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all })
      queryClient.invalidateQueries({ queryKey: ordersKeys.detail(id) })
    },
  })
}
