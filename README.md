# The Digital Coffee Shop

A full-stack TypeScript monorepo for a digital coffee shop application with RESTful API backend and React frontend.

[![OpenAPI](https://img.shields.io/badge/OpenAPI-3.0.3-green.svg)](specs/001-coffee-shop-api/openapi.yaml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18+-61dafb.svg)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3+-38bdf8.svg)](https://tailwindcss.com/)

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup database (PostgreSQL required)
npm run migrate --workspace=@coffee-shop/api
npm run seed --workspace=@coffee-shop/api

# Generate types from OpenAPI spec
npm run generate:types --workspace=@coffee-shop/types

# Start both API and Frontend
npm run dev
```

- **API**: http://localhost:3000
- **Frontend**: http://localhost:5173
- **API Docs**: http://localhost:3000/docs

👉 **Detailed setup**: See [`specs/001-coffee-shop-api/quickstart.md`](specs/001-coffee-shop-api/quickstart.md)

---

## 📁 Monorepo Structure

```
the-digital-coffee-shop/
├── apps/
│   ├── api/                    # Backend API (Fastify + PostgreSQL)
│   │   ├── src/                # API source code
│   │   │   ├── routes/         # API route handlers
│   │   │   ├── services/       # Business logic
│   │   │   ├── models/         # Database models
│   │   │   ├── middleware/     # Request/response middleware
│   │   │   └── db/             # Database connection & migrations
│   │   └── tests/              # API tests (unit, integration, contract)
│   │
│   └── web/                    # Frontend SPA (React + Tailwind CSS)
│       ├── src/                # Frontend source code
│       │   ├── components/     # React components
│       │   ├── services/       # API client layer
│       │   ├── hooks/          # Custom React hooks
│       │   ├── contexts/       # React context providers
│       │   └── utils/          # Helper functions
│       └── tests/              # Frontend tests (component, integration, E2E)
│
├── packages/
│   └── types/                  # Shared TypeScript types
│       └── src/
│           ├── api.ts          # Auto-generated from OpenAPI spec
│           └── index.ts        # Re-exports + custom utilities
│
├── specs/
│   └── 001-coffee-shop-api/    # Feature specification & documentation
│       ├── spec.md             # Feature requirements (source of truth)
│       ├── openapi.yaml        # API contract (source of truth)
│       ├── plan.md             # Implementation plan
│       ├── data-model.md       # Database schema & UI state models
│       ├── research.md         # Technology decisions & type sharing strategy
│       ├── quickstart.md       # Setup guide
│       └── contracts/          # Contract testing documentation
│
├── .specify/
│   └── memory/
│       └── constitution.md     # Project principles & standards
│
├── package.json                # Root package.json (npm workspaces)
├── tsconfig.base.json          # Shared TypeScript config
├── .eslintrc.js                # Shared ESLint config
└── .prettierrc                 # Shared Prettier config
```

---

## 🏗️ Architecture

### Backend (`/apps/api`)

- **Framework**: Fastify 4.x for high-performance HTTP server
- **Database**: PostgreSQL 14+ with row-level locking for inventory management
- **ORM/Query Builder**: Knex.js for migrations and type-safe queries
- **Validation**: JSON Schema validation via Fastify + Ajv
- **Error Handling**: RFC 9457 Problem Details for standardized errors
- **Testing**: Jest + supertest for integration tests, jest-openapi for contract tests

**Key Features**:
- OpenAPI-first design (all endpoints defined in `openapi.yaml` before implementation)
- Atomic stock operations to prevent overselling
- Indian localization (INR paise pricing, Indian phone/PIN formats)
- Anonymous customer model (no user accounts in MVP)

### Frontend (`/apps/web`)

- **Framework**: React 18+ with functional components and hooks
- **Styling**: Tailwind CSS 3+ for utility-first styling
- **Build Tool**: Vite 5.x for fast HMR and optimized builds
- **State Management**: React Context API for cart, custom hooks for server state
- **Form Handling**: React Hook Form + Zod for type-safe validation
- **API Client**: Fetch API with auto-generated TypeScript types
- **Testing**: React Testing Library + MSW for API mocking, Playwright for E2E

**Key Features**:
- Type-safe API integration (shared types from OpenAPI spec)
- Responsive design with Tailwind breakpoints
- Cart persistence in localStorage
- WCAG 2.1 Level AA accessibility compliance
- Error handling aligned with RFC 9457 backend errors

### Shared Types (`/packages/types`)

- **Type Generation**: `openapi-typescript` auto-generates types from OpenAPI spec
- **Single Source of Truth**: OpenAPI spec → TypeScript types → Backend + Frontend
- **CI Enforcement**: Build fails if types don't match OpenAPI spec
- **Benefits**: Zero type drift, compile-time safety, refactoring confidence

**Type Flow**:
```
specs/001-coffee-shop-api/openapi.yaml
    ↓ (openapi-typescript)
packages/types/src/api.ts
    ↓ (import)
apps/api/src/**/*.ts  +  apps/web/src/**/*.tsx
```

---

## 🎯 Key Principles (from Constitution)

1. **OpenAPI-First Design**: All API endpoints defined in OpenAPI spec before implementation
2. **Strict Schema Validation**: Zero tolerance for schema violations (backend and frontend)
3. **TypeScript Type Safety**: Strict mode enabled, no `any` types, shared types across stack
4. **Test-First Development**: TDD mandatory (write tests → approve → verify fail → implement)
5. **React Component Architecture**: Functional components, hooks, single-responsibility principle
6. **Tailwind CSS Standards**: Utility-first styling, no custom CSS files except where justified
7. **Frontend Type Safety**: Auto-generated types from OpenAPI, type-safe API client
8. **Standardized Error Handling**: RFC 9457 Problem Details for all errors

👉 **Full constitution**: See [`.specify/memory/constitution.md`](.specify/memory/constitution.md)

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [Quickstart Guide](specs/001-coffee-shop-api/quickstart.md) | Setup instructions for monorepo |
| [Feature Spec](specs/001-coffee-shop-api/spec.md) | Requirements, user stories, functional requirements |
| [OpenAPI Spec](specs/001-coffee-shop-api/openapi.yaml) | API contract (source of truth) |
| [Data Model](specs/001-coffee-shop-api/data-model.md) | Database schema, UI state models, validation rules |
| [Research](specs/001-coffee-shop-api/research.md) | Technology decisions, type sharing strategy |
| [Implementation Plan](specs/001-coffee-shop-api/plan.md) | Architecture, structure, constitution check |
| [Constitution](./specify/memory/constitution.md) | Project principles and standards |

---

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Backend Tests

```bash
# Unit tests
npm run test:unit --workspace=@coffee-shop/api

# Integration tests (API endpoints)
npm run test:integration --workspace=@coffee-shop/api

# Contract tests (OpenAPI validation)
npm run test:contract --workspace=@coffee-shop/api

# Coverage report
npm run test:coverage --workspace=@coffee-shop/api
```

### Frontend Tests

```bash
# Component tests (React Testing Library)
npm test --workspace=@coffee-shop/web

# E2E tests (Playwright)
npm run test:e2e --workspace=@coffee-shop/web

# Watch mode
npm run test:watch --workspace=@coffee-shop/web
```

---

## 🛠️ Development Workflow

### 1. OpenAPI-First

All changes start with updating the OpenAPI specification:

```bash
# Edit the spec
vim specs/001-coffee-shop-api/openapi.yaml

# Validate the spec
npm run validate:openapi

# Regenerate types
npm run generate:types --workspace=@coffee-shop/types
```

### 2. Test-First (TDD)

Write tests before implementation:

```bash
# Write contract test
vim apps/api/tests/contract/menu.contract.test.ts

# Write unit test
vim apps/api/tests/unit/MenuService.test.ts

# Verify tests fail (Red)
npm test --workspace=@coffee-shop/api

# Implement feature
vim apps/api/src/services/MenuService.ts

# Verify tests pass (Green)
npm test --workspace=@coffee-shop/api

# Refactor
# ...
```

### 3. Frontend Development

Develop UI with type safety:

```bash
# Types are already generated from OpenAPI
# Import and use in components

# Write component test
vim apps/web/tests/components/Menu.test.tsx

# Verify test fails
npm test --workspace=@coffee-shop/web

# Implement component
vim apps/web/src/components/Menu/MenuList.tsx

# Verify test passes
npm test --workspace=@coffee-shop/web
```

### 4. Pre-Commit Checks

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Format
npm run format

# All tests
npm test
```

---

## 🚢 Deployment

### Build Production Bundles

```bash
# Build all workspaces
npm run build

# Result:
# - apps/api/dist/      → Backend compiled JavaScript
# - apps/web/dist/      → Frontend static assets (HTML, JS, CSS)
# - packages/types/dist → Compiled type definitions
```

### Deploy Backend

```bash
# Navigate to API
cd apps/api

# Set production environment variables
export NODE_ENV=production
export DATABASE_URL=<production-db-url>
export PORT=3000

# Start server
npm start
```

### Deploy Frontend

```bash
# Deploy apps/web/dist/ to:
# - Static hosting (Vercel, Netlify, AWS S3 + CloudFront)
# - CDN
# - Nginx/Apache web server

# Set VITE_API_BASE_URL to production API URL
```

---

## 🤝 Contributing

1. Read the [Constitution](.specify/memory/constitution.md) to understand project principles
2. Review the [Feature Spec](specs/001-coffee-shop-api/spec.md) for requirements
3. Follow the [Quickstart Guide](specs/001-coffee-shop-api/quickstart.md) to set up locally
4. Use TDD workflow: write tests → implement → verify
5. Ensure all tests pass and linting succeeds before committing

---

## 📄 License

[Add license information here]

---

## 🙋 Support

- **Documentation**: See `specs/001-coffee-shop-api/`
- **API Docs**: http://localhost:3000/docs (when running locally)
- **Issues**: [Create an issue](https://github.com/your-repo/issues)

---

**Built with ❤️ using TypeScript, Fastify, React, and Tailwind CSS**
