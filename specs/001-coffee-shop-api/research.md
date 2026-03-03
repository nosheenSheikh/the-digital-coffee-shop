# Research: Digital Coffee Shop API & Frontend

**Feature**: 001-coffee-shop-api  
**Date**: February 27, 2026 (Updated: March 2, 2026 - Added Frontend & Type Sharing Strategy)  
**Status**: Phase 0 Complete

## Overview

This document captures research findings and technology decisions for implementing the Digital Coffee Shop full-stack application (API backend + React frontend). All technical unknowns have been resolved through the clarification process, and this research validates the chosen approach against industry best practices. Special focus on type sharing strategy to ensure end-to-end type safety across the monorepo.

## Research Areas

### 1. API Framework Selection: Express.js vs Fastify

**Decision**: **Fastify** (preferred)

**Rationale**:
- **Performance**: Fastify is 2-3x faster than Express, achieving ~30k req/s vs ~15k req/s in benchmarks
- **Built-in Schema Validation**: Native JSON Schema validation using Ajv, aligns perfectly with OpenAPI validation requirements
- **TypeScript Support**: First-class TypeScript support with comprehensive type definitions
- **OpenAPI Integration**: `@fastify/swagger` and `@fastify/swagger-ui` provide seamless OpenAPI 3.0 integration
- **Plugin Architecture**: Clean plugin system for middleware organization

**Implementation Pattern**:
```typescript
import Fastify from 'fastify';
import { fastifyOpenapiGlue } from 'fastify-openapi-glue';

const fastify = Fastify({ logger: true });

// Register OpenAPI validation
fastify.register(fastifyOpenapiGlue, {
  specification: './api-specs/openapi.yaml',
  service: routes, // Route handlers
  noAdditional: true // Strict validation
});
```

**Alternatives Considered**:
- Express.js: More familiar, larger ecosystem, but slower and requires additional middleware for validation
- NestJS: Too heavyweight for this simple API; adds unnecessary abstraction layers

---

### 2. Database: PostgreSQL for Atomic Transactions

**Decision**: **PostgreSQL 14+**

**Rationale**:
- **ACID Compliance**: Full transaction support essential for atomic stock decrements
- **Row-Level Locking**: `SELECT ... FOR UPDATE` prevents race conditions in concurrent order scenarios
- **JSON Support**: Native JSONB type useful for storing size variants and order line items
- **Performance**: Excellent for read-heavy menu queries with proper indexing
- **Maturity**: Battle-tested, extensive tooling and community support

**Critical Pattern for Stock Management**:
```typescript
// Atomic stock decrement with row-level locking
await db.transaction(async (trx) => {
  const item = await trx('menu_items')
    .where({ id: itemId, size: selectedSize })
    .forUpdate()  // Row-level lock
    .first();
    
  if (item.stock_quantity < requestedQuantity) {
    throw new InsufficientStockError();
  }
  
  await trx('menu_items')
    .where({ id: itemId, size: selectedSize })
    .decrement('stock_quantity', requestedQuantity);
    
  // Create order...
});
```

**Alternatives Considered**:
- MySQL: Similar capabilities, but PostgreSQL has better JSON support and concurrent write performance
- MongoDB: Would require application-level transaction logic; relational model fits better for integrity constraints

**Library Choice**: **Knex.js** (query builder) + **pg** (driver)
- TypeScript-friendly
- Migration support
- Transaction management
- Flexible enough for raw SQL when needed

---

### 3. TypeScript Type Generation from OpenAPI

**Decision**: **openapi-typescript** v6+

**Rationale**:
- Generates TypeScript types directly from OpenAPI YAML/JSON specs
- Single source of truth: types automatically stay in sync with API contracts
- Zero runtime overhead (types erased at compile time)
- Supports OpenAPI 3.0/3.1, including complex schemas with allOf/anyOf/oneOf

**Integration Pattern**:
```bash
# Generate types from OpenAPI spec
npx openapi-typescript ./api-specs/openapi.yaml -o ./src/types/api.d.ts
```

