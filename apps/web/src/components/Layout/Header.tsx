import { useCart } from '../../contexts/CartContext';

interface HeaderProps {
  onMenuClick?: () => void;
  onOrdersClick?: () => void;
}

export function Header({ onMenuClick, onOrdersClick }: HeaderProps) {
  const { itemCount, setIsOpen } = useCart();

  return (
    <header className="bg-blush-dark text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <svg
              className="h-8 w-8"
              fill="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M2 21h20v-2H2v2M20 8h-2V5c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v3H4c-1.1 0-2 .9-2 2v8h20v-8c0-1.1-.9-2-2-2M8 5h8v3H8V5z" />
            </svg>
            <h1 className="text-2xl font-bold">The Digital Coffee Shop</h1>
          </div>
          <nav>
            <ul className="flex items-center space-x-6">
              <li>
                <a
                  href="#menu"
                  className="hover:text-sage-light transition-colors"
                  onClick={onMenuClick}
                >
                  Menu
                </a>
              </li>
              <li>
                <button
                  type="button"
                  className="relative flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20 transition-colors"
                  onClick={() => setIsOpen(true)}
                  aria-label={`View cart with ${itemCount} items`}
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <span>Cart</span>
                  {itemCount > 0 && (
                    <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-sage-dark text-xs font-bold text-white">
                      {itemCount}
                    </span>
                  )}
                </button>
              </li>
              <li>
                <a
                  href="#orders"
                  className="hover:text-sage-light transition-colors"
                  onClick={onOrdersClick}
                >
                  Orders
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
