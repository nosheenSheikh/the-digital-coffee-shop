# Data Model: Digital Coffee Shop API

**Feature**: 001-coffee-shop-api  
**Date**: February 27, 2026 (Updated: March 2, 2026 - Added Frontend State Management)  
**Status**: Phase 1 Complete

## Overview

This document defines the data model for the Digital Coffee Shop API and frontend application, including all entities, their attributes, relationships, validation rules, state transitions, and UI state management. The model supports anonymous customer ordering with real-time inventory tracking, beverage size variants, and a React-based frontend with comprehensive state management.

### Key Design Decisions (from Clarifications)

1. **Currency**: Indian Rupees (INR) stored as paise (smallest unit) to avoid floating-point errors
2. **Authentication**: Public endpoints; no user accounts or authentication in MVP
3. **Customer Model**: Anonymous customers; no persistent user profiles
4. **Localization**: Indian phone numbers (+91), 6-digit PIN codes, Indian addresses
5. **Inventory**: Real-time stock tracking with atomic decrements for concurrent orders
6. **Beverage Sizes**: Small, medium, large, extra large with independent pricing and stock
7. **Persistence**: Database storage (PostgreSQL, MySQL, or MongoDB)

## Entity Relationship Diagram

```
┌─────────────┐         ┌──────────────┐
│  MenuItem   │────┬───>│ SizeVariant  │
│             │    │    │              │
│ - id        │    │    │ - id         │
│ - name      │    │    │- menu_item_id│
│ - category  │    │    │ - size       │
│ - price*    │    │    │ - price      │
│ - stock*    │    │    │ - stock      │
└─────────────┘    │    └──────────────┘
      │            │    * price & stock in MenuItem:
      │            │      - For FOOD/PASTRY items (has value)
      │            │      - NULL for BEVERAGES (use variants)
      │            │
      │            │    ┌──────────────┐
      │            └───>│   0..4 sizes │
      │                 │ per BEVERAGE │
      │                 │ (not for food)│
      │                 └──────────────┘
      │
      │                 ┌──────────────┐
      └────────────────>│    Order     │
                        │              │
                        │ - id         │
                        │ - customer*  │
                        │ - address**  │
                        │ - status     │
                        │ - total      │
                        └──────┬───────┘
                               │
                               │ 1:N
                               │
                        ┌──────┴────────┐
                        │OrderLineItem  │
                        │               │
                        │ - menu_item_id│
                        │ - size?       │
                        │ - quantity    │
                        │ - price       │
                        └───────────────┘

* Customer fields: name, email, phone (no user accounts/authentication)
** Address fields: street, city, state, postal_code (Indian format)
```

**Key Architecture Note**: This is an **anonymous customer model** with no user accounts. Customer information (name, contact, delivery address) is captured per order and not persisted as separate user profiles. This simplifies the MVP while allowing authentication to be added in future iterations.

---

## Core Entities

### 1. MenuItem

Represents a product available for purchase in the coffee shop (beverage, food, or pastry).

#### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | `string` | PK, max 50 chars | Unique identifier (e.g., "item-001") |
| `name` | `string` | NOT NULL, max 100 chars | Display name (e.g., "Latte", "Croissant") |
| `description` | `text` | nullable | Detailed item description |
| `category` | `enum` | NOT NULL | One of: 'beverage', 'food', 'pastry' |
| `dietary_info` | `json` | nullable | Array of tags: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free'] |
| `price_in_paise` | `integer` | >= 0, nullable | Price for food items only (NULL for beverages) |
| `stock_quantity` | `integer` | >= 0, nullable | Stock for food items only (NULL for beverages) |
| `created_at` | `timestamp` | NOT NULL, default NOW() | Record creation time |
| `updated_at` | `timestamp` | NOT NULL, default NOW() | Last update time |

#### Business Rules

1. **Category-Based Pricing**:
   - `category = 'beverage'` → `price_in_paise` and `stock_quantity` MUST be NULL (variants used instead)
   - `category IN ('food', 'pastry')` → `price_in_paise` and `stock_quantity` MUST NOT be NULL

