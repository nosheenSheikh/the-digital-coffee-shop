<!--
SYNC IMPACT REPORT
==================
Version Change: 1.0.0 → 2.0.0
Type: MAJOR (Added frontend principles for React + Tailwind CSS)

Modified Principles:
- Updated Technology Stack Requirements to include Frontend (React, Tailwind CSS, Vite)
- Added Monorepo section to Technology Stack Requirements

Added Sections:
- Principle VIII: React Component Architecture (NON-NEGOTIABLE)
- Principle IX: Tailwind CSS Styling Standards (NON-NEGOTIABLE)
- Principle X: Frontend Type Safety & API Integration (NON-NEGOTIABLE)
- Principle XI: Frontend Testing Standards

Removed Sections:
- None

Template Consistency Status:
- ✅ plan-template.md: Reviewed - Constitution Check gates updated for frontend
- ✅ spec-template.md: Reviewed - User stories now include frontend user flows
- ✅ tasks-template.md: Reviewed - Task categories support frontend component development
- ✅ Command prompts: Frontend principles align with monorepo structure
****
Follow-up TODOs:
- Update plan.md to reflect monorepo structure with /apps/api and /apps/web
- Update research.md with type sharing strategy (openapi-typescript for shared types)
- Update quickstart.md with monorepo setup and npm run dev command for both apps
==================
-->

# The Digital Coffee Shop API Constitution

## Core Principles

### I. OpenAPI-First Design (NON-NEGOTIABLE)

Every API endpoint MUST be defined in OpenAPI 3.0 specification before implementation begins.

- OpenAPI specification is the single source of truth for API contracts
- Specifications MUST be validated using standard OpenAPI 3.0 validators before implementation
- No endpoint implementation without prior OpenAPI definition and approval
- Specification files MUST live in `/api-specs/` directory and follow semantic versioning
- All request/response schemas MUST be defined using JSON Schema within OpenAPI spec

**Rationale**: OpenAPI-first ensures contract clarity, enables automated validation, facilitates client SDK generation, and prevents implementation drift from intended API design.

### II. Strict Schema Validation

All API inputs and outputs MUST be validated against their OpenAPI schema definitions with ZERO tolerance for schema violations.

- Request validation MUST reject invalid inputs with HTTP 400 and detailed error messages
- Response validation MUST be enforced in development and test environments
- Schema validation MUST cover: data types, required fields, format constraints, enum values, pattern matching, min/max constraints
- Custom validators MUST be used for business rules not expressible in JSON Schema
- Validation errors MUST follow RFC 7807 Problem Details format

**Rationale**: Strict validation prevents data corruption, improves API reliability, provides clear error feedback, and ensures type safety at API boundaries.

### III. TypeScript Type Safety (NON-NEGOTIABLE)

All TypeScript code MUST use strict mode with zero tolerance for `any` types except where explicitly justified and documented.

