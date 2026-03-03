import { act, renderHook } from '@testing-library/react';
import { CartProvider, useCart } from '../CartContext';

describe('CartContext', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <CartProvider>{children}</CartProvider>
  );

  beforeEach(() => {
    localStorage.clear();
  });

  it('T127: should add, update, and remove cart items', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem({
        itemId: 'item-001',
        itemName: 'Masala Chai',
        quantity: 1,
        size: 'medium',
        priceInPaise: 4000,
      });
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.totalInPaise).toBe(4000);

    act(() => {
      result.current.updateQuantity('item-001', 'medium', 3);
    });

    expect(result.current.items[0].quantity).toBe(3);
    expect(result.current.totalInPaise).toBe(12000);

    act(() => {
      result.current.removeItem('item-001', 'medium');
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.totalInPaise).toBe(0);
  });

  it('T128: should persist cart state in localStorage', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem({
        itemId: 'item-002',
        itemName: 'Samosa',
        quantity: 2,
        priceInPaise: 3000,
      });
    });

    const stored = localStorage.getItem('coffee-shop-cart');
    expect(stored).toBeTruthy();
    expect(stored).toContain('item-002');

    act(() => {
      result.current.clearCart();
    });

    expect(localStorage.getItem('coffee-shop-cart')).toContain('[]');
  });
});
