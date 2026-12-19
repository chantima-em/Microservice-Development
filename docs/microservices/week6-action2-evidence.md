# Week 6 — Action 2 Evidence (CRUD API & Data Access)

**Date:** 2026-12-10  
**Scope:** `microservices/` and `docs/` (`Product` API v1)

---

## Architecture & Request Flow

`HTTP request -> microservices/src/app.ts -> microservices/src/product.ts (TypeBox validation & HTTP status mapping) -> microservices/src/products.ts (Drizzle data access layer) -> SQLite (products table)`

### Changed Files
- [microservices/src/db/schema.ts](../../microservices/src/db/schema.ts) — `products` table (`id`, `sku`, `name`, `satang`, `available`, `createdAt`)
- [microservices/drizzle/0001_equal_squirrel_girl.sql](../../microservices/drizzle/0001_equal_squirrel_girl.sql) — migration renaming `price_cents` to `satang` and adding `available`
- [microservices/src/db/seed.ts](../../microservices/src/db/seed.ts) — updated seed fields (`satang`, `available`)
- [microservices/src/products.ts](../../microservices/src/products.ts) — data access layer (`listProducts`, `getProductById`, `createProduct`, `updateProduct`, `deleteProduct`, `createProductsInTransaction`)
- [microservices/src/product.ts](../../microservices/src/product.ts) — Elysia `/api/v1/Product` CRUD routes with TypeBox `t` input/output schemas
- [microservices/src/app.ts](../../microservices/src/app.ts) — preserves `GET /health` and mounts `productRoutes` (along with `authDemoRoutes`)
- [microservices/test/product.test.ts](../../microservices/test/product.test.ts) — integration tests for all CRUD endpoints and error boundaries

---

## Test-First (Red -> Green) Sequence

### 1. Red Phase (before implementing `products.ts` / `product.ts` / `app.ts` routes)
- Command: `DATABASE_PATH=./data/week6-check.sqlite bun test test/product.test.ts` (from `microservices/`)
- Result: **0 pass, 16 fail** (all `/api/v1/Product` requests returned `404` against starter `app.ts` that only exposed `/health`).

### 2. Green Phase (after implementing data access layer and CRUD routes)
- Command: `DATABASE_PATH=./data/week6-check.sqlite bun run check` (from `microservices/`)
- Result:
  - `eslint .`: passed (`0` errors)
  - `tsc --noEmit`: passed (`0` errors)
  - `bun test`: **17 pass, 0 fail** (16 `Product API v1` tests + 1 `health route` test)
