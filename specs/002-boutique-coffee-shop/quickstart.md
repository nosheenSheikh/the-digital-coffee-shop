# Quickstart: Premium Boutique Coffee Shop Web App

**Feature**: 002-boutique-coffee-shop  
**Date**: 2026-03-03  
**Prerequisites**: Node.js 18+, PostgreSQL 14+, Git

## Overview

This guide walks through setting up and running the boutique coffee shop web application from a fresh clone. The application is a monorepo with two apps: `/apps/api` (backend, from 001-coffee-shop-api) and `/apps/web` (frontend, this feature).

**Estimated Setup Time**: 10-15 minutes

---

## Prerequisites

### Required Software

| Software | Version | Purpose | Installation |
|----------|---------|---------|--------------|
| Node.js  | 18.0+   | Runtime | https://nodejs.org/ |
| npm      | 9.0+    | Package manager | Comes with Node.js |
| PostgreSQL | 14.0+ | Database | https://www.postgresql.org/ |
| Git      | 2.30+   | Version control | https://git-scm.com/ |

**Verify Installation**:
```bash
node --version     # Should show v18.x.x or higher
npm --version      # Should show 9.x.x or higher
psql --version     # Should show 14.x or higher
git --version      # Should show 2.30.x or higher
```

---

## Initial Setup

### 1. Clone Repository

```bash
git clone <repository-url> the-digital-coffee-shop
cd the-digital-coffee-shop
```

### 2. Install Dependencies (Monorepo)

```bash
# Install all workspace dependencies
npm install

# This installs dependencies for:
# - Root workspace
# - apps/api
# - apps/web
# - packages/types
```

**Expected Output**: `added ~1500 packages` (includes React, Fastify, TypeScript, testing libraries)

---

### 3. Database Setup

#### Option A: PostgreSQL on Host Machine

```bash
# Start PostgreSQL service (if not already running)
# macOS: brew services start postgresql
# Ubuntu: sudo systemctl start postgresql
# Windows: Start PostgreSQL service from Services app

# Create databases
createdb -U <your-username> coffee_shop_dev
createdb -U <your-username> coffee_shop_test

# Verify databases created
psql -U <your-username> -l | grep coffee_shop
```

#### Option B: PostgreSQL in Docker (Recommended)

```bash
# Run PostgreSQL container
docker run --name coffee-shop-postgres \
  -e POSTGRES_USER=coffee_user \
  -e POSTGRES_PASSWORD=dev_password \
  -e POSTGRES_DB=coffee_shop_dev \
  -p 5432:5432 \
  -d postgres:14

# Verify container running
docker ps | grep coffee-shop-postgres
```

---

### 4. Configure Environment Variables

#### Backend API (apps/api/.env)

```bash
cd apps/api
cp .env.example .env
```

Edit `.env`:
```env
# Database
DATABASE_URL=postgresql://coffee_user:dev_password@localhost:5432/coffee_shop_dev

# Server
PORT=3000
NODE_ENV=development

# CORS (allow frontend origin)
ALLOWED_ORIGINS=http://localhost:5173
```

#### Frontend Web (apps/web/.env)

```bash
cd apps/web
cp .env.example .env
```

Edit `.env`:
```env
# API Base URL
VITE_API_BASE_URL=http://localhost:3000

# Environment
NODE_ENV=development
```

---

### 5. Run Database Migrations

```bash
cd apps/api

# Run migrations to create tables
npm run migrate

# Seed database with sample menu items
npm run seed
```

**Expected Output**:
```
Batch 1 run: 4 migrations
✓ 001_create_menu_items.ts
✓ 002_create_size_variants.ts
✓ 003_create_orders.ts
✓ 004_create_order_line_items.ts

Seeding complete: 20 menu items, 40 size variants
```

---

### 6. Generate TypeScript Types from OpenAPI

```bash
# From repository root
npm run generate:types

# This runs: openapi-typescript api-specs/openapi.yaml -o packages/types/src/api.ts
```

**Expected Output**: `✓ Generated packages/types/src/api.ts`

**What This Does**:
- Reads `/api-specs/openapi.yaml`
- Generates TypeScript types for all API endpoints
- Outputs to `/packages/types/src/api.ts`
- Frontend and backend can now share types

