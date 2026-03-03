/**
 * Currency utilities for handling INR in paise (integer format)
 * All prices are stored as integers in paise to avoid floating-point precision issues
 * 1 rupee = 100 paise
 */

/**
 * Convert paise (integer) to rupees (number)
 * @param priceInPaise - Price in paise (e.g., 10000)
 * @returns Price in rupees (e.g., 100.00)
 */
export function paiseToRupees(priceInPaise: number): number {
  if (!isValidPrice(priceInPaise)) {
    throw new Error(`Invalid price in paise: ${priceInPaise}`);
  }
  return priceInPaise / 100;
}

/**
 * Convert rupees (number) to paise (integer)
 * @param rupees - Price in rupees (e.g., 100.50)
 * @returns Price in paise (e.g., 10050)
 */
export function rupeesToPaise(rupees: number): number {
  if (typeof rupees !== 'number' || isNaN(rupees) || rupees < 0) {
    throw new Error(`Invalid rupees value: ${rupees}`);
  }
  return Math.round(rupees * 100);
}

/**
 * Validate price in paise
 * Ensures price is:
 * - An integer (no floating-point)
 * - Non-negative
 * - Within reasonable bounds (max ₹10,000)
 * 
 * @param priceInPaise - Price to validate
 * @returns true if price is valid, false otherwise
 */
export function isValidPrice(priceInPaise: number): boolean {
  return (
    typeof priceInPaise === 'number' &&
    Number.isInteger(priceInPaise) &&
    priceInPaise >= 0 &&
    priceInPaise <= 1000000 // Max ₹10,000
  );
}

/**
 * Format price in paise to INR display format
 * @param priceInPaise - Price in paise (e.g., 10000)
 * @returns Formatted price string (e.g., "₹100.00")
 */
export function formatPrice(priceInPaise: number): string {
  const rupees = paiseToRupees(priceInPaise);
  return `₹${rupees.toFixed(2)}`;
}

/**
 * Calculate total price for order line items
 * @param quantity - Quantity of items
 * @param pricePerItem - Price per item in paise
 * @returns Total price in paise
 */
export function calculateLineTotal(quantity: number, pricePerItem: number): number {
  if (quantity < 1 || !Number.isInteger(quantity)) {
    throw new Error(`Invalid quantity: ${quantity}`);
  }
  if (!isValidPrice(pricePerItem)) {
    throw new Error(`Invalid price per item: ${pricePerItem}`);
  }
  return quantity * pricePerItem;
}

/**
 * Calculate order total from line items
 * @param lineItems - Array of {quantity, priceInPaise} objects
 * @returns Total price in paise
 */
export function calculateOrderTotal(
  lineItems: Array<{ quantity: number; priceInPaise: number }>
): number {
  return lineItems.reduce(
    (total, item) => total + calculateLineTotal(item.quantity, item.priceInPaise),
    0
  );
}
