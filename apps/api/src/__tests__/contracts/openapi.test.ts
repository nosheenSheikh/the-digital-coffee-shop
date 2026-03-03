import jestOpenAPI from 'jest-openapi';
import { readFileSync } from 'fs';
import { join } from 'path';
import request from 'supertest';
import { db } from '../../db/connection';
import { createTestMenuItem, createTestSizeVariant } from '../helpers';
import YAML from 'yaml';

// Load OpenAPI specification
const openApiContent = readFileSync(
  join(__dirname, '../../../../../api-specs/openapi.yaml'),
  'utf-8'
);
const openApiSpec = YAML.parse(openApiContent);

// Configure jest-openapi matchers
jestOpenAPI(openApiSpec);

describe('OpenAPI Contract Tests', () => {
  let app: any;

  beforeAll(async () => {
    // Import server after DB is set up (in setup.ts)
    const { buildServer } = await import('../../server');
    app = await buildServer();
    await app.ready(); // Ensure server is ready before tests
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /v1/menu', () => {
    beforeEach(async () => {
      // Create test menu items
      const beverage = await createTestMenuItem({
        id: 'test-chai',
        name: 'Masala Chai',
        description: 'Traditional spiced tea',
        category: 'beverage',
        price_in_paise: null,
        stock_quantity: null,
        dietary_info: JSON.stringify(['vegetarian']),
      });

      await createTestSizeVariant(beverage.id, {
        size: 'small',
        price_in_paise: 3000,
        stock_quantity: 100,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'medium',
        price_in_paise: 4000,
        stock_quantity: 50,
      });

      await createTestMenuItem({
        id: 'test-samosa',
        name: 'Samosa',
        description: 'Crispy fried pastry',
        category: 'food',
        price_in_paise: 3000,
        stock_quantity: 50,
        dietary_info: JSON.stringify(['vegetarian', 'vegan']),
      });
    });

    it('T060: should satisfy OpenAPI spec for 200 response', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      expect(response).toSatisfyApiSpec();
    });

    it('should return properly structured menu items', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('totalCount');
      expect(Array.isArray(response.body.items)).toBe(true);
    });

    it('should include all required fields for menu items', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      const item = response.body.items[0];
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('name');
      expect(item).toHaveProperty('description');
      expect(item).toHaveProperty('category');
      expect(item).toHaveProperty('available');
    });

    it('should satisfy OpenAPI spec for category filtering', async () => {
      const response = await request(app.server)
        .get('/v1/menu?category=beverage')
        .expect(200);

      expect(response).toSatisfyApiSpec();
    });

    it('should satisfy OpenAPI spec for invalid category (400 error)', async () => {
      const response = await request(app.server)
        .get('/v1/menu?category=invalid')
        .expect(400);

      expect(response).toSatisfyApiSpec();
    });

    it('should return RFC 9457 Problem Details for errors', async () => {
      const response = await request(app.server)
        .get('/v1/menu?category=invalid')
        .expect(400);

      expect(response.body).toHaveProperty('type');
      expect(response.body).toHaveProperty('title');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('detail');
      expect(response.body.status).toBe(400);
    });
  });

  describe('POST /v1/orders', () => {
    let menuItemId: string;

    beforeEach(async () => {
      const menuItem = await createTestMenuItem({
        id: 'test-item',
        name: 'Test Item',
        category: 'food',
        price_in_paise: 10000,
        stock_quantity: 50,
      });
      menuItemId = menuItem.id;
    });

    it('should satisfy OpenAPI spec for valid order', async () => {
      const orderData = {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        deliveryAddress: {
          street: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
        },
        items: [
          {
            itemId: menuItemId,
            quantity: 2,
          },
        ],
      };

      const response = await request(app.server)
        .post('/v1/orders')
        .send(orderData)
        .expect(201);

      expect(response).toSatisfyApiSpec();
    });

    it('should satisfy OpenAPI spec for validation error', async () => {
      const invalidOrder = {
        customerName: '', // Empty name should fail
        items: [],
      };

      const response = await request(app.server)
        .post('/v1/orders')
        .send(invalidOrder)
        .expect(400);

      expect(response).toSatisfyApiSpec();
    });
  });

  describe('PATCH /v1/orders/{id}/status', () => {
    let orderId: string;

    beforeEach(async () => {
      const menuItem = await createTestMenuItem({
        id: 'test-item',
        name: 'Test Item',
        category: 'food',
        price_in_paise: 10000,
        stock_quantity: 50,
      });

      // Create order through API
      const response = await request(app.server)
        .post('/v1/orders')
        .send({
          customerName: 'Test Customer',
          customerEmail: 'test@example.com',
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Mumbai',
            state: 'Maharashtra',
            postalCode: '400001',
          },
          items: [{ itemId: menuItem.id, quantity: 1 }],
        });

      orderId = response.body.orderId;
    });

    it('should satisfy OpenAPI spec for valid status update', async () => {
      const response = await request(app.server)
        .patch(`/v1/orders/${orderId}/status`)
        .send({ status: 'confirmed' })
        .expect(200);

      expect(response).toSatisfyApiSpec();
    });

    it('should satisfy OpenAPI spec for invalid transition', async () => {
      // Update to confirmed first
      await request(app.server)
        .patch(`/v1/orders/${orderId}/status`)
        .send({ status: 'confirmed' });

      // Try to go back to pending (invalid transition)
      const response = await request(app.server)
        .patch(`/v1/orders/${orderId}/status`)
        .send({ status: 'pending' })
        .expect(400);

      expect(response).toSatisfyApiSpec();
    });

    it('should satisfy OpenAPI spec for not found order', async () => {
      const response = await request(app.server)
        .patch('/v1/orders/nonexistent-id/status')
        .send({ status: 'confirmed' })
        .expect(404);

      expect(response).toSatisfyApiSpec();
    });
  });
});
