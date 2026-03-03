# API Contracts: Digital Coffee Shop API

**Feature**: 001-coffee-shop-api  
**Date**: February 27, 2026  
**Purpose**: Define and validate API contracts for external interface compliance

## Overview

This directory contains API contract definitions and contract test examples. The primary contract is the OpenAPI 3.0 specification located at `/specs/001-coffee-shop-api/openapi.yaml`, which serves as the single source of truth for all API interfaces.

## Contract Definition

### Primary Contract

**Location**: `../openapi.yaml`

**Contract Type**: OpenAPI 3.0.3 Specification

**Endpoints**:
- `GET /v1/menu` - Retrieve menu items with optional category filtering
- `POST /v1/orders` - Place a new order

**Contract Guarantees**:
1. Request/response schemas validated against JSON Schema
2. HTTP status codes semantically correct (2XX success, 4XX client error, 5XX server error)
3. Error responses follow RFC 9457 Problem Details format
4. All monetary values in INR paise (integer type)
5. Indian localization (phone numbers, PIN codes)

---

## Contract Testing Strategy

### Testing Levels

1. **Schema Validation**: Every request/response validated against OpenAPI schemas
2. **Status Code Validation**: HTTP status codes match OpenAPI definitions
3. **Content-Type Validation**: Response content-types match spec (`application/json`, `application/problem+json`)
4. **Required Field Validation**: All required fields present in responses
5. **Enum Validation**: Enum values restricted to specified options

### Tools Used

- `jest-openapi`: Validates API responses against OpenAPI spec
- `supertest`: Makes HTTP requests to API during tests
- `openapi-validator-middleware`: Runtime validation in development

---

## Example Contract Tests

### Test: GET /menu Success Response

```typescript
// File: tests/contract/menu.contract.test.ts
import jestOpenAPI from 'jest-openapi';
import request from 'supertest';
import app from '../../src/server';
import path from 'path';

// Load OpenAPI spec
const openApiPath = path.join(__dirname, '../../api-specs/openapi.yaml');
jestOpenAPI(openApiPath);

describe('Contract: GET /v1/menu', () => {
  it('should return 200 with valid menu response schema', async () => {
    const response = await request(app)
      .get('/v1/menu')
      .expect(200)
      .expect('Content-Type', /application\/json/);
    
    // Validate against OpenAPI contract
    expect(response).toSatisfyApiSpec();
    
    // Additional contract assertions
    expect(response.body).toHaveProperty('items');
    expect(response.body).toHaveProperty('totalCount');
    expect(Array.isArray(response.body.items)).toBe(true);
    
    // Validate each menu item structure
    if (response.body.items.length > 0) {
      const item = response.body.items[0];
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('name');
      expect(item).toHaveProperty('category');
      expect(item).toHaveProperty('available');
      
      // Category must be valid enum
      expect(['beverage', 'food', 'pastry']).toContain(item.category);
      
      // Beverage items must have size variants
      if (item.category === 'beverage') {
        expect(item).toHaveProperty('sizeVariants');
        expect(Array.isArray(item.sizeVariants)).toBe(true);
        
        // Validate size variant structure
        if (item.sizeVariants.length > 0) {
          const variant = item.sizeVariants[0];
          expect(variant).toHaveProperty('size');
          expect(variant).toHaveProperty('priceInPaise');
          expect(variant).toHaveProperty('stockQuantity');
          expect(variant).toHaveProperty('available');
          expect(typeof variant.priceInPaise).toBe('number');
          expect(Number.isInteger(variant.priceInPaise)).toBe(true);
        }
      }
      
      // Food items must have direct price and stock
      if (item.category === 'food' || item.category === 'pastry') {
        expect(item).toHaveProperty('priceInPaise');
        expect(item).toHaveProperty('stockQuantity');
        expect(typeof item.priceInPaise).toBe('number');
        expect(Number.isInteger(item.priceInPaise)).toBe(true);
      }
    }
  });
  
  it('should filter by category when provided', async () => {
    const response = await request(app)
      .get('/v1/menu?category=beverage')
      .expect(200);
    
    expect(response).toSatisfyApiSpec();
    
    // All returned items must match category filter
    response.body.items.forEach((item: any) => {
      expect(item.category).toBe('beverage');
    });
  });
  
  it('should return 400 for invalid category filter', async () => {
    const response = await request(app)
      .get('/v1/menu?category=invalid')
      .expect(400)
      .expect('Content-Type', /application\/problem\+json/);
    
    expect(response).toSatisfyApiSpec();
    
    // RFC 9457 Problem Details structure
    expect(response.body).toHaveProperty('type');
    expect(response.body).toHaveProperty('title');
    expect(response.body).toHaveProperty('status');
    expect(response.body).toHaveProperty('detail');
    expect(response.body).toHaveProperty('instance');
    expect(response.body.status).toBe(400);
    expect(response.body.detail).toContain('beverage, food, pastry');
  });
});
```