```typescript
import type { paths, components } from './types/api';

// Extract request/response types
type MenuResponse = paths['/menu']['get']['responses']['200']['content']['application/json'];
type OrderRequest = paths['/orders']['post']['requestBody']['content']['application/json'];
type MenuItem = components['schemas']['MenuItem'];

// Type-safe route handlers
fastify.get<{ Reply: MenuResponse }>('/menu', async (request, reply) => {
  const items: MenuItem[] = await MenuService.findAll();
  return { items, totalCount: items.length };
});
```

**Alternatives Considered**:
- Manual type definitions: High maintenance burden, prone to drift from spec
- swagger-typescript-api: Generates entire client code, too heavy for our use case

---

### 4. OpenAPI Contract Testing

**Decision**: **jest-openapi** + **supertest**

**Rationale**:
- `jest-openapi`: Validates API responses against OpenAPI spec in tests
- `supertest`: Makes HTTP requests to API endpoints during testing
- Combination ensures implementation matches contract exactly
- Catches breaking changes before deployment

**Test Pattern**:
```typescript
import jestOpenAPI from 'jest-openapi';
import request from 'supertest';
import app from '../src/server';

jestOpenAPI('./api-specs/openapi.yaml');

describe('GET /menu', () => {
  it('should satisfy OpenAPI contract', async () => {
    const response = await request(app).get('/menu');
    
    expect(response.status).toBe(200);
    expect(response).toSatisfyApiSpec(); // Validates against OpenAPI schema
  });
  
  it('should validate error responses', async () => {
    const response = await request(app).get('/menu?category=invalid');
    
    expect(response.status).toBe(400);
    expect(response).toSatisfyApiSpec();
    expect(response.body).toMatchObject({
      type: expect.stringContaining('/problems/'),
      title: 'Invalid Category Filter',
      status: 400
    });
  });
});
```

**Alternatives Considered**:
- Dredd: Requires separate test files, less integrated with Jest ecosystem
- Postman/Newman: Good for manual testing, but not suitable for automated contract validation in CI/CD

---

### 5. RFC 9457 Problem Details Error Handling

**Decision**: Custom middleware using **rfc7807-problem-details** library

**Rationale**:
- RFC 9457 (formerly RFC 7807) standard for HTTP API errors
- Machine-readable error format improves client developer experience
- Extensible with custom properties (e.g., `stockInfo`, `invalidItems`)
- Already specified in OpenAPI contract

**Implementation Pattern**:
```typescript
import { ProblemDocument } from 'rfc7807-problem-details';

class ProblemDetailsError extends Error {
  constructor(
    public type: string,
    public title: string,
    public status: number,
    public detail: string,
    public extensions?: Record<string, any>
  ) {
    super(detail);
  }
  
  toProblemDocument(instance: string): ProblemDocument {
    return {
      type: this.type,
      title: this.title,
      status: this.status,
      detail: this.detail,
      instance,
      ...this.extensions
    };
  }
}

// Fastify error handler
fastify.setErrorHandler((error, request, reply) => {
  if (error instanceof ProblemDetailsError) {
    const problem = error.toProblemDocument(request.url);
    reply.status(error.status)
      .type('application/problem+json')
      .send(problem);
  } else {
    // Generic 500 error
    reply.status(500)
      .type('application/problem+json')
      .send({
        type: 'about:blank',
        title: 'Internal Server Error',
        status: 500,
        detail: 'An unexpected error occurred',
        instance: request.url
      });
  }
});
```

**Custom Error Classes**:
- `InsufficientStockError` (409)
- `ItemNotFoundError` (404)
- `ValidationError` (400)
- `InvalidCategoryError` (400)

---

### 6. Indian Localization: Currency & Phone Validation

**Decision**: Custom validators using **validator.js** + **Intl API**

**Rationale**:
- Indian phone format: `+91-[6-9]XXXXXXXXX` (10 digits starting with 6-9)
- INR currency: Store as integer paise (100 paise = ₹1)
- PIN code: 6 digits, first digit 1-9

