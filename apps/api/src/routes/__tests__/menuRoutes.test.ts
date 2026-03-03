import request from 'supertest';
import { db } from '../../db/connection';
import { createTestMenuItem, createTestSizeVariant } from '../../__tests__/helpers';

describe('GET /v1/menu', () => {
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

  describe('T056: Full menu retrieval', () => {
    beforeEach(async () => {
      // Create test menu items: beverages and food
      const beverage = await createTestMenuItem({
        id: 'test-chai',
        name: 'Masala Chai',
        description: 'Traditional Indian spiced tea',
        category: 'beverage',
        price_in_paise: null,
        stock_quantity: null,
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

    it('should return 200 with menu items array', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(Array.isArray(response.body.items)).toBe(true);
      expect(response.body.items.length).toBeGreaterThan(0);
    });

    it('should include totalCount in response', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      expect(response.body).toHaveProperty('totalCount');
      expect(typeof response.body.totalCount).toBe('number');
      expect(response.body.totalCount).toBe(response.body.items.length);
    });

    it('should return beverage items with size variants', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      const beverage = response.body.items.find(
        (item: any) => item.category === 'beverage'
      );

      expect(beverage).toBeDefined();
      expect(beverage.sizeVariants).toBeDefined();
      expect(Array.isArray(beverage.sizeVariants)).toBe(true);
      expect(beverage.sizeVariants.length).toBeGreaterThan(0);
    });

    it('should return food items with direct price and stock', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      const food = response.body.items.find(
        (item: any) => item.category === 'food'
      );

      expect(food).toBeDefined();
      expect(food.priceInPaise).toBeDefined();
      expect(food.stockQuantity).toBeDefined();
      expect(food.sizeVariants).toBeUndefined();
    });

    it('should include dietary info when present', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      const food = response.body.items.find(
        (item: any) => item.id === 'test-samosa'
      );

      expect(food.dietaryInfo).toBeDefined();
      expect(Array.isArray(food.dietaryInfo)).toBe(true);
      expect(food.dietaryInfo).toContain('vegetarian');
      expect(food.dietaryInfo).toContain('vegan');
    });
  });

  describe('T059: Empty menu case', () => {
    it('should return empty array with 200 OK when menu is empty', async () => {
      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(response.body.items).toEqual([]);
      expect(response.body.totalCount).toBe(0);
    });
  });

  describe('Category filtering', () => {
    beforeEach(async () => {
      await createTestMenuItem({
        id: 'bev-1',
        name: 'Coffee',
        category: 'beverage',
        price_in_paise: null,
      });

      await createTestMenuItem({
        id: 'food-1',
        name: 'Sandwich',
        category: 'food',
        price_in_paise: 5000,
        stock_quantity: 10,
      });

      await createTestMenuItem({
        id: 'pastry-1',
        name: 'Croissant',
        category: 'pastry',
        price_in_paise: 12000,
        stock_quantity: 15,
      });
    });

    it('should filter by beverage category', async () => {
      const response = await request(app.server)
        .get('/v1/menu?category=beverage')
        .expect(200);

      expect(response.body.items.every((item: any) => item.category === 'beverage')).toBe(true);
    });

    it('should filter by food category', async () => {
      const response = await request(app.server)
        .get('/v1/menu?category=food')
        .expect(200);

      expect(response.body.items.every((item: any) => item.category === 'food')).toBe(true);
    });

    it('should filter by pastry category', async () => {
      const response = await request(app.server)
        .get('/v1/menu?category=pastry')
        .expect(200);

      expect(response.body.items.every((item: any) => item.category === 'pastry')).toBe(true);
    });

    it('should return 400 for invalid category', async () => {
      const response = await request(app.server)
        .get('/v1/menu?category=dessert')
        .expect(400);

      expect(response.body).toHaveProperty('title');
      expect(response.body).toHaveProperty('detail');
    });
  });

  describe('Availability calculation', () => {
    it('should mark food item as available when stock > 0', async () => {
      await createTestMenuItem({
        id: 'food-available',
        name: 'Available Food',
        category: 'food',
        price_in_paise: 5000,
        stock_quantity: 10,
      });

      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      const item = response.body.items.find((i: any) => i.id === 'food-available');
      expect(item.available).toBe(true);
    });

    it('should mark food item as unavailable when stock = 0', async () => {
      await createTestMenuItem({
        id: 'food-unavailable',
        name: 'Out of Stock Food',
        category: 'food',
        price_in_paise: 5000,
        stock_quantity: 0,
      });

      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      const item = response.body.items.find((i: any) => i.id === 'food-unavailable');
      expect(item.available).toBe(false);
    });

    it('should mark beverage as available when any size variant has stock > 0', async () => {
      const beverage = await createTestMenuItem({
        id: 'bev-partial-stock',
        name: 'Partially Available Beverage',
        category: 'beverage',
        price_in_paise: null,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'small',
        price_in_paise: 3000,
        stock_quantity: 0,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'large',
        price_in_paise: 5000,
        stock_quantity: 10, // At least one size in stock
      });

      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      const item = response.body.items.find((i: any) => i.id === 'bev-partial-stock');
      expect(item.available).toBe(true);
    });

    it('should mark beverage as unavailable when all size variants have stock = 0', async () => {
      const beverage = await createTestMenuItem({
        id: 'bev-no-stock',
        name: 'Out of Stock Beverage',
        category: 'beverage',
        price_in_paise: null,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'small',
        price_in_paise: 3000,
        stock_quantity: 0,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'large',
        price_in_paise: 5000,
        stock_quantity: 0,
      });

      const response = await request(app.server)
        .get('/v1/menu')
        .expect(200);

      const item = response.body.items.find((i: any) => i.id === 'bev-no-stock');
      expect(item.available).toBe(false);
    });
  });
});