### Test: POST /orders Success Response

```typescript
// File: tests/contract/orders.contract.test.ts
import jestOpenAPI from 'jest-openapi';
import request from 'supertest';
import app from '../../src/server';
import path from 'path';

const openApiPath = path.join(__dirname, '../../api-specs/openapi.yaml');
jestOpenAPI(openApiPath);

describe('Contract: POST /v1/orders', () => {
  it('should return 201 with valid order response schema', async () => {
    const orderRequest = {
      customerName: 'Priya Sharma',
      customerEmail: 'priya@example.com',
      customerPhone: '+91-9876543210',
      deliveryAddress: {
        street: '123 MG Road',
        city: 'Bangalore',
        state: 'Karnataka',
        postalCode: '560001'
      },
      items: [
        {
          itemId: 'item-001',
          quantity: 2,
          size: 'medium'
        },
        {
          itemId: 'item-002',
          quantity: 1
        }
      ]
    };
    
    const response = await request(app)
      .post('/v1/orders')
      .send(orderRequest)
      .expect(201)
      .expect('Content-Type', /application\/json/);
    
    expect(response).toSatisfyApiSpec();
    
    // Validate order response structure
    expect(response.body).toHaveProperty('orderId');
    expect(response.body).toHaveProperty('status');
    expect(response.body).toHaveProperty('customerName');
    expect(response.body).toHaveProperty('deliveryAddress');
    expect(response.body).toHaveProperty('items');
    expect(response.body).toHaveProperty('totalPriceInPaise');
    expect(response.body).toHaveProperty('createdAt');
    
    // Status must be 'pending' for new orders
    expect(response.body.status).toBe('pending');
    
    // Validate items structure
    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.items.length).toBe(2);
    
    const bevItem = response.body.items.find((i: any) => i.size);
    expect(bevItem).toBeDefined();
    expect(bevItem).toHaveProperty('itemId');
    expect(bevItem).toHaveProperty('itemName');
    expect(bevItem).toHaveProperty('quantity');
    expect(bevItem).toHaveProperty('size');
    expect(bevItem).toHaveProperty('priceInPaise');
    expect(bevItem).toHaveProperty('lineTotal');
    expect(Number.isInteger(bevItem.priceInPaise)).toBe(true);
    expect(bevItem.lineTotal).toBe(bevItem.priceInPaise * bevItem.quantity);
    
    // Validate total calculation
    const expectedTotal = response.body.items.reduce((sum: number, item: any) => 
      sum + item.lineTotal, 0);
    expect(response.body.totalPriceInPaise).toBe(expectedTotal);
  });
  
  it('should return 400 when beverage order missing size', async () => {
    const orderRequest = {
      customerName: 'Test User',
      customerPhone: '+91-9876543210',
      deliveryAddress: {
        street: '123 Test St',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001'
      },
      items: [
        {
          itemId: 'item-001',  // Beverage item
          quantity: 1
          // size missing!
        }
      ]
    };
    
    const response = await request(app)
      .post('/v1/orders')
      .send(orderRequest)
      .expect(400)
      .expect('Content-Type', /application\/problem\+json/);
    
    expect(response).toSatisfyApiSpec();
    expect(response.body.type).toContain('/problems/missing-size');
    expect(response.body.detail).toContain('size selection');
  });
  
  it('should return 409 when item out of stock', async () => {
    const orderRequest = {
      customerName: 'Test User',
      customerPhone: '+91-9876543210',
      deliveryAddress: {
        street: '123 Test St',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001'
      },
      items: [
        {
          itemId: 'item-out-of-stock',
          quantity: 1,
          size: 'large'
        }
      ]
    };
    
    const response = await request(app)
      .post('/v1/orders')
      .send(orderRequest)
      .expect(409)
      .expect('Content-Type', /application\/problem\+json/);
    
    expect(response).toSatisfyApiSpec();
    expect(response.body.type).toContain('/problems/out-of-stock');
  });
  
  it('should return 404 when item not in menu', async () => {
    const orderRequest = {
      customerName: 'Test User',
      customerPhone: '+91-9876543210',
      deliveryAddress: {
        street: '123 Test St',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001'
      },
      items: [
        {
          itemId: 'item-nonexistent',
          quantity: 1
        }
      ]
    };
    
    const response = await request(app)
      .post('/v1/orders')
      .send(orderRequest)
      .expect(404)
      .expect('Content-Type', /application\/problem\+json/);
    
    expect(response).toSatisfyApiSpec();
    expect(response.body.type).toContain('/problems/item-not-found');
    expect(response.body.detail).toContain('does not exist');
  });
  
  it('should validate Indian phone number format', async () => {
    const orderRequest = {
      customerName: 'Test User',
      customerPhone: '+1-555-1234',  // Invalid: US format
      deliveryAddress: {
        street: '123 Test St',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001'
      },
      items: [
        { itemId: 'item-002', quantity: 1 }
      ]
    };
    
    const response = await request(app)
      .post('/v1/orders')
      .send(orderRequest)
      .expect(400);
    
    expect(response).toSatisfyApiSpec();
    expect(response.body.detail || response.body.title).toMatch(/phone|format/i);
  });
  
  it('should validate Indian PIN code format', async () => {
    const orderRequest = {
      customerName: 'Test User',
      customerPhone: '+91-9876543210',
      deliveryAddress: {
        street: '123 Test St',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '12345'  // Invalid: only 5 digits
      },
      items: [
        { itemId: 'item-002', quantity: 1 }
      ]
    };
    
    const response = await request(app)
      .post('/v1/orders')
      .send(orderRequest)
      .expect(400);
    
    expect(response).toSatisfyApiSpec();
    expect(response.body.detail || response.body.title).toMatch(/postal|PIN|code/i);
  });
});
```