**Validation Patterns**:
```typescript
import validator from 'validator';

// Phone validation
const INDIAN_PHONE_REGEX = /^\+91-[6-9]\d{9}$/;

function validateIndianPhone(phone: string): boolean {
  return INDIAN_PHONE_REGEX.test(phone);
}

// PIN code validation
const PIN_CODE_REGEX = /^[1-9][0-9]{5}$/;

function validatePinCode(code: string): boolean {
  return PIN_CODE_REGEX.test(code);
}

// Currency formatting (for display/logs, not storage)
function formatINR(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(paise / 100);
}

// Example: 35000 paise → "₹350.00"
```

**Storage Strategy**:
- All prices stored as integers (paise) in database
- Use PostgreSQL `INTEGER` type (not `DECIMAL`) to avoid floating-point errors
- Never perform arithmetic on decimal representations

---

### 7. Database Schema Design for Size Variants

**Decision**: Separate `size_variants` table for beverages

**Rationale**:
- Beverages have 1:N relationship with size variants
- Each size variant has independent pricing and stock
- Food items have no size variants (price/stock directly on `menu_items`)
- Normalized design prevents data duplication

**Schema Structure**:
```sql
-- Menu items (beverages and food)
CREATE TABLE menu_items (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(20) NOT NULL CHECK (category IN ('beverage', 'food', 'pastry')),
  dietary_info JSONB,
  -- For food items only (NULL for beverages)
  price_in_paise INTEGER CHECK (price_in_paise >= 0),
  stock_quantity INTEGER CHECK (stock_quantity >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Size variants for beverages
CREATE TABLE size_variants (
  id SERIAL PRIMARY KEY,
  menu_item_id VARCHAR(50) NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  size VARCHAR(20) NOT NULL CHECK (size IN ('small', 'medium', 'large', 'extra_large')),
  price_in_paise INTEGER NOT NULL CHECK (price_in_paise >= 0),
  stock_quantity INTEGER NOT NULL CHECK (stock_quantity >= 0),
  UNIQUE(menu_item_id, size)
);

-- Orders
CREATE TABLE orders (
  id VARCHAR(50) PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  customer_email VARCHAR(100),
  customer_phone VARCHAR(20),
  delivery_street VARCHAR(200) NOT NULL,
  delivery_city VARCHAR(100) NOT NULL,
  delivery_state VARCHAR(100) NOT NULL,
  delivery_postal_code VARCHAR(6) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')),
  total_price_in_paise INTEGER NOT NULL CHECK (total_price_in_paise >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order line items
CREATE TABLE order_line_items (
  id SERIAL PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id VARCHAR(50) NOT NULL REFERENCES menu_items(id),
  item_name VARCHAR(100) NOT NULL, -- Denormalized for historical record
  size VARCHAR(20), -- NULL for food items
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_in_paise INTEGER NOT NULL CHECK (price_in_paise >= 0), -- Historical pricing
  line_total_in_paise INTEGER NOT NULL CHECK (line_total_in_paise >= 0)
);

-- Indexes for performance
CREATE INDEX idx_menu_items_category ON menu_items(category);
CREATE INDEX idx_size_variants_item_id ON size_variants(menu_item_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
```

**Query Pattern for Menu with Variants**:
```typescript
const menuItems = await db('menu_items')
  .leftJoin('size_variants', 'menu_items.id', 'size_variants.menu_item_id')
  .select('menu_items.*', db.raw('json_agg(size_variants.*) as size_variants'))
  .groupBy('menu_items.id');
```

---

## 9. Type Sharing Strategy: Backend ↔ Frontend

**Decision**: **openapi-typescript with shared `/packages/types` package in monorepo**

**Problem Statement**: How to ensure type safety across the full stack (backend API and React frontend) without manual type duplication and drift?

### Options Evaluated

#### Option 1: openapi-typescript (SELECTED)

**Description**: Auto-generate TypeScript types from OpenAPI specification and share via monorepo package.

