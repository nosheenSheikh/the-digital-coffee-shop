# Quickstart Guide: Digital Coffee Shop Monorepo

**Feature**: 001-coffee-shop-api  
**Date**: February 27, 2026 (Updated: March 2, 2026 - Monorepo with Frontend)  
**Audience**: Developers setting up and using the full-stack application

## Overview

This guide walks you through setting up the Digital Coffee Shop full-stack monorepo locally, running both the API backend and React frontend, and making your first API calls. The entire setup should take 15-20 minutes.

**Monorepo Structure**:
- `/apps/api` - Backend API (Fastify + PostgreSQL)
- `/apps/web` - Frontend SPA (React + Tailwind CSS + Vite)
- `/packages/types` - Shared TypeScript types (auto-generated from OpenAPI)

---

## Prerequisites

Ensure you have the following installed:

- **Node.js**: v18 LTS or higher ([download](https://nodejs.org/))
- **PostgreSQL**: v14 or higher ([download](https://www.postgresql.org/download/))
- **npm**: v9 or higher (comes with Node.js)
- **Git**: For cloning the repository

Verify installations:
```bash
node --version  # Should be v18.0.0 or higher
npm --version   # Should be 9.0.0 or higher
psql --version  # Should be 14.0 or higher
```

---

## Step 1: Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd the-digital-coffee-shop

# Checkout the feature branch
git checkout 001-coffee-shop-api

# Install dependencies for all workspaces (root, api, web, types)
npm install
```

**What this does**:
- Installs root dependencies
- Installs dependencies for `/apps/api`
- Installs dependencies for `/apps/web`
- Installs dependencies for `/packages/types`
- Links shared packages within the monorepo

---

## Step 2: Database Setup

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE coffee_shop_dev;
CREATE DATABASE coffee_shop_test;

# Exit psql
\q
```

### Configure Environment

Create `.env` file in `/apps/api/`:

```bash
# Navigate to API directory
cd apps/api

# Create .env file
cat > .env << 'EOF'
# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/coffee_shop_dev
TEST_DATABASE_URL=postgresql://postgres:password@localhost:5432/coffee_shop_test

# Server Configuration
PORT=3000
NODE_ENV=development

# CORS Configuration (allow frontend)
CORS_ORIGIN=http://localhost:5173

# API Configuration
API_VERSION=v1

# Logging
LOG_LEVEL=info
EOF
```

**Note**: Replace `postgres:password` with your PostgreSQL credentials.

Create `.env` file in `/apps/web/`:

```bash
# Navigate to web directory
cd ../web

# Create .env file
cat > .env << 'EOF'
# API Backend URL
VITE_API_BASE_URL=http://localhost:3000/v1

# Environment
NODE_ENV=development
EOF
```

### Run Migrations

```bash
# Navigate back to root
cd ../..

# Run database migrations (from root)
npm run migrate --workspace=@coffee-shop/api

# Seed sample data
npm run seed --workspace=@coffee-shop/api
```

This creates the following tables:
- `menu_items`: Coffee shop menu (beverages, food, pastries)
- `size_variants`: Size options for beverages (small, medium, large, extra_large)
- `orders`: Customer orders
- `order_line_items`: Items within each order

---

## Step 3: Generate TypeScript Types

Generate TypeScript types from the OpenAPI specification:

```bash
# From root directory
npm run generate:types --workspace=@coffee-shop/types
```

This creates `/packages/types/src/api.ts` with all API types, which are then imported by both backend and frontend.

**Type Flow**:
```
openapi.yaml → openapi-typescript → types/src/api.ts → apps/api + apps/web
```

---

## Step 4: Start Both API and Frontend

### Option 1: Single Command (Recommended)

```bash
# From root directory
npm run dev
```

This starts:
- **API**: http://localhost:3000 (Backend server)
- **Web**: http://localhost:5173 (Vite dev server with HMR)

You should see:
```
> @coffee-shop/root@1.0.0 dev
> npm run dev --workspace=@coffee-shop/api & npm run dev --workspace=@coffee-shop/web

[API] ✓ Database connected
[API] ✓ Server listening on http://localhost:3000
[API] ✓ API documentation at http://localhost:3000/docs

[Web] ✓ Vite server running at http://localhost:5173
[Web] ✓ Ready in 234ms
```

### Option 2: Separate Terminals

**Terminal 1 - Backend**:
```bash
npm run dev --workspace=@coffee-shop/api
```

**Terminal 2 - Frontend**:
```bash
npm run dev --workspace=@coffee-shop/web
```

---

## Step 5: Verify Installation

### Backend Health Check

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2026-03-02T10:00:00Z",
  "version": "1.0.0"
}
```

### Frontend Access

Open your browser to **http://localhost:5173** to view the React frontend.

You should see:
- Coffee shop menu with filter options
- Add to cart functionality
- Checkout form

### API Documentation

Open your browser to `http://localhost:3000/docs` to view the interactive Swagger UI documentation.

---

## Step 6: Make Your First API Calls

### Via Frontend UI (Recommended)

1. **Browse Menu**: Open http://localhost:5173
   - View all menu items
   - Filter by category (beverage, food, pastry)
   - Click on items to see details and size variants

2. **Add to Cart**:
   - Select item size (for beverages)
   - Click "Add to Cart"
   - View cart in the sidebar

3. **Place Order**:
   - Click "Checkout"
   - Fill in customer details (name, email, phone in +91-XXXXXXXXXX format)
   - Fill in delivery address (Indian format with 6-digit PIN code)
   - Submit order

4. **View Order Confirmation**:
   - See order ID and status
   - View order details

### Via API (curl)

#### Get Menu Items

```bash
curl http://localhost:3000/v1/menu
```

Expected response:
```json
{
  "items": [
    {
      "id": "item-001",
      "name": "Masala Chai",
      "description": "Spiced Indian tea with milk",
      "category": "beverage",
      "available": true,
      "sizeVariants": [
        {
          "size": "small",
          "priceInPaise": 15000,
          "stockQuantity": 100,
          "available": true
        },
        {
          "size": "medium",
          "priceInPaise": 20000,
          "stockQuantity": 75,
          "available": true
        }
      ],
      "dietaryInfo": ["vegetarian"]
    },
    {
      "id": "item-002",
      "name": "Samosa",
      "description": "Crispy fried pastry with spiced potato filling",
      "category": "food",
      "priceInPaise": 2000,
      "stockQuantity": 50,
      "available": true,
      "dietaryInfo": ["vegetarian", "vegan"]
    }
  ],
  "totalCount": 2
}
```

#### Filter Menu by Category

```bash
curl "http://localhost:3000/v1/menu?category=beverage"
```

#### Place an Order

```bash
curl -X POST http://localhost:3000/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Priya Sharma",
    "customerEmail": "priya@example.com",
    "customerPhone": "+91-9876543210",
    "deliveryAddress": {
      "street": "123 MG Road",
      "city": "Bangalore",
      "state": "Karnataka",
      "postalCode": "560034"
    },
    "items": [
      {
        "itemId": "item-001",
        "quantity": 2,
        "size": "medium"
      },
      {
        "itemId": "item-002",
        "quantity": 3
      }
    ]
  }'
```

Expected response (201 Created):
```json
{
  "orderId": "order-20260302-001",
  "status": "pending",
  "customerName": "Priya Sharma",
  "customerEmail": "priya@example.com",
  "customerPhone": "+91-9876543210",
  "deliveryAddress": {
    "street": "123 MG Road",
    "city": "Bangalore",
    "state": "Karnataka",
    "postalCode": "560034"
  },
  "items": [
    {
      "itemId": "item-001",
      "itemName": "Masala Chai",
      "quantity": 2,
      "size": "medium",
      "priceInPaise": 20000,
      "lineTotal": 40000
    },
    {
      "itemId": "item-002",
      "itemName": "Samosa",
      "quantity": 3,
      "priceInPaise": 2000,
      "lineTotal": 6000
    }
  ],
  "totalPriceInPaise": 46000,
  "createdAt": "2026-02-27T14:30:00Z"
}
```

---

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Specific Test Suites

```bash
# Contract tests (validate against OpenAPI spec)
npm run test:contract

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# Watch mode for development
npm run test:watch
```

### Test Coverage

```bash
npm run test:coverage
```

Target coverage: >80% for critical paths.

---

## Development Workflow

### 1. OpenAPI-First Development

All changes start with the OpenAPI specification:

```bash
# Edit the spec
vim specs/001-coffee-shop-api/openapi.yaml

# Validate spec syntax
npm run validate:openapi

# Regenerate TypeScript types
npm run generate:types
```

### 2. Test-Driven Development (TDD)

Follow the Red-Green-Refactor cycle:

```bash
# 1. Write failing test
vim tests/unit/MenuService.test.ts

# 2. Run tests (should fail)
npm run test:unit

# 3. Implement feature
vim src/services/MenuService.ts

# 4. Run tests (should pass)
npm run test:unit

# 5. Refactor if needed
```

### 3. Database Migrations

```bash
# Create new migration
npm run migrate:make add_new_column

# Run pending migrations
npm run migrate:latest

# Rollback last migration
npm run migrate:rollback

# Check migration status
npm run migrate:status
```

### 4. Linting and Formatting

```bash
# Check for linting errors
npm run lint

# Auto-fix linting issues
npm run lint:fix

# Format code with Prettier
npm run format
```

---

## Common Tasks

### Adding a New Menu Item

```bash
# Option 1: Via database seed
vim db/seeds/01_menu_items_ts

# Option 2: Via SQL
psql -U postgres -d coffee_shop_dev

INSERT INTO menu_items (id, name, description, category, price_in_paise, stock_quantity)
VALUES ('item-new', 'Masala Dosa', 'Crispy rice crepe with potato filling', 'food', 12000, 30);
```

### Updating Stock Quantities

```bash
psql -U postgres -d coffee_shop_dev

UPDATE size_variants 
SET stock_quantity = 100 
WHERE menu_item_id = 'item-001' AND size = 'medium';
```

### Checking Order Status

```bash
psql -U postgres -d coffee_shop_dev

SELECT id, customer_name, status, total_price_in_paise, created_at 
FROM orders 
ORDER BY created_at DESC 
LIMIT 10;
```

---

## Troubleshooting

### Issue: Database connection error

**Symptom**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution**:
1. Verify PostgreSQL is running: `pg_isready`
2. Check credentials in `.env`
3. Ensure database exists: `psql -U postgres -l`

### Issue: Port already in use

**Symptom**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port in .env
PORT=3001
```

### Issue: Migration fails

**Symptom**: `error: relation "menu_items" already exists`

**Solution**:
```bash
# Rollback all migrations
npm run migrate:rollback:all

# Re-run migrations
npm run migrate:latest
```

### Issue: TypeScript types out of sync

**Symptom**: TypeScript errors about missing properties

**Solution**:
```bash
# Regenerate types from OpenAPI spec
npm run generate:types

# Restart TypeScript server in your IDE
```

### Issue: Contract tests failing

**Symptom**: `Expected response to satisfy OpenAPI spec`

**Solution**:
1. Check OpenAPI spec is valid: `npm run validate:openapi`
2. Ensure response structure matches spec exactly
3. Verify all required fields are present
4. Check data types (integers vs strings, especially for prices)

---

## API Examples

### Filter Beverages Only

```bash
curl "http://localhost:3000/v1/menu?category=beverage"
```

### Order with Only Email (No Phone)

```bash
curl -X POST http://localhost:3000/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Rahul Verma",
    "customerEmail": "rahul@example.com",
    "deliveryAddress": {
      "street": "45 Park Street",
      "city": "Kolkata",
      "state": "West Bengal",
      "postalCode": "700016"
    },
    "items": [
      {
        "itemId": "item-001",
        "quantity": 1,
        "size": "large"
      }
    ]
  }'
```

### Handle Validation Error (Invalid Phone)

```bash
curl -X POST http://localhost:3000/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test User",
    "customerPhone": "+1-555-1234",
    "deliveryAddress": {
      "street": "Test Street",
      "city": "Mumbai",
      "state": "Maharashtra",
      "postalCode": "400001"
    },
    "items": [
      {"itemId": "item-002", "quantity": 1}
    ]
  }'
```

Expected response (400 Bad Request):
```json
{
  "type": "https://api.digitalcoffeeshop.example.com/problems/validation-error",
  "title": "Validation Error",
  "status": 400,
  "detail": "Customer phone must match Indian format: +91-[6-9]XXXXXXXXX",
  "instance": "/v1/orders"
}
```

### Handle Out of Stock Error

```bash
curl -X POST http://localhost:3000/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test User",
    "customerPhone": "+91-9876543210",
    "deliveryAddress": {
      "street": "Test Street",
      "city": "Mumbai",
      "state": "Maharashtra",
      "postalCode": "400001"
    },
    "items": [
      {
        "itemId": "item-001",
        "quantity": 50,
        "size": "large"
      }
    ]
  }'
