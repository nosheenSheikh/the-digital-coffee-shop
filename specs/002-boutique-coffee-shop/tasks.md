# Tasks: Premium Boutique Coffee Shop Web App

**Feature**: 002-boutique-coffee-shop  
**Generated**: 2026-03-03  
**Input**: Design documents from [plan.md](plan.md), [spec.md](spec.md), [data-model.md](data-model.md), [contracts/README.md](contracts/README.md), [research.md](research.md)

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **- [ ]**: Markdown checkbox for tracking completion
- **[ID]**: Sequential task ID (T001, T002, T003...)
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story label (US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

## Path Conventions

This is a monorepo project:
- Backend: `apps/api/` (existing from 001-coffee-shop-api)
- Frontend: `apps/web/` (this feature)
- Shared types: `packages/types/`
- API spec: `api-specs/openapi.yaml`

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize frontend web application structure and tooling

- [ ] T001 Create apps/web directory structure with src/, public/, and config files
- [ ] T002 Initialize React 18.2 + TypeScript 5.0+ project with Vite 5 in apps/web/
- [ ] T003 Configure TypeScript strict mode in apps/web/tsconfig.json
- [ ] T004 [P] Install core dependencies (react, react-dom, typescript, vite) in apps/web/package.json
- [ ] T005 [P] Install UI dependencies (tailwindcss, react-hot-toast, react-hook-form, zod) in apps/web/package.json
- [ ] T006 [P] Install API dependencies (axios) and dev dependencies (testing libraries) in apps/web/package.json
- [ ] T007 Configure Tailwind CSS 3 with brand colors (#E6B8C3 blush pink, #9CAF88 sage green) in apps/web/tailwind.config.js
- [ ] T008 [P] Setup ESLint with React + TypeScript rules in apps/web/.eslintrc.json
- [ ] T009 [P] Setup Prettier with standard formatting in apps/web/.prettierrc
- [ ] T010 Create apps/web/index.html entry point with viewport meta and title
- [ ] T011 Create apps/web/src/main.tsx application entry point importing App component

**Checkpoint**: Project structure ready, dependencies installed, build tools configured

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story implementation

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Type Generation & API Client

- [ ] T012 Generate TypeScript types from api-specs/openapi.yaml to packages/types/src/api.ts using openapi-typescript
- [ ] T013 Create type-safe API client wrapper in apps/web/src/api/client.ts with axios and generated types
- [ ] T014 [P] Create useMenu hook in apps/web/src/hooks/useMenu.ts for fetching menu items
- [ ] T015 [P] Create useOrder hook in apps/web/src/hooks/useOrder.ts for submitting orders

### State Management (Cart Context)

- [ ] T016 Create CartContext provider in apps/web/src/contexts/CartContext.tsx with CartState and CartItem types
- [ ] T017 Implement addItem action in CartContext with quantity validation (1-99)
- [ ] T018 Implement updateQuantity action in CartContext with validation
- [ ] T019 Implement removeItem action in CartContext
- [ ] T020 Implement clearCart action in CartContext
- [ ] T021 Add localStorage persistence for cart items in CartContext with useEffect
- [ ] T022 Implement computed properties (totalItems, totalPrice) in CartContext

### Common Components (Reusable UI)

- [ ] T023 [P] Create Button component in apps/web/src/components/Common/Button.tsx with variants (primary blush, secondary sage, ghost)
- [ ] T024 [P] Create Loading component in apps/web/src/components/Common/Loading.tsx with spinner animation
- [ ] T025 [P] Create Input component in apps/web/src/components/Common/Input.tsx with label and error message support

### Layout Components

- [ ] T026 Create Header component in apps/web/src/components/Layout/Header.tsx with logo and cart button placeholder
- [ ] T027 [P] Create Footer component in apps/web/src/components/Layout/Footer.tsx with copyright and links

### Application Structure

- [ ] T028 Create App.tsx in apps/web/src/ with CartProvider wrapper and basic routing structure
- [ ] T029 Configure react-hot-toast Toaster in apps/web/src/main.tsx with position top-right
- [ ] T030 Create utility function formatPrice in apps/web/src/utils/formatPrice.ts to convert paise to INR display
- [ ] T031 [P] Setup global styles in apps/web/src/index.css with Tailwind directives and base typography

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Browse Available Menu Items (Priority: P1) 🎯 MVP

**Goal**: Display complete menu with product images, prices, descriptions, size variants for beverages, and availability status

**Independent Test**: Navigate to homepage, verify menu grid displays with coffee items showing size options, food items without sizes, all items have 4:3 images, prices in ₹, dietary badges, and out-of-stock indicators

### Implementation for User Story 1

- [ ] T032 [P] [US1] Create MenuItem component in apps/web/src/components/Menu/MenuItem.tsx displaying name, image, description, price, dietary badges
- [ ] T033 [P] [US1] Create MenuGrid component in apps/web/src/components/Menu/MenuGrid.tsx with responsive grid layout (1/2/3 columns)
- [ ] T034 [US1] Add product image display to MenuItem with 4:3 aspect ratio, lazy loading, and placeholder on error
- [ ] T035 [US1] Add size variant display to MenuItem showing sizes with individual prices for beverage items
- [ ] T036 [US1] Add out-of-stock visual indicator overlay and disabled state to MenuItem when availability is false
- [ ] T037 [US1] Implement useMenu hook to fetch menu data from GET /menu endpoint
- [ ] T038 [US1] Integrate MenuGrid with useMenu hook in App.tsx to display all menu items
- [ ] T039 [US1] Add loading skeleton states to MenuGrid while fetching menu data
- [ ] T040 [US1] Add empty state message "No items found" to MenuGrid when items array is empty
- [ ] T041 [US1] Add dietary information badges (vegan, gluten-free) to MenuItem display

**Checkpoint**: User Story 1 complete - can browse full menu with images, prices, and availability

---

## Phase 4: User Story 2 - Add Items to Cart (Priority: P1) 🎯 MVP

**Goal**: Enable selecting size (coffee) and quantity, adding to cart with toast notification, NO auto-redirect, cart counter visible

**Independent Test**: Click coffee item, select Medium size, set quantity to 2, click Add to Cart, verify toast shows "Item added to cart", verify cart badge shows 2, verify still on menu page

### Implementation for User Story 2

- [ ] T042 [US2] Add size selector dropdown to MenuItem for beverage items in apps/web/src/components/Menu/MenuItem.tsx
- [ ] T043 [US2] Add quantity selector (+ / - buttons, number input, 1-99 range) to MenuItem
- [ ] T044 [US2] Add "Add to Cart" button to MenuItem with onClick handler
- [ ] T045 [US2] Implement handleAddToCart function in MenuItem calling CartContext.addItem with selected size and quantity
- [ ] T046 [US2] Add toast.success() notification on successful add in MenuItem ("Item added to cart" message)
- [ ] T047 [US2] Update Header component to read totalItems from CartContext and display cart badge
- [ ] T048 [US2] Add cart icon SVG and item count badge styling to Header cart button
- [ ] T049 [US2] Disable "Add to Cart" button when item is out of stock
- [ ] T050 [US2] Handle adding same item with different sizes as separate cart line items

**Checkpoint**: User Story 2 complete - can add items to cart with toast feedback, see cart counter, continue browsing

---

## Phase 5: User Story 3 - Manage Cart and Place Order (Priority: P1) 🎯 MVP

**Goal**: View cart sidebar, edit quantities, remove items, submit order with delivery details, receive confirmation

**Independent Test**: Add 2 items, click cart button, verify sidebar opens with items and totals, change quantity, remove one item, click Checkout, fill form (name, phone +91-1234567890, address), submit, verify confirmation shows order ID

### Implementation for User Story 3

- [ ] T051 [P] [US3] Create Cart component in apps/web/src/components/Order/Cart.tsx as sliding sidebar (fixed position, right side)
- [ ] T052 [P] [US3] Create CartItem component in apps/web/src/components/Order/CartItem.tsx displaying item name, size, quantity controls, line total
- [ ] T053 [US3] Implement quantity controls (+ / - buttons) in CartItem calling CartContext.updateQuantity
- [ ] T054 [US3] Add "Remove" button with trash icon to CartItem calling CartContext.removeItem
- [ ] T055 [US3] Display cart items list in Cart component mapping over CartContext.items
- [ ] T056 [US3] Add grand total display in Cart footer showing CartContext.totalPrice formatted
- [ ] T057 [US3] Add "Continue Shopping" button to Cart closing the sidebar (setIsOpen false)
- [ ] T058 [US3] Add backdrop overlay to Cart that closes sidebar when clicked
- [ ] T059 [US3] Implement ESC key handler to close Cart sidebar
- [ ] T060 [US3] Add empty state to Cart ("Your cart is empty" with Browse Menu link) when items array is empty
- [ ] T061 [US3] Update Header cart button to toggle Cart visibility via CartContext.setIsOpen
- [ ] T062 [P] [US3] Create OrderForm component in apps/web/src/components/Order/OrderForm.tsx with React Hook Form
- [ ] T063 [US3] Add form fields to OrderForm (customerName, email, phone, street, city, state, postalCode)
- [ ] T064 [US3] Configure Zod validation schema in OrderForm matching backend rules (phone format +91-XXXXXXXXXX, required fields)
- [ ] T065 [US3] Implement form submission handler in OrderForm calling useOrder hook with cart items
- [ ] T066 [US3] Display inline validation errors below form fields with aria-describedby
- [ ] T067 [US3] Add "Place Order" button to OrderForm with disabled state when form invalid or submitting
- [ ] T068 [US3] Show loading state on OrderForm submit button during API call
- [ ] T069 [P] [US3] Create OrderConfirmation component in apps/web/src/components/Order/OrderConfirmation.tsx
- [ ] T070 [US3] Display order details in OrderConfirmation (order ID, status, items, total, address)
- [ ] T071 [US3] Add "Return to Menu" button to OrderConfirmation component
- [ ] T072 [US3] Implement cart clearing after successful order submission
- [ ] T073 [US3] Navigate from Cart to OrderForm on "Checkout" button click
- [ ] T074 [US3] Navigate from OrderForm to OrderConfirmation on successful order submission
- [ ] T075 [US3] Handle network errors in OrderForm with toast notification and preserve form data

**Checkpoint**: User Story 3 complete - full cart management and checkout flow functional, MVP DONE

---

## Phase 6: User Story 4 - Filter Menu by Category (Priority: P2)

**Goal**: Filter menu by category (All, Beverages, Food, Pastries) with visual indicator and item counts

**Independent Test**: Click "Beverages" filter button, verify only coffee items display, verify filter button highlighted, click "All", verify full menu returns

### Implementation for User Story 4

- [ ] T076 [P] [US4] Create MenuFilter component in apps/web/src/components/Menu/MenuFilter.tsx with category buttons
- [ ] T077 [US4] Create FilterState type in apps/web/src/components/Menu/MenuFilter.tsx with category and searchTerm properties
- [ ] T078 [US4] Add category filter state management in MenuFilter (useState with "all" default)
- [ ] T079 [US4] Implement filter buttons (All, Beverages, Food, Pastries) in MenuFilter with active state styling
- [ ] T080 [US4] Add item count badges to filter buttons showing count per category
- [ ] T081 [US4] Implement filter logic applying category filter to menu items array
- [ ] T082 [US4] Add FilterState to App.tsx managing global filter state
- [ ] T083 [US4] Pass filtered items to MenuGrid based on selected category
- [ ] T084 [US4] Add visual indicator (blush pink background) to active filter button
- [ ] T085 [US4] Display "No items found in this category" message when filter results empty
- [ ] T086 [US4] Add keyboard navigation support (Tab, Space/Enter) to filter buttons

**Checkpoint**: User Story 4 complete - menu filtering by category functional

---

## Phase 7: User Story 5 - Search Menu Items (Priority: P2)

**Goal**: Real-time search by item name or description with debounce, combine with category filter using AND logic

**Independent Test**: Type "cappuccino" in search box, verify only matching items display, verify search updates in real-time (300ms debounce), clear search, verify full menu returns

### Implementation for User Story 5

- [ ] T087 [P] [US5] Create MenuSearch component in apps/web/src/components/Menu/MenuSearch.tsx with text input and search icon
- [ ] T088 [US5] Implement debounced onChange handler in MenuSearch with 300ms delay using setTimeout
- [ ] T089 [US5] Add clear button to MenuSearch appearing when search term not empty
- [ ] T090 [US5] Add searchTerm to FilterState in App.tsx
- [ ] T091 [US5] Implement search filter logic matching item name OR description (case-insensitive)
- [ ] T092 [US5] Combine category filter AND search filter in filter logic (both conditions must match)
- [ ] T093 [US5] Add result count display below search input with aria-live announcement
- [ ] T094 [US5] Display "No items match your search" message when search results empty
- [ ] T095 [US5] Add accessible search input with aria-label "Search menu items"
- [ ] T096 [US5] Integrate MenuSearch component in App.tsx above MenuGrid
- [ ] T097 [US5] Ensure search updates immediately when user types (debounced)

**Checkpoint**: User Story 5 complete - search functionality with category filtering operational

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Accessibility, performance, documentation, and code quality improvements

### Accessibility Enhancements

- [ ] T098 [P] Run axe-core accessibility audit on all pages and fix violations
- [ ] T099 [P] Verify WCAG AA contrast ratios for all text on brand colors (4.5:1 normal, 3:1 large)
- [ ] T100 Ensure all interactive elements have visible focus styles for keyboard navigation
- [ ] T101 Add aria-labels to icon-only buttons (cart button, close button, remove button)
- [ ] T102 Add aria-live regions for dynamic updates (cart count, search results, toast notifications)
- [ ] T103 [P] Test with screen reader (NVDA/JAWS/VoiceOver) and fix issues

### Performance Optimization

- [ ] T104 [P] Implement code splitting for Cart and OrderForm components using React.lazy
- [ ] T105 Optimize image loading with proper srcset for responsive images
- [ ] T106 Add Suspense boundaries with Loading fallbacks for lazy-loaded components
- [ ] T107 [P] Verify page load time <2s using Lighthouse performance audit
- [ ] T108 [P] Verify filter/search operations complete <500ms
- [ ] T109 Optimize bundle size by analyzing with Vite rollup visualizer

### Documentation & Quality

- [ ] T110 [P] Add JSDoc comments to all component prop interfaces in contracts/README.md
- [ ] T111 [P] Create development setup instructions in apps/web/README.md linking to quickstart.md
- [ ] T112 Update quickstart.md with any changes discovered during implementation
- [ ] T113 [P] Add component usage examples to apps/web/src/components/README.md
- [ ] T114 Code review and refactoring for consistency and best practices
- [ ] T115 Remove console.log statements and debug code
- [ ] T116 Verify TypeScript strict mode with no any types
- [ ] T117 Run ESLint and Prettier on all files to ensure code quality

### User Experience Polish

- [ ] T118 Add smooth transitions to Cart sidebar open/close animation
- [ ] T119 Add hover states to all interactive elements with appropriate feedback
- [ ] T120 Ensure toast notifications auto-dismiss after exactly 3 seconds
- [ ] T121 Add loading states to all async operations (menu fetch, order submit)
- [ ] T122 Test responsive design on mobile, tablet, and desktop breakpoints
- [ ] T123 Add favicon and app meta tags to index.html

### Final Validation

- [ ] T124 Run complete user flow from browse to order confirmation and verify all acceptance scenarios
- [ ] T125 Verify localStorage cart persistence across page refreshes
- [ ] T126 Test error handling for network failures (offline mode, timeout)
- [ ] T127 Verify all 31 functional requirements from spec.md are implemented
- [ ] T128 Verify all 14 success criteria from spec.md are met
- [ ] T129 Run production build and verify bundle size acceptable (<500KB initial JS)
- [ ] T130 Deploy to staging environment and perform smoke testing

**Checkpoint**: All polish tasks complete, application production-ready

---

## Dependencies & Execution Order

### Phase Dependencies

1. **Setup (Phase 1)**: No dependencies - can start immediately
2. **Foundational (Phase 2)**: Depends on Setup completion - **BLOCKS all user stories**
3. **User Story 1 (Phase 3)**: Depends on Foundational phase completion
4. **User Story 2 (Phase 4)**: Depends on User Story 1 completion (extends MenuItem component)
5. **User Story 3 (Phase 5)**: Depends on User Story 2 completion (requires cart state)
6. **User Story 4 (Phase 6)**: Depends on User Story 1 completion (filters menu grid)
7. **User Story 5 (Phase 7)**: Depends on User Story 4 completion (works with filtering)
8. **Polish (Phase 8)**: Depends on completion of desired user stories

### User Story Dependencies

```
Setup (Phase 1)
      ↓
Foundational (Phase 2) ← CRITICAL BLOCKER
      ↓
      ├─→ US1: Browse Menu (Phase 3) ← MVP START
      │         ↓
      │         ├─→ US2: Add to Cart (Phase 4)
      │         │         ↓
      │         │         └─→ US3: Checkout (Phase 5) ← MVP COMPLETE
      │         │
      │         ├─→ US4: Filter Menu (Phase 6) ← ENHANCEMENT
      │                 ↓
      │                 └─→ US5: Search Menu (Phase 7) ← ENHANCEMENT
      │
      └─→ Polish (Phase 8)
```

**Critical Path for MVP**: Setup → Foundational → US1 → US2 → US3 (Phases 1-5)

**Enhancement Path**: US4 → US5 after MVP complete (Phases 6-7)

### Within Each User Story

- Common components before feature-specific components
- Data fetching hooks before components that use them
- Parent components before child components
- Core functionality before error handling and edge cases
- Implementation before polish and accessibility

### Parallel Opportunities

**Within Setup (Phase 1)**:
- T004, T005, T006 (install different dependency groups)
- T008, T009 (ESLint and Prettier config)

**Within Foundational (Phase 2)**:
- T014, T015 (useMenu and useOrder hooks - different files)
- T023, T024, T025 (Common components - different files)
- T026, T027 (Header and Footer - different files)
- T030, T031 (utility and styles - different files)

**Within US1 (Phase 3)**:
- T032, T033 (MenuItem and MenuGrid - different files)

**Within US3 (Phase 5)**:
- T051, T052, T062, T069 (Cart, CartItem, OrderForm, OrderConfirmation - different files)

**Within US4 (Phase 6)**:
- Filter component development can happen in parallel with US5 search if team capacity allows (different concerns)

**Within Polish (Phase 8)**:
- T098, T099, T103 (accessibility audits - different tools)
- T104, T107, T108, T109 (performance tasks - different aspects)
- T110, T111, T113 (documentation - different files)

**Between User Stories** (if team capacity allows):
- After Foundational (Phase 2) complete, if multiple developers available:
  - Developer A: US1 → US2 → US3 (MVP critical path)
  - Developer B: Can start US4 after US1 complete
  - Developer C: Can start US5 after US4 complete

---

## Parallel Execution Examples

### Example 1: Setup Phase (Phase 1)

```bash
# Can run simultaneously (different files, no conflicts):
T004: "Install core dependencies in apps/web/package.json"
T005: "Install UI dependencies in apps/web/package.json" 
T006: "Install API dependencies in apps/web/package.json"

T008: "Setup ESLint in apps/web/.eslintrc.json"
T009: "Setup Prettier in apps/web/.prettierrc"
```

### Example 2: Foundational Phase (Phase 2)

```bash
# Can run simultaneously after T012, T013 complete:
T023: "Create Button component in apps/web/src/components/Common/Button.tsx"
T024: "Create Loading component in apps/web/src/components/Common/Loading.tsx"
T025: "Create Input component in apps/web/src/components/Common/Input.tsx"

T014: "Create useMenu hook in apps/web/src/hooks/useMenu.ts"
T015: "Create useOrder hook in apps/web/src/hooks/useOrder.ts"

T026: "Create Header component in apps/web/src/components/Layout/Header.tsx"
T027: "Create Footer component in apps/web/src/components/Layout/Footer.tsx"
```

### Example 3: User Story 1 Components (Phase 3)

```bash
# Can run simultaneously (different component files):
T032: "Create MenuItem component in apps/web/src/components/Menu/MenuItem.tsx"
T033: "Create MenuGrid component in apps/web/src/components/Menu/MenuGrid.tsx"
```

### Example 4: User Story 3 Components (Phase 5)

```bash
# Can run simultaneously (different component files):
T051: "Create Cart component in apps/web/src/components/Order/Cart.tsx"
T052: "Create CartItem component in apps/web/src/components/Order/CartItem.tsx"
T062: "Create OrderForm component in apps/web/src/components/Order/OrderForm.tsx"
T069: "Create OrderConfirmation component in apps/web/src/components/Order/OrderConfirmation.tsx"
```

### Example 5: Polish Phase Audits (Phase 8)

```bash
# Can run simultaneously (different audit tools):
T098: "Run axe-core accessibility audit"
T107: "Verify page load time <2s using Lighthouse"
T110: "Add JSDoc comments to component interfaces"
T111: "Create apps/web/README.md"
```

---

## Implementation Strategy

### Strategy 1: MVP First (Recommended)

**Goal**: Get working product to users as fast as possible

1. ✅ Complete **Phase 1: Setup** (T001-T011)
2. ✅ Complete **Phase 2: Foundational** (T012-T031) ← CRITICAL BLOCKER
3. ✅ Complete **Phase 3: US1 - Browse Menu** (T032-T041)
4. ✅ Complete **Phase 4: US2 - Add to Cart** (T042-T050)
5. ✅ Complete **Phase 5: US3 - Checkout** (T051-T075)
6. **STOP ✋ - Test MVP End-to-End**
   - User can browse menu
   - User can add items to cart
   - User can checkout and get confirmation
7. Deploy MVP to production
8. **Optional**: Add Phase 6 (US4 Filter) and Phase 7 (US5 Search) later
9. **Optional**: Complete Phase 8 (Polish) for production refinement

**Time Estimate**: ~3-4 weeks for MVP (Phases 1-5), +1 week for enhancements (Phases 6-7), +1 week for polish (Phase 8)

### Strategy 2: Incremental Delivery

**Goal**: Deliver value continuously with each user story

1. **Sprint 1**: Setup + Foundational → Foundation Ready
   - Tasks: T001-T031
   - Deliverable: API client, cart state, common components ready

2. **Sprint 2**: User Story 1 → Browse Menu
   - Tasks: T032-T041
   - Deliverable: Can view full menu with images and prices
   - **Test independently**: Navigate to app, see menu grid

3. **Sprint 3**: User Story 2 → Add to Cart
   - Tasks: T042-T050
   - Deliverable: Can add items to cart with toast feedback
   - **Test independently**: Add item, see toast, see cart badge

4. **Sprint 4**: User Story 3 → Checkout Flow
   - Tasks: T051-T075
   - Deliverable: Complete purchase flow working
   - **Test independently**: Add items → view cart → checkout → confirmation
   - **🎯 MVP COMPLETE - Ready for production**

5. **Sprint 5** (Optional): User Story 4 → Category Filtering
   - Tasks: T076-T086
   - Deliverable: Can filter menu by category
   - **Test independently**: Click category filter, see filtered results

6. **Sprint 6** (Optional): User Story 5 → Search
   - Tasks: T087-T097
   - Deliverable: Can search menu by name/description
   - **Test independently**: Type search term, see real-time results

7. **Sprint 7** (Optional): Polish & Launch
   - Tasks: T098-T130
   - Deliverable: Production-ready with accessibility, performance, docs

### Strategy 3: Parallel Team Approach

**Goal**: Multiple developers working simultaneously

**Prerequisites**: Complete Phase 1 (Setup) and Phase 2 (Foundational) together first

**Team Allocation**:

- **Developer A** (Critical Path - MVP):
  - Phase 3: US1 - Browse Menu (T032-T041)
  - Phase 4: US2 - Add to Cart (T042-T050)
  - Phase 5: US3 - Checkout (T051-T075)
  - **Role**: Delivers MVP core functionality

- **Developer B** (Enhancements):
  - Wait for US1 (T041) complete
  - Phase 6: US4 - Filter Menu (T076-T086)
  - Phase 7: US5 - Search Menu (T087-T097)
  - **Role**: Adds search and filtering features

- **Developer C** (Quality & Polish):
  - Phase 8: Polish tasks can start as soon as any user story completes
  - Focus on accessibility (T098-T103), performance (T104-T109), documentation (T110-T113)
  - **Role**: Ensures production quality

**Coordination Points**:
1. **After Foundational (Phase 2)**: All developers sync, confirm foundation works
2. **After US1 (Phase 3)**: Dev B can start US4, Dev C can start accessibility audits
3. **After US3 (Phase 5)**: Dev A validates MVP, Dev B finishes enhancements, Dev C completes polish
4. **Final Integration**: All developers test complete application together

---

## Task Completion Tracking

### Progress Summary

- **Total Tasks**: 130
- **Setup Tasks**: 11 (T001-T011)
- **Foundational Tasks**: 20 (T012-T031)
- **User Story Tasks**: 66
  - US1: 10 tasks (T032-T041)
  - US2: 9 tasks (T042-T050)
  - US3: 25 tasks (T051-T075)
  - US4: 11 tasks (T076-T086)
  - US5: 11 tasks (T087-T097)
- **Polish Tasks**: 33 (T098-T130)

### MVP Scope (Phases 1-5)

**Total MVP Tasks**: 75 (T001-T075)

**Critical for Launch**: Phases 1-5 deliver complete browse-to-checkout flow

### Enhancements (Phases 6-7)

**Total Enhancement Tasks**: 22 (T076-T097)

**Value Add**: Improves discoverability but not blocking for launch

### Parallel Opportunities Identified

- **Phase 1**: 5 parallel tasks (T004-T006, T008-T009)
- **Phase 2**: 8 parallel tasks (T014-T015, T023-T027, T030-T031)
- **Phase 3**: 2 parallel tasks (T032-T033)
- **Phase 5**: 4 parallel tasks (T051-T052, T062, T069)
- **Phase 8**: 10+ parallel tasks (audits, documentation, optimization)

**Total Parallelizable**: ~29 tasks (22% of total)

---

## Notes

- **[P] marker**: Different files, no dependencies on incomplete tasks
- **[Story] label**: Maps to user stories from spec.md (US1-US5)
- **Independent Testing**: Each user story has specific test criteria for validation
- **No Test Tasks Generated**: Spec does not explicitly request TDD approach or test-first development
- **File Paths**: All paths are absolute within monorepo structure (apps/web/...)
- **Commit Strategy**: Commit after each task or logical group of related tasks
- **Checkpoint Validation**: Stop at each phase checkpoint to verify story works independently
- **MVP Definition**: Phases 1-5 (T001-T075) deliver minimum viable product
- **Brand Colors**: Blush pink #E6B8C3 (primary), Sage green #9CAF88 (secondary)
- **Image Specs**: 4:3 aspect ratio, 800x600px, max 150KB, lazy loading
- **Accessibility**: WCAG 2.1 Level AA compliance required (4.5:1 contrast for text)
- **Performance Targets**: <2s page load, <500ms filter/search, <100ms toast
- **Constitution Compliance**: All tasks align with Principles VIII-XI (React, Tailwind, Type Safety, Testing)

---

## References

- **Feature Specification**: [spec.md](spec.md) - User stories, acceptance scenarios, functional requirements
- **Implementation Plan**: [plan.md](plan.md) - Technical context, constitution check, project structure
- **Data Model**: [data-model.md](data-model.md) - Entity definitions, validation rules, relationships
- **Component Contracts**: [contracts/README.md](contracts/README.md) - Component interfaces, props, behavior
- **Technology Research**: [research.md](research.md) - Architecture decisions, alternatives, best practices
- **Setup Guide**: [quickstart.md](quickstart.md) - Development environment setup, running instructions
- **API Specification**: `/api-specs/openapi.yaml` - Backend endpoints, request/response schemas
- **Constitution**: `/.specify/constitution.md` - Project principles and standards
