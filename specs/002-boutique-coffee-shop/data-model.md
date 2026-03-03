# Data Model: Premium Boutique Coffee Shop Web App

**Feature**: 002-boutique-coffee-shop  
**Date**: 2026-03-03  
**Type**: Client-side data structures (frontend application)

## Overview

This document defines the data structures used in the boutique coffee shop web application. These types are primarily derived from the backend API (001-coffee-shop-api) and adapted for client-side state management, with additional UI-specific types for cart and form handling.

**Type Generation Strategy**: Auto-generate API types from OpenAPI spec using `openapi-typescript`. Manual types only for UI-specific state not represented in API.

---

## Core Entities (API-Derived)

### MenuItem

Represents a menu item from the backend API.

**Source**: Auto-generated from GET /menu response schema  
**Location**: `packages/types/src/api.ts` (generated)  
**Usage**: Display in menu grid, add to cart, show product details

```typescript
interface MenuItem {
  id: string;                    // Unique identifier (UUID)
  name: string;                  // Item name (e.g., "Cappuccino")
  description: string;           // Item description
  category: MenuCategory;        // "beverage" | "food" | "pastry"
  basePrice: number;             // Price in paise (INR), e.g., 35000 = ₹350.00
  productImageUrl: string;       // URL to product photo (4:3 aspect, 800x600px, <150KB)
  availability: boolean;         // Derived from stock > 0
  stockQuantity: number;         // Available units
  dietaryInfo?: string[];        // Optional: ["vegan", "gluten-free"]
  sizeVariants?: SizeVariant[];  // Only for beverages
}
```

**Validation Rules**:
- `id` required, non-empty string
- `name` required, 1-100 characters
- `basePrice` required, positive integer in paise
- `productImageUrl` required, valid URL format
- `stockQuantity` required, non-negative integer
- `availability` computed: `stockQuantity > 0`

**Relationships**:
- Has many `SizeVariant` (for beverages only)
- Referenced by `CartItem`, `OrderLineItem`

---

### SizeVariant

Represents a size option for beverage menu items.

**Source**: Auto-generated from GET /menu response schema  
**Location**: `packages/types/src/api.ts` (generated)  
**Usage**: Size selector UI, price display per size

```typescript
interface SizeVariant {
  size: SizeEnum;                // "small" | "medium" | "large" | "extra_large"
  price: number;                 // Price in paise (INR) for this size
  stockQuantity: number;         // Available units for this size
  availability: boolean;         // Derived from stockQuantity > 0
}

type SizeEnum = "small" | "medium" | "large" | "extra_large";
```

**Validation Rules**:
- `size` required, one of enum values
- `price` required, positive integer in paise
- `stockQuantity` required, non-negative integer
- Only present for items where `category === "beverage"`

**Relationships**:
- Belongs to `MenuItem`
- Referenced by `CartItem` (selected size)

---

### Order

Represents a customer order.

**Source**: Auto-generated from POST /orders request/response schema  
**Location**: `packages/types/src/api.ts` (generated)  
**Usage**: Order submission, confirmation display

```typescript
interface Order {
  id: string;                    // Order identifier (UUID, from backend)
  customerName: string;          // Customer's full name
  email?: string;                // Optional email (OR phone required)
  phone?: string;                // Optional phone in format +91-XXXXXXXXXX
  deliveryAddress: Address;      // Delivery address object
  lineItems: OrderLineItem[];    // Items ordered
  totalPrice: number;            // Total in paise (INR)
  status: OrderStatus;           // "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled"
  createdAt: string;             // ISO 8601 timestamp
}

interface Address {
  street: string;                // Required
  city: string;                  // Required
  state?: string;                // Optional
  postalCode: string;            // Required
}

type OrderStatus = 
  | "pending" 
  | "confirmed" 
  | "preparing" 
  | "ready" 
  | "completed" 
  | "cancelled";
```

