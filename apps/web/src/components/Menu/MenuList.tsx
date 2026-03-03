import type { MenuItem as MenuItemType } from '@coffee-shop/types';
import { MenuItem } from './MenuItem';
import { Loading } from '../Common/Loading';

interface MenuListProps {
  items: MenuItemType[];
  loading: boolean;
  error: string | null;
}

/**
 * Component to display a grid of menu items
 * Handles loading skeleton, error display, and empty states
 * 
 * @param items - Array of menu items to display
 * @param loading - Loading state flag
 * @param error - Error message if fetch failed
 */
export function MenuList({ items, loading, error }: MenuListProps) {
  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12" data-testid="loading-skeleton">
        <Loading />
      </div>
    );
  }

  // Error state - parse RFC 9457 error if available
  if (error) {
    return (
      <div 
        className="bg-red-50 border border-red-200 rounded-lg p-6 text-center"
        role="alert"
        aria-live="assertive"
      >
        <h3 className="text-lg font-semibold text-red-900 mb-2">Error loading menu</h3>
        <p className="text-red-700">{error}</p>
      </div>
    );
  }

  // Empty state
  if (!items || items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No items found</p>
      </div>
    );
  }

  // Grid layout with menu items
  return (
    <div 
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      data-testid="menu-grid"
      role="list"
      aria-label="Menu items"
    >
      {items.map((item) => (
        <div key={item.id} role="listitem">
          <MenuItem item={item} />
        </div>
      ))}
    </div>
  );
}
