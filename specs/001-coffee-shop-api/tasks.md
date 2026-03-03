# Tasks: Digital Coffee Shop API & Frontend

**Input**: Design documents from `/specs/001-coffee-shop-api/`  
**Prerequisites**: plan.md ✅, spec.md ✅, data-model.md ✅, research.md ✅, openapi.yaml ✅, contracts/ ✅

**Tests**: TDD mandatory per constitution - test tasks included with RED-GREEN-REFACTOR methodology

**Organization**: Tasks grouped by user story to enable independent implementation and testing

---

## Format: `- [ ] [ID] [P?] [Story?] Description with file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story label (US1, US2, US3) - used in user story phases only
- All tasks include exact file paths

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and monorepo structure

- [X] T001 Create root package.json with npm workspaces for apps/api, apps/web, packages/types
- [X] T002 [P] Create apps/api/package.json with Fastify, Knex, pg, ajv, and openapi-typescript dependencies
- [X] T003 [P] Create apps/web/package.json with React 18, Tailwind CSS 3, Vite 5, and React Hook Form dependencies
- [X] T004 [P] Create packages/types/package.json with openapi-typescript as dev dependency
- [X] T005 Create tsconfig.base.json at root with strict mode enabled for shared TypeScript config
- [X] T006 [P] Create apps/api/tsconfig.json extending tsconfig.base.json
- [X] T007 [P] Create apps/web/tsconfig.json extending tsconfig.base.json
- [X] T008 [P] Create packages/types/tsconfig.json extending tsconfig.base.json
- [X] T009 Create .eslintrc.js at root with TypeScript and React rules
- [X] T010 Create .prettierrc at root with code formatting rules
- [X] T011 Create .gitignore at root to exclude node_modules, dist, .env, and build artifacts
- [X] T012 Copy api-specs/openapi.yaml from specs/001-coffee-shop-api/openapi.yaml to root
- [X] T013 Run npm install at root to install all workspace dependencies

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story implementation

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Type Generation

- [X] T014 Generate TypeScript types from openapi.yaml using openapi-typescript in packages/types/src/api.ts
- [X] T015 Create packages/types/src/index.ts to re-export generated types and add custom utility types
- [X] T016 Build packages/types package to make types available to apps/api and apps/web

### Database Setup

- [X] T017 Create apps/api/src/db/connection.ts for PostgreSQL connection with pg and connection pooling
- [X] T018 Create apps/api/knexfile.ts for Knex migration configuration
- [X] T019 Create apps/api/src/db/migrations/001_create_menu_items.ts for menu_items table
- [X] T020 Create apps/api/src/db/migrations/002_create_size_variants.ts for size_variants table
- [X] T021 Create apps/api/src/db/migrations/003_create_orders.ts for orders table
- [X] T022 Create apps/api/src/db/migrations/004_create_order_line_items.ts for order_line_items table
- [ ] T023 Run knex migrate:latest to create database schema
- [X] T024 Create apps/api/src/db/seeds/001_sample_menu_items.ts with sample beverages, food, and pastries
- [X] T025 Create apps/api/src/db/seeds/002_sample_size_variants.ts with small, medium, large, extra_large variants for beverages
- [ ] T026 Run knex seed:run to populate sample data

### Backend Middleware & Server

