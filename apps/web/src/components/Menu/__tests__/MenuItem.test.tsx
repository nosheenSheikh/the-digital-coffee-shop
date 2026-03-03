/**
 * T073: Tests for MenuItem component
 * 
 * Displays individual menu item card with name, description,
 * price, availability, and size variants for beverages
 */

import { render, screen } from '@testing-library/react';
import { MenuItem } from '../MenuItem';

describe('MenuItem Component', () => {
  describe('T073: Props rendering', () => {
    it('should render food item with direct price', () => {
      const foodItem = {
        id: 'item-001',
        name: 'Samosa',
        description: 'Crispy fried pastry',
        category: 'food' as const,
        priceInPaise: 3000,
        stockQuantity: 50,
        available: true,
      };

      render(<MenuItem item={foodItem} />);

      expect(screen.getByText('Samosa')).toBeInTheDocument();
      expect(screen.getByText('Crispy fried pastry')).toBeInTheDocument();
      expect(screen.getByText('₹30.00')).toBeInTheDocument();
    });

    it('should render beverage item with size variants', () => {
      const beverageItem = {
        id: 'item-002',
        name: 'Masala Chai',
        description: 'Traditional Indian spiced tea',
        category: 'beverage' as const,
        available: true,
        sizeVariants: [
          { size: 'small' as const, priceInPaise: 3000, stockQuantity: 100, available: true },
          { size: 'large' as const, priceInPaise: 5000, stockQuantity: 80, available: true },
        ],
      };

      render(<MenuItem item={beverageItem} />);

      expect(screen.getByText('Masala Chai')).toBeInTheDocument();
      expect(screen.getByText(/small/i)).toBeInTheDocument();
      expect(screen.getByText(/large/i)).toBeInTheDocument();
    });

    it('should show availability indicator for in-stock items', () => {
      const item = {
        id: 'item-001',
        name: 'Samosa',
        category: 'food' as const,
        priceInPaise: 3000,
        stockQuantity: 50,
        available: true,
      };

      render(<MenuItem item={item} />);

      expect(screen.getByText(/in stock/i)).toBeInTheDocument();
    });

    it('should show out of stock indicator for unavailable items', () => {
      const item = {
        id: 'item-001',
        name: 'Paneer Sandwich',
        category: 'food' as const,
        priceInPaise: 12000,
        stockQuantity: 0,
        available: false,
      };

      render(<MenuItem item={item} />);

      expect(screen.getByText(/out of stock/i)).toBeInTheDocument();
    });

    it('should display dietary info when present', () => {
      const item = {
        id: 'item-001',
        name: 'Samosa',
        category: 'food' as const,
        priceInPaise: 3000,
        stockQuantity: 50,
        available: true,
        dietaryInfo: ['vegetarian', 'vegan'],
      };

      render(<MenuItem item={item} />);

      expect(screen.getByText(/vegetarian/i)).toBeInTheDocument();
      expect(screen.getByText(/vegan/i)).toBeInTheDocument();
    });

    it('should not display dietary info when absent', () => {
      const item = {
        id: 'item-001',
        name: 'Samosa',
        category: 'food' as const,
        priceInPaise: 3000,
        stockQuantity: 50,
        available: true,
      };

      const { container } = render(<MenuItem item={item} />);

      expect(container.querySelector('[data-testid="dietary-info"]')).not.toBeInTheDocument();
    });

    it('should render item description when provided', () => {
      const item = {
        id: 'item-001',
        name: 'Samosa',
        description: 'Delicious crispy pastry',
        category: 'food' as const,
        priceInPaise: 3000,
        stockQuantity: 50,
        available: true,
      };

      render(<MenuItem item={item} />);

      expect(screen.getByText('Delicious crispy pastry')).toBeInTheDocument();
    });

    it('should handle null description gracefully', () => {
      const item = {
        id: 'item-001',
        name: 'Samosa',
        description: null,
        category: 'food' as const,
        priceInPaise: 3000,
        stockQuantity: 50,
        available: true,
      };

      render(<MenuItem item={item} />);

      expect(screen.getByText('Samosa')).toBeInTheDocument();
      expect(screen.queryByTestId('item-description')).not.toBeInTheDocument();
    });
  });
});