2. **Availability Calculation**:
   - For food/pastry: `available = (stock_quantity > 0)`
   - For beverages: `available = EXISTS(size_variant WHERE stock_quantity > 0)`

3. **Immutability**:
   - `id` cannot be changed after creation
   - Historical price preservation: changes to `price_in_paise` don't affect existing orders

4. **Validation**:
   - `name` must be unique within category
   - `price_in_paise` must be multiple of 100 (whole rupees) or include paise
   - Indian menu items should use appropriate naming (e.g., "Chai" not "Tea")

#### Sample Data

```json
{
  "id": "item-001",
  "name": "Masala Chai",
  "description": "Spiced Indian tea with milk",
  "category": "beverage",
  "dietary_info": ["vegetarian"],
  "price_in_paise": null,
  "stock_quantity": null,
  "created_at": "2026-02-27T10:00:00Z",
  "updated_at": "2026-02-27T10:00:00Z"
}
```

```json
{
  "id": "item-002",
  "name": "Samosa",
  "description": "Crispy fried pastry with spiced potato filling",
  "category": "food",
  "dietary_info": ["vegetarian", "vegan"],
  "price_in_paise": 3000,
  "stock_quantity": 50,
  "created_at": "2026-02-27T10:00:00Z",
  "updated_at": "2026-02-27T10:00:00Z"
}
```

---

### 2. SizeVariant

Represents a size option for a beverage menu item with independent pricing and stock tracking.

#### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | `serial` | PK | Auto-incrementing surrogate key |
| `menu_item_id` | `string` | FK → MenuItem, NOT NULL | Parent beverage item |
| `size` | `enum` | NOT NULL | One of: 'small', 'medium', 'large', 'extra_large' |
| `price_in_paise` | `integer` | NOT NULL, >= 0 | Price for this size in INR paise |
| `stock_quantity` | `integer` | NOT NULL, >= 0 | Available inventory for this size |

#### Constraints

- `UNIQUE(menu_item_id, size)` - Each beverage can have at most one variant per size
- `FOREIGN KEY(menu_item_id)` references `menu_items(id)` with `ON DELETE CASCADE`
- `CHECK(menu_item_id IN (SELECT id FROM menu_items WHERE category = 'beverage'))` - Only beverages have variants

#### Business Rules

1. **Size Ordering**: Prices must increase with size (validation in application layer)
2. **Availability**: `available = (stock_quantity > 0)`
3. **Stock Operations**: Atomic decrement during order placement using row-level locking
4. **Minimum Variants**: Beverages should have at least 1 size variant (recommended: 2-4)

#### Sample Data

```json
[
  {
    "id": 1,
    "menu_item_id": "item-001",
    "size": "small",
    "price_in_paise": 15000,
    "stock_quantity": 100
  },
  {
    "id": 2,
    "menu_item_id": "item-001",
    "size": "medium",
    "price_in_paise": 20000,
    "stock_quantity": 75
  },
  {
    "id": 3,
    "menu_item_id": "item-001",
    "size": "large",
    "price_in_paise": 25000,
    "stock_quantity": 0
  }
]
```

---

### 3. Order

Represents a customer's purchase request with delivery information (anonymous customer model - no user accounts).

#### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | `string` | PK, max 50 chars | Unique identifier (e.g., "order-20260227-001") |
| `customer_name` | `string` | NOT NULL, max 100 chars | Customer's full name |
| `customer_email` | `string` | nullable, max 100 chars, email format | Contact email (optional) |
| `customer_phone` | `string` | nullable, max 20 chars, +91 format | Indian mobile number (optional) |
| `delivery_street` | `string` | NOT NULL, max 200 chars | Street address |
| `delivery_city` | `string` | NOT NULL, max 100 chars | City name |
| `delivery_state` | `string` | NOT NULL, max 100 chars | Indian state name |
| `delivery_postal_code` | `string` | NOT NULL, 6 chars, PIN format | 6-digit Indian PIN code |
| `status` | `enum` | NOT NULL | Order lifecycle status |
| `total_price_in_paise` | `integer` | NOT NULL, >= 0 | Calculated total in INR paise |
| `created_at` | `timestamp` | NOT NULL, default NOW() | Order placement time |
| `updated_at` | `timestamp` | NOT NULL, default NOW() | Last status update time |

