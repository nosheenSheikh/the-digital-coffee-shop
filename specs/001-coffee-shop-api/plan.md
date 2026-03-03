# Implementation Plan: Digital Coffee Shop API & Frontend

**Branch**: `001-coffee-shop-api` | **Date**: February 27, 2026 (Updated: March 2, 2026) | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-coffee-shop-api/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build a full-stack digital coffee shop application with a RESTful API backend and React frontend. The API (in `/apps/api`) will expose two public endpoints: `GET /menu` with category filtering support, and `POST /orders` for order placement. The frontend (in `/apps/web`) will provide a user-friendly interface for browsing menu items and placing orders. All operations will validate against OpenAPI 3.0 contracts, use TypeScript with strict type safety across both backend and frontend, store data in a relational database (PostgreSQL), track inventory atomically to prevent overselling, and handle all monetary values in INR paise. Customers are anonymous (no user accounts) and provide delivery details per order. TypeScript types will be shared between backend and frontend via auto-generation from the OpenAPI spec to ensure end-to-end type safety.

## Technical Context

**Language/Version**: TypeScript 5.0+ with strict mode enabled (backend and frontend)  
**Backend Dependencies**: Fastify (preferred) with OpenAPI validation middleware, ajv for JSON Schema validation, openapi-typescript for type generation  
**Frontend Dependencies**: React 18+, Tailwind CSS 3+, Vite for build tooling, React Hook Form for form handling, axios or fetch for API client  
**Storage**: PostgreSQL (preferred for ACID transactions ensuring atomic stock decrements; alternatives: MySQL)  
**Testing**: Jest for unit/integration tests, supertest for API testing, React Testing Library for component tests, MSW for API mocking, Playwright for E2E tests  
**Target Platform**: Backend on Node.js 18+ LTS (containerized), Frontend as static SPA deployable to CDN/web server  
**Project Type**: Full-stack monorepo with `/apps/api` (backend) and `/apps/web` (frontend)  
**Performance Goals**: <1s menu retrieval, <3s order confirmation, handle 100 concurrent requests, <2s frontend initial load  
**Constraints**: <200ms p95 latency for GET /menu, atomic stock operations to prevent race conditions, 99.5% uptime during business hours, WCAG 2.1 Level AA accessibility  
**Scale/Scope**: MVP for single coffee shop location, ~50-100 menu items, ~1000 orders/day expected, mobile-responsive web interface

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Core Principles Compliance

| Principle | Status | Notes |
|-----------|--------|-------|
| I. OpenAPI-First Design | ✅ PASS | OpenAPI 3.0 specification exists in `/specs/001-coffee-shop-api/openapi.yaml` with complete endpoint definitions, schemas, and RFC 9457 error responses |
| II. Strict Schema Validation | ✅ PASS | Spec requires validation middleware for all requests/responses; error responses follow RFC 9457 format with detailed field-level validation errors |
| III. TypeScript Type Safety | ✅ PASS | TypeScript 5.0+ selected with strict mode; will use `openapi-typescript` to generate types from OpenAPI spec; zero tolerance for `any` types |
| IV. Test-First Development | ⚠️ PLANNED | TDD mandatory per constitution; tests to be written before implementation in Phase 2 (tasks.md); Red-Green-Refactor cycle enforced |
| V. API Contract Testing | ⚠️ PLANNED | Contract tests using jest-openapi to validate against OpenAPI spec; will be defined in Phase 2 task breakdown |
| VI. API Versioning | ✅ PASS | API uses `/v1/` in URL path per OpenAPI spec; semantic versioning planned for future iterations |
| VII. Standardized Error Handling | ✅ PASS | All error responses use RFC 9457 Problem Details format as documented in OpenAPI spec; includes `type`, `title`, `status`, `detail`, `instance` fields |
| VIII. React Component Architecture | ✅ PASS | Frontend will use React 18+ functional components with hooks; component props will have explicit TypeScript interfaces; Context API for global state |
| IX. Tailwind CSS Styling Standards | ✅ PASS | All styling will use Tailwind CSS 3+ utility classes; custom design tokens in tailwind.config.js; responsive design using Tailwind breakpoints |
| X. Frontend Type Safety & API Integration | ✅ PASS | Frontend will consume auto-generated types from OpenAPI spec using openapi-typescript; API client will be fully type-safe; no manual type duplication |
| XI. Frontend Testing Standards | ⚠️ PLANNED | React components will be tested using React Testing Library; user behavior testing (not implementation); MSW for API mocking; E2E with Playwright |