**Validation Rules** (Client-side, mirrors backend):
- `customerName` required, 1-100 characters
- At least one of `email` or `phone` required
- `email` must match email regex if provided
- `phone` must match `+91-XXXXXXXXXX` format if provided (exactly 10 digits after +91)
- `deliveryAddress.street` required, 1-200 characters
- `deliveryAddress.city` required, 1-100 characters
- `deliveryAddress.postalCode` required, 6 digits for India
- `lineItems` required, at least one item
- `totalPrice` computed from line items

**Relationships**:
- Has many `OrderLineItem`

---

### OrderLineItem

Represents a single item within an order.

**Source**: Auto-generated from POST /orders request schema  
**Location**: `packages/types/src/api.ts` (generated)  
**Usage**: Order submission payload, order confirmation display

```typescript
interface OrderLineItem {
  menuItemId: string;            // Reference to MenuItem.id
  menuItemName: string;          // Snapshot of item name at order time
  selectedSize?: SizeEnum;       // Required for beverages, null for food
  quantity: number;              // Quantity ordered (1-99)
  priceAtOrder: number;          // Price in paise at time of order (historical)
  lineTotal: number;             // quantity * priceAtOrder
}
```

**Validation Rules**:
- `menuItemId` required, valid UUID
- `selectedSize` required if menu item is beverage, null otherwise
- `quantity` required, integer 1-99
- `priceAtOrder` required, positive integer in paise
- `lineTotal` computed: `quantity * priceAtOrder`

**Relationships**:
- Belongs to `Order`
- References `MenuItem` (by ID)

---

## Client-Side State Types (UI-Specific)

### CartItem

Represents an item in the user's shopping cart (localStorage-persisted).

**Source**: Manual type definition (UI-specific)  
**Location**: `apps/web/src/contexts/CartContext.tsx`  
**Usage**: Cart display, quantity updates, remove from cart

```typescript
interface CartItem {
  cartItemId: string;            // Unique ID for cart item (UUID, client-generated)
  menuItem: MenuItem;            // Full menu item object
  selectedSize?: SizeEnum;       // Selected size for beverages
  quantity: number;              // Quantity in cart (1-99)
  lineTotal: number;             // Computed: quantity * price
}
```

**Why Manual Definition**:
- Not part of API contract; purely client-side construct
- Stored in localStorage for cart persistence across page refreshes
- Includes full `MenuItem` object for display without re-fetching

**Computed Properties**:
- `lineTotal`: `quantity * (selectedSize ? menuItem.sizeVariants.find(v => v.size === selectedSize).price : menuItem.basePrice)`

**Validation Rules**:
- `quantity` must be 1-99 (enforced by UI)
- `selectedSize` required if `menuItem.category === "beverage"`
- Cannot add out-of-stock items (`menuItem.availability must be true`)

---

### CartState

Global cart state managed by CartContext.

**Source**: Manual type definition (UI-specific)  
**Location**: `apps/web/src/contexts/CartContext.tsx`  
**Usage**: Global cart state provider

```typescript
interface CartState {
  items: CartItem[];             // All items in cart
  isOpen: boolean;               // Cart sidebar visibility
}

interface CartContextType extends CartState {
  addItem: (item: MenuItem, quantity: number, selectedSize?: SizeEnum) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  setIsOpen: (open: boolean) => void;
  totalItems: number;            // Computed: sum of all quantities
  totalPrice: number;            // Computed: sum of all line totals
}
```

**Persistence**:
- `items` array saved to localStorage on every mutation
- Loaded from localStorage on app initialization
- Schema version included for migration safety

---

### OrderFormData

Form data structure for order submission form.

**Source**: Manual type definition (UI-specific)  
**Location**: `apps/web/src/components/Order/OrderForm.tsx`  
**Usage**: React Hook Form, form validation

```typescript
interface OrderFormData {
  customerName: string;
  email?: string;
  phone?: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
}
```

**Validation Schema** (Zod):
```typescript
const orderFormSchema = z.object({
  customerName: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().regex(/^\+91-\d{10}$/, "Phone must be +91-XXXXXXXXXX").optional().or(z.literal("")),
  street: z.string().min(1, "Street is required").max(200),
  city: z.string().min(1, "City is required").max(100),
  state: z.string().max(100).optional(),
  postalCode: z.string().regex(/^\d{6}$/, "Postal code must be 6 digits"),
}).refine(
  (data) => data.email || data.phone,
  { message: "Either email or phone is required", path: ["email"] }
);
```

