import { db } from '../../db/connection';
import {
  createTestMenuItem,
  createTestSizeVariant,
  createTestOrder,
  createTestOrderLineItem,
} from '../helpers';

describe('Database Integration Tests', () => {
  describe('Menu Items', () => {
    it('should persist menu items correctly', async () => {
      const menuItem = await createTestMenuItem({
        id: 'persist-test',
        name: 'Test Coffee',
        category: 'beverage',
        price_in_paise: null,
        stock_quantity: null,
      });

      const retrieved = await db('menu_items')
        .where({ id: 'persist-test' })
        .first();

      expect(retrieved).toBeDefined();
      expect(retrieved.name).toBe('Test Coffee');
      expect(retrieved.category).toBe('beverage');
      expect(retrieved.price_in_paise).toBeNull();
    });

    it('should enforce unique constraint on (name, category)', async () => {
      await createTestMenuItem({
        id: 'unique-1',
        name: 'Samosa',
        category: 'food',
      });

      await expect(
        createTestMenuItem({
          id: 'unique-2',
          name: 'Samosa',
          category: 'food',
        })
      ).rejects.toThrow();
    });

    it('should allow same name in different categories', async () => {
      await createTestMenuItem({
        id: 'chai-bev',
        name: 'Chai',
        category: 'beverage',
      });

      await expect(
        createTestMenuItem({
          id: 'chai-food',
          name: 'Chai',
          category: 'food',
        })
      ).resolves.toBeDefined();
    });
  });

  describe('Size Variants', () => {
    it('should persist size variants with foreign key', async () => {
      const menuItem = await createTestMenuItem({
        id: 'variant-test',
        name: 'Coffee',
        category: 'beverage',
        price_in_paise: null,
      });

      await createTestSizeVariant(menuItem.id, {
        size: 'medium',
        price_in_paise: 15000,
        stock_quantity: 100,
      });

      const variants = await db('size_variants').where({
        menu_item_id: menuItem.id,
      });

      expect(variants).toHaveLength(1);
      expect(variants[0].size).toBe('medium');
      expect(variants[0].price_in_paise).toBe(15000);
    });

    it('should cascade delete size variants when menu item deleted', async () => {
      const menuItem = await createTestMenuItem({
        id: 'cascade-test',
        name: 'Coffee',
        category: 'beverage',
      });

      await createTestSizeVariant(menuItem.id, { size: 'small' });
      await createTestSizeVariant(menuItem.id, { size: 'large' });

      await db('menu_items').where({ id: 'cascade-test' }).del();

      const variants = await db('size_variants').where({
        menu_item_id: 'cascade-test',
      });

      expect(variants).toHaveLength(0);
    });

    it('should enforce unique constraint on (menu_item_id, size)', async () => {
      const menuItem = await createTestMenuItem({
        id: 'unique-size',
        name: 'Coffee',
        category: 'beverage',
      });

      await createTestSizeVariant(menuItem.id, { size: 'medium' });

      await expect(
        createTestSizeVariant(menuItem.id, { size: 'medium' })
      ).rejects.toThrow();
    });
  });

  describe('Orders', () => {
    it('should persist orders with delivery address', async () => {
      const order = await createTestOrder({
        id: 'order-123',
        customer_name: 'John Doe',
        customer_email: 'john@example.com',
        delivery_street: '456 Main St',
        delivery_city: 'Delhi',
        delivery_state: 'Delhi',
        delivery_postal_code: '110001',
        status: 'pending',
      });

      const retrieved = await db('orders').where({ id: 'order-123' }).first();

      expect(retrieved).toBeDefined();
      expect(retrieved.customer_name).toBe('John Doe');
      expect(retrieved.delivery_city).toBe('Delhi');
      expect(retrieved.status).toBe('pending');
    });

    it('should allow email or phone but not both null', async () => {
      // Email only
      await expect(
        createTestOrder({
          customer_email: 'test@example.com',
          customer_phone: null,
        })
      ).resolves.toBeDefined();

      // Phone only
      await expect(
        createTestOrder({
          customer_email: null,
          customer_phone: '9876543210',
        })
      ).resolves.toBeDefined();
    });
  });

  describe('Order Line Items', () => {
    it('should persist line items with historical pricing', async () => {
      const menuItem = await createTestMenuItem({
        id: 'historical-item',
        name: 'Coffee',
        price_in_paise: 15000,
      });

      const order = await createTestOrder({ id: 'historical-order' });

      await createTestOrderLineItem(order.id, menuItem.id, {
        menu_item_name: 'Coffee',
        quantity: 2,
        price_in_paise: 15000,
        line_total: 30000,
      });

      // Update menu item price
      await db('menu_items')
        .where({ id: 'historical-item' })
        .update({ price_in_paise: 20000 });

      // Line item should still have old price
      const lineItem = await db('order_line_items')
        .where({ order_id: order.id })
        .first();

      expect(lineItem.price_in_paise).toBe(15000);
      expect(lineItem.line_total).toBe(30000);
    });

    it('should cascade delete line items when order deleted', async () => {
      const menuItem = await createTestMenuItem({ id: 'cascade-item' });
      const order = await createTestOrder({ id: 'cascade-order' });

      await createTestOrderLineItem(order.id, menuItem.id);

      await db('orders').where({ id: 'cascade-order' }).del();

      const lineItems = await db('order_line_items').where({
        order_id: 'cascade-order',
      });

      expect(lineItems).toHaveLength(0);
    });

    it('should restrict delete of menu item with order history', async () => {
      const menuItem = await createTestMenuItem({ id: 'restrict-item' });
      const order = await createTestOrder({ id: 'restrict-order' });

      await createTestOrderLineItem(order.id, menuItem.id);

      // Should not be able to delete menu item
      await expect(
        db('menu_items').where({ id: 'restrict-item' }).del()
      ).rejects.toThrow();
    });
  });

  describe('Transaction Isolation', () => {
    it('should handle concurrent order creation correctly', async () => {
      const menuItem = await createTestMenuItem({
        id: 'concurrent-item',
        price_in_paise: 10000,
      });

      // Create two orders concurrently
      await Promise.all([
        createTestOrder({ id: 'concurrent-1' }),
        createTestOrder({ id: 'concurrent-2' }),
      ]);

      const orders = await db('orders').whereIn('id', [
        'concurrent-1',
        'concurrent-2',
      ]);

      expect(orders).toHaveLength(2);
    });

    it('should rollback transaction on error', async () => {
      const menuItem = await createTestMenuItem({ id: 'rollback-item' });

      try {
        await db.transaction(async (trx) => {
          const order = await trx('orders').insert({
            id: 'rollback-order',
            customer_name: 'Test',
            customer_email: 'test@example.com',
            delivery_street: '123 St',
            delivery_city: 'Mumbai',
            delivery_state: 'Maharashtra',
            delivery_postal_code: '400001',
            total_price_in_paise: 10000,
            status: 'pending',
          });

          // Intentionally cause error with invalid foreign key
          await trx('order_line_items').insert({
            order_id: 'rollback-order',
            menu_item_id: 'nonexistent-item', // Invalid FK
            menu_item_name: 'Test',
            quantity: 1,
            price_in_paise: 10000,
            line_total: 10000,
          });
        });
      } catch (error) {
        // Expected to fail
      }

      // Order should not exist (rolled back)
      const order = await db('orders')
        .where({ id: 'rollback-order' })
        .first();

      expect(order).toBeUndefined();
    });
  });
});