### Pre-Implementation Gates

- [x] OpenAPI specification written and validated
- [x] Specification reviewed and approved (clarification session completed)
- [ ] TypeScript types generated from OpenAPI spec (Phase 1 task)
- [ ] Test cases written and reviewed (Phase 2 task - after /speckit.tasks)
- [ ] Tests fail as expected (Phase 2 task - after /speckit.tasks)

**Gate Status**: ✅ PASS - All constitutional principles are satisfied or planned. OpenAPI-first approach taken with full-stack TypeScript implementation. Frontend React + Tailwind CSS architecture aligns with constitution. No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-coffee-shop-api/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output - includes type sharing strategy
├── data-model.md        # Phase 1 output - includes UI state management
├── quickstart.md        # Phase 1 output - monorepo setup & dev commands
├── openapi.yaml         # API contract (source of truth)
├── spec.md              # Feature specification
└── contracts/           # Phase 1 output
    └── README.md
```

### Source Code (Monorepo Structure)

```text
the-digital-coffee-shop/
├── apps/
│   ├── api/                     # Backend API application
│   │   ├── src/
│   │   │   ├── models/          # Database models
│   │   │   │   ├── MenuItem.ts
│   │   │   │   ├── SizeVariant.ts
│   │   │   │   ├── Order.ts
│   │   │   │   └── OrderLineItem.ts
│   │   │   ├── services/        # Business logic
│   │   │   │   ├── MenuService.ts
│   │   │   │   └── OrderService.ts
│   │   │   ├── routes/          # API route handlers
│   │   │   │   ├── menuRoutes.ts
│   │   │   │   └── orderRoutes.ts
│   │   │   ├── middleware/      # Request/response processing
│   │   │   │   ├── validation.ts
│   │   │   │   ├── errorHandler.ts
│   │   │   │   └── cors.ts
│   │   │   ├── db/              # Database layer
│   │   │   │   ├── connection.ts
│   │   │   │   ├── migrations/
│   │   │   │   └── seeds/
│   │   │   └── server.ts        # Entry point
│   │   ├── tests/
│   │   │   ├── contract/        # OpenAPI contract tests
│   │   │   ├── integration/     # API integration tests
│   │   │   └── unit/            # Service unit tests
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── web/                     # Frontend React application
│       ├── src/
│       │   ├── components/      # React components
│       │   │   ├── Menu/
│       │   │   │   ├── MenuList.tsx
│       │   │   │   ├── MenuItem.tsx
│       │   │   │   ├── MenuFilter.tsx
│       │   │   │   └── Menu.test.tsx
│       │   │   ├── Order/
│       │   │   │   ├── OrderForm.tsx
│       │   │   │   ├── OrderSummary.tsx
│       │   │   │   ├── Cart.tsx
│       │   │   │   └── Order.test.tsx
│       │   │   ├── common/      # Shared UI components
│       │   │   │   ├── Button.tsx
│       │   │   │   ├── Input.tsx
│       │   │   │   ├── Card.tsx
│       │   │   │   └── Loading.tsx
│       │   │   └── Layout/
│       │   │       ├── Header.tsx
│       │   │       └── Footer.tsx
│       │   ├── services/        # API client layer
│       │   │   ├── apiClient.ts     # Typed API client
│       │   │   ├── menuService.ts   # Menu API calls
│       │   │   └── orderService.ts  # Order API calls
│       │   ├── hooks/           # Custom React hooks
│       │   │   ├── useMenu.ts
│       │   │   ├── useCart.ts
│       │   │   └── useOrder.ts
│       │   ├── contexts/        # React context providers
│       │   │   └── CartContext.tsx
│       │   ├── types/           # TypeScript types (imported from packages/types)
│       │   ├── utils/           # Helper functions
│       │   │   ├── formatPrice.ts
│       │   │   └── validation.ts
│       │   ├── App.tsx
│       │   ├── main.tsx
│       │   └── index.css        # Tailwind imports
│       ├── public/
│       ├── tests/
│       │   ├── components/      # Component tests
│       │   ├── integration/     # Integration tests with MSW
│       │   └── e2e/             # Playwright E2E tests
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       └── tailwind.config.js
│
├── packages/
│   └── types/                   # Shared TypeScript types
│       ├── src/
│       │   ├── api.ts           # Auto-generated from OpenAPI (openapi-typescript)
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
│
├── api-specs/
│   └── openapi.yaml             # Single source of truth (copied from specs/)
│
├── package.json                 # Root package.json for workspace
├── tsconfig.base.json           # Shared TypeScript config
├── .eslintrc.js                 # Shared ESLint config
├── .prettierrc                  # Shared Prettier config
└── turbo.json                   # Turborepo config (optional)
```

**Structure Decision**: Monorepo structure selected to enable full-stack development with shared TypeScript types. Backend (`/apps/api`) and frontend (`/apps/web`) are separate applications but share types from `/packages/types`, which are auto-generated from the OpenAPI spec. This ensures end-to-end type safety: changes to the API contract automatically propagate to frontend types, catching integration bugs at compile time. Clean separation of concerns maintained: API has thin controllers → services → models architecture, while frontend separates components → services → hooks. Tests are colocated with source code for easy maintenance. Monorepo enables atomic commits affecting both backend and frontend, simplifying coordinated changes.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

**No violations**. All constitutional principles satisfied. OpenAPI-first design adopted, strict TypeScript typing planned, RFC 9457 error handling specified, and test-first development mandated for Phase 2 implementation.

## Environment Variables

### Backend (apps/api/)

Required environment variables must be documented in `apps/api/.env.example`:

- `DATABASE_URL`: PostgreSQL connection string (e.g., `postgresql://user:password@localhost:5432/coffee_shop`)
- `PORT`: API server port (default: `3000`)
- `NODE_ENV`: Environment (`development`, `test`, `production`)
- `CORS_ORIGIN`: Allowed frontend origin (e.g., `http://localhost:5173` for development, production domain for prod)
- `LOG_LEVEL`: Logging verbosity (`debug`, `info`, `warn`, `error`)