- `tsconfig.json` MUST enable: `strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `strictFunctionTypes: true`
- TypeScript types MUST be auto-generated from OpenAPI schemas using tools like `openapi-typescript`
- All function signatures MUST have explicit return types
- Use of `any` type requires inline comment justification and approval during code review
- Type guards MUST be used for runtime type checking where TypeScript inference is insufficient

**Rationale**: Strong typing catches bugs at compile time, improves code maintainability, enables better IDE support, and ensures implementation matches OpenAPI contracts.

### IV. Test-First Development (NON-NEGOTIABLE)

TDD methodology is mandatory: Write tests → Get user/stakeholder approval → Verify tests fail → Then implement.

- Follow Red-Green-Refactor cycle strictly
- Unit tests MUST be written before implementation code
- Contract tests MUST validate request/response against OpenAPI spec
- Integration tests MUST verify end-to-end API flows
- All test suites MUST pass before code review or merge
- Test coverage MUST be measured and reported; target: >80% for critical paths

**Rationale**: TDD ensures requirements are testable, reduces defects, provides living documentation, and enables confident refactoring.

### V. API Contract Testing

Every API endpoint MUST have contract tests that validate requests and responses against the OpenAPI specification.

- Use contract testing tools (e.g., `jest-openapi`, `openapi-validator-middleware`) to automate validation
- Contract tests MUST run in CI/CD pipeline before deployment
- Contract test failures MUST block deployment
- Both success and error scenarios MUST be contract-tested
- Breaking contract changes MUST trigger major version increment

**Rationale**: Contract testing ensures implementation fidelity to specification, prevents regression, and maintains API reliability for consumers.

### VI. API Versioning & Breaking Changes

All APIs MUST follow semantic versioning (MAJOR.MINOR.PATCH) with clear guidelines for breaking changes.

- MAJOR version increment required for: removing endpoints, removing required fields, changing field types, changing response status codes
- MINOR version increment for: adding new optional fields, adding new endpoints, expanding enum values
- PATCH version increment for: bug fixes, documentation updates, internal refactoring
- Breaking changes MUST be deprecated first with sunset date (minimum 6 months notice)
- Multiple major versions MAY be supported concurrently during transition periods
- Version MUST be specified in URL path (`/v1/...`) not headers

**Rationale**: Clear versioning prevents breaking client integrations, provides predictable evolution path, and allows graceful migration strategies.

### VII. Standardized Error Handling

All API errors MUST follow RFC 9457 (formerly RFC 7807) Problem Details for HTTP APIs standard with consistent structure and meaningful messages.

- Error responses MUST use RFC 9457 format: `type`, `title`, `status`, `detail`, `instance`
- HTTP status codes MUST follow semantic meaning: 4xx for client errors, 5xx for server errors
- Validation errors (400) MUST include field-level error details
- Error messages MUST NOT leak sensitive information or internal implementation details
- All errors MUST be logged with correlation IDs for traceability
- Custom error types MUST be documented in OpenAPI using examples

**Rationale**: Standardized errors improve client developer experience, enable better error handling, facilitate debugging, and maintain security.

### VIII. React Component Architecture (NON-NEGOTIABLE)

All frontend components MUST follow React best practices with functional components, hooks, and proper state management.

- MUST use functional components with TypeScript; class components are FORBIDDEN
- Component props MUST have explicit TypeScript interfaces
- State management MUST use React hooks (useState, useReducer) for local state
- Global state MUST use Context API or approved state management library (e.g., Zustand, Jotai)
- Components MUST be modular, single-responsibility, and reusable
- Side effects MUST be contained in useEffect with proper dependency arrays
- Component file structure: `ComponentName.tsx` (component), `ComponentName.test.tsx` (tests), `index.ts` (barrel export)
- Avoid prop drilling beyond 2 levels; use composition or context instead

**Rationale**: Functional components with hooks provide better performance, simpler code, and better TypeScript integration. Clear architecture improves maintainability and testability.

### IX. Tailwind CSS Styling Standards (NON-NEGOTIABLE)

All styling MUST use Tailwind CSS utility classes with zero tolerance for inline styles or CSS files except where explicitly justified.

- MUST use Tailwind utility classes for all styling; avoid custom CSS files
- Use `@apply` directive ONLY for frequently repeated complex patterns
- Component variants MUST use Tailwind's `clsx` or `classnames` for conditional classes
- Responsive design MUST use Tailwind breakpoints (sm:, md:, lg:, xl:, 2xl:)
- Custom colors, spacing, and typography MUST be defined in `tailwind.config.js`
- Design tokens (colors, spacing, fonts) MUST align with the Coffee Shop brand
- Use Tailwind plugins for complex UI patterns (e.g., forms, typography)
- Avoid magic numbers; use Tailwind scale values (e.g., `p-4` not `p-[17px]`)

**Rationale**: Tailwind's utility-first approach reduces CSS bundle size, improves consistency, speeds up development, and prevents style conflicts.

### X. Frontend Type Safety & API Integration (NON-NEGOTIABLE)

Frontend MUST consume backend TypeScript types to ensure end-to-end type safety across the full stack.

- TypeScript types for API requests/responses MUST be auto-generated from OpenAPI spec
- Use `openapi-typescript` to generate frontend types from `openapi.yaml`
- API client MUST be type-safe (use generated types for all API calls)
- No manual type duplication between backend and frontend
- Form validation schemas MUST align with backend validation rules
- State interfaces MUST be strongly typed with no `any` types
- API error responses MUST be typed according to RFC 7807 Problem Details schema

**Rationale**: Shared types prevent runtime errors from API changes, improve developer experience, catch integration bugs at compile time, and maintain contract consistency.

### XI. Frontend Testing Standards

All React components MUST have comprehensive tests covering rendering, user interactions, and API integration.

- Unit tests MUST use React Testing Library (no Enzyme)
- Test user behavior, not implementation details (query by role/label, not class names)
- All components MUST have tests for: default rendering, props variants, user interactions, error states, loading states
- Integration tests MUST mock API calls using MSW (Mock Service Worker)
- Accessibility tests MUST verify ARIA attributes and keyboard navigation
- E2E tests SHOULD use Playwright or Cypress for critical user flows
- Test coverage target: >80% for components, 100% for utility functions

**Rationale**: Testing Library encourages accessible, user-centric testing. MSW provides realistic API mocking. Comprehensive tests ensure UI reliability.

## Technical Standards

### Technology Stack Requirements

#### Backend (API)
- **Language**: TypeScript 5.0+ with strict mode enabled
- **API Framework**: Fastify (preferred) or Express.js with OpenAPI middleware
- **Validation**: `ajv` for JSON Schema validation, `openapi-validator-middleware` for request/response validation
- **Testing**: Jest for unit/integration tests, `supertest` for API testing, contract testing tools
- **Documentation**: Automatically generated from OpenAPI specs using tools like Swagger UI or Redoc
- **Linting**: ESLint with strict TypeScript rules, Prettier for code formatting
- **OpenAPI Tools**: `openapi-typescript` for type generation, `@apidevtools/swagger-parser` for spec validation

#### Frontend (Web)
- **Language**: TypeScript 5.0+ with strict mode enabled
- **Framework**: React 18+ with functional components and hooks
- **Styling**: Tailwind CSS 3+ for utility-first styling
- **Build Tool**: Vite (preferred) or Create React App for fast development and optimized builds
- **State Management**: React Context API for global state, Zustand or Jotai for complex state (optional)
- **API Client**: `fetch` or `axios` with auto-generated TypeScript types from OpenAPI spec
- **Form Handling**: React Hook Form with validation (aligned with backend rules)
- **Testing**: React Testing Library, Jest, MSW (Mock Service Worker) for API mocking
- **E2E Testing**: Playwright or Cypress for critical user flows
- **Linting**: ESLint with React and TypeScript rules, Prettier for code formatting
- **Accessibility**: WCAG 2.1 Level AA compliance, `eslint-plugin-jsx-a11y` for linting

#### Monorepo
- **Structure**: Monorepo with `/apps/api` (backend) and `/apps/web` (frontend)
- **Package Manager**: npm workspaces or pnpm workspaces for dependency management
- **Shared Packages**: `/packages/types` for shared TypeScript types (auto-generated from OpenAPI)
- **Build Orchestration**: Turborepo (optional) for parallel builds and caching

### Code Quality Standards

- All code MUST pass linting with zero errors and zero warnings
- Cyclomatic complexity MUST NOT exceed 10 for any function
- Function length MUST NOT exceed 50 lines (excluding comments)
- API route handlers MUST be thin; business logic belongs in service layer
- Database queries MUST use parameterized statements (no string concatenation)
- Secrets MUST NEVER be committed to repository; use environment variables

### Documentation Requirements

- Every API endpoint MUST have comprehensive OpenAPI documentation including: description, parameters, request body schema, response schemas for all status codes, examples
- README MUST include: setup instructions, environment variable configuration, API documentation link, testing guide
- All public functions MUST have JSDoc comments with parameter and return type documentation
- Breaking changes MUST be documented in CHANGELOG.md following Keep a Changelog format

## Quality Gates

All features MUST pass these gates before merging to main branch:

### Pre-Implementation Gates
- [ ] OpenAPI specification written and validated
- [ ] Specification reviewed and approved
- [ ] TypeScript types generated from OpenAPI spec
- [ ] Test cases written and reviewed (including contract tests)
- [ ] Tests fail as expected (Red phase of TDD)

### Pre-Merge Gates
- [ ] All tests pass (unit, integration, contract)
- [ ] Test coverage meets minimum threshold (>80% for new code)
- [ ] Linting passes with zero errors/warnings
- [ ] TypeScript compiles with no errors
- [ ] OpenAPI spec and implementation are in sync
- [ ] API responses validated against OpenAPI schema in tests
- [ ] Code review approved by at least one team member
- [ ] Documentation updated (README, CHANGELOG, inline comments)
- [ ] No security vulnerabilities detected by dependency scanning
- [ ] Breaking changes identified and version incremented appropriately

### Deployment Gates
- [ ] All integration tests pass in staging environment
- [ ] Contract tests validate against deployed API
- [ ] API documentation published and accessible
- [ ] Monitoring and logging verified functional
- [ ] Rollback plan documented

## Governance

This Constitution represents the non-negotiable foundation of The Digital Coffee Shop API project.

### Amendment Process

- Constitution amendments require: (1) written proposal with justification, (2) team review and approval, (3) documentation of impact on existing code, (4) migration plan for existing features
- Version numbering for this document follows: MAJOR for principle changes, MINOR for new principles/sections, PATCH for clarifications
- All amendments MUST update the Sync Impact Report at the top of this document

### Compliance Enforcement

- All pull requests MUST verify compliance with constitutional principles
- Code reviews MUST explicitly check for: OpenAPI-first adherence, strict validation implementation, TypeScript type safety, test-first evidence, contract test coverage
- Exceptions to principles require: explicit justification in PR description, approval from technical lead, documentation in code comments
- Quarterly constitution compliance audits MUST be conducted

### Living Documentation

- This constitution is a living document reflecting project evolution
- Team members may propose amendments at any time through the amendment process
- Constitution SHOULD be reviewed after each major project milestone
- For runtime development guidance and command usage, refer to project README and `.github/prompts/` files

**Version**: 2.0.0 | **Ratified**: 2026-02-25 | **Last Amended**: 2026-03-02