---

## Running the Application

### Option 1: Run Both Apps Simultaneously (Recommended)

```bash
# From repository root
npm run dev

# This starts:
# - Backend API on http://localhost:3000
# - Frontend web on http://localhost:5173
```

**Expected Output**:
```
> api@1.0.0 dev
> Server listening at http://localhost:3000

> web@1.0.0 dev
> VITE v5.0.0  ready in 250 ms
> Local: http://localhost:5173
```

### Option 2: Run Apps Individually

#### Terminal 1: Backend API

```bash
cd apps/api
npm run dev

# API runs at http://localhost:3000
# OpenAPI docs at http://localhost:3000/documentation
```

#### Terminal 2: Frontend Web

```bash
cd apps/web
npm run dev

# Web app runs at http://localhost:5173
# Vite HMR enabled for fast development
```

---

## Verify Setup

### 1. Test Backend API

```bash
# Get menu items
curl http://localhost:3000/menu

# Expected: JSON array of menu items
```

**Browser**: Visit http://localhost:3000/documentation for Swagger UI

### 2. Test Frontend App

**Browser**: Visit http://localhost:5173

**Expected**:
- ✓ Menu items displayed in grid layout
- ✓ Blush pink and sage green brand colors visible
- ✓ Product images loaded (or placeholders if images not available)
- ✓ Filter by category works
- ✓ Search box functional
- ✓ Add to cart shows toast notification
- ✓ Cart button in header shows item count
- ✓ Cart sidebar opens on click

---

## Development Workflow

### File Watching

Both apps use file watchers for fast development:
- **Backend**: Fastify restarts on file changes (under 1s)
- **Frontend**: Vite HMR updates browser without refresh (<200ms)

### Type Generation

Types auto-regenerate when OpenAPI spec changes:

```bash
# Manually regenerate types
npm run generate:types

# Or set up file watcher (optional)
npm run generate:types:watch
```

### Database Migrations

```bash
cd apps/api

# Create new migration
npm run migrate:make migration_name

# Run pending migrations
npm run migrate

# Rollback last migration
npm run migrate:rollback
```

### Testing

```bash
# Run all tests (backend + frontend)
npm test

# Backend tests only
cd apps/api && npm test

# Frontend tests only
cd apps/web && npm test

# Watch mode (re-run on file changes)
npm test -- --watch
```

---

## Common Issues & Solutions

### Issue: Port 3000 Already in Use

**Symptom**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or change port in apps/api/.env
PORT=3001
```

---

### Issue: Database Connection Failed

**Symptom**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution**:
```bash
# Check PostgreSQL is running
# macOS: brew services list
# Ubuntu: sudo systemctl status postgresql
# Docker: docker ps | grep postgres

# Verify DATABASE_URL in apps/api/.env matches your setup
# Check user, password, host, port, database name
```

---

### Issue: CORS Error in Browser

**Symptom**: `Access to fetch at 'http://localhost:3000/menu' blocked by CORS policy`

**Solution**:
```bash
# Verify ALLOWED_ORIGINS in apps/api/.env includes frontend URL
ALLOWED_ORIGINS=http://localhost:5173

# Restart backend API after changing .env
```

---

### Issue: Types Not Found

**Symptom**: `Cannot find module '@/types/api'` in frontend

**Solution**:
```bash
# Regenerate types from OpenAPI spec
npm run generate:types

# Verify packages/types/src/api.ts exists
ls -l packages/types/src/api.ts

