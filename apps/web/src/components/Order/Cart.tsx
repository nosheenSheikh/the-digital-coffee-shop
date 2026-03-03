import { useCart } from '../../contexts/CartContext';
import { formatPrice } from '../../utils/formatPrice';

interface CartProps {
  onCheckout?: () => void;
  onClose?: () => void;
}

export function Cart({ onCheckout, onClose }: CartProps) {
  const { items, totalInPaise, updateQuantity, removeItem } = useCart();

  return (
    <section id="cart" className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Your Cart</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
            aria-label="Continue shopping"
          >
            Continue Shopping
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="space-y-3 text-center py-8">
          <p className="text-gray-600">Your cart is empty</p>
          <a
            href="#menu"
            className="inline-block rounded bg-blush-dark px-4 py-2 text-white hover:bg-blush transition-colors"
          >
            Browse Menu
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={`${item.itemId}-${item.size ?? 'default'}`} className="rounded border border-gray-100 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{item.itemName}</div>
                  {item.size && <div className="text-sm text-gray-600">Size: {item.size}</div>}
                  <div className="text-sm text-gray-700">Quantity: {item.quantity}</div>
                  <div className="text-sm text-gray-700">Line Total: {formatPrice(item.priceInPaise * item.quantity)}</div>
                </div>
                <div className="flex items-center gap-2 text-right">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    className="rounded border border-gray-300 px-3 py-1 text-sm text-gray-700"
                    onClick={() => updateQuantity(item.itemId, item.size, item.quantity - 1)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    className="rounded bg-blush-dark px-3 py-1 text-sm text-white hover:bg-blush"
                    onClick={() => updateQuantity(item.itemId, item.size, item.quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    aria-label="Remove item"
                    className="rounded border border-red-300 px-3 py-1 text-sm text-red-700"
                    onClick={() => removeItem(item.itemId, item.size)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between border-t border-gray-200 pt-3">
            <span className="font-semibold text-gray-900">Total</span>
            <span className="font-bold text-gray-900">{formatPrice(totalInPaise)}</span>
          </div>

          <button
            type="button"
            className="w-full rounded bg-blush-dark px-4 py-2 text-white hover:bg-blush"
            onClick={onCheckout}
          >
            Checkout
          </button>
        </div>
      )}
    </section>
  );
}
