/**
 * MenuItem model - represents a product in the coffee shop
 * 
 * Business rules:
 * - For beverages: price_in_paise and stock_quantity are NULL (use size variants)
 * - For food/pastry: price_in_paise and stock_quantity are required
 */

export type MenuCategory = 'beverage' | 'food' | 'pastry';

export type DietaryTag = 'vegetarian' | 'vegan' | 'gluten-free' | 'dairy-free';

/**
 * Database record from menu_items table
 */
export interface MenuItemRecord {
  id: string;
  name: string;
  description: string | null;
  category: MenuCategory;
  dietary_info: string | null;  // JSON string in database
  price_in_paise: number | null;
  stock_quantity: number | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Menu item with parsed dietary info
 */
export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  category: MenuCategory;
  dietary_info: DietaryTag[];
  price_in_paise: number | null;
  stock_quantity: number | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Parse dietary_info JSON string to array
 */
export function parseDietaryInfo(json: string | null): DietaryTag[] {
  if (!json) return [];
  
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Convert database record to domain model
 */
export function toMenuItem(record: MenuItemRecord): MenuItem {
  return {
    ...record,
    dietary_info: parseDietaryInfo(record.dietary_info),
  };
}