```

Expected response (409 Conflict):
```json
{
  "type": "https://api.digitalcoffeeshop.example.com/problems/insufficient-stock",
  "title": "Insufficient Stock",
  "status": 409,
  "detail": "Requested quantity exceeds available stock for item 'item-001' size 'large'",
  "instance": "/v1/orders",
  "stockInfo": {
    "itemId": "item-001",
    "itemName": "Masala Chai",
    "size": "large",
    "requestedQuantity": 50,
    "availableStock": 10
  }
}
```

---

## Next Steps

1. **Explore the frontend**: Start with `/apps/web/src/App.tsx` and component structure
2. **Explore the backend**: Start with `/apps/api/src/server.ts` and follow imports
3. **Explore shared types**: See `/packages/types/src/api.ts` (auto-generated from OpenAPI)
4. **Read the data model**: See `specs/001-coffee-shop-api/data-model.md`
5. **Review contracts**: See `specs/001-coffee-shop-api/contracts/README.md`
6. **Run tests**: Familiarize yourself with the test suite
7. **Make a change**: Follow TDD workflow to add a new feature
8. **Review constitution**: See `.specify/memory/constitution.md` for principles

---

## Useful Commands Reference

### Root Commands (from monorepo root)

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies for all workspaces |
| `npm run dev` | Start both API and Web in development mode |
| `npm run build` | Build all workspaces (types → api → web) |
| `npm test` | Run tests for all workspaces |
| `npm run lint` | Lint all workspaces |
| `npm run format` | Format code in all workspaces |

### Workspace-Specific Commands

#### Types Package (`@coffee-shop/types`)

| Command | Description |
|---------|-------------|
| `npm run generate:types --workspace=@coffee-shop/types` | Generate TypeScript types from OpenAPI spec |
| `npm run build --workspace=@coffee-shop/types` | Build types package |

#### API App (`@coffee-shop/api`)

| Command | Description |
|---------|-------------|
| `npm run dev --workspace=@coffee-shop/api` | Start API dev server with hot-reload |
| `npm run build --workspace=@coffee-shop/api` | Build TypeScript to JavaScript |
| `npm start --workspace=@coffee-shop/api` | Start production API server |
| `npm test --workspace=@coffee-shop/api` | Run API tests |
| `npm run test:watch --workspace=@coffee-shop/api` | Run API tests in watch mode |
| `npm run test:coverage --workspace=@coffee-shop/api` | Generate test coverage report |
| `npm run lint --workspace=@coffee-shop/api` | Check API code for lint errors |
| `npm run migrate --workspace=@coffee-shop/api` | Run pending database migrations |
| `npm run seed --workspace=@coffee-shop/api` | Seed database with sample data |
| `npm run db:reset --workspace=@coffee-shop/api` | Reset database (rollback + migrate + seed) |

#### Web App (`@coffee-shop/web`)

| Command | Description |
|---------|-------------|
| `npm run dev --workspace=@coffee-shop/web` | Start Vite dev server with HMR |
| `npm run build --workspace=@coffee-shop/web` | Build production bundle |
| `npm run preview --workspace=@coffee-shop/web` | Preview production build locally |
| `npm test --workspace=@coffee-shop/web` | Run React component tests |
| `npm run test:e2e --workspace=@coffee-shop/web` | Run Playwright E2E tests |
| `npm run lint --workspace=@coffee-shop/web` | Check frontend code for lint errors |
| `npm run format --workspace=@coffee-shop/web` | Format frontend code with Prettier |

### Validation Commands

| Command | Description |
|---------|-------------|
| `npm run validate:openapi` | Validate OpenAPI spec syntax |
| `npm run type-check` | Type check all workspaces |

---

## Getting Help

- **Documentation**: See `specs/001-coffee-shop-api/`
- **API Docs**: http://localhost:3000/docs (Swagger UI)
- **Frontend**: http://localhost:5173 (Vite dev server)
- **OpenAPI Spec**: `specs/001-coffee-shop-api/openapi.yaml`
- **Constitution**: `.specify/memory/constitution.md`
- **Monorepo Layout**: See root `README.md`

---

## Phase 1 Completion Status

### Documentation
- [x] Monorepo installation instructions provided
- [x] Database setup documented
- [x] Environment configuration explained (both API and Web)
- [x] Type generation workflow documented
- [x] Single command to start both apps provided

### API
- [x] Backend setup instructions provided
- [x] First API call examples included via curl
- [x] Error handling examples provided
- [x] Database migration and seeding documented

### Frontend
- [x] Frontend setup instructions provided
- [x] UI walkthrough provided (browse menu, add to cart, checkout)
- [x] Environment variables documented
- [x] Development server startup documented

### Testing & Development
- [x] Test running instructions provided (API + Web)
- [x] Development workflow documented
- [x] Common tasks documented (monorepo workspaces)
- [x] Troubleshooting guide included
- [x] Command reference table included (root + workspaces)

**Status**: Quickstart guide complete for full-stack monorepo. Ready for agent context update.