#### Status Enum Values

```typescript
enum OrderStatus {
  PENDING = 'pending',        // Initial state after submission
  CONFIRMED = 'confirmed',    // Order validated and accepted
  PREPARING = 'preparing',    // Being prepared by staff
  READY = 'ready',            // Ready for pickup/delivery
  COMPLETED = 'completed',    // Order fulfilled
  CANCELLED = 'cancelled'     // Cancelled (only from pending)
}
```

#### State Transition Rules

```
pending ──→ confirmed ──→ preparing ──→ ready ──→ completed
   │
   └──→ cancelled (only from pending state)
```

**Allowed Transitions**:
- `pending` → `confirmed` (after validation)
- `pending` → `cancelled` (customer cancellation)
- `confirmed` → `preparing` (staff starts preparation)
- `preparing` → `ready` (preparation complete)
- `ready` → `completed` (order delivered/picked up)

**Forbidden Transitions**:
- Cannot cancel after `confirmed` (would require inventory replenishment logic)
- Cannot go backwards in lifecycle (except pending → cancelled)
- Cannot skip states (must be sequential)

#### Business Rules

1. **Contact Validation**: At least one of `customer_email` or `customer_phone` MUST be provided
2. **Phone Format**: Must match regex `^\+91-[6-9]\d{9}$`
3. **PIN Code Format**: Must match regex `^[1-9][0-9]{5}$`
4. **Total Calculation**: `total_price_in_paise = SUM(line_items.line_total_in_paise)`
5. **Immutability**: Once `created_at` is set, it never changes (tracks original order time)
6. **Anonymous Orders**: No user_id or customer account reference; all info captured per order

#### Sample Data

```json
{
  "id": "order-20260227-001",
  "customer_name": "Priya Sharma",
  "customer_email": "priya.sharma@example.com",
  "customer_phone": "+91-9876543210",
  "delivery_street": "123, MG Road, Koramangala",
  "delivery_city": "Bangalore",
  "delivery_state": "Karnataka",
  "delivery_postal_code": "560034",
  "status": "confirmed",
  "total_price_in_paise": 49000,
  "created_at": "2026-02-27T14:30:00Z",
  "updated_at": "2026-02-27T14:32:00Z"
}
```

---

### 4. OrderLineItem

Represents a single item within an order (preserves historical pricing and selections).

#### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | `serial` | PK | Auto-incrementing surrogate key |
| `order_id` | `string` | FK → Order, NOT NULL | Parent order |
| `menu_item_id` | `string` | FK → MenuItem, NOT NULL | Ordered item |
| `item_name` | `string` | NOT NULL, max 100 chars | Denormalized name (historical) |
| `size` | `enum` | nullable | Size selection for beverages: 'small', 'medium', 'large', 'extra_large' |
| `quantity` | `integer` | NOT NULL, > 0 | Number of units ordered |
| `price_in_paise` | `integer` | NOT NULL, >= 0 | Unit price at time of order (historical) |
| `line_total_in_paise` | `integer` | NOT NULL, >= 0 | Calculated: price_in_paise * quantity |

#### Constraints

- `FOREIGN KEY(order_id)` references `orders(id)` with `ON DELETE CASCADE`
- `FOREIGN KEY(menu_item_id)` references `menu_items(id)`
- `CHECK(quantity > 0)`
- `CHECK(line_total_in_paise = price_in_paise * quantity)`

#### Business Rules

1. **Size Requirement**:
   - If `menu_item.category = 'beverage'` → `size` MUST NOT be NULL
   - If `menu_item.category IN ('food', 'pastry')` → `size` MUST be NULL

