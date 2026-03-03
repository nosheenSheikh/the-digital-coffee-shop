import { Knex } from 'knex';
import { MenuItem, MenuItemRecord, toMenuItem, MenuCategory } from '../models/MenuItem';
import { SizeVariant, SizeVariantRecord, toSizeVariant, BeverageSize } from '../models/SizeVariant';

/**
 * API response format for size variants
 */
export interface SizeVariantDTO {
  size: BeverageSize;
  priceInPaise: number;
  stockQuantity: number;
  available: boolean;
}

/**
 * API response format for menu items
 */
export interface MenuItemDTO {
  id: string;
  name: string;
  description: string | null;
  category: MenuCategory;
  dietaryInfo?: string[];
  available: boolean;
  priceInPaise?: number;
  stockQuantity?: number;
  sizeVariants?: SizeVariantDTO[];
}

/**
 * API response format for menu retrieval
 */
export interface GetMenuResult {
  items: MenuItemDTO[];
  totalCount: number;
}

/**
 * Options for getMenu query
 */
export interface GetMenuOptions {
  category?: MenuCategory;
}

/**
 * MenuService handles business logic for menu operations
 */
export class MenuService {
  constructor(private db: Knex) {}

  /**
   * Retrieve all menu items with their size variants
   * Optionally filter by category
   */
  async getMenu(options?: GetMenuOptions): Promise<GetMenuResult> {
    const category = options?.category;
    
    // Build the query with optional category filter
    let query = this.db('menu_items')
      .leftJoin('size_variants', 'menu_items.id', 'size_variants.menu_item_id')
      .select(
        'menu_items.*',
        this.db.raw('json_agg(json_build_object(' +
          "'id', size_variants.id, " +
          "'menu_item_id', size_variants.menu_item_id, " +
          "'size', size_variants.size, " +
          "'price_in_paise', size_variants.price_in_paise, " +
          "'stock_quantity', size_variants.stock_quantity" +
          ") ORDER BY CASE size_variants.size " +
          "WHEN 'small' THEN 1 " +
          "WHEN 'medium' THEN 2 " +
          "WHEN 'large' THEN 3 " +
          "WHEN 'extra_large' THEN 4 " +
          "END) FILTER (WHERE size_variants.id IS NOT NULL) as size_variants"
        )
      )
      .groupBy('menu_items.id');

    if (category) {
      query = query.where('menu_items.category', category);
    }

    const rows = await query;

    // Transform database rows to DTOs
    const items: MenuItemDTO[] = rows.map((row: any) => {
      const menuItem = toMenuItem(row as MenuItemRecord);
      const sizeVariants: SizeVariant[] = row.size_variants || [];

      // Calculate availability
      let available: boolean;
      if (menuItem.category === 'beverage') {
        // Beverage is available if any variant has stock > 0
        available = sizeVariants.some((v) => v.stock_quantity > 0);
      } else {
        // Food/pastry is available if stock_quantity > 0
        available = (menuItem.stock_quantity ?? 0) > 0;
      }

      // Build the DTO
      const dto: MenuItemDTO = {
        id: menuItem.id,
        name: menuItem.name,
        description: menuItem.description,
        category: menuItem.category,
        dietaryInfo: menuItem.dietary_info.length > 0 ? menuItem.dietary_info : undefined,
        available,
      };

      // Add category-specific fields
      if (menuItem.category === 'beverage') {
        dto.sizeVariants = sizeVariants.map((variant) => ({
          size: variant.size,
          priceInPaise: variant.price_in_paise,
          stockQuantity: variant.stock_quantity,
          available: variant.stock_quantity > 0,
        }));
      } else {
        dto.priceInPaise = menuItem.price_in_paise ?? 0;
        dto.stockQuantity = menuItem.stock_quantity ?? 0;
      }

      return dto;
    });

    return {
      items,
      totalCount: items.length,
    };
  }
}
