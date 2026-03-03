import request from 'supertest';
import { createTestMenuItem, createTestSizeVariant } from '../../__tests__/helpers';

describe('POST /v1/orders', () => {
  let app: any;

  beforeAll(async () => {
    const { buildServer } = await import('../../server');
    app = await buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  const validOrder = {
    customerName: 'Priya Sharma',
    customerEmail: 'priya.sharma@example.com',
    customerPhone: '+91-9876543210',
    deliveryAddress: {
      street: '123 MG Road',
      city: 'Bangalore',
      state: 'Karnataka',
      postalCode: '560001',
    },
    items: [
      {
        itemId: 'bev-1',
        quantity: 2,
        size: 'medium',
      },
      {
        itemId: 'food-1',
        quantity: 1,
      },
    ],
  };

  beforeEach(async () => {
    const beverage = await createTestMenuItem({
      id: 'bev-1',
      name: 'Cappuccino',
      category: 'beverage',
      price_in_paise: null,
      stock_quantity: null,
    });

    await createTestSizeVariant(beverage.id, {
      size: 'small',
      price_in_paise: 12000,
      stock_quantity: 50,
    });

    await createTestSizeVariant(beverage.id, {
      size: 'medium',
      price_in_paise: 15000,
      stock_quantity: 45,
    });

    await createTestMenuItem({
      id: 'food-1',
      name: 'Samosa',
      category: 'food',
      price_in_paise: 3000,
      stock_quantity: 100,
    });
  });

  it('T091: should create order and return 201 with order ID and pending status', async () => {
    const response = await request(app.server)
      .post('/v1/orders')
      .send(validOrder)
      .expect(201);

    expect(response.body).toHaveProperty('orderId');
    expect(response.body.status).toBe('pending');
  });

  it('T096: should reject invalid Indian phone format', async () => {
    const response = await request(app.server)
      .post('/v1/orders')
      .send({ ...validOrder, customerPhone: '9876543210' })
      .expect(400);

    expect(response.body).toHaveProperty('detail');
    expect(response.body.detail).toContain('customerPhone');
  });

  it('T097: should reject invalid 6-digit PIN code', async () => {
    const response = await request(app.server)
      .post('/v1/orders')
      .send({
        ...validOrder,
        deliveryAddress: { ...validOrder.deliveryAddress, postalCode: '56001' },
      })
      .expect(400);

    expect(response.body).toHaveProperty('detail');
    expect(response.body.detail).toContain('postalCode');
  });

  it('T098: should reject beverage order without size', async () => {
    const response = await request(app.server)
      .post('/v1/orders')
      .send({
        ...validOrder,
        items: [{ itemId: 'bev-1', quantity: 1 }],
      })
      .expect(400);

    expect(response.body).toHaveProperty('detail');
    expect(response.body.detail.toLowerCase()).toContain('size');
  });

  it('T099: should reject quantity over maximum limit (100)', async () => {
    const response = await request(app.server)
      .post('/v1/orders')
      .send({
        ...validOrder,
        items: [{ itemId: 'food-1', quantity: 101 }],
      })
      .expect(400);

    expect(response.body).toHaveProperty('detail');
    expect(response.body.detail).toContain('100');
  });
});