2. **Historical Pricing**:
   - `price_in_paise` captures the price at time of order
   - Future price changes to menu items don't affect past orders
   - `item_name` is denormalized to preserve item name even if menu item is deleted

3. **Stock Validation**:
   - Before creating line item, verify:
     - For beverages: `size_variants.stock_quantity >= quantity`
     - For food: `menu_items.stock_quantity >= quantity`
   - Use `SELECT ... FOR UPDATE` to lock rows during transaction

4. **Duplicate Items**:
   - Same item ordered multiple times in one order → aggregate quantities
   - Example: 2x medium chai + 1x medium chai = 1 line item with quantity=3

#### Sample Data

```json
[
  {
    "id": 1,
    "order_id": "order-20260227-001",
    "menu_item_id": "item-001",
    "item_name": "Masala Chai",
    "size": "medium",
    "quantity": 2,
    "price_in_paise": 20000,
    "line_total_in_paise": 40000
  },
  {
    "id": 2,
    "order_id": "order-20260227-001",
    "menu_item_id": "item-002",
    "item_name": "Samosa",
    "size": null,
    "quantity": 3,
    "price_in_paise": 3000,
    "line_total_in_paise": 9000
  }
]
```

---

## API-Database Field Mapping

The database schema uses `snake_case` naming (standard for SQL databases), while the REST API uses `camelCase` (standard for JSON). The application layer performs the conversion.

### MenuItem Mapping

| Database Column | API JSON Field | Notes |
|----------------|----------------|-------|
| `price_in_paise` | `priceInPaise` | For food/pastry only; NULL for beverages |
| `stock_quantity` | `stockQuantity` | For food/pastry only; NULL for beverages |
| `dietary_info` | `dietaryInfo` | JSON array |
| `created_at` | N/A | Internal field, not exposed in API |
| `updated_at` | N/A | Internal field, not exposed in API |

### SizeVariant Mapping

| Database Column | API JSON Field | Notes |
|----------------|----------------|-------|
| `menu_item_id` | N/A | Internal FK, nested under parent item in API |
| `price_in_paise` | `priceInPaise` | Within `sizeVariants` array |
| `stock_quantity` | `stockQuantity` | Within `sizeVariants` array |

### Order Mapping

| Database Column | API JSON Field | Notes |
|----------------|----------------|-------|
| `customer_name` | `customerName` | - |
| `customer_email` | `customerEmail` | - |
| `customer_phone` | `customerPhone` | - |
| `delivery_street` | `deliveryAddress.street` | Nested in address object |
| `delivery_city` | `deliveryAddress.city` | Nested in address object |
| `delivery_state` | `deliveryAddress.state` | Nested in address object |
| `delivery_postal_code` | `deliveryAddress.postalCode` | Nested in address object |
| `total_price_in_paise` | `totalPriceInPaise` | - |
| `created_at` | `createdAt` | ISO 8601 format |
| `updated_at` | N/A | Internal field, not exposed in API response |

### OrderLineItem Mapping

| Database Column | API JSON Field | Notes |
|----------------|----------------|-------|
| `menu_item_id` | `itemId` | - |
| `item_name` | `itemName` | Denormalized for history |
| `price_in_paise` | `priceInPaise` | Historical unit price |
| `line_total_in_paise` | `lineTotal` | Calculated field |

**Example Transformation**:

```typescript
// Database row (snake_case)
const dbOrder = {
  id: 'order-001',
  customer_name: 'Priya Sharma',
  delivery_city: 'Bangalore',
  total_price_in_paise: 49000
};

// API response (camelCase)
const apiOrder = {
  orderId: 'order-001',  customerName: 'Priya Sharma',
  deliveryAddress: {
    city: 'Bangalore'
  },
  totalPriceInPaise: 49000
};
```

---

## Supporting Types

### Address

Composite value object for Indian delivery addresses (not a separate table).

