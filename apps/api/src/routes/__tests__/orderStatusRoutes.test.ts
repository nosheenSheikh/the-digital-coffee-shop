import request from 'supertest';
import { createTestMenuItem, createTestOrder, createTestOrderLineItem } from '../../__tests__/helpers';

describe('PATCH /v1/orders/:id/status', () => {
  let app: any;

  beforeAll(async () => {
    const { buildServer } = await import('../../server');
    app = await buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await createTestMenuItem({
      id: 'status-food-1',
      name: 'Status Sandwich',
      category: 'food',
      price_in_paise: 5000,
      stock_quantity: 100,
    });

    await createTestOrder({
      id: 'order-status-001',
      customer_name: 'Status User',
      customer_email: 'status@example.com',
      delivery_postal_code: '400001',
      total_price_in_paise: 5000,
      status: 'pending',
    });

    await createTestOrderLineItem('order-status-001', 'status-food-1', {
      menu_item_name: 'Status Sandwich',
      quantity: 1,
      price_in_paise: 5000,
      line_total: 5000,
    });
  });

  it('T125: should allow valid transition pending -> confirmed', async () => {
    const response = await request(app.server)
      .patch('/v1/orders/order-status-001/status')
      .send({ status: 'confirmed' })
      .expect(200);

    expect(response.body.orderId).toBe('order-status-001');
    expect(response.body.status).toBe('confirmed');
  });

  it('should reject invalid transition pending -> ready', async () => {
    const response = await request(app.server)
      .patch('/v1/orders/order-status-001/status')
      .send({ status: 'ready' })
      .expect(400);

    expect(response.body).toHaveProperty('detail');
    expect(response.body.detail).toContain("pending");
  });

  it('should return 404 for non-existent order', async () => {
    await request(app.server)
      .patch('/v1/orders/order-does-not-exist/status')
      .send({ status: 'confirmed' })
      .expect(404);
  });
});
