# Implementation Plan: Premium Boutique Coffee Shop Web App

**Branch**: `002-boutique-coffee-shop` | **Date**: 2026-03-03 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-boutique-coffee-shop/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build a premium boutique coffee shop web application with brand-specific styling (blush pink #E6B8C3 and sage green #9CAF88), high-quality product imagery (4:3 aspect ratio, 800x600px, max 150KB), and complete e-commerce functionality including menu browsing, category filtering, real-time search, shopping cart with localStorage persistence, and order placement with delivery details. The application emphasizes a sophisticated, calming aesthetic with WCAG AA accessibility standards and non-intrusive UX patterns like toast notifications instead of auto-redirects.

## Technical Context

**Language/Version**: TypeScript 5.0+ with strict mode enabled  
**Primary Dependencies**: React 18.2, Tailwind CSS 3, Vite 5, React Hook Form, react-hot-toast, Zustand (or Context API for cart state)  
**Storage**: Browser localStorage for cart persistence; PostgreSQL 14+ backend (existing API from 001-coffee-shop-api)  
**Testing**: React Testing Library, Jest, MSW (Mock Service Worker) for API mocking, Playwright for E2E  
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge) with responsive design for desktop and mobile  
**Project Type**: Single-page web application (SPA) consuming REST API  
**Performance Goals**: <2s initial page load, <500ms filter/search operations, <100ms toast notifications, <1s image loading  
**Constraints**: WCAG 2.1 Level AA accessibility compliance, 4.5:1 contrast ratio for normal text on brand colors, 150KB max per menu item image  
**Scale/Scope**: ~50-100 menu items, 100 concurrent users, 5 user stories (3 P1 MVP, 2 P2 enhancements), 31 functional requirements, 14 success criteria

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### ✅ OpenAPI-First Design (Principle I)
- **Status**: PASS - Reusing existing OpenAPI spec from 001-coffee-shop-api feature
- **Evidence**: `/api-specs/openapi.yaml` already defines GET /menu and POST /orders endpoints
- **Frontend Action**: Generate TypeScript types from existing OpenAPI spec using `openapi-typescript`

### ✅ Strict Schema Validation (Principle II)
- **Status**: PASS - Backend validation already implemented in 001 feature
- **Frontend Action**: Use generated types to ensure type safety; validate forms client-side aligned with backend rules

### ✅ TypeScript Type Safety (Principle III)
- **Status**: PASS - Will use strict TypeScript mode with auto-generated types from OpenAPI
- **Action**: Configure `tsconfig.json` with `strict: true`, generate types with `openapi-typescript`, no `any` types

### ✅ Test-First Development (Principle IV)
- **Status**: PASS - Will write React Testing Library tests before component implementation
- **Action**: Follow Red-Green-Refactor for all components: write tests → verify failure → implement → verify pass

### ✅ React Component Architecture (Principle VIII)
- **Status**: PASS - Will use functional components with hooks, TypeScript interfaces for props
- **Action**: Modular components in `/apps/web/src/components/`, use Context API for cart state, proper useEffect dependencies

### ✅ Tailwind CSS Styling Standards (Principle IX)
- **Status**: PASS - Tailwind CSS will be primary styling approach
- **Action**: Define brand colors (#E6B8C3, #9CAF88) in `tailwind.config.js`, use utility classes, avoid custom CSS except for complex patterns

### ✅ Frontend Type Safety & API Integration (Principle X)
- **Status**: PASS - Will auto-generate frontend types from OpenAPI spec
- **Action**: Use `openapi-typescript` to generate types, create type-safe API client, no manual type duplication

### ✅ Frontend Testing Standards (Principle XI)
- **Status**: PASS - Will use React Testing Library and MSW for comprehensive testing
- **Action**: Test user behavior (not implementation), mock API with MSW, target >80% coverage, accessibility tests

**Gate Result**: ✅ **PASS** - All constitutional principles met. No violations requiring justification.

**Post-Phase 1 Re-evaluation** (2026-03-03): Constitution Check re-confirmed. Component contracts, data model, and technical decisions align with all principles. No new violations introduced during design phase.

## Project Structure

### Documentation (this feature)

```text
specs/002-boutique-coffee-shop/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── README.md        # Component contracts and UI patterns
├── spec.md              # Feature specification (input)
└── checklists/
    └── requirements.md  # Specification quality validation
```

### Source Code (repository root)

```text
apps/
├── api/                 # Backend API (from 001-coffee-shop-api feature)
│   ├── src/
│   │   ├── models/      # MenuItem, Order, SizeVariant, OrderLineItem
│   │   ├── services/    # MenuService, OrderService  
│   │   ├── routes/      # menuRoutes, orderRoutes, orderStatusRoutes
│   │   ├── middleware/  # CORS, validation, error handling
│   │   ├── db/          # Knex migrations and seeds
│   │   └── server.ts
│   └── __tests__/       # Contract tests, integration tests
│
├── web/                 # Frontend web app (THIS FEATURE)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Common/      # Button, Loading, Toast wrappers
│   │   │   ├── Layout/      # Header, Footer
│   │   │   ├── Menu/        # MenuItem, MenuGrid, MenuFilter, MenuSearch
│   │   │   └── Order/       # Cart, CartItem, OrderForm, OrderConfirmation
│   │   ├── contexts/        # CartContext (cart state management)
│   │   ├── hooks/           # useMenu, useOrder, useCart
│   │   ├── services/        # API client (type-safe)
│   │   ├── utils/           # formatPrice, currency helpers
│   │   ├── api/             # client.ts (Axios/fetch wrapper)
│   │   ├── App.tsx          # Root component with routing
│   │   └── main.tsx         # Entry point
│   ├── __tests__/
│   │   ├── integration/     # E2E user flows (checkout, cart)
│   │   ├── mocks/           # MSW handlers for API mocking
│   │   └── setup.ts
│   ├── public/          # Static assets, placeholder images
│   ├── index.html
│   ├── tailwind.config.js   # Brand colors, custom theme
│   ├── vite.config.ts
│   └── tsconfig.json
│
packages/
└── types/               # Shared TypeScript types
    └── src/
        ├── api.ts       # Auto-generated from OpenAPI spec
        └── index.ts

api-specs/
└── openapi.yaml         # Single source of truth for API contracts
```

**Structure Decision**: Monorepo with `/apps/api` (existing backend from 001 feature) and `/apps/web` (new frontend for this feature). Shared types in `/packages/types` auto-generated from OpenAPI spec. This structure follows Constitution Principle VIII-XI for frontend development and enables full-stack type safety.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

**No violations** - All constitutional principles are met without requiring simplified alternatives or justifications. The feature follows standard React + TypeScript + Tailwind CSS patterns with no architectural complexity beyond project norms.