---

## Contract Validation Checklist

Use this checklist when implementing and testing each endpoint:

### GET /menu

- [ ] Returns 200 with valid `items` array and `totalCount`
- [ ] Each menu item has required fields: `id`, `name`, `description`, `category`, `available`
- [ ] Beverage items have `sizeVariants` array (not `priceInPaise`/`stockQuantity`)
- [ ] Food items have `priceInPaise` and `stockQuantity` (not `sizeVariants`)
- [ ] All prices are integers (INR paise)
- [ ] Category filter accepts only: 'beverage', 'food', 'pastry'
- [ ] Invalid category returns 400 with RFC 9457 Problem Details
- [ ] Out-of-stock items visible but marked as `available: false`

### POST /orders

- [ ] Returns 201 for valid order with `orderId`, `status: 'pending'`, `totalPriceInPaise`, `createdAt`
- [ ] Validates customer name is provided (required)
- [ ] Validates at least email OR phone provided
- [ ] Validates Indian phone format: `+91-[6-9]XXXXXXXXX`
- [ ] Validates Indian PIN code: 6 digits, first digit 1-9
- [ ] Returns 400 when beverage order missing `size`
- [ ] Returns 400 when beverage order has invalid `size`
- [ ] Returns 404 when item not in menu
- [ ] Returns 409 when insufficient stock
- [ ] Returns 409 when item completely out of stock
- [ ] All error responses use RFC 9457 format with `type`, `title`, `status`, `detail`, `instance`
- [ ] Order line items include `lineTotal` = `priceInPaise` * `quantity`
- [ ] Total price matches sum of line totals

---

## Running Contract Tests

```bash
# Run all contract tests
npm run test:contract

# Run with coverage
npm run test:contract -- --coverage

# Watch mode during development
npm run test:contract -- --watch

# Specific contract test file
npm run test:contract -- menu.contract.test.ts
```

---

## Contract Evolution

### Versioning Strategy

- API version in URL path: `/v1/...`
- OpenAPI spec version follows semantic versioning
- Breaking changes require major version increment
- New optional fields = minor version increment
- Bug fixes to validation = patch version increment

### Adding New Endpoints

1. Update `openapi.yaml` with new path definition
2. Run `npm run generate:types` to update TypeScript types
3. Write contract tests for new endpoint (Red phase)
4. Implement endpoint (Green phase)
5. Verify contract tests pass
6. Update this README with new contract examples

### Deprecation Process

1. Mark endpoint as deprecated in OpenAPI spec
2. Add deprecation notice to response headers
3. Communicate sunset date (minimum 6 months)
4. Support old version during transition period
5. Remove after sunset date in new major version

---

## Phase 1 Completion Status

- [x] Contract definition referenced (OpenAPI spec)
- [x] Contract testing strategy documented
- [x] Example contract tests provided for GET /menu
- [x] Example contract tests provided for POST /orders
- [x] Error scenario contract tests included
- [x] Indian localization validation tests included
- [x] Contract validation checklist created
- [x] Contract evolution strategy documented

**Status**: Contract documentation complete. Ready for quickstart guide.