```typescript
interface Address {
  street: string;        // max 200 chars
  city: string;          // max 100 chars
  state: string;         // max 100 chars (Indian state)
  postalCode: string;    // 6-digit PIN code: /^[1-9][0-9]{5}$/
}
```

---

## Database Indexes

Performance-critical indexes for query optimization:

```sql
-- Menu browsing
CREATE INDEX idx_menu_items_category ON menu_items(category);
CREATE INDEX idx_menu_items_available ON menu_items(stock_quantity) WHERE stock_quantity > 0;

-- Size variant lookups
CREATE INDEX idx_size_variants_menu_item ON size_variants(menu_item_id);
CREATE INDEX idx_size_variants_available ON size_variants(menu_item_id, size) WHERE stock_quantity > 0;

-- Order tracking
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_customer_phone ON orders(customer_phone); -- For order lookup

-- Order line items
CREATE INDEX idx_order_line_items_order_id ON order_line_items(order_id);
```

---

## Validation Rules Summary

### Input Validation (API Layer)

| Field | Rules |
|-------|-------|
| `customer_phone` | Regex: `^\+91-[6-9]\d{9}$`, starts with 6-9 |
| `customer_email` | Standard email format (RFC 5322) |
| `delivery_postal_code` | Regex: `^[1-9][0-9]{5}$` |
| `price_in_paise` | Integer >= 0, no decimals |
| `quantity` | Integer > 0, <= 100 (reasonable limit) |
| `size` | Enum: 'small', 'medium', 'large', 'extra_large' |
| `category` | Enum: 'beverage', 'food', 'pastry' |
| `status` | Enum: see OrderStatus |

### Business Validation (Service Layer)

1. **Stock Availability**: Requested quantity <= available stock
2. **Size Requirement**: Beverage orders must include valid size
3. **Menu Item Existence**: All ordered items must exist in menu
4. **Category Filter**: Only accept valid system-defined categories
5. **Contact Requirement**: At least email OR phone provided
6. **State Transitions**: Only allowed transitions per state machine
7. **Price Consistency**: Line totals match (price * quantity)

---

## Data Migration Strategy

### Initial Seed Data

1. **Menu Items**: Populate with sample Indian coffee shop items
   - Beverages: Chai varieties, coffee, cold beverages
   - Food: Samosas, sandwiches, pakoras
   - Pastries: Cookies, cakes, muffins

2. **Size Variants**: Create 3-4 size options for each beverage

3. **Initial Stock**: Set reasonable stock quantities (50-100 per item)

### Schema Versioning

- Use Knex migrations for all schema changes
- Migration naming: `YYYYMMDD_HHMM_descriptive_name.ts`
- Never modify existing migrations; always create new ones
- Test migrations on staging before production

---

## Data Consistency Patterns

### Atomic Operations

```typescript
// Stock decrement with transaction
await db.transaction(async (trx) => {
  // Lock rows to prevent concurrent modification
  const variant = await trx('size_variants')
    .where({ menu_item_id, size })
    .forUpdate()
    .first();
    
  if (!variant || variant.stock_quantity < quantity) {
    throw new InsufficientStockError();
  }
  
  // Atomic decrement
  await trx('size_variants')
    .where({ menu_item_id, size })
    .decrement('stock_quantity', quantity);
    
  // Create order line item
  await trx('order_line_items').insert({
    order_id,
    menu_item_id,
    size,
    quantity,
    price_in_paise: variant.price_in_paise,
    line_total_in_paise: variant.price_in_paise * quantity
  });
});
```

### Denormalization Strategy

- `order_line_items.item_name`: Preserve item name even if menu item deleted
- `order_line_items.price_in_paise`: Historical pricing independent of current menu prices
- **Trade-off**: Slight redundancy for data integrity and audit trail

---

## Frontend State Management

This section defines the client-side state model for the React frontend, including UI-specific states not persisted to the database.

### UI State Models

#### MenuState

Manages the state of the menu view with loading, filtering, and error handling.

