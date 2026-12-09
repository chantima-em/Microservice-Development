# Week 5 — Project Data Model

**Group & Project Topic:** Team Draft — mini-ecommerce  
**Primary Table:** `products` (`microservices/src/db/schema.ts`)  
**Migration Directory:** `microservices/drizzle/`

---

## Scope and Actors

- **Actors:** Admin / Store operator (manages product catalog), Customer / Web frontend (reads product catalog).
- **Main user flow:** Store operator creates or updates a product (`code`, `name`, `satang`, `available`) -> API validates input and writes to SQLite via Drizzle ORM -> Web/customer reads sorted product list or product detail.
- **In scope:** Product table schema (`products`), SQLite constraints (`PRIMARY KEY`, `NOT NULL`, `UNIQUE`), Drizzle SQL migration generation and verification against fresh SQLite database.
- **Out of scope:** HTTP CRUD routes (Week 6), authentication/sessions (Week 7), orders, cart, and payment.

---

## Business Rules

1. Every product must have a server-assigned primary key `id` (`text`, `NOT NULL`, `PRIMARY KEY`).
2. Product `code` (stored in column `sku`) must be `NOT NULL` and `UNIQUE` across all products.
3. Product `name` and price `satang` (`integer`, in satang) must be `NOT NULL`; `available` defaults to `true`.

## Failure Cases

1. **Duplicate `code` (`sku`):** SQLite `UNIQUE` constraint rejects inserting a second row with an existing `sku`.
2. **Missing required fields (`id`, `sku`, `name`, `satang`):** SQLite `NOT NULL` constraint rejects `NULL` inserts.

---

## Table Definition (`products`)

| Drizzle Field | SQL Column | Type | Constraints | Notes |
|---|---|---|---|---|
| `id` | `id` | `text` | `PRIMARY KEY`, `NOT NULL` | Server-generated product ID |
| `sku` | `sku` | `text` | `NOT NULL`, `UNIQUE` | Mapped to API field `code` |
| `name` | `name` | `text` | `NOT NULL` | Product display name |
| `satang` | `satang` | `integer` | `NOT NULL` | Unit price in satang |
| `available` | `available` | `integer` (boolean) | `NOT NULL`, `DEFAULT 1` | Selling availability (`true`/`false`) |
| `createdAt` | `created_at` | `integer` (timestamp) | `NOT NULL` | Creation timestamp (server default) |
