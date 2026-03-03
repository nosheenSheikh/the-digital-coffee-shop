/**
 * Format price in paise (integer) to rupees (string)
 * @param priceInPaise - Price in paise (e.g., 10000 for ₹100.00)
 * @returns Formatted price string (e.g., "₹100.00")
 */
export function formatPrice(priceInPaise: number): string {
  const rupees = priceInPaise / 100;
  return `₹${rupees.toFixed(2)}`;
}

/**
 * Parse rupees (string) to paise (integer)
 * @param rupees - Price in rupees (e.g., "100.50")
 * @returns Price in paise (e.g., 10050)
 */
export function parsePriceToBase(rupees: string | number): number {
  const rupeesNumber = typeof rupees === 'string' ? parseFloat(rupees) : rupees;
  return Math.round(rupeesNumber * 100);
}

/**
 * Validate price in paise
 * @param priceInPaise - Price to validate
 * @returns true if price is valid
 */
export function isValidPrice(priceInPaise: number): boolean {
  return (
    Number.isInteger(priceInPaise) &&
    priceInPaise >= 0 &&
    priceInPaise <= 1000000 // Max ₹10,000
  );
}