```typescript
interface MenuState {
  items: MenuItem[];              // Fetched menu items from API
  loading: boolean;               // True while fetching menu data
  error: ApiError | null;        // RFC 9457 error from API (if any)
  filters: {
    category: 'all' | 'beverage' | 'food' | 'pastry';
    searchQuery: string;
  };
  lastFetched: Date | null;      // For cache invalidation
}
```

**State Transitions**:
- Initial: `{ items: [], loading: false, error: null, filters: { category: 'all', searchQuery: '' }, lastFetched: null }`
- Fetch triggered → `loading: true, error: null`
- Fetch success → `loading: false, items: [...], lastFetched: new Date()`
- Fetch failure → `loading: false, error: {...}, items: []`
- Filter changed → Re-filter local items (no API call if cached)

#### CartState

Manages the shopping cart with line items before order submission.

```typescript
interface CartItem {
  menuItemId: string;
  name: string;
  category: 'beverage' | 'food' | 'pastry';
  size?: 'small' | 'medium' | 'large' | 'extra_large';  // Required for beverages
  quantity: number;               // Must be >= 1
  priceInPaise: number;          // Unit price (copied from MenuItem or SizeVariant)
  lineTotal: number;             // priceInPaise * quantity
}

interface CartState {
  items: CartItem[];             // Current cart contents
  totalInPaise: number;          // Sum of all line totals
  itemCount: number;             // Sum of all quantities
  isOpen: boolean;               // Cart drawer/modal visibility
}
```

**Cart Operations**:
- `addItem(menuItem, size?, quantity)` - Add item to cart or increment quantity if exists
- `removeItem(menuItemId, size?)` - Remove item from cart
- `updateQuantity(menuItemId, size?, quantity)` - Update item quantity
- `clearCart()` - Empty cart after successful order
- `calculateTotal()` - Recalculate `totalInPaise` and `itemCount`

**Persistence**: Cart state is stored in `localStorage` to survive page refreshes. Key: `coffee-shop-cart`

#### OrderFormState

Manages the order placement form with validation and submission states.

```typescript
interface OrderFormState {
  customerInfo: {
    name: string;
    email: string;
    phone: string;                // +91-XXXXXXXXXX format
  };
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    postalCode: string;           // 6-digit Indian PIN code
  };
  validationErrors: {
    [field: string]: string;      // Field-level validation errors
  };
  submitting: boolean;            // True while POST /orders is in progress
  submitError: ApiError | null;  // RFC 9457 error from order submission
  submittedOrderId: string | null; // Order ID after successful submission
}
```

**Validation Rules** (must align with backend validation):
- `name`: Required, max 100 chars
- `email`: Required, valid email format OR phone required (at least one contact method)
- `phone`: Optional (if email provided), format `+91-XXXXXXXXXX` (10 digits after +91-)
- `street`: Required, max 200 chars
- `city`: Required, max 100 chars
- `state`: Required, max 100 chars
- `postalCode`: Required, 6 digits

**State Flow**:
1. User fills form → Validate on blur → Populate `validationErrors`
2. User submits → `submitting: true, submitError: null`
3. API success → `submitting: false, submittedOrderId: "order-123"`
4. API failure → `submitting: false, submitError: {...RFC 9457 error...}`

#### GlobalUIState

Manages app-wide UI states like notifications and modals.

```typescript
interface GlobalUIState {
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    duration?: number;            // Auto-dismiss after ms (null = manual dismiss)
  }>;
  modals: {
    menuItemDetail: {
      isOpen: boolean;
      menuItemId: string | null;
    };
    orderConfirmation: {
      isOpen: boolean;
      orderId: string | null;
    };
  };
}
```

### State Management Architecture

**Tools**:
- **Local State**: `useState` for component-specific state (form inputs, toggles)
- **Shared State**: React Context API for `CartContext` (shared across multiple components)
- **Server State**: Custom hooks (`useMenu`, `useOrder`) wrapping API calls with loading/error states
- **Persistence**: `localStorage` for cart, `sessionStorage` for form draft (auto-save)

**Example Context Setup**:

