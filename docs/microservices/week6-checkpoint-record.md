# Week 6 — Checkpoint Record

**Date:** 2026-12-10  
**Status:** Completed (Action 1–3 verified on `microservices/`)

---

## Architecture Summary

1. **Request Validation vs Database Constraint**
   - **Route boundary ([microservices/src/product.ts](../../microservices/src/product.ts)):** TypeBox `t` schemas enforce types (`code: string`, `name: string`, `satang: integer`, `available: boolean`) and `.onError` maps Elysia `VALIDATION` errors to `422 VALIDATION_ERROR`. Handlers also reject empty/whitespace-only `code` or `name` after `.trim()` and `satang < 0` with `422`.
   - **Database boundary ([microservices/src/db/schema.ts](../../microservices/src/db/schema.ts)):** SQLite enforces `PRIMARY KEY` (`id`), `NOT NULL`, and `UNIQUE` (`sku`), caught in the data access layer to return `409 CODE_ALREADY_EXISTS` or roll back transactions.

2. **Route vs Data Access Separation**
   - HTTP routing, status mapping, and TypeBox boundary schemas live in [microservices/src/product.ts](../../microservices/src/product.ts) and [microservices/src/app.ts](../../microservices/src/app.ts).
   - Drizzle queries and transactions live in [microservices/src/products.ts](../../microservices/src/products.ts).

3. **Transaction & Rollback**
   - `createProductsInTransaction` wraps multi-row inserts in `db.transaction(...)`; any `UNIQUE` failure rolls back prior inserts in the same batch.

---

## Verification Evidence

- Action 1: [week6-crud-plan.md](week6-crud-plan.md), [product.v1.md](../contracts/product.v1.md) (`PROPOSED`)
- Action 2: [week6-action2-evidence.md](week6-action2-evidence.md)
- Action 3: [week6-action3-test-results.md](week6-action3-test-results.md) (`19 pass, 0 fail`), [week6-action3-smoke-test.md](week6-action3-smoke-test.md) (`200` on `/health` and `/api/v1/Product`)