# Rebuild types package
cd packages/types && npm run build
```

---

### Issue: Images Not Loading

**Symptom**: Placeholder images shown for all menu items

**Solution**:
- Check `product_image_url` in database seed data
- Verify image URLs are accessible
- Check browser console for 404 errors
- Use relative paths in seed data: `/images/menu/cappuccino.png`
- Place images in `apps/web/public/images/menu/`

---

## Project Structure Reference

```
the-digital-coffee-shop/
├── apps/
│   ├── api/              # Backend API (Fastify + PostgreSQL)
│   │   ├── src/
│   │   ├── .env          # ← Configure this
│   │   └── package.json
│   └── web/              # Frontend app (React + Vite)
│       ├── src/
│       ├── .env          # ← Configure this
│       └── package.json
├── packages/
│   └── types/            # Shared TypeScript types
│       └── src/
│           └── api.ts    # ← Auto-generated from OpenAPI
├── api-specs/
│   └── openapi.yaml      # API contract (single source of truth)
├── specs/
│   └── 002-boutique-coffee-shop/
│       ├── spec.md       # Feature specification
│       ├── plan.md       # This file's companion
│       ├── research.md   # Technology research
│       ├── data-model.md # Data structures
│       └── contracts/    # Component contracts
└── package.json          # Root workspace config
```

---

## Available Scripts

### Root Workspace

| Script | Description |
|--------|-------------|
| `npm run dev` | Start backend + frontend concurrently |
| `npm test` | Run all tests (backend + frontend) |
| `npm run lint` | Lint all workspaces |
| `npm run generate:types` | Generate types from OpenAPI spec |
| `npm run build` | Build all apps for production |

### Backend (apps/api)

| Script | Description |
|--------|-------------|
| `npm run dev` | Start API in dev mode (watch + reload) |
| `npm test` | Run all API tests (contract + integration) |
| `npm run migrate` | Run database migrations |
| `npm run migrate:rollback` | Rollback last migration |
| `npm run seed` | Seed database with sample data |
| `npm run build` | Build for production |
| `npm start` | Start production server |

### Frontend (apps/web)

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm test` | Run frontend tests (RTL + Jest) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Lint TypeScript + React files |

---

## Next Steps

### For Development

1. **Read Specification**: Review `specs/002-boutique-coffee-shop/spec.md` for user stories and requirements
2. **Component Contracts**: Check `specs/002-boutique-coffee-shop/contracts/README.md` for component interfaces
3. **Data Model**: Understand entities in `specs/002-boutique-coffee-shop/data-model.md`
4. **Run Tests**: Execute `npm test` to verify all tests pass
5. **Start Building**: Begin with US1 (Browse Menu) component implementation

### For Production Deployment

1. **Environment Variables**: Create production `.env` files with real database credentials
2. **Build Apps**: Run `npm run build` to create optimized production bundles
3. **Database**: Run migrations on production database
4. **Deploy API**: Deploy `apps/api/dist` to server (PM2, Docker, Heroku, etc.)
5. **Deploy Web**: Deploy `apps/web/dist` to static host (Vercel, Netlify, Cloudflare Pages)
6. **Update CORS**: Add production frontend URL to API `ALLOWED_ORIGINS`

---

## Troubleshooting Resources

- **Backend Issues**: Check `apps/api/README.md`
- **Frontend Issues**: Check `apps/web/README.md`
- **Constitution**: See `.specify/memory/constitution.md` for coding standards
- **API Docs**: http://localhost:3000/documentation (when API running)

---

## Development Tips

### Hot Reload

- Frontend: Vite HMR updates instantly (~100ms)
- Backend: Fastify restarts on file save (~1s)
- Types: Regenerate manually or set up watcher

### Debugging

- **Backend**: Use VS Code debugger with launch config
- **Frontend**: React DevTools + Chrome DevTools
- **Network**: Check Network tab for API call details

### Performance

- **Lighthouse**: Run audit in Chrome DevTools (target >90 score)
- **Bundle Size**: Check `apps/web/dist` after build (target <500KB initial JS)
- **API Response Time**: Monitor with `time curl http://localhost:3000/menu`

---

## Success Checklist

Before considering setup complete, verify:

- [ ] Backend API running on http://localhost:3000
- [ ] Frontend web app running on http://localhost:5173
- [ ] Menu items visible in browser (20+ items from seed data)
- [ ] Add to cart shows toast notification
- [ ] Cart opens and displays items
- [ ] Filter and search work
- [ ] All tests pass (`npm test` in both apps)
- [ ] No console errors in browser
- [ ] No TypeScript errors (`npm run lint`)

**Setup Complete!** 🎉 You're ready to start developing.

For implementation guidance, proceed to task breakdown with `/speckit.tasks` command.

