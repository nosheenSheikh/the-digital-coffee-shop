import { db } from '../../db/connection';
import { createTestMenuItem, createTestSizeVariant } from '../../__tests__/helpers';
import { OrderService } from '../OrderService';

describe('OrderService.createOrder', () => {
  let service: OrderService;

  beforeAll(() => {
    service = new OrderService(db);
  });

  beforeEach(async () => {
    const beverage = await createTestMenuItem({
      id: 'order-bev-1',
      name: 'Cold Coffee',
      category: 'beverage',
      price_in_paise: null,
      stock_quantity: null,
    });

    await createTestSizeVariant(beverage.id, {
      size: 'small',
      price_in_paise: 10000,
      stock_quantity: 10,
    });

    await createTestMenuItem({
      id: 'order-food-1',
      name: 'Vada Pav',
      category: 'food',
      price_in_paise: 4000,
      stock_quantity: 20,
    });
  });

  it('T092: should validate stock and atomically decrement inventory on success', async () => {
    const result = await service.createOrder({
      customerName: 'Rahul Nair',
      customerPhone: '+91-9123456789',
      deliveryAddress: {
        street: '21 Linking Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400050',
      },
      items: [
        { itemId: 'order-bev-1', quantity: 2, size: 'small' },
        { itemId: 'order-food-1', quantity: 1 },
      ],
    });

    expect(result.orderId).toBeDefined();
    expect(result.status).toBe('pending');

    const smallVariant = await db('size_variants')
      .where({ menu_item_id: 'order-bev-1', size: 'small' })
      .first();
    const foodItem = await db('menu_items').where({ id: 'order-food-1' }).first();

    expect(smallVariant.stock_quantity).toBe(8);
    expect(foodItem.stock_quantity).toBe(19);
  });

  it('T093: should return 409 conflict for insufficient stock', async () => {
    await expect(
      service.createOrder({
        customerName: 'Rahul Nair',
        customerPhone: '+91-9123456789',
        deliveryAddress: {
          street: '21 Linking Road',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400050',
        },
        items: [{ itemId: 'order-bev-1', quantity: 99, size: 'small' }],
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('T094: should calculate total as sum(line item price * quantity)', async () => {
    const result = await service.createOrder({
      customerName: 'Rahul Nair',
      customerPhone: '+91-9123456789',
      deliveryAddress: {
        street: '21 Linking Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400050',
      },
      items: [
        { itemId: 'order-bev-1', quantity: 2, size: 'small' },
        { itemId: 'order-food-1', quantity: 3 },
      ],
    });

    expect(result.totalPriceInPaise).toBe(2 * 10000 + 3 * 4000);
  });

  it('T095: should prevent overselling during concurrent orders with row-level locking', async () => {
    const firstOrder = service.createOrder({
      customerName: 'User One',
      customerPhone: '+91-9000000001',
      deliveryAddress: {
        street: 'A-1',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
      },
      items: [{ itemId: 'order-bev-1', quantity: 7, size: 'small' }],
    });

    const secondOrder = service.createOrder({
      customerName: 'User Two',
      customerPhone: '+91-9000000002',
      deliveryAddress: {
        street: 'B-2',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
      },
      items: [{ itemId: 'order-bev-1', quantity: 7, size: 'small' }],
    });

    const settled = await Promise.allSettled([firstOrder, secondOrder]);
    const fulfilled = settled.filter((result) => result.status === 'fulfilled');
    const rejected = settled.filter((result) => result.status === 'rejected');

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const smallVariant = await db('size_variants')
      .where({ menu_item_id: 'order-bev-1', size: 'small' })
      .first();

    expect(smallVariant.stock_quantity).toBeGreaterThanOrEqual(0);
  });
});
