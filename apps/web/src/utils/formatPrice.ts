/**
 * Format price from paise (smallest unit) to INR currency string
 * 
 * @param priceInPaise - Price in paise (1 INR = 100 paise)
 * @returns Formatted price string with ₹ symbol (e.g., "₹350.00")
 * 
 * @example
 * formatPrice(35000) // "₹350.00"
 * formatPrice(0) // "₹0.00"
 * formatPrice(100500) // "₹1,005.00"
 */
export function formatPrice(priceInPaise: number): string {
  // Convert paise to rupees
  const priceInRupees = priceInPaise / 100;

  // Format with Indian number system (commas) and 2 decimal places
  const formatted = priceInRupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `₹${formatted}`;
}
