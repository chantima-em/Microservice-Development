# Week 6 — Action 3 Test Results (CRUD + Transaction Rollback)

**Date:** 2026-12-10  
**Isolated Test Database:** `microservices/data/week6-check.sqlite` (not tracked in Git)

---

## Commands Executed (from `microservices/`)

1. Apply migrations to dedicated test database:
   ```sh
   DATABASE_PATH=./data/week6-check.sqlite bun run db:migrate
   ```
   - Output: `Database migrations applied.`

2. Run full check gate (lint, typecheck, unit/integration + rollback tests):
   ```sh
   DATABASE_PATH=./data/week6-check.sqlite bun run check
   ```
   - `eslint .`: passed
   - `tsc --noEmit`: passed
   - `bun test`: **19 pass, 0 fail, 121 expect() calls** across 2 files:
     - `test/product.test.ts`: 18 pass (CRUD list sorting `B02, A01 -> A01, B02`, create/read `201`/`200`, missing id `404 NOT_FOUND`, duplicate code `409 CODE_ALREADY_EXISTS`, empty/whitespace `code`/`name` & negative/missing `satang` `422`, update `200`/`404`/`409`/`422`, delete `200`/`404`, and transaction rollback test)
     - `test/health.test.ts`: 1 pass (`GET /health` -> `200 { status: "ok" }`)

---

## Transaction Rollback Verification

- Precondition: Product with `code: "A01"` exists.
- Action: `createProductsInTransaction` inserts `"TX-ROLLBACK-01"` first, then attempts to insert `"A01"` second inside `db.transaction(...)`.
- Observed result: SQLite `UNIQUE` constraint on `products.sku` fails and rolls back the transaction; `listProducts()` returns only `["A01"]` and `"TX-ROLLBACK-01"` is not persisted.
