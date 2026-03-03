# Component Contracts: Premium Boutique Coffee Shop Web App

**Feature**: 002-boutique-coffee-shop  
**Date**: 2026-03-03  
**Type**: UI Component Interfaces

## Overview

This document defines the public interfaces (props, events, slots) for all reusable UI components in the boutique coffee shop web application. These contracts ensure consistent component usage, enable isolated testing, and facilitate component reusability.

**Contract Purpose**: UI components in this application, not API endpoints (API contracts defined in `/api-specs/openapi.yaml`).

---

## Component Organization

```
components/
├── Common/          # Shared UI primitives
│   ├── Button
│   ├── Loading
│   └── Input
├── Layout/          # App structure
│   ├── Header
│   └── Footer
├── Menu/            # Menu browsing
│   ├── MenuItem
│   ├── MenuGrid
│   ├── MenuFilter
│   └── MenuSearch
└── Order/           # Cart and checkout
    ├── Cart
    ├── CartItem
    ├── OrderForm
    └── OrderConfirmation
```

---

## Common Components

### Button

**Purpose**: Branded button with consistent styling and variants

**Props Contract**:
```typescript
interface ButtonProps {
  variant?: "primary" | "secondary" | "ghost";   // Default: "primary"
  size?: "sm" | "md" | "lg";                     // Default: "md"
  disabled?: boolean;                            // Default: false
  fullWidth?: boolean;                           // Default: false
  loading?: boolean;                             // Shows spinner, disables button
  children: React.ReactNode;                     // Button text/content
  onClick?: () => void;                          // Click handler
  type?: "button" | "submit" | "reset";         // Default: "button"
  ariaLabel?: string;                            // Accessibility label
}
```