**Implementation**:
```bash
# In /packages/types/
npm install -D openapi-typescript

# package.json script
{
  "scripts": {
    "generate": "openapi-typescript ../../api-specs/openapi.yaml -o src/api.ts"
  }
}
```

**Usage in Backend**:
```typescript
import type { paths, components } from '@coffee-shop/types';

// Route handler with typed request/response
type MenuResponse = components['schemas']['MenuItem'][];
type OrderRequest = components['schemas']['OrderRequest'];
```

**Usage in Frontend**:
```typescript
import type { components } from '@coffee-shop/types';

type MenuItem = components['schemas']['MenuItem'];
type OrderRequest = components['schemas']['OrderRequest'];
type ApiError = components['schemas']['ProblemDetails'];

// Typed API client
const fetchMenu = async (): Promise<MenuItem[]> => {
  const response = await fetch('/api/v1/menu');
  return response.json();
};
```

**Pros**:
- ✅ Single source of truth (OpenAPI spec)
- ✅ Types automatically stay in sync with API contract
- ✅ Works with any HTTP client (fetch, axios, etc.)
- ✅ Zero runtime overhead (types only)
- ✅ Supports OpenAPI 3.0 fully (including discriminators, oneOf, etc.)
- ✅ CI can enforce type generation and fail on drift

**Cons**:
- ⚠️ Requires build step to regenerate types
- ⚠️ Generic types may need manual refinement for better DX
- ⚠️ No runtime validation (still need Zod/Yup for forms)

---

#### Option 2: tRPC

**Description**: End-to-end type-safe RPC framework that infers types from backend to frontend.

**Pros**:
- ✅ Perfect type inference without codegen
- ✅ Automatic runtime validation (with Zod)
- ✅ Developer experience is excellent

**Cons**:
- ❌ **Violates Constitution Principle I (OpenAPI-First Design)** - tRPC doesn't use OpenAPI
- ❌ Requires refactoring from RESTful endpoints to tRPC procedures
- ❌ Not compatible with existing `openapi.yaml` specification
- ❌ Third-party integrations harder (no OpenAPI spec to consume)

**Decision**: **REJECTED** - Violates OpenAPI-First principle. tRPC is excellent but not compatible with our constitutional requirement to define everything in OpenAPI first.

---

#### Option 3: Manual Type Duplication

**Description**: Write types manually in shared package, keep them in sync via code reviews.

**Pros**:
- ✅ Full control over type definitions
- ✅ No build tools required

**Cons**:
- ❌ Manual synchronization is error-prone
- ❌ Types drift from OpenAPI spec over time
- ❌ Violates DRY principle
- ❌ Creates maintenance burden

**Decision**: **REJECTED** - High risk of type drift, defeats purpose of OpenAPI-first approach.

---

#### Option 4: OpenAPI Generator

**Description**: Use `@openapitools/openapi-generator-cli` to generate full API clients with types.

**Pros**:
- ✅ Generates complete API client (methods, types, validation)
- ✅ Supports many languages and frameworks

**Cons**:
- ⚠️ Generated code is verbose and harder to customize
- ⚠️ Larger bundle size (generated client + runtime)
- ⚠️ Less flexible than fetch/axios with `openapi-typescript`

**Decision**: **NOT SELECTED** - openapi-typescript is lighter weight and more flexible for our TypeScript-only monorepo.

---

### Selected Architecture: openapi-typescript in Monorepo

**Monorepo Structure**:
```text
/packages/types/
├── src/
│   ├── api.ts              # Auto-generated from openapi.yaml
│   └── index.ts            # Re-exports + custom utility types
├── package.json
├── tsconfig.json
└── README.md

/apps/api/
├── package.json            # Depends on @coffee-shop/types
└── src/
    └── routes/
        └── menuRoutes.ts   # Uses types from @coffee-shop/types

/apps/web/
├── package.json            # Depends on @coffee-shop/types
└── src/
    └── services/
        └── menuService.ts  # Uses types from @coffee-shop/types
```

**Type Generation Workflow**:

