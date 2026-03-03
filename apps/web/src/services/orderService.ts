export interface CreateOrderPayload {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
  };
  items: Array<{
    itemId: string;
    quantity: number;
    size?: string;
  }>;
}

const API_BASE_URL = 'http://localhost:3000';

export async function createOrder(payload: CreateOrderPayload) {
  const response = await fetch(`${API_BASE_URL}/v1/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error((data as any)?.detail ?? 'Failed to place order');
  }

  return {
    ...data,
    orderId: (data as any).orderId ?? (data as any).id,
  };
}