### Frontend (apps/web/)

Required environment variables must be documented in `apps/web/.env.example`:

- `VITE_API_BASE_URL`: Backend API base URL (e.g., `http://localhost:3000` for development, production API URL for prod)

### Type Regeneration Workflow

TypeScript types MUST be regenerated whenever `openapi.yaml` changes:

1. Edit `openapi.yaml` in `/api-specs/`
2. Run `npm run generate:types` from `/packages/types` (executes `openapi-typescript openapi.yaml -o src/api.ts`)
3. Build types package: `npm run build` in `/packages/types`
4. Types automatically available to both `apps/api` and `apps/web` via workspace references

**Automation**: Add pre-commit hook or watch script to regenerate types automatically on OpenAPI changes. Consider adding CI check to verify types are up-to-date.

## Deployment Strategy

### Backend Deployment

**Target Platform**: Node.js 18+ LTS containerized environment (Docker)

**Containerization**:
- Create `apps/api/Dockerfile` with multi-stage build (build stage + production stage)
- Production image includes only compiled JavaScript, node_modules, and migrations
- Use `.dockerignore` to exclude source files, tests, and dev  dependencies

**Database Migrations**:
- Run `knex migrate:latest` as part of deployment pipeline before starting app
- Use environment variable `DATABASE_URL` for connection
- Consider using migration rollback strategy for failed deployments