- [X] T027 Create apps/api/src/middleware/errorHandler.ts to format errors as RFC 9457 Problem Details
- [X] T028 Create apps/api/src/middleware/validation.ts for OpenAPI schema validation using Fastify
- [X] T029 Create apps/api/src/middleware/cors.ts to allow frontend origin (http://localhost:5173)
- [X] T030 Create apps/api/src/server.ts as Fastify entry point with middleware registration
- [X] T031 Configure apps/api/src/server.ts to serve OpenAPI documentation at /docs using @fastify/swagger-ui

### Frontend Scaffold

- [X] T032 Create apps/web/src/main.tsx as Vite entry point
- [X] T033 Create apps/web/src/App.tsx as root React component
- [X] T034 Create apps/web/src/index.css with Tailwind CSS imports (@tailwind base, components, utilities)
- [X] T035 Create apps/web/tailwind.config.js with Coffee Shop brand colors and design tokens
- [X] T036 Create apps/web/vite.config.ts with API proxy to http://localhost:3000
- [X] T037 Create apps/web/src/services/apiClient.ts with type-safe fetch wrapper using @coffee-shop/types
- [X] T038 Create apps/web/src/components/Layout/Header.tsx for app header
- [X] T039 Create apps/web/src/components/Layout/Footer.tsx for app footer
- [X] T040 Create apps/web/src/components/common/Loading.tsx for skeleton loading states
- [X] T041 Create apps/web/src/components/common/Button.tsx as reusable button component with Tailwind variants
- [X] T042 Create apps/web/src/utils/formatPrice.ts to convert paise to INR display format (e.g., 35000 → ₹350.00)

### Test Infrastructure

- [X] T043 Create apps/api/jest.config.js for backend unit and integration testing
- [X] T044 Create apps/api/src/test/setup.ts for test database connection and cleanup utilities
- [X] T045 Create apps/api/src/test/helpers.ts with test data factories for MenuItem, Order, etc.
- [X] T046 Install and configure jest-openapi for contract testing in apps/api
- [X] T047 Create apps/api/src/test/contracts/openapi.test.ts as contract test suite validating all routes against openapi.yaml
- [X] T048 Create apps/web/jest.config.js for frontend component testing with React Testing Library
- [X] T049 Create apps/web/src/test/setup.ts for React Testing Library configuration and test utilities
- [X] T050 Install and configure MSW (Mock Service Worker) in apps/web/src/test/mocks/ for API mocking
- [X] T051 Create apps/web/src/test/mocks/handlers.ts with MSW request handlers for GET /v1/menu and POST /v1/orders
- [X] T052 Create apps/web/src/test/utils.tsx with custom render function wrapping providers (CartContext, etc.)
- [X] T053 Create apps/api/src/utils/currency.ts with paise validation and formatting utilities (enforce integer paise, prevent floating-point)
- [X] T054 Create apps/api/src/test/integration/database.test.ts to verify PostgreSQL persistence and transaction isolation
- [ ] T055 Create apps/api/src/utils/__tests__/currency.test.ts to test paise validation enforces integers (rejects decimals, strings)

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - View Available Menu Items (Priority: P1) 🎯 MVP

**Goal**: Enable customers to browse the complete coffee shop menu with items, prices, availability, and size variants

**Independent Test**: GET /v1/menu returns full menu with all items (available and unavailable), prices in paise, categories, and size variants for beverages

### Tests for User Story 1 (RED Phase - Write First, Verify Fails)

- [ ] T056 [P] [US1-TEST] Write test for GET /v1/menu endpoint in apps/api/src/routes/__tests__/menuRoutes.test.ts - expect 200 with menu items array
- [ ] T057 [P] [US1-TEST] Write test for MenuService.getMenu() in apps/api/src/services/__tests__/MenuService.test.ts - verify LEFT JOIN to size_variants
- [ ] T058 [P] [US1-TEST] Write test for availability calculation (food: stock > 0, beverage: any variant stock > 0) in MenuService test
- [ ] T059 [P] [US1-TEST] Write test for empty menu case - expect empty array with 200 OK
- [ ] T060 [P] [US1-TEST] Write contract test validating GET /v1/menu response against OpenAPI schema using jest-openapi
- [ ] T061 [US1-TEST] Run backend tests - verify all fail (RED phase) - document failures

### Backend Implementation for User Story 1 (GREEN Phase)

- [ ] T062 [P] [US1] Create apps/api/src/models/MenuItem.ts with TypeScript interface from @coffee-shop/types
- [ ] T063 [P] [US1] Create apps/api/src/models/SizeVariant.ts with TypeScript interface from @coffee-shop/types
- [ ] T064 [US1] Create apps/api/src/services/MenuService.ts with getMenu() method to query menu_items with LEFT JOIN to size_variants
- [ ] T065 [US1] Implement availability calculation in apps/api/src/services/MenuService.ts (food: stock > 0, beverages: any variant stock > 0)
- [ ] T066 [US1] Create apps/api/src/routes/menuRoutes.ts with GET /v1/menu endpoint calling MenuService
- [ ] T067 [US1] Register menuRoutes in apps/api/src/server.ts
- [ ] T068 [US1] Add validation middleware to GET /v1/menu to validate query parameters against OpenAPI schema
- [ ] T069 [US1] Handle empty menu case by returning empty array with 200 OK status
- [ ] T070 [US1] Add logging for menu retrieval operations in apps/api/src/routes/menuRoutes.ts
- [ ] T071 [US1-TEST] Run backend tests - verify all pass (GREEN phase)

### Frontend Tests for User Story 1 (RED Phase)

- [ ] T072 [P] [US1-TEST] Write test for useMenu hook in apps/web/src/hooks/__tests__/useMenu.test.ts - verify loading, success, error states with MSW
- [ ] T073 [P] [US1-TEST] Write test for MenuItem component in apps/web/src/components/Menu/__tests__/MenuItem.test.tsx - verify props rendering
- [ ] T074 [P] [US1-TEST] Write test for MenuList component - verify grid layout and loading skeleton
- [X] T075 [P] [US1-TEST] Write test for SizeSelector component - verify beverage size variant display
- [X] T076 [P] [US1-TEST] Write test for formatPrice utility in apps/web/src/utils/__tests__/formatPrice.test.ts - verify 35000 → ₹350.00
- [X] T077 [P] [US1-TEST] Write test for RFC 9457 error display in MenuList component
- [X] T078 [US1-TEST] Run frontend tests - verify all fail (RED phase)

### Frontend Implementation for User Story 1 (GREEN Phase)

- [X] T079 [P] [US1] Create apps/web/src/hooks/useMenu.ts custom hook with MenuState (items, loading, error, filters)
- [X] T080 [P] [US1] Create apps/web/src/components/Menu/MenuItem.tsx to display individual menu item card with Tailwind styling
- [X] T081 [US1] Create apps/web/src/components/Menu/MenuList.tsx to render grid of MenuItem components
- [X] T082 [US1] Implement loading skeleton in apps/web/src/components/Menu/MenuList.tsx using Loading component
- [X] T083 [US1] Implement error display in apps/web/src/components/Menu/MenuList.tsx for RFC 9457 errors
- [X] T084 [US1] Create apps/web/src/components/Menu/SizeSelector.tsx for beverage size variant display and selection
- [X] T085 [US1] Add price display to apps/web/src/components/Menu/MenuItem.tsx using formatPrice utility
- [X] T086 [US1] Add availability indicator (in stock / out of stock badge) to apps/web/src/components/Menu/MenuItem.tsx
- [X] T087 [US1] Integrate MenuItem with SizeSelector for beverages in apps/web/src/components/Menu/MenuItem.tsx
- [X] T088 [US1] Wire useMenu hook to MenuList component in apps/web/src/App.tsx
- [X] T089 [US1-TEST] Run frontend tests - verify all pass (GREEN phase)

### Refactor Phase

- [X] T090 [US1-TEST] Refactor code while keeping all tests green (REFACTOR phase) - improve code quality, remove duplication

**Checkpoint**: User Story 1 complete - customers can browse menu independently

---

## Phase 4: User Story 2 - Place Coffee Shop Order (Priority: P1) 🎯 MVP

**Goal**: Enable customers to submit orders with items, quantities, sizes (for beverages), and delivery details

**Independent Test**: POST /v1/orders accepts valid order with customer info and items, returns order ID with "pending" status; rejects invalid orders with clear RFC 9457 errors

### Backend Tests for User Story 2 (RED Phase)

- [X] T091 [P] [US2-TEST] Write test for POST /v1/orders endpoint in apps/api/src/routes/__tests__/orderRoutes.test.ts - expect 201 with order ID and pending status
- [X] T092 [P] [US2-TEST] Write test for OrderService.createOrder() in apps/api/src/services/__tests__/OrderService.test.ts - verify stock validation and atomic decrement
- [X] T093 [P] [US2-TEST] Write test for insufficient stock scenario - expect 409 Conflict with RFC 9457 error
- [X] T094 [P] [US2-TEST] Write test for price calculation - verify sum of (line_item price * quantity)
- [X] T095 [P] [US2-TEST] Write test for concurrent order handling - verify row-level locking prevents overselling
- [X] T096 [P] [US2-TEST] Write test for Indian phone validation (+91-XXXXXXXXXX format)
- [X] T097 [P] [US2-TEST] Write test for 6-digit PIN code validation
- [X] T098 [P] [US2-TEST] Write test for beverage size validation - reject missing/invalid sizes
- [X] T099 [P] [US2-TEST] Write test for max quantity enforcement (100 units per line item)
- [X] T100 [P] [US2-TEST] Write contract test validating POST /v1/orders against OpenAPI schema
- [X] T101 [US2-TEST] Run backend tests - verify all fail (RED phase)

### Backend Implementation for User Story 2 (GREEN Phase)

- [X] T102 [P] [US2] Create apps/api/src/models/Order.ts with TypeScript interface from @coffee-shop/types
- [X] T103 [P] [US2] Create apps/api/src/models/OrderLineItem.ts with TypeScript interface from @coffee-shop/types
- [X] T104 [US2] Create apps/api/src/services/OrderService.ts with createOrder() method
- [X] T105 [US2] Implement stock validation in apps/api/src/services/OrderService.ts to check sufficient stock for all items
- [X] T106 [US2] Implement atomic stock decrement using PostgreSQL row-level locking (FOR UPDATE) in apps/api/src/services/OrderService.ts
- [X] T107 [US2] Implement price calculation in apps/api/src/services/OrderService.ts (sum of line_item price * quantity)
- [X] T108 [US2] Implement order insertion wrapped in database transaction in apps/api/src/services/OrderService.ts
- [X] T109 [US2] Generate unique order ID (order-YYYYMMDD-NNN format) in apps/api/src/services/OrderService.ts
- [X] T110 [US2] Create apps/api/src/routes/orderRoutes.ts with POST /v1/orders endpoint calling OrderService
- [X] T111 [US2] Register orderRoutes in apps/api/src/server.ts
- [X] T112 [US2] Add validation middleware to POST /v1/orders to validate request body against OpenAPI schema
- [X] T113 [US2] Validate Indian phone format (+91-XXXXXXXXXX) and 6-digit PIN code in apps/api/src/routes/orderRoutes.ts
- [X] T114 [US2] Validate at least one contact method (email OR phone) is provided in apps/api/src/routes/orderRoutes.ts
- [X] T115 [US2] Handle insufficient stock by returning 409 Conflict with RFC 9457 error in apps/api/src/services/OrderService.ts
- [X] T116 [US2] Handle invalid item IDs by returning 400 Bad Request with RFC 9457 error in apps/api/src/services/OrderService.ts
- [X] T117 [US2] Validate beverage orders include size selection in apps/api/src/routes/orderRoutes.ts
- [X] T118 [US2] Validate size is valid for the specific beverage item in apps/api/src/routes/orderRoutes.ts
- [X] T119 [US2] Handle zero or negative quantities by returning 400 Bad Request in apps/api/src/routes/orderRoutes.ts
- [X] T120 [US2] Add logging for order creation operations in apps/api/src/routes/orderRoutes.ts
- [X] T121 [US2] Validate maximum order quantity per line item (100 units) in apps/api/src/routes/orderRoutes.ts - reject with 400 if exceeded (FR-021)
- [X] T122 [US2] Create apps/api/src/routes/orderStatusRoutes.ts with PATCH /v1/orders/:id/status endpoint for order lifecycle transitions (FR-016)
- [X] T123 [US2] Implement status validation in orderStatusRoutes: pending→confirmed, confirmed→preparing, preparing→ready, ready→completed, pending→cancelled only
- [X] T124 [US2] Register orderStatusRoutes in apps/api/src/server.ts
- [X] T125 [US2-TEST] Write test for order status transitions - verify state machine enforcement
- [X] T126 [US2-TEST] Run all backend tests - verify all pass (GREEN phase)

### Frontend Tests for User Story 2 (RED Phase)

- [X] T127 [P] [US2-TEST] Write test for CartContext in apps/web/src/contexts/__tests__/CartContext.test.tsx - verify add, remove, update operations
- [X] T128 [P] [US2-TEST] Write test for localStorage persistence in CartContext
- [X] T129 [P] [US2-TEST] Write test for Cart component - verify item display and quantity controls
- [X] T130 [P] [US2-TEST] Write test for OrderForm component - verify form validation (Indian phone, PIN code, at least one contact method)
- [X] T131 [P] [US2-TEST] Write test for OrderSummary component - verify order confirmation display with order ID
- [X] T132 [P] [US2-TEST] Write integration test for full checkout flow using MSW
- [X] T133 [US2-TEST] Run frontend tests - verify all fail (RED phase)

### Frontend Implementation for User Story 2 (GREEN Phase)

- [X] T134 [P] [US2] Create apps/web/src/contexts/CartContext.tsx with CartState (items, totalInPaise, itemCount, isOpen)
- [X] T135 [P] [US2] Implement addItem, removeItem, updateQuantity, clearCart methods in CartContext
- [X] T136 [P] [US2] Implement localStorage persistence for cart in apps/web/src/contexts/CartContext.tsx
- [X] T137 [US2] Create apps/web/src/components/Order/Cart.tsx as cart sidebar/drawer component
- [X] T138 [US2] Display cart items with quantity, size, price, and line totals in apps/web/src/components/Order/Cart.tsx
- [X] T139 [US2] Display formatted total price in INR in apps/web/src/components/Order/Cart.tsx using formatPrice utility
- [X] T140 [US2] Add item removal and quantity update UI in apps/web/src/components/Order/Cart.tsx
- [X] T141 [US2] Create apps/web/src/components/Order/OrderForm.tsx with customer name, email, phone, address fields
- [X] T142 [US2] Implement form validation with React Hook Form and Zod in apps/web/src/components/Order/OrderForm.tsx
- [X] T143 [US2] Validate Indian phone format (+91-XXXXXXXXXX) in apps/web/src/components/Order/OrderForm.tsx
- [X] T144 [US2] Validate 6-digit PIN code in apps/web/src/components/Order/OrderForm.tsx
- [X] T145 [US2] Require at least one of email or phone in apps/web/src/components/Order/OrderForm.tsx validation
- [X] T146 [US2] Create apps/web/src/services/orderService.ts with createOrder() API call
- [X] T147 [US2] Create apps/web/src/hooks/useOrder.ts with OrderFormState (submitting, submitError, submittedOrderId)
- [X] T148 [US2] Implement order submission with loading state in apps/web/src/hooks/useOrder.ts
- [X] T149 [US2] Display RFC 9457 error messages in apps/web/src/components/Order/OrderForm.tsx
- [X] T150 [US2] Display field-level validation errors inline in apps/web/src/components/Order/OrderForm.tsx
- [X] T151 [US2] Create apps/web/src/components/Order/OrderSummary.tsx for order confirmation display
- [X] T152 [US2] Show order ID and initial status (pending) in OrderSummary after successful submission
- [X] T153 [US2] Clear cart after successful order submission in apps/web/src/components/Order/OrderForm.tsx
- [X] T154 [US2] Add "Add to Cart" button to MenuItem component in apps/web/src/components/Menu/MenuItem.tsx
- [X] T155 [US2] Wire Add to Cart button to CartContext.addItem in apps/web/src/components/Menu/MenuItem.tsx
- [X] T156 [US2] Display cart item count badge in Header component in apps/web/src/components/Layout/Header.tsx
- [X] T157 [US2] Wrap App with CartProvider in apps/web/src/main.tsx
- [X] T158 [US2-TEST] Run all frontend tests - verify all pass (GREEN phase)

### Refactor Phase

- [X] T159 [US2-TEST] Refactor code while keeping all tests green (REFACTOR phase)

### UI/UX Polish Phase

**Purpose**: Enhance user experience for cart interactions and menu browsing workflow

**Priority Guide**: P0 = Critical UX blockers, P1 = High-impact improvements, P2 = Polish & accessibility enhancements

- [X] T160 [US2-POLISH] [P0] Remove automatic cart opening behavior in apps/web/src/components/Menu/MenuItem.tsx - delete setIsOpen(true) at line 50 to allow multi-item browsing
- [X] T161 [US2-POLISH] [P0] Add close/continue shopping button to apps/web/src/components/Order/Cart.tsx - enable users to return to menu after viewing cart
- [X] T162 [P] [US2-POLISH] [P1] Install react-hot-toast dependency in apps/web/package.json for non-intrusive toast notifications
- [X] T163 [P] [US2-POLISH] [P1] Setup Toaster provider wrapper in apps/web/src/main.tsx below CartProvider
- [X] T164 [US2-POLISH] [P1] Add toast notification "Item added to cart" in apps/web/src/components/Menu/MenuItem.tsx handleAddToCart function
- [X] T165 [US2-POLISH] [P1] Implement hash navigation support (#menu, #cart) in apps/web/src/App.tsx with useEffect listening to hashchange events
- [X] T166 [US2-POLISH] [P2] Add ESC key handler for cart close in apps/web/src/App.tsx using useEffect with keydown listener
- [X] T167 [US2-POLISH] [P2] Improve empty cart state in apps/web/src/components/Order/Cart.tsx - remove test button (lines 18-29), add "Browse Menu" link using hash navigation
- [X] T168 [US2-POLISH] [P2] Enhance cart button styling in apps/web/src/components/Layout/Header.tsx - add shopping cart icon and improved badge styling for better visual prominence

**Checkpoint**: User Stories 1 AND 2 complete - full browse-and-order flow functional

---

## Phase 5: User Story 3 - Filter Menu by Category (Priority: P2)

**Goal**: Enable customers to filter menu by category (beverage, food, pastry) for focused browsing

**Independent Test**: GET /v1/menu?category=beverage returns only beverages; invalid category returns 400 with valid options

### Backend Tests for User Story 3 (RED Phase)

- [ ] T169 [P] [US3-TEST] Write test for category filter - verify GET /v1/menu?category=beverage returns only beverages
- [ ] T170 [P] [US3-TEST] Write test for invalid category - expect 400 Bad Request with RFC 9457 error listing valid categories
- [ ] T171 [P] [US3-TEST] Write contract test for category query parameter validation
- [ ] T172 [US3-TEST] Run backend tests - verify all fail (RED phase)

### Backend Implementation for User Story 3 (GREEN Phase)

- [ ] T173 [US3] Add category filter support to apps/api/src/services/MenuService.ts getMenu() method
- [ ] T174 [US3] Validate category query parameter against valid enum values (beverage, food, pastry) in apps/api/src/routes/menuRoutes.ts
- [ ] T175 [US3] Return 400 Bad Request with RFC 9457 error for invalid category filter in apps/api/src/routes/menuRoutes.ts
- [ ] T176 [US3] Add SQL WHERE clause to filter by category in apps/api/src/services/MenuService.ts
- [ ] T177 [US3] Update OpenAPI validation middleware to accept category query parameter in apps/api/src/routes/menuRoutes.ts
- [ ] T178 [US3-TEST] Run backend tests - verify all pass (GREEN phase)

### Frontend Tests for User Story 3 (RED Phase)

- [ ] T179 [P] [US3-TEST] Write test for MenuFilter component - verify category selection updates state
- [ ] T180 [P] [US3-TEST] Write test for useMenu hook with category filter - verify refetch on category change
- [ ] T181 [P] [US3-TEST] Write test for "No items found" message display
- [ ] T182 [US3-TEST] Run frontend tests - verify all fail (RED phase)

### Frontend Implementation for User Story 3 (GREEN Phase)

- [ ] T183 [P] [US3] Create apps/web/src/components/Menu/MenuFilter.tsx with category dropdown (All, Beverages, Food, Pastries)
- [ ] T184 [US3] Update useMenu.ts hook to accept category filter parameter and refetch on change
- [ ] T185 [US3] Wire MenuFilter component to useMenu hook in apps/web/src/App.tsx
- [ ] T186 [US3] Display "No items found" message when filtered category has no items in apps/web/src/components/Menu/MenuList.tsx
- [ ] T187 [US3] Display active filter indicator in MenuFilter component with Tailwind styling
- [ ] T188 [US3] Handle API error for invalid category filter by showing user-friendly error message
- [ ] T189 [US3-TEST] Run frontend tests - verify all pass (GREEN phase)

### Refactor Phase

- [ ] T190 [US3-TEST] Refactor code while keeping all tests green (REFACTOR phase)

**Checkpoint**: All user stories complete - full feature set functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements affecting multiple user stories, accessibility, performance, deployment readiness

- [ ] T191 [P] Add responsive design breakpoints to all components using Tailwind (sm:, md:, lg:, xl:)
- [ ] T192 [P] Accessibility audit: Verify WCAG 2.1 Level AA compliance for all interactive elements
- [ ] T193 [P] Test keyboard navigation for all interactive elements (Tab, Enter, Space, Escape)
- [ ] T194 [P] Audit ARIA labels and roles for screen reader compatibility
- [ ] T195 [P] Verify color contrast ratios meet WCAG AA standards (4.5:1 for normal text)
- [ ] T196 [P] Test with screen reader (NVDA or JAWS) for menu browsing and order placement
- [ ] T197 [P] Add loading spinners to all async buttons (Add to Cart, Place Order)
- [ ] T198 [P] Optimize bundle size by lazy loading Order components in apps/web/src/App.tsx
- [ ] T199 Install and configure Playwright for E2E testing
- [ ] T200 Create E2E test for complete user journey: browse menu → add items to cart → checkout → order confirmation
- [ ] T201 Create E2E test for error scenarios: out of stock items, invalid form inputs, network errors
- [ ] T202 Create E2E test for mobile responsiveness using Playwright mobile viewports
- [ ] T203 Create apps/web/src/components/common/ErrorBoundary.tsx for React error handling
- [ ] T204 Create comprehensive README.md at root with monorepo setup, npm run dev command, and quickstart link
- [ ] T205 Document environment variables in apps/api/.env.example (DATABASE_URL, PORT, NODE_ENV, CORS_ORIGIN, LOG_LEVEL)
- [ ] T206 Document environment variables in apps/web/.env.example (VITE_API_BASE_URL)
- [ ] T207 Run through specs/001-coffee-shop-api/quickstart.md end-to-end to verify setup instructions
- [ ] T208 [P] Update API documentation comments in all route files for Swagger UI
- [ ] T209 [P] Add JSDoc comments to all public functions in services layer
- [ ] T210 Performance testing: Verify GET /v1/menu responds under 200ms p95 latency with 100 concurrent requests using artillery or k6
- [ ] T211 Performance testing: Verify POST /v1/orders responds under 3 seconds with concurrent stock contention scenarios
- [ ] T212 Performance: Test frontend initial load under 2 seconds using Lighthouse or WebPageTest
- [ ] T213 Performance: Verify API request loading indicators appear within 100ms
- [ ] T214 Security review: Ensure no secrets committed to repository, all in .env
- [ ] T215 Code quality: Run ESLint and Prettier on all workspaces, fix any warnings
- [ ] T216 Type safety: Run TypeScript compilation on all workspaces, ensure zero errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - **BLOCKS all user stories**
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories CAN proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P1 → P2)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Integrates with US1 but independently testable
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - Enhances US1 but independently testable

### Within Each User Story

1. **Tests FIRST** (RED phase) - Write tests, verify they fail
2. **Models** before services
3. **Services** before routes/endpoints
4. **Core implementation** before integration
5. **All tests pass** (GREEN phase)
6. **Refactor** while keeping tests green (REFACTOR phase)
7. Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all backend tests for User Story 1 together (RED phase):
T056: "Write test for GET /v1/menu endpoint"
T057: "Write test for MenuService.getMenu()"
T058: "Write test for availability calculation"
T059: "Write test for empty menu case"
T060: "Write contract test validating GET /v1/menu"

# Launch all models for User Story 1 together (GREEN phase):
T062: "Create MenuItem model"
T063: "Create SizeVariant model"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete **Phase 1: Setup** (T001-T013)
2. Complete **Phase 2: Foundational** (T014-T055) - **CRITICAL BLOCKER**
3. Complete **Phase 3: User Story 1** (T056-T090) - Browse menu
4. Complete **Phase 4: User Story 2** (T091-T159) - Place orders
5. **STOP and VALIDATE**: Test complete browse-and-order flow
6. Deploy/demo MVP

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → **Deploy/Demo (Browse only)**
3. Add User Story 2 → Test independently → **Deploy/Demo (Full ordering)**
4. Add User Story 3 → Test independently → **Deploy/Demo (Enhanced filtering)**
5. Polish → Final production-ready release

### Parallel Team Strategy

With 3 developers:

1. **All developers**: Complete Setup + Foundational together (T001-T055)
2. Once Foundational is done:
   - **Developer A**: User Story 1 (T056-T090)
   - **Developer B**: User Story 2 (T091-T159)
   - **Developer C**: User Story 3 (T169-T190)
3. **All developers**: Polish phase together (T191-T216)

---

## Notes

- **Total Tasks**: 216 (strictly sequential T001-T216, no gaps)
- **TDD Approach**: RED-GREEN-REFACTOR enforced for all user stories
- **[P] Tasks**: Can run in parallel (different files, no dependencies)
- **[Story] Labels**: Map tasks to specific user stories for traceability
- Each user story is independently completable and testable
- Verify tests fail (RED) before implementing
- Verify tests pass (GREEN) after implementing
- Refactor while keeping tests green
- Commit after each task or logical group
- Stop at checkpoints to validate story independently
