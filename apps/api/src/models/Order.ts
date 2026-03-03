export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export interface DeliveryAddress {
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface CreateOrderItemInput {
  itemId: string;
  quantity: number;
  size?: 'small' | 'medium' | 'large' | 'extra_large';
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  deliveryAddress: DeliveryAddress;
  items: CreateOrderItemInput[];
}

export interface OrderRecord {
  id: string;
  status: OrderStatus;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  delivery_street: string;
  delivery_city: string;
  delivery_state: string;
  delivery_postal_code: string;
  total_price_in_paise: number;
  created_at: Date;
  updated_at: Date;
}

export interface OrderResponse {
  orderId: string;
  status: OrderStatus;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  deliveryAddress: DeliveryAddress;
  items: Array<{
    itemId: string;
    itemName: string;
    quantity: number;
    size?: 'small' | 'medium' | 'large' | 'extra_large';
    priceInPaise: number;
    lineTotal: number;
  }>;
  totalPriceInPaise: number;
  createdAt: string;
}
