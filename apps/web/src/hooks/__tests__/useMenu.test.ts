/**
 * T072: Tests for useMenu hook
 * 
 * This hook fetches menu data from GET /v1/menu endpoint
 * and manages loading, success, and error states
 */

import { act, renderHook, waitFor } from '@testing-library/react';
import { rest } from 'msw';
import { server } from '../../__tests__/mocks/server';
import { useMenu } from '../useMenu';

describe('useMenu Hook', () => {
  describe('T072: Loading, success, and error states with MSW', () => {
    it('should start with loading state', () => {
      const { result } = renderHook(() => useMenu());

      expect(result.current.loading).toBe(true);
      expect(result.current.items).toEqual([]);
      expect(result.current.error).toBeNull();
    });

    it('should fetch menu items successfully', async () => {
      const { result } = renderHook(() => useMenu());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.items).toBeDefined();
      expect(result.current.items.length).toBeGreaterThan(0);
      expect(result.current.error).toBeNull();
    });

    it('should return menu items with correct structure', async () => {
      const { result } = renderHook(() => useMenu());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const firstItem = result.current.items[0];
      expect(firstItem).toHaveProperty('id');
      expect(firstItem).toHaveProperty('name');
      expect(firstItem).toHaveProperty('category');
      expect(firstItem).toHaveProperty('available');
    });

    it('should handle beverage items with size variants', async () => {
      const { result } = renderHook(() => useMenu());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const beverage = result.current.items.find((item) => item.category === 'beverage');
      expect(beverage).toBeDefined();
      expect(beverage?.sizeVariants).toBeDefined();
      expect(beverage?.sizeVariants?.length).toBeGreaterThan(0);
    });

    it('should handle food items with direct price', async () => {
      const { result } = renderHook(() => useMenu());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const foodItem = result.current.items.find((item) => item.category === 'food');
      expect(foodItem).toBeDefined();
      expect(foodItem?.priceInPaise).toBeDefined();
      expect(foodItem?.stockQuantity).toBeDefined();
      expect(foodItem?.sizeVariants).toBeUndefined();
    });

    it('should handle API errors', async () => {
      server.use(
        rest.get('http://localhost:3000/v1/menu', (req, res, ctx) => {
          return res(
            ctx.status(500),
            ctx.json({
              type: 'https://digital-coffee-shop.com/errors/server-error',
              title: 'Internal Server Error',
              status: 500,
              detail: 'Failed to fetch menu',
            })
          );
        })
      );

      const { result } = renderHook(() => useMenu());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBeDefined();
      expect(result.current.error).toContain('Failed to fetch menu');
      expect(result.current.items).toEqual([]);
    });

    it('should handle network errors', async () => {
      server.use(
        rest.get('http://localhost:3000/v1/menu', (req, res) => {
          return res.networkError('Failed to connect');
        })
      );

      const { result } = renderHook(() => useMenu());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBeDefined();
      expect(result.current.items).toEqual([]);
    });
  });

  describe('Category filtering', () => {
    it('should filter menu items by category', async () => {
      const { result, rerender } = renderHook(
        ({ category }) => useMenu({ category }),
        { initialProps: { category: undefined } }
      );

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const allItems = result.current.items;

      // Filter by beverage
      rerender({ category: 'beverage' });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const beverages = result.current.items;
      expect(beverages.every((item) => item.category === 'beverage')).toBe(true);
      expect(beverages.length).toBeLessThan(allItems.length);
    });

    it('should return all items when no category filter is applied', async () => {
      const { result } = renderHook(() => useMenu());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.items.length).toBeGreaterThan(0);
      const categories = [...new Set(result.current.items.map((item) => item.category))];
      expect(categories.length).toBeGreaterThan(1);
    });

    it('should handle invalid category gracefully', async () => {
      server.use(
        rest.get('http://localhost:3000/v1/menu', (req, res, ctx) => {
          const category = req.url.searchParams.get('category');

          if (category && !['beverage', 'food', 'pastry'].includes(category)) {
            return res(
              ctx.status(400),
              ctx.json({
                type: 'https://digital-coffee-shop.com/errors/validation-error',
                title: 'Invalid category parameter',
                status: 400,
                detail: 'Category must be one of: beverage, food, pastry',
              })
            );
          }

          return res(ctx.status(200), ctx.json({ items: [], totalCount: 0 }));
        })
      );

      const { result } = renderHook(() => useMenu({ category: 'invalid' as any }));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBeDefined();
      expect(result.current.error).toContain('Invalid category');
    });
  });

  describe('Refetch functionality', () => {
    it('should provide a refetch function', () => {
      const { result } = renderHook(() => useMenu());

      expect(result.current.refetch).toBeDefined();
      expect(typeof result.current.refetch).toBe('function');
    });

    it('should refetch data when refetch is called', async () => {
      const { result } = renderHook(() => useMenu());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const initialItems = result.current.items;

      // Trigger refetch
      await act(async () => {
        result.current.refetch();
      });

      await waitFor(() => {
        expect(result.current.loading).toBe(true);
      });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.items).toEqual(initialItems);
    });
  });
});
