import jestOpenAPI from 'jest-openapi';
import { readFileSync } from 'fs';
import { join } from 'path';
import request from 'supertest';
import YAML from 'yaml';
import { createTestMenuItem, createTestSizeVariant } from '../helpers';

const openApiContent = readFileSync(
  join(__dirname, '../../../../../api-specs/openapi.yaml'),
  'utf-8'
);
const openApiSpec = YAML.parse(openApiContent);

jestOpenAPI(openApiSpec);

describe('OpenAPI Contract - POST /v1/orders', () => {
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
    const beverage = await createTestMenuItem({
      id: 'contract-bev-1',
      name: 'Latte',
      category: 'beverage',
      price_in_paise: null,
      stock_quantity: null,
    });

    await createTestSizeVariant(beverage.id, {
      size: 'medium',
      price_in_paise: 20000,
      stock_quantity: 10,
    });
  });

  it('T100: should satisfy OpenAPI schema for successful order creation', async () => {
    const response = await request(app.server)
      .post('/v1/orders')
      .send({
        customerName: 'Priya Sharma',
        customerEmail: 'priya.sharma@example.com',
        customerPhone: '+91-9876543210',
        deliveryAddress: {
          street: '123 MG Road',
          city: 'Bangalore',
          state: 'Karnataka',
          postalCode: '560001',
        },
        items: [{ itemId: 'contract-bev-1', quantity: 1, size: 'medium' }],
      })
      .expect(201);

    expect(response).toSatisfyApiSpec();
  });
});