---

### FilterState

UI state for menu filtering and searching.

**Source**: Manual type definition (UI-specific)  
**Location**: `apps/web/src/components/Menu/MenuFilter.tsx` and `MenuSearch.tsx`  
**Usage**: Filter and search state management

```typescript
interface FilterState {
  category: MenuCategory | "all";    // Selected category filter
  searchTerm: string;                 // Search query (debounced)
}

type MenuCategory = "beverage" | "food" | "pastry";
```

**Filter Logic**:
```typescript
const filteredItems = menuItems.filter(item => {
  // Category filter
  const matchesCategory = 
    filterState.category === "all" || 
    item.category === filterState.category;
  
  // Search filter (case-insensitive, name + description)
  const matchesSearch = 
    filterState.searchTerm === "" ||
    item.name.toLowerCase().includes(filterState.searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(filterState.searchTerm.toLowerCase());
  
  // AND logic: must match both filters
  return matchesCategory && matchesSearch;
});
```

---

## Type Generation Workflow

### Auto-Generated Types (API Contract)

```bash
# Generate TypeScript types from OpenAPI spec
npx openapi-typescript ../../api-specs/openapi.yaml \
  --output packages/types/src/api.ts

# Import in frontend
import type { MenuItem, Order, OrderLineItem } from '@/types/api';
```

**Benefits**:
- Zero manual maintenance
- Compile-time errors when API changes
- Eliminates type drift between frontend/backend

---

### Manual Types (UI-Specific)

Defined in component files or context providers where used. Follow naming convention:
- State types: `CartState`, `FilterState`
- Form types: `OrderFormData`, `LoginFormData`
- UI types: `ToastMessage`, `ModalProps`

---

## Validation Strategy

### Client-Side Validation

**Purpose**: Immediate user feedback, reduce failed API calls

**Tools**: 
- React Hook Form for form state management
- Zod for schema validation (type-safe, aligns with backend rules)

**Rules Mirror Backend**:
- Phone format: `+91-XXXXXXXXXX`
- Quantity: 1-99 per line item
- Required fields: name, at least one contact method, address fields

---

### Backend Validation

**Purpose**: Authoritative validation, security, data integrity

**Frontend Action on Validation Errors**:
- Parse RFC 9457 Problem Details responses
- Display field-level errors inline (WCAG AA friendly)
- Show toast notification for non-field errors

---

## Data Flow Summary

1. **Initial Load**: Fetch menu items from GET /menu → Store in React state → Display in MenuGrid
2. **Add to Cart**: MenuItem + size + quantity → Create CartItem → Add to CartContext → Save to localStorage
3. **Update Cart**: Update CartItem quantity → Recalculate totals → Save to localStorage
4. **Checkout**: CartContext items → Transform to OrderLineItem[] → POST /orders → Get Order response → Show confirmation → Clear cart

---

## Accessibility Considerations

- Form fields have associated `<label>` elements
- Error messages linked with `aria-describedby`
- Loading states announced with `aria-live="polite"`
- Out-of-stock items marked with `aria-disabled="true"`

---

## Performance Considerations

- Menu items cached in React state (avoid repeated API calls)
- Cart localStorage writes debounced (avoid thrashing on rapid quantity changes)
- Image URLs preloaded for above-fold items
- Lazy load OrderForm component (code splitting)

---

## Summary

All entities align with backend API contracts (auto-generated types) plus UI-specific types for cart and filters. No schema mismatches between frontend and backend due to shared OpenAPI source of truth.

**Key Design Decisions**:
1. Auto-generate MenuItem, Order, OrderLineItem from OpenAPI (zero drift)
2. Manual CartItem includes full MenuItem (avoid re-fetching in cart)
3. Zod validation schemas mirror backend rules (aligned validation)
4. FilterState uses AND logic for combined category + search
5. Cart persists to localStorage with schema versioning

Ready for contracts definition and quickstart documentation.

