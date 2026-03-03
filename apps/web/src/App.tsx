import { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Layout/Header';
import { Footer } from './components/Layout/Footer';
import { MenuList } from './components/Menu/MenuList';
import { MenuFilter } from './components/Menu/MenuFilter';
import { MenuSearch } from './components/Menu/MenuSearch';
import { Cart } from './components/Order/Cart';
import { OrderForm } from './components/Order/OrderForm';
import { OrderSummary } from './components/Order/OrderSummary';
import { useMenu } from './hooks/useMenu';
import { useCart } from './contexts/CartContext';
import { useOrder } from './hooks/useOrder';

function App() {
  const [category, setCategory] = useState<'all' | 'beverage' | 'food' | 'pastry'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState<'menu' | 'checkout' | 'summary'>('menu');
  const { items, loading, error } = useMenu({ category: category === 'all' ? undefined : category });
  const { items: cartItems, isOpen, setIsOpen } = useCart();
  const { submitOrder, submitting, submitError, submittedOrder } = useOrder();

  const handleMenuNavigation = () => {
    setIsOpen(false);
    setView('menu');
  };

  const handleOrdersNavigation = () => {
    setIsOpen(false);
    if (submittedOrder) {
      setView('summary');
    }
  };

  // Filter items by search term (combines with category filter using AND logic)
  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    
    const lowerSearch = searchTerm.toLowerCase();
    return items.filter((item) => {
      const matchesName = item.name.toLowerCase().includes(lowerSearch);
      const matchesDescription = item.description?.toLowerCase().includes(lowerSearch);
      return matchesName || matchesDescription;
    });
  }, [items, searchTerm]);

  // Hash navigation support
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#cart' || hash === '#/cart') {
        setIsOpen(true);
        setView('menu');
      } else if (hash === '#menu' || hash === '#/menu' || hash === '') {
        setIsOpen(false);
        setView('menu');
      } else if (hash === '#orders' || hash === '#/orders') {
        setIsOpen(false);
        if (submittedOrder) {
          setView('summary');
        } else {
          setView('menu');
        }
      }
    };

    // Handle initial hash on mount
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [setIsOpen, submittedOrder]);

  // ESC key handler for cart close
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen && view === 'menu') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, view, setIsOpen]);

  const handlePlaceOrder = async (values: {
    customerName: string;
    email: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
  }) => {
    if (!values.customerName || cartItems.length === 0) {
      return;
    }

    await submitOrder({
      customerName: values.customerName,
      customerEmail: values.email || undefined,
      customerPhone: values.phone || undefined,
      deliveryAddress: {
        street: values.street,
        city: values.city,
        state: values.state,
        postalCode: values.postalCode,
      },
      items: cartItems.map((item) => ({
        itemId: item.itemId,
        quantity: item.quantity,
        size: item.size,
      })),
    });

  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMenuClick={handleMenuNavigation} onOrdersClick={handleOrdersNavigation} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-4 text-2xl font-bold">Our Menu</h1>
        {view === 'summary' && submittedOrder ? (
          <OrderSummary
            order={{
              orderId: submittedOrder.orderId,
              status: submittedOrder.status,
              totalPriceInPaise: submittedOrder.totalPriceInPaise,
              createdAt: submittedOrder.createdAt,
            }}
          />
        ) : !isOpen ? (
          <>
            <MenuFilter selectedCategory={category} onCategoryChange={setCategory} />
            <MenuSearch 
              value={searchTerm} 
              onChange={setSearchTerm}
              resultCount={searchTerm ? filteredItems.length : undefined}
            />
            <MenuList items={filteredItems} loading={loading} error={error} />
          </>
        ) : null}

        {isOpen && (
          <div className="mt-8 space-y-4">
            {view === 'menu' && (
              <Cart 
                onCheckout={() => setView('checkout')} 
                onClose={() => setIsOpen(false)}
              />
            )}
            {view === 'checkout' && (
              <OrderForm
                onSubmit={handlePlaceOrder}
                isSubmitting={submitting}
                submitError={submitError}
                onOrderPlaced={() => {
                  setIsOpen(false);
                  setView('summary');
                  window.location.hash = '#orders';
                }}
              />
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;