```typescript
// CartContext.tsx
const CartContext = createContext<{
  cart: CartState;
  addItem: (item: MenuItem, size?: string, quantity?: number) => void;
  removeItem: (menuItemId: string, size?: string) => void;
  updateQuantity: (menuItemId: string, size: string | undefined, quantity: number) => void;
  clearCart: () => void;
} | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartState>(() => loadCartFromLocalStorage());
  
  // ... cart operations with localStorage sync ...
  
  return <CartContext.Provider value={{ cart, addItem, removeItem, updateQuantity, clearCart }}>
    {children}
  </CartContext.Provider>;
};
```

**Custom Hook Pattern**:

```typescript
// useMenu.ts - Server state management hook
export const useMenu = (category?: string) => {
  const [state, setState] = useState<MenuState>({
    items: [],
    loading: true,
    error: null,
    filters: { category: category || 'all', searchQuery: '' },
    lastFetched: null
  });

  useEffect(() => {
    const fetchMenu = async () => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      try {
        const items = await menuService.getMenu(category);
        setState(prev => ({ ...prev, items, loading: false, lastFetched: new Date() }));
      } catch (error) {
        setState(prev => ({ ...prev, loading: false, error: error as ApiError }));
      }
    };
    fetchMenu();
  }, [category]);

  return state;
};
```

### Error Handling in UI

All API errors follow RFC 9457 Problem Details format. The frontend must parse and display these consistently.

```typescript
interface ApiError {
  type: string;           // URI identifying error type
  title: string;          // Human-readable summary
  status: number;         // HTTP status code
  detail: string;         // Detailed explanation
  instance: string;       // URI of specific error occurrence
  errors?: Array<{        // Field-level validation errors
    field: string;
    message: string;
  }>;
}
```

**Error Display Strategy**:
- **Validation Errors (400)**: Show field-level errors inline below form inputs
- **Not Found (404)**: Show "Item not found" message, suggest browsing menu
- **Server Errors (500)**: Show generic "Something went wrong" with retry button
- **Network Errors**: Show "Connection lost" with offline indicator

### Loading States

**Skeleton Loading**: Use Tailwind CSS to create skeleton screens for menu items and forms during loading.

```tsx
{loading ? (
  <div className="animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
  </div>
) : (
  <MenuItem item={item} />
)}
```

**Button Loading States**: Disable buttons and show spinner during async operations.

```tsx
<button 
  disabled={submitting}
  className="bg-blue-500 disabled:bg-gray-300"
>
  {submitting ? 'Placing Order...' : 'Place Order'}
</button>
```

---

## Phase 1 Completion Checklist

- [x] All core entities defined (MenuItem, SizeVariant, Order, OrderLineItem)
- [x] Entity attributes documented with types and constraints
- [x] Relationships mapped (1:N, optional FK)
- [x] Validation rules specified (input and business logic)
- [x] State machine defined for Order status
- [x] Indian localization requirements captured (phone, PIN, INR paise)
- [x] Database indexes identified for performance
- [x] Sample data provided for each entity (Masala Chai, Samosa, Indian customers)
- [x] Data consistency patterns documented (transactions, locking)
- [x] Migration strategy outlined
- [x] API-Database field mapping documented (snake_case ↔ camelCase)
- [x] Alignment with specification.md and openapi.yaml verified
- [x] Frontend state models defined (MenuState, CartState, OrderFormState, GlobalUIState)
- [x] UI error handling strategy documented (RFC 9457 error display)
- [x] Loading state patterns documented (skeleton screens, button states)
- [x] State management architecture specified (Context API, custom hooks, localStorage)

**Note on Sample Data**: This data model uses "Masala Chai" and "Samosa" as examples, while the OpenAPI specification uses "Latte" and "Croissant". Both are valid examples; the data structure and validation rules are consistent across both documents.

**Status**: Data model design complete and verified against spec.md and openapi.yaml. Frontend state management patterns defined for React implementation. Ready for contract definition and quickstart guide.
