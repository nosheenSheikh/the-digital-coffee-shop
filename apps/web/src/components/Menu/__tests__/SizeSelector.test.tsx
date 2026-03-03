/**
 * T075: Tests for SizeSelector component
 * 
 * Displays beverage size variants with prices and availability
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SizeSelector } from '../SizeSelector';

describe('SizeSelector Component', () => {
  describe('T075: Beverage size variant display', () => {
    const mockSizeVariants = [
      { size: 'small', priceInPaise: 3000, stockQuantity: 100, available: true },
      { size: 'medium', priceInPaise: 4000, stockQuantity: 50, available: true },
      { size: 'large', priceInPaise: 5000, stockQuantity: 0, available: false },
    ];

    it('should render all size variants', () => {
      render(<SizeSelector variants={mockSizeVariants} onSizeSelect={() => {}} />);

      expect(screen.getByText(/small/i)).toBeInTheDocument();
      expect(screen.getByText(/medium/i)).toBeInTheDocument();
      expect(screen.getByText(/large/i)).toBeInTheDocument();
    });

    it('should display price for each size', () => {
      render(<SizeSelector variants={mockSizeVariants} onSizeSelect={() => {}} />);

      expect(screen.getByText('₹30.00')).toBeInTheDocument();
      expect(screen.getByText('₹40.00')).toBeInTheDocument();
      expect(screen.getByText('₹50.00')).toBeInTheDocument();
    });

    it('should show availability status for each size', () => {
      render(<SizeSelector variants={mockSizeVariants} onSizeSelect={() => {}} />);

      const largeButton = screen.getByRole('button', { name: /large/i });
      expect(largeButton).toBeDisabled();
    });

    it('should call onSizeSelect when size is clicked', async () => {
      const user = userEvent.setup();
      const handleSizeSelect = jest.fn();

      render(<SizeSelector variants={mockSizeVariants} onSizeSelect={handleSizeSelect} />);

      const smallButton = screen.getByRole('button', { name: /small/i });
      await user.click(smallButton);

      expect(handleSizeSelect).toHaveBeenCalledWith('small', 3000);
    });

    it('should highlight selected size', async () => {
      const user = userEvent.setup();
      render(<SizeSelector variants={mockSizeVariants} onSizeSelect={() => {}} selectedSize="medium" />);

      const mediumButton = screen.getByRole('button', { name: /medium/i });
      expect(mediumButton).toHaveClass('selected');
    });

    it('should disable out of stock sizes', () => {
      render(<SizeSelector variants={mockSizeVariants} onSizeSelect={() => {}} />);

      const largeButton = screen.getByRole('button', { name: /large/i });
      expect(largeButton).toBeDisabled();
    });

    it('should render empty state when no variants provided', () => {
      render(<SizeSelector variants={[]} onSizeSelect={() => {}} />);

      expect(screen.getByText(/no sizes available/i)).toBeInTheDocument();
    });
  });
});
