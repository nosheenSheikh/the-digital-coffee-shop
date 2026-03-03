import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface CartItem {
  itemId: string;
  itemName: string;
  quantity: number;
  size?: string;
  priceInPaise: number;
}

interface CartContextValue {
  items: CartItem[];
  totalInPaise: number;
  itemCount: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string, size?: string) => void;
  updateQuantity: (itemId: string, size: string | undefined, quantity: number) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = 'coffee-shop-cart';

const CartContext = createContext<CartContextValue | undefined>(undefined);

function sameItem(left: CartItem, itemId: string, size?: string) {
  return left.itemId === itemId && (left.size ?? undefined) === (size ?? undefined);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      } catch {
        setItems([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (item: CartItem) => {
    setItems((previous) => {
      const index = previous.findIndex((existing) => sameItem(existing, item.itemId, item.size));
      if (index === -1) {
        return [...previous, item];
      }

      const next = [...previous];
      next[index] = { ...next[index], quantity: next[index].quantity + item.quantity };
      return next;
    });
  };

  const removeItem = (itemId: string, size?: string) => {
    setItems((previous) => previous.filter((item) => !sameItem(item, itemId, size)));
  };

  const updateQuantity = (itemId: string, size: string | undefined, quantity: number) => {
    setItems((previous) => {
      if (quantity <= 0) {
        return previous.filter((item) => !sameItem(item, itemId, size));
      }
      return previous.map((item) =>
        sameItem(item, itemId, size) ? { ...item, quantity } : item
      );
    });
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalInPaise = useMemo(
    () => items.reduce((sum, item) => sum + item.priceInPaise * item.quantity, 0),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const value: CartContextValue = {
    items,
    totalInPaise,
    itemCount,
    isOpen,
    setIsOpen,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context) {
    return context;
  }

  return {
    items: [],
    totalInPaise: 0,
    itemCount: 0,
    isOpen: false,
    setIsOpen: () => undefined,
    addItem: () => undefined,
    removeItem: () => undefined,
    updateQuantity: () => undefined,
    clearCart: () => undefined,
  };
}