1. **Update OpenAPI Spec**: Developer modifies `/api-specs/openapi.yaml`
2. **Generate Types**: `npm run generate:types` in `/packages/types/`
   - Runs `openapi-typescript openapi.yaml -o src/api.ts`
3. **TypeScript Compile**: Backend and frontend compile, catching any type mismatches
4. **CI Enforcement**: CI pipeline fails if:
   - Generated types don't match current OpenAPI spec
   - Backend or frontend code doesn't compile with new types

**Custom Type Utilities** (`/packages/types/src/index.ts`):
```typescript
// Re-export generated types
export * from './api';

// Custom utility types
export type ApiResponse<T> = {
  data?: T;
  error?: components['schemas']['ProblemDetails'];
};

export type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: components['schemas']['ProblemDetails'] | null;
};

// Helper to extract response type from path
export type GetMenuResponse = paths['/v1/menu']['get']['responses']['200']['content']['application/json'];
```

**Type-Safe API Client Pattern** (Frontend):
```typescript
// /apps/web/src/services/apiClient.ts
import type { components, paths } from '@coffee-shop/types';

type MenuItem = components['schemas']['MenuItem'];
type OrderRequest = components['schemas']['OrderRequest'];
type OrderResponse = components['schemas']['OrderResponse'];
type ApiError = components['schemas']['ProblemDetails'];

class ApiClient {
  private baseURL = '/api/v1';

  async getMenu(category?: string): Promise<MenuItem[]> {
    const url = new URL(`${this.baseURL}/menu`, window.location.origin);
    if (category) url.searchParams.set('category', category);
    
    const response = await fetch(url.toString());
    if (!response.ok) {
      const error: ApiError = await response.json();
      throw error;
    }
    return response.json();
  }

  async createOrder(orderRequest: OrderRequest): Promise<OrderResponse> {
    const response = await fetch(`${this.baseURL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderRequest),
    });
    if (!response.ok) {
      const error: ApiError = await response.json();
      throw error;
    }
    return response.json();
  }
}

export const apiClient = new ApiClient();
```

**Benefits of This Approach**:
- Backend and frontend always use identical types derived from OpenAPI
- Compiler catches breaking changes when API contract changes
- Frontend developers get autocomplete for all API request/response shapes
- Refactoring API is safe: TypeScript errors guide necessary frontend updates
- OpenAPI spec remains single source of truth per constitution

**CI/CD Integration**:
```yaml
# .github/workflows/ci.yml
- name: Generate types
  run: npm run generate:types --workspace=@coffee-shop/types

- name: Check for type drift
  run: |
    if [ -n "$(git diff packages/types/src/api.ts)" ]; then
      echo "Error: Generated types don't match OpenAPI spec"
      exit 1
    fi

- name: Type check all apps
  run: npm run type-check --workspaces
