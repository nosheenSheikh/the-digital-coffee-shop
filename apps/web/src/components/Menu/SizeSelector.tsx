import type { SizeVariant } from '@coffee-shop/types';
import { formatPrice } from '../../utils/formatPrice';

interface SizeSelectorProps {
  variants: SizeVariant[];
  selectedSize?: string;
  onSizeSelect: (size: string, priceInPaise: number) => void;
}

/**
 * Component to display and select beverage size variants
 * Shows available sizes with prices and enables selection
 * 
 * @param variants - Array of size variants with prices and availability
 * @param selectedSize - Currently selected size
 * @param onSizeSelect - Callback fired when a size is selected
 */
export function SizeSelector({ variants, selectedSize, onSizeSelect }: SizeSelectorProps) {
  if (!variants || variants.length === 0) {
    return <p className="text-sm text-gray-500">No sizes available</p>;
  }

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Size selection">
      {variants.map((variant) => {
        const isSelected = selectedSize === variant.size;
        const isDisabled = !variant.available;

        return (
          <button
            key={variant.size}
            type="button"
            aria-label={`${variant.size} ${formatPrice(variant.priceInPaise)}`}
            aria-pressed={isSelected}
            disabled={isDisabled}
            onClick={() => !isDisabled && onSizeSelect(variant.size, variant.priceInPaise)}
            className={`
              px-4 py-2 rounded-md border text-sm font-medium transition-colors
              ${isSelected
                ? 'border-blush-dark bg-blush-light text-blush-dark selected'
                : 'border-gray-300 bg-white text-gray-700 hover:border-blush'
              }
              ${isDisabled
                ? 'opacity-50 cursor-not-allowed'
                : 'cursor-pointer'
              }
            `}
          >
            <span className="capitalize">{variant.size}</span>
            <span className="ml-2 text-xs">{formatPrice(variant.priceInPaise)}</span>
          </button>
        );
      })}
    </div>
  );
}