**Environment**:
- Kubernetes (preferred) or Docker Compose for orchestration
- PostgreSQL database (managed service like AWS RDS, Google Cloud SQL, or self-hosted)
- Load balancer for horizontal scaling (multiple API replicas)
- Health check endpoint: `GET /health` (returns 200 OK if database connection is healthy)

**CI/CD Pipeline**:
1. Run tests (unit, integration, contract)
2. Build Docker image
3. Push to container registry (Docker Hub, AWS ECR, Google Container Registry)
4. Deploy to staging environment
5. Run E2E tests against staging
6. Deploy to production with zero-downtime rolling update
7. Monitor logs and metrics for errors

### Frontend Deployment

**Target Platform**: Static SPA deployed to CDN/web server

**Build**:
- Run `npm run build` in `apps/web` to generate production bundle with Vite
- Output: `apps/web/dist/` containing HTML, CSS, JS, and assets
- Bundle optimization: code splitting, tree shaking, minification (handled by Vite)

**Hosting Options**:
- **CDN**: AWS CloudFront + S3, Cloudflare Pages, Vercel, Netlify
- **Web Server**: Nginx or Apache serving static files
- **SPA Routing**: Configure server to redirect all routes to `index.html` for client-side routing

**Environment Configuration**:
- Use `VITE_API_BASE_URL` environment variable to point to production API
- Inject env vars at build time (not runtime) using Vite's env system

**CI/CD Pipeline**:
1. Run tests (unit, component, E2E)
2. Build production bundle
3. Upload to S3 or deploy to hosting platform
4. Invalidate CDN cache
5. Verify deployment with smoke tests

### Monitoring & Logging

**Backend**:
- **Logging**: Structured JSON logs using Pino or Winston; aggregate with ELK stack or AWS CloudWatch
- **Metrics**: Prometheus for API latency, request rate, error rate; visualize with Grafana
- **Tracing**: Distributed tracing with Jaeger or AWS X-Ray for request flow tracking
- **Alerting**: Set up alerts for p95 latency > 200ms, error rate > 1%, database connection failures

**Frontend**:
- **Error Tracking**: Sentry or Rollbar for runtime exceptions and React error boundaries
- **Analytics**: Google Analytics or Mixpanel for user behavior tracking
- **Performance**: Lighthouse CI or WebPageTest for performance regression detection
- **Real User Monitoring (RUM)**: Track actual user performance metrics (LCP, FID, CLS)

## Glossary

**ACID**: Atomicity, Consistency, Isolation, Durability - database transaction properties ensuring data integrity

**p95 Latency**: 95th percentile latency - metric indicating that 95% of requests complete within this duration; used to measure performance excluding outliers

**WCAG 2.1 Level AA**: Web Content Accessibility Guidelines level AA compliance - industry standard for web accessibility ensuring usability for people with disabilities (includes color contrast, keyboard navigation, screen reader compatibility)

**RFC 9457**: Internet standard for "Problem Details for HTTP APIs" defining consistent error response format; replaces RFC 7807

**INR Paise**: Smallest unit of Indian currency (1 Rupee = 100 paise); storing prices as integers in paise avoids floating-point precision errors

**Row-Level Locking**: Database concurrency control mechanism where SELECT ... FOR UPDATE locks specific rows to prevent race conditions in concurrent transactions

**MSW (Mock Service Worker)**: API mocking library for testing that intercepts network requests at the service worker level, enabling realistic API testing without actual backend

**OpenAPI-First**: Development approach where API specification is written before implementation, serving as contract and enabling type generation, validation, and documentation

**Monorepo**: Repository structure containing multiple related projects (backend, frontend, shared packages) enabling coordinated changes and shared tooling

**TDD (Test-Driven Development)**: Software development methodology following Red-Green-Refactor cycle: write failing test, implement feature, refactor while keeping tests green