```

---

## Technology Stack Summary

| Component | Technology | Version | Rationale |
|-----------|-----------|---------|-----------|
| Runtime (Backend) | Node.js | 18 LTS | Stability, ecosystem maturity |
| Runtime (Frontend) | Browser | Modern (ES2020) | Native ESM, async/await support |
| Language | TypeScript | 5.0+ | Type safety, OpenAPI integration |
| API Framework | Fastify | 4.x | Performance, built-in validation |
| Frontend Framework | React | 18.x | Component model, hooks, ecosystem |
| Styling | Tailwind CSS | 3.x | Utility-first, fast development |
| Build Tool (Frontend) | Vite | 5.x | Fast HMR, optimized builds |
| Database | PostgreSQL | 14+ | ACID transactions, row-level locking |
| Query Builder | Knex.js | 2.x | TypeScript-friendly, migration support |
| Type Generation | openapi-typescript | 6.x | Single source of truth for types |
| Testing Framework | Jest | 29.x | Industry standard, great ecosystem |
| API Testing | supertest | 6.x | Integrated HTTP testing |
| Contract Testing | jest-openapi | 0.14.x | OpenAPI validation in tests |
| Component Testing | React Testing Library | 14.x | User-centric testing approach |
| API Mocking | MSW (Mock Service Worker) | 2.x | Realistic API mocking for frontend tests |
| E2E Testing | Playwright | 1.x | Cross-browser, reliable E2E tests |
| Validation (Backend) | Fastify schemas + Ajv | Built-in | JSON Schema validation |
| Validation (Frontend) | React Hook Form + Zod | Latest | Type-safe form validation |
| Error Handling | rfc7807-problem-details | 2.x | RFC 9457 standard compliance |
| Linting | ESLint + Prettier | Latest | Code quality, consistency |
| Environment Config | dotenv | 16.x | Standard environment variables |
| Monorepo Management | npm workspaces | Built-in | Simple, no extra dependencies |

---

## Development Workflow

1. **OpenAPI First**: All changes start with OpenAPI spec updates
2. **Type Generation**: Run `npm run generate:types` to update TypeScript types from spec
3. **TDD Approach**: Write contract tests → write failing unit tests → implement → verify
4. **Migration Strategy**: Use Knex migrations for database schema changes
5. **CI/CD Pipeline**: 
   - Validate OpenAPI spec syntax
   - Run contract tests
   - Run unit + integration tests
   - Check TypeScript compilation
   - Lint check
   - Deploy to staging → run smoke tests → promote to production

---

## Key Implementation Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Stock overselling** | HIGH | Use PostgreSQL row-level locking (`FOR UPDATE`) in transactions; add integration tests for concurrent orders |
| **Type drift (Backend ↔ Frontend)** | HIGH | Automate type generation in CI; fail build if types out of sync with OpenAPI spec; use `openapi-typescript` for single source of truth |
| **Validation gaps** | MEDIUM | Use contract testing to ensure all endpoints validate correctly; 100% coverage goal for validation tests |
| **Frontend bundle size** | MEDIUM | Use Vite's code splitting; lazy load routes; monitor bundle with `vite-bundle-visualizer`; target <500KB initial bundle |
| **API/UI state synchronization** | MEDIUM | Use optimistic UI updates with rollback on error; implement proper loading states; use MSW for consistent testing |
| **Accessibility issues** | MEDIUM | Use `eslint-plugin-jsx-a11y`; manual WCAG 2.1 AA audit; keyboard navigation tests; screen reader testing |
| **Performance bottleneck** | LOW | Index database properly; use connection pooling; monitor query performance; Fastify handles required throughput |
| **Indian locale issues** | LOW | Use Indian-specific regex patterns; test with valid IN phone numbers and PIN codes; store timezone-aware timestamps |
| **Cross-browser compatibility** | LOW | Test on Chrome, Firefox, Safari; use PostCSS for CSS compatibility; Vite handles browser targets automatically |

---

## Phase 0 Completion Checklist

### Backend
- [x] API framework selected (Fastify)
- [x] Database chosen (PostgreSQL) with rationale for atomic operations
- [x] Contract testing approach defined (jest-openapi + supertest)
- [x] Error handling pattern established (RFC 9457)
- [x] Localization requirements researched (INR paise, Indian phone/PIN validation)
- [x] Database schema designed for size variants

### Frontend
- [x] Frontend framework selected (React 18+)
- [x] Styling framework selected (Tailwind CSS 3+)
- [x] Build tool selected (Vite)
- [x] Component testing approach defined (React Testing Library + MSW)
- [x] E2E testing framework selected (Playwright)
- [x] Form handling strategy decided (React Hook Form + Zod)
- [x] State management approach defined (Context API + custom hooks)

### Full-Stack
- [x] Type sharing strategy decided (openapi-typescript in shared package)
- [x] Monorepo structure defined (npm workspaces with /apps/api, /apps/web, /packages/types)
- [x] Type generation workflow documented (CI enforcement)
- [x] Technology stack fully documented (backend + frontend)
- [x] Development workflow outlined
- [x] Implementation risks identified with mitigations
- [x] Type safety architecture validated (OpenAPI → TypeScript → Backend + Frontend)

**Status**: All research complete. No NEEDS CLARIFICATION items remaining. Ready for Phase 1 (Design).
