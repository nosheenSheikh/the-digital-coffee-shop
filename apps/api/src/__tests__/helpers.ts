import { db } from '../db/connection';

/**
 * Test helper to insert menu items for testing
 */
export async function createTestMenuItem(
  data: Partial<{
    id: string;
    name: string;
    description: string;
    category: 'beverage' | 'food' | 'pastry';
    dietary_info: string[];
    price_in_paise: number | null;
    stock_quantity: number | null;
  }> = {}
) {
  const menuItem = {
    id: data.id || `test-item-${Date.now()}`,
    name: data.name || 'Test Item',
    description: data.description || 'Test description',
    category: data.category || 'food',
    dietary_info: JSON.stringify(data.dietary_info || ['vegetarian']),
    price_in_paise: data.price_in_paise !== undefined ? data.price_in_paise : 10000,
    stock_quantity: data.stock_quantity !== undefined ? data.stock_quantity : 50,
  };

  await db('menu_items').insert(menuItem);
  return menuItem;
}

/**
 * Test helper to insert size variants for testing
 */
export async function createTestSizeVariant(
  menuItemId: string,
  data: Partial<{
    size: 'small' | 'medium' | 'large' | 'extra_large';
    price_in_paise: number;
    stock_quantity: number;
  }> = {}
) {
  const sizeVariant = {
    menu_item_id: menuItemId,
    size: data.size || 'medium',
    price_in_paise: data.price_in_paise || 15000,
    stock_quantity: data.stock_quantity !== undefined ? data.stock_quantity : 100,
  };

  const [id] = await db('size_variants').insert(sizeVariant).returning('id');
  return { id, ...sizeVariant };
}

/**
 * Test helper to insert orders for testing
 */
export async function createTestOrder(
  data: Partial<{
    id: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    delivery_street: string;
    delivery_city: string;
    delivery_state: string;
    delivery_postal_code: string;
    total_price_in_paise: number;
    status: string;
  }> = {}
) {
  const order = {
    id: data.id || `order-${Date.now()}`,
    customer_name: data.customer_name || 'Test Customer',
    customer_email: data.customer_email || 'test@example.com',
    customer_phone: data.customer_phone || null,
    delivery_street: data.delivery_street || '123 Test Street',
    delivery_city: data.delivery_city || 'Mumbai',
    delivery_state: data.delivery_state || 'Maharashtra',
    delivery_postal_code: data.delivery_postal_code || '400001',
    total_price_in_paise: data.total_price_in_paise || 10000,
    status: data.status || 'pending',
  };

  await db('orders').insert(order);
  return order;
}

/**
 * Test helper to insert order line items for testing
 */
export async function createTestOrderLineItem(
  orderId: string,
  menuItemId: string,
  data: Partial<{
    menu_item_name: string;
    quantity: number;
    size: string | null;
    price_in_paise: number;
    line_total: number;
  }> = {}
) {
  const quantity = data.quantity || 1;
  const priceInPaise = data.price_in_paise || 10000;
  const lineItem = {
    order_id: orderId,
    menu_item_id: menuItemId,
    menu_item_name: data.menu_item_name || 'Test Item',
    quantity,
    size: data.size || null,
    price_in_paise: priceInPaise,
    line_total: data.line_total || priceInPaise * quantity,
  };

  const [id] = await db('order_line_items').insert(lineItem).returning('id');
  return { id, ...lineItem };
}
