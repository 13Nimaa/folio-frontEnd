import type { Metadata } from 'next'
import { OrderDetailsView } from '@/components/features/orders/OrderDetailsView'

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: 'Order Details',
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const { id } = await params
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <OrderDetailsView orderId={Number(id)} />
    </div>
  )
}
