export interface OrderLineItemRecord {
  id: number;
  order_id: string;
  menu_item_id: string;
  menu_item_name: string;
  quantity: number;
  size: 'small' | 'medium' | 'large' | 'extra_large' | null;
  price_in_paise: number;
  line_total: number;
}

export interface OrderLineItem {
  id: number;
  orderId: string;
  itemId: string;
  itemName: string;
  quantity: number;
  size?: 'small' | 'medium' | 'large' | 'extra_large';
  priceInPaise: number;
  lineTotal: number;
}

export function toOrderLineItem(record: OrderLineItemRecord): OrderLineItem {
  return {
    id: record.id,
    orderId: record.order_id,
    itemId: record.menu_item_id,
    itemName: record.menu_item_name,
    quantity: record.quantity,
    size: record.size ?? undefined,
    priceInPaise: record.price_in_paise,
    lineTotal: record.line_total,
  };
}
