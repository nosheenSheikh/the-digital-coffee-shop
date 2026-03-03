import { formatPrice } from '../../utils/formatPrice';

interface OrderSummaryProps {
  order: {
    orderId: string;
    status: string;
    totalPriceInPaise: number;
    createdAt: string;
  };
}

export function OrderSummary({ order }: OrderSummaryProps) {
  return (
    <section className="rounded-lg border border-green-200 bg-green-50 p-4">
      <h2 className="mb-2 text-xl font-semibold text-green-900">Order Confirmed</h2>
      <p className="text-sm text-green-800">Order ID: {order.orderId}</p>
      <p className="text-sm text-green-800">Status: {order.status}</p>
      <p className="text-sm text-green-800">Total: {formatPrice(order.totalPriceInPaise)}</p>
    </section>
  );
}
