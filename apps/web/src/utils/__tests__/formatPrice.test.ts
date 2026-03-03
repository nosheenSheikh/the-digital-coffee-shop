/**
 * T076: Tests for formatPrice utility
 * 
 * Converts paise to INR display format
 * Example: 35000 paise → ₹350.00
 */

import { formatPrice } from '../formatPrice';

describe('formatPrice Utility', () => {
  describe('T076: Paise to INR conversion', () => {
    it('should format 35000 paise as ₹350.00', () => {
      expect(formatPrice(35000)).toBe('₹350.00');
    });

    it('should format 0 paise as ₹0.00', () => {
      expect(formatPrice(0)).toBe('₹0.00');
    });

    it('should format 100 paise as ₹1.00', () => {
      expect(formatPrice(100)).toBe('₹1.00');
    });

    it('should format 50 paise as ₹0.50', () => {
      expect(formatPrice(50)).toBe('₹0.50');
    });

    it('should format 99 paise as ₹0.99', () => {
      expect(formatPrice(99)).toBe('₹0.99');
    });

    it('should format 125000 paise as ₹1,250.00', () => {
      expect(formatPrice(125000)).toBe('₹1,250.00');
    });

    it('should format 10000000 paise as ₹1,00,000.00 (Indian format)', () => {
      expect(formatPrice(10000000)).toBe('₹1,00,000.00');
    });

    it('should handle negative values', () => {
      expect(formatPrice(-5000)).toBe('₹-50.00');
    });

    it('should always show two decimal places', () => {
      expect(formatPrice(10000)).toBe('₹100.00');
      expect(formatPrice(1500)).toBe('₹15.00');
    });

    it('should use Indian number formatting with commas', () => {
      // Indian number system: 1,00,000 = 1 lakh
      expect(formatPrice(10000000)).toContain(',');
    });
  });
});
