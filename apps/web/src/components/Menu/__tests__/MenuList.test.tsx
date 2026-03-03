/**
 * T074: Tests for MenuList component
 * 
 * Renders grid of MenuItem components with loading skeleton
 * and error handling
 */

import { render, screen } from '@testing-library/react';
import { MenuList } from '../MenuList';

describe('MenuList Component', () => {
  describe('T074: Grid layout and loading skeleton', () => {
    const mockItems = [
      {
        id: 'item-001',
        name: 'Masala Chai',
        category: 'beverage' as const,
        available: true,
        sizeVariants: [
          { size: 'small' as const, priceInPaise: 3000, stockQuantity: 100, available: true },
        ],
      },
      {
        id: 'item-002',
        name: 'Samosa',
        category: 'food' as const,
        priceInPaise: 3000,
        stockQuantity: 50,
        available: true,
      },
    ];

    it('should render loading skeleton when loading', () => {
      render(<MenuList items={[]} loading={true} error={null} />);

      expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument();
    });

    it('should render grid of menu items when loaded', () => {
      render(<MenuList items={mockItems} loading={false} error={null} />);

      expect(screen.getByText('Masala Chai')).toBeInTheDocument();
      expect(screen.getByText('Samosa')).toBeInTheDocument();
    });

    it('should render items in a grid layout', () => {
      const { container } = render(<MenuList items={mockItems} loading={false} error={null} />);

      const grid = container.querySelector('[data-testid="menu-grid"]');
      expect(grid).toBeInTheDocument();
      expect(grid).toHaveClass('grid');
    });

    it('should render empty state when no items', () => {
      render(<MenuList items={[]} loading={false} error={null} />);

      expect(screen.getByText(/no items found/i)).toBeInTheDocument();
    });

    it('should render error message when error occurs', () => {
      render(<MenuList items={[]} loading={false} error="Failed to fetch menu" />);

      expect(screen.getByText(/failed to fetch menu/i)).toBeInTheDocument();
    });

    it('should display RFC 9457 error details', () => {
      const error = {
        type: 'https://digital-coffee-shop.com/errors/server-error',
        title: 'Internal Server Error',
        status: 500,
        detail: 'Database connection failed',
      };

      render(<MenuList items={[]} loading={false} error={JSON.stringify(error)} />);

      expect(screen.getByText(/database connection failed/i)).toBeInTheDocument();
    });

    it('should not render loading skeleton when not loading', () => {
      render(<MenuList items={mockItems} loading={false} error={null} />);

      expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
    });

    it('should render multiple items correctly', () => {
      const manyItems = [
        { id: 'item-001', name: 'Chai', category: 'beverage' as const, available: true, sizeVariants: [] },
        { id: 'item-002', name: 'Samosa', category: 'food' as const, priceInPaise: 3000, stockQuantity: 50, available: true },
        { id: 'item-003', name: 'Croissant', category: 'pastry' as const, priceInPaise: 8000, stockQuantity: 20, available: true },
      ];

      render(<MenuList items={manyItems} loading={false} error={null} />);

      expect(screen.getByText('Chai')).toBeInTheDocument();
      expect(screen.getByText('Samosa')).toBeInTheDocument();
      expect(screen.getByText('Croissant')).toBeInTheDocument();
    });
  });
});
