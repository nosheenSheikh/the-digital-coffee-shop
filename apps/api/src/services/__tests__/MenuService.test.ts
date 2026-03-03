import { MenuService } from '../MenuService';
import { db } from '../../db/connection';
import { createTestMenuItem, createTestSizeVariant } from '../../__tests__/helpers';

describe('MenuService', () => {
  let menuService: MenuService;

  beforeAll(() => {
    menuService = new MenuService(db);
  });

  describe('T057: getMenu() with LEFT JOIN to size_variants', () => {
    beforeEach(async () => {
      // Create beverage with variants
      const beverage = await createTestMenuItem({
        id: 'test-beverage',
        name: 'Test Coffee',
        category: 'beverage',
        price_in_paise: null,
        stock_quantity: null,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'small',
        price_in_paise: 10000,
        stock_quantity: 50,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'large',
        price_in_paise: 15000,
        stock_quantity: 30,
      });

      // Create food item without variants
      await createTestMenuItem({
        id: 'test-food',
        name: 'Test Food',
        category: 'food',
        price_in_paise: 5000,
        stock_quantity: 20,
      });
    });

    it('should retrieve all menu items', async () => {
      const result = await menuService.getMenu();

      expect(result.items).toBeDefined();
      expect(result.items.length).toBe(2);
    });

    it('should include size variants for beverages', async () => {
      const result = await menuService.getMenu();

      const beverage = result.items.find((item) => item.category === 'beverage');
      expect(beverage).toBeDefined();
      expect(beverage!.sizeVariants).toBeDefined();
      expect(beverage!.sizeVariants!.length).toBe(2);
    });

    it('should not include size variants for food items', async () => {
      const result = await menuService.getMenu();

      const food = result.items.find((item) => item.category === 'food');
      expect(food).toBeDefined();
      expect(food!.sizeVariants).toBeUndefined();
      expect(food!.priceInPaise).toBeDefined();
      expect(food!.stockQuantity).toBeDefined();
    });

    it('should correctly format size variant data', async () => {
      const result = await menuService.getMenu();

      const beverage = result.items.find((item) => item.category === 'beverage');
      const variant = beverage!.sizeVariants![0];

      expect(variant).toHaveProperty('size');
      expect(variant).toHaveProperty('priceInPaise');
      expect(variant).toHaveProperty('stockQuantity');
      expect(variant).toHaveProperty('available');
    });
  });

  describe('T058: Availability calculation', () => {
    it('should mark food item as available when stockQuantity > 0', async () => {
      await createTestMenuItem({
        id: 'available-food',
        name: 'Available Food',
        category: 'food',
        price_in_paise: 5000,
        stock_quantity: 10,
      });

      const result = await menuService.getMenu();
      const food = result.items.find((item) => item.id === 'available-food');

      expect(food!.available).toBe(true);
    });

    it('should mark food item as unavailable when stockQuantity = 0', async () => {
      await createTestMenuItem({
        id: 'unavailable-food',
        name: 'Unavailable Food',
        category: 'food',
        price_in_paise: 5000,
        stock_quantity: 0,
      });

      const result = await menuService.getMenu();
      const food = result.items.find((item) => item.id === 'unavailable-food');

      expect(food!.available).toBe(false);
    });

    it('should mark beverage as available when any variant has stock > 0', async () => {
      const beverage = await createTestMenuItem({
        id: 'partial-beverage',
        name: 'Partial Stock Beverage',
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
        stock_quantity: 10,
      });

      const result = await menuService.getMenu();
      const bev = result.items.find((item) => item.id === 'partial-beverage');

      expect(bev!.available).toBe(true);
    });

    it('should mark beverage as unavailable when all variants have stock = 0', async () => {
      const beverage = await createTestMenuItem({
        id: 'no-stock-beverage',
        name: 'No Stock Beverage',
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

      const result = await menuService.getMenu();
      const bev = result.items.find((item) => item.id === 'no-stock-beverage');

      expect(bev!.available).toBe(false);
    });

    it('should mark each size variant as available based on its stock', async () => {
      const beverage = await createTestMenuItem({
        id: 'mixed-stock-beverage',
        name: 'Mixed Stock Beverage',
        category: 'beverage',
        price_in_paise: null,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'small',
        price_in_paise: 3000,
        stock_quantity: 10,
      });

      await createTestSizeVariant(beverage.id, {
        size: 'large',
        price_in_paise: 5000,
        stock_quantity: 0,
      });

      const result = await menuService.getMenu();
      const bev = result.items.find((item) => item.id === 'mixed-stock-beverage');

      const smallVariant = bev!.sizeVariants!.find((v) => v.size === 'small');
      const largeVariant = bev!.sizeVariants!.find((v) => v.size === 'large');

      expect(smallVariant!.available).toBe(true);
      expect(largeVariant!.available).toBe(false);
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

    it('should filter items by beverage category', async () => {
      const result = await menuService.getMenu({ category: 'beverage' });

      expect(result.items.length).toBe(1);
      expect(result.items[0].category).toBe('beverage');
    });

    it('should filter items by food category', async () => {
      const result = await menuService.getMenu({ category: 'food' });

      expect(result.items.length).toBe(1);
      expect(result.items[0].category).toBe('food');
    });

    it('should filter items by pastry category', async () => {
      const result = await menuService.getMenu({ category: 'pastry' });

      expect(result.items.length).toBe(1);
      expect(result.items[0].category).toBe('pastry');
    });

    it('should return all items when no category filter provided', async () => {
      const result = await menuService.getMenu();

      expect(result.items.length).toBe(3);
    });
  });

  describe('T059: Empty menu case', () => {
    it('should return empty array when no menu items exist', async () => {
      const result = await menuService.getMenu();

      expect(result.items).toEqual([]);
      expect(result.totalCount).toBe(0);
    });
  });

  describe('Dietary info handling', () => {
    it('should parse dietary info JSON to array', async () => {
      await createTestMenuItem({
        id: 'dietary-item',
        name: 'Vegan Item',
        category: 'food',
        price_in_paise: 5000,
        stock_quantity: 10,
        dietary_info: JSON.stringify(['vegan', 'gluten-free']),
      });

      const result = await menuService.getMenu();
      const item = result.items.find((i) => i.id === 'dietary-item');

      expect(item!.dietaryInfo).toBeDefined();
      expect(Array.isArray(item!.dietaryInfo)).toBe(true);
      expect(item!.dietaryInfo).toContain('vegan');
      expect(item!.dietaryInfo).toContain('gluten-free');
    });

    it('should handle null dietary info', async () => {
      await createTestMenuItem({
        id: 'no-dietary',
        name: 'No Dietary Info',
        category: 'food',
        price_in_paise: 5000,
        stock_quantity: 10,
        dietary_info: null,
      });

      const result = await menuService.getMenu();
      const item = result.items.find((i) => i.id === 'no-dietary');

      expect(item!.dietaryInfo).toBeUndefined();
    });
  });
});
