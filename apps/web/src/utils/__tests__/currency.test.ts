import { formatPrice, parsePriceToBase, isValidPrice } from '../currency';

describe('Currency Utilities', () => {
  describe('formatPrice', () => {
    it('should format paise to rupees with 2 decimal places', () => {
      expect(formatPrice(10000)).toBe('₹100.00');
      expect(formatPrice(12050)).toBe('₹120.50');
      expect(formatPrice(500)).toBe('₹5.00');
    });

    it('should handle zero correctly', () => {
      expect(formatPrice(0)).toBe('₹0.00');
    });

    it('should handle large amounts', () => {
      expect(formatPrice(100000000)).toBe('₹1000000.00');
    });
  });

  describe('parsePriceToBase', () => {
    it('should convert rupees string to paise', () => {
      expect(parsePriceToBase('100')).toBe(10000);
      expect(parsePriceToBase('120.50')).toBe(12050);
      expect(parsePriceToBase('5.00')).toBe(500);
    });

    it('should convert rupees number to paise', () => {
      expect(parsePriceToBase(100)).toBe(10000);
      expect(parsePriceToBase(120.5)).toBe(12050);
    });

    it('should round to nearest paise', () => {
      expect(parsePriceToBase('100.555')).toBe(10056);
      expect(parsePriceToBase('100.444')).toBe(10044);
    });

    it('should handle zero correctly', () => {
      expect(parsePriceToBase('0')).toBe(0);
      expect(parsePriceToBase(0)).toBe(0);
    });
  });

  describe('isValidPrice', () => {
    it('should validate positive integers', () => {
      expect(isValidPrice(10000)).toBe(true);
      expect(isValidPrice(0)).toBe(true);
      expect(isValidPrice(999999)).toBe(true);
    });

    it('should reject negative numbers', () => {
      expect(isValidPrice(-100)).toBe(false);
    });

    it('should reject floats', () => {
      expect(isValidPrice(100.5)).toBe(false);
    });

    it('should reject amounts over max', () => {
      expect(isValidPrice(1000001)).toBe(false);
    });

    it('should accept max amount', () => {
      expect(isValidPrice(1000000)).toBe(true);
    });
  });
});
