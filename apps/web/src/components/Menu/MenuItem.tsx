import { useState } from 'react';
import type { MenuItem as MenuItemType } from '@coffee-shop/types';
import { formatPrice } from '../../utils/formatPrice';
import { SizeSelector } from './SizeSelector';
import { useCart } from '../../contexts/CartContext';
import toast from 'react-hot-toast';

interface MenuItemProps {
  item: MenuItemType;
}

/**
 * Component to display a single menu item card
 * Handles both food items (direct price) and beverages (size variants)
 * 
 * @param item - Menu item data from backend API
 */
export function MenuItem({ item }: MenuItemProps) {
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    item.sizeVariants?.[0]?.size
  );
  const { addItem } = useCart();

  const isBeverage = Boolean(item.sizeVariants?.length);
  const isFood = !isBeverage;

  // Determine price display
  const priceDisplay = isFood && item.priceInPaise !== undefined
    ? formatPrice(item.priceInPaise)
    : null;

  // Determine availability status
  const isAvailable = item.available !== false;

  const selectedVariant = item.sizeVariants?.find((variant) => variant.size === selectedSize);
  const selectedPrice = isFood
    ? item.priceInPaise
    : selectedVariant?.priceModifierInPaise ?? 0;

  const handleAddToCart = () => {
    if (!isAvailable) {
      return;
    }
    addItem({
      itemId: item.id,
      itemName: item.name,
      quantity: 1,
      size: selectedSize,
      priceInPaise: selectedPrice,
    });
    toast.success('Item added to cart');
  };
  
  return (
    <div 
      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow" 
      role="article"
      aria-label={`${item.name} menu item`}
    >
      {/* Item name and category */}
      <div className="mb-2">
        <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
        <span className="text-xs text-gray-500 uppercase">{item.category}</span>
      </div>

      {/* Description */}
      {item.description && (
        <p className="text-sm text-gray-600 mb-3">{item.description}</p>
      )}

      {/* Dietary info badges */}
      {item.dietaryInfo && item.dietaryInfo.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {item.dietaryInfo.map((info) => (
            <span
              key={info}
              className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-800"
            >
              {info}
            </span>
          ))}
        </div>
      )}

      {/* Size selector for beverages */}
      {isBeverage && item.sizeVariants && (
        <div className="mb-3">
          <SizeSelector
            variants={item.sizeVariants}
            selectedSize={selectedSize}
            onSizeSelect={(size) => setSelectedSize(size)}
          />
        </div>
      )}

      {/* Price for food items */}
      {isFood && priceDisplay && (
        <div className="text-xl font-bold text-gray-900 mb-2">
          {priceDisplay}
        </div>
      )}

      {/* Availability indicator */}
      <div className="mt-3">
        {isAvailable ? (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-md bg-green-100 text-green-800">
            In Stock
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-md bg-red-100 text-red-800">
            Out of Stock
          </span>
        )}
      </div>

      <button
        type="button"
        className="mt-3 w-full rounded bg-blush-dark px-3 py-2 text-sm font-medium text-white hover:bg-blush disabled:opacity-50"
        onClick={handleAddToCart}
        disabled={!isAvailable}
      >
        Add to Cart
      </button>
    </div>
  );
}
