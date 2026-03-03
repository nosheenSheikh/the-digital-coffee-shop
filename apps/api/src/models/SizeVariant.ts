/**
 * SizeVariant model - represents size options for beverages
 * 
 * Business rules:
 * - Only beverages have size variants
 * - Each variant has independent pricing and stock
 */

export type BeverageSize = 'small' | 'medium' | 'large' | 'extra_large';

/**
 * Database record from size_variants table
 */
export interface SizeVariantRecord {
  id: number;
  menu_item_id: string;
  size: BeverageSize;
  price_in_paise: number;
  stock_quantity: number;
  created_at?: Date;
  updated_at?: Date;
}

/**
 * Size variant domain model
 */
export interface SizeVariant {
  id: number;
  menu_item_id: string;
  size: BeverageSize;
  price_in_paise: number;
  stock_quantity: number;
  created_at?: Date;
  updated_at?: Date;
}

/**
 * Convert database record to domain model
 */
export function toSizeVariant(record: SizeVariantRecord): SizeVariant {
  return { ...record };
}