**Styling Rules**:
- `variant="primary"`: Blush pink background (#E6B8C3), white text
- `variant="secondary"`: Sage green background (#9CAF88), white text
- `variant="ghost"`: Transparent background, blush pink text
- All variants: 4px border-radius, hover state darkens 10%, focus ring visible

**Accessibility**:
- Must have accessible name (children text or ariaLabel)
- Disabled state: `aria-disabled="true"`, not clickable
- Loading state: aria-live announcement "Loading"

---

### Loading

**Purpose**: Loading spinner with optional text

**Props Contract**:
```typescript
interface LoadingProps {
  size?: "sm" | "md" | "lg";                     // Default: "md"
  text?: string;                                 // Optional loading message
  fullScreen?: boolean;                          // Centers in viewport
}
```

**Behavior**:
- Animated spinner using Tailwind CSS animate-spin
- Announced to screen readers with aria-live="polite"

---

### Input

**Purpose**: Form input with label and error message

**Props Contract**:
```typescript
interface InputProps {
  label: string;                                 // Required label text
  type?: "text" | "email" | "tel" | "number";   // Default: "text"
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;                                // Error message
  required?: boolean;                            // Visual indicator
  disabled?: boolean;
  id?: string;                                   // Auto-generated if not provided
}
```

**Accessibility**:
- Label associated with input via `htmlFor` and `id`
- Error message linked with `aria-describedby`
- Required fields have `aria-required="true"`

---

## Layout Components

### Header

**Purpose**: App header with logo, cart button, item count badge

**Props Contract**:
```typescript
interface HeaderProps {
  // No props - uses CartContext internally
}
```

**Internal Behavior**:
- Reads `totalItems` and `setIsOpen` from CartContext
- Clicking cart button opens cart sidebar
- Badge shows item count (hidden if 0)

**Accessibility**:
- Cart button has `aria-label="View cart with {totalItems} items"`
- Badge has `aria-live="polite"` for count updates

---

### Footer

**Purpose**: App footer with copyright and links

**Props Contract**:
```typescript
interface FooterProps {
  // Static content, no props
}
```

---

## Menu Components

### MenuItem

**Purpose**: Display single menu item card with image, details, add to cart

**Props Contract**:
```typescript
interface MenuItemProps {
  item: MenuItem;                                // Menu item data
  onAddToCart: (item: MenuItem, size?: SizeEnum, quantity: number) => void;
}
```

**Behavior**:
- Shows product image (4:3 aspect ratio, lazy loaded)
- Displays name, description, price (formatted from paise to ₹)
- Shows size selector dropdown if item.sizeVariants exists
- Quantity selector (1-99)
- "Add to Cart" button triggers onAddToCart with selections
- Out-of-stock items: disabled button, overlay on image
- Shows toast notification on successful add (handled by parent)

**Accessibility**:
- Product image has descriptive alt text
- Size selector is labeled form control
- Quantity selector has aria-label "Quantity"
- Out-of-stock: aria-disabled="true", visual "Out of Stock" badge

---

### MenuGrid

**Purpose**: Grid layout of menu items with responsive columns

**Props Contract**:
```typescript
interface MenuGridProps {
  items: MenuItem[];                             // Filtered menu items
  onAddToCart: (item: MenuItem, size?: SizeEnum, quantity: number) => void;
  loading?: boolean;                             // Shows skeleton loaders
}
```

**Layout**:
- Grid: 1 column (mobile), 2 columns (tablet), 3 columns (desktop)
- Gap: 24px
- Empty state: "No items found" message with illustration

**Accessibility**:
- Semantic `<main>` wrapper
- Loading state announced with aria-live

---

### MenuFilter

**Purpose**: Category filter buttons (All, Beverages, Food, Pastries)

**Props Contract**:
```typescript
interface MenuFilterProps {
  selectedCategory: MenuCategory | "all";
  onCategoryChange: (category: MenuCategory | "all") => void;
  itemCounts: Record<MenuCategory | "all", number>;  // Item count per category
}
```

**Behavior**:
- Renders button group with category options
- Active category: blush pink background, white text
- Inactive categories: ghost style
- Shows item count badge on each button

**Accessibility**:
- Uses `role="group"` with `aria-label="Filter menu by category"`
- Active button has `aria-pressed="true"`
- Keyboard navigation works (Tab, Space/Enter to activate)

---

### MenuSearch

**Purpose**: Search input with real-time filtering (debounced)

**Props Contract**:
```typescript
interface MenuSearchProps {
  value: string;                                 // Current search term
  onChange: (term: string) => void;              // Debounced callback (300ms)
  placeholder?: string;                          // Default: "Search menu items..."
}
```

**Behavior**:
- Text input with search icon
- Debounces onChange by 300ms
- Clear button appears when value not empty
- Shows result count below input

**Accessibility**:
- Input has `aria-label="Search menu items"`
- Result count announced with aria-live="polite"
- Clear button has `aria-label="Clear search"`

---

## Order Components

### Cart

**Purpose**: Sidebar showing cart items, totals, checkout button

**Props Contract**:
```typescript
interface CartProps {
  isOpen: boolean;                               // Visibility state
  onClose: () => void;                           // Close handler
}
```

**Behavior**:
- Reads from CartContext: items, totalPrice, totalItems
- Sliding sidebar from right (fixed position, z-index high)
- Backdrop overlay (click to close)
- Lists all CartItem components
- Shows grand total (formatted ₹)
- "Continue Shopping" button closes cart
- "Checkout" button navigates to OrderForm
- Empty state: "Your cart is empty" message with "Browse Menu" link

**Accessibility**:
- Sidebar has `role="dialog"` with `aria-label="Shopping cart"`
- Focus trapped inside when open (Tab cycles through cart items)
- ESC key closes cart
- Close button has `aria-label="Close cart"`

---

### CartItem

**Purpose**: Single cart item row with quantity controls, remove button

**Props Contract**:
```typescript
interface CartItemProps {
  item: CartItem;                                // Cart item data
  onUpdateQuantity: (cartItemId: string, quantity: number) => void;
  onRemove: (cartItemId: string) => void;
}
```

**Behavior**:
- Shows item name, size (if beverage), quantity controls, line total
- Quantity controls: "-" button, number display, "+" button
- Remove button (trash icon)
- Quantity limits: min 1, max 99 (buttons disabled at limits)

**Accessibility**:
- Quantity controls have aria-labels: "Decrease quantity", "Increase quantity"
- Remove button has `aria-label="Remove {item.name} from cart"`
- Quantity updated announced with aria-live

---

### OrderForm

**Purpose**: Checkout form for customer details and delivery address

**Props Contract**:
```typescript
interface OrderFormProps {
  cartItems: CartItem[];                         // Items to order
  totalPrice: number;                            // Order total
  onSubmitSuccess: (order: Order) => void;       // Success callback
  onCancel: () => void;                          // Cancel callback
}
```

**Form Fields**:
- Customer Name (required)
- Email (optional, at least one of email/phone required)
- Phone (optional, format +91-XXXXXXXXXX)
- Street (required)
- City (required)
- State (optional)
- Postal Code (required, 6 digits)

**Behavior**:
- Uses React Hook Form + Zod validation
- Shows inline validation errors below fields
- Submit button disabled until form valid
- On submit: POST /orders, show loading state, handle errors
- Success: calls onSubmitSuccess with order response
- Network error: shows toast notification, preserves form data

**Accessibility**:
- All inputs have associated labels
- Errors linked with aria-describedby
- Required fields marked with aria-required
- Submit button has loading state announced

---

### OrderConfirmation

**Purpose**: Success screen showing order details and confirmation

**Props Contract**:
```typescript
interface OrderConfirmationProps {
  order: Order;                                  // Confirmed order data
  onReturnToMenu: () => void;                    // Navigate back callback
}
```

**Display**:
- "Order Confirmed!" heading
- Order ID
- Order status badge
- Ordered items list (name, size, quantity, price)
- Total amount
- Delivery address
- Estimated delivery time (if available)
- "Return to Menu" button

**Accessibility**:
- Heading has `role="status"` announced on render
- Order details in semantic structure (`<dl>` for key-value pairs)

---

## Design Tokens (Tailwind Config)

### Colors

```javascript
colors: {
  blush: {
    DEFAULT: '#E6B8C3',  // Dusty rose pink
    light: '#F2D4DC',
    dark: '#D49BA9',     // Use for text on white (WCAG AA)
  },
  sage: {
    DEFAULT: '#9CAF88',  // Classic sage green
    light: '#BCC9AE',
    dark: '#7A9068',     // Use for text on white (WCAG AA)
  },
}
```

### Spacing

Use Tailwind's default scale (4px base):
- Padding: `p-2` (8px), `p-4` (16px), `p-6` (24px)
- Margin: `m-2`, `m-4`, `m-6`
- Gap: `gap-4` (grid/flex)

### Typography

```javascript
fontSize: {
  'xs': ['0.75rem', { lineHeight: '1rem' }],
  'sm': ['0.875rem', { lineHeight: '1.25rem' }],
  'base': ['1rem', { lineHeight: '1.5rem' }],
  'lg': ['1.125rem', { lineHeight: '1.75rem' }],
  'xl': ['1.25rem', { lineHeight: '1.75rem' }],
  '2xl': ['1.5rem', { lineHeight: '2rem' }],
  '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
}
```

---

## State Management Contracts

### CartContext

**Provider**: `<CartProvider>` wraps entire app

**Consumed By**: Header, Cart, MenuItem, OrderForm

**Context Value**:
```typescript
interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: MenuItem, quantity: number, selectedSize?: SizeEnum) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  setIsOpen: (open: boolean) => void;
  totalItems: number;
  totalPrice: number;
}
```

---

## Testing Contracts

Each component must have tests covering:

1. **Default Rendering**: Component renders with required props
2. **Prop Variants**: All prop combinations render correctly
3. **User Interactions**: Click, input, form submission work as expected
4. **Error States**: Validation errors, API errors display properly
5. **Loading States**: Loading spinners and disabled states work
6. **Accessibility**: ARIA attributes present, keyboard navigation functional

**Test Pattern**:
```typescript
describe('MenuItem', () => {
  it('displays item details', () => { /* ... */ });
  it('shows size selector for beverages', () => { /* ... */ });
  it('disables add button when out of stock', () => { /* ... */ });
  it('calls onAddToCart with correct params', () => { /* ... */ });
});
```

---

## Summary

All components follow consistent patterns:
- TypeScript interfaces for props (exported)
- Accessibility-first design (ARIA labels, keyboard nav)
- Brand colors (blush pink, sage green) from Tailwind tokens
- Responsive design (mobile-first)
- Loading and error states for all async operations
- Integration with CartContext for global cart state

**Contract Compliance**: Components must implement these interfaces exactly. Breaking changes to props require major version discussion.

Ready for quickstart documentation.

