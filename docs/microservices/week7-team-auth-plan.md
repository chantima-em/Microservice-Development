# Week 7 — Team Authentication & Authorization Plan

**Group & Project Topic:** `beryl` / Team Draft — `mini-ecommerce`  
**Status:** `PROPOSED` (planning draft for team integration in Week 8)  
**Related Docs:** [week6-crud-plan.md](week6-crud-plan.md), [product.v1.md](../contracts/product.v1.md), [week7-auth-plan.md](week7-auth-plan.md)

---

## 1. Roles & Principal

| Role | Description | Server-derived `currentUser` example |
|---|---|---|
| `buyer` | Logged-in customer browsing catalog and managing their own orders | `{ id: "buyer-01", role: "buyer" }` |
| `admin` | Store administrator managing product catalog and reviewing audit/orders | `{ id: "admin-01", role: "admin" }` |

- `currentUser` is derived strictly on the server via Elysia `.derive()` from the `session` cookie mapped against the server-side session store.
- Never trust `role`, `userId`, or `ownerId` supplied by a client in `body`, `query`, or `params`.

---

## 2. Protected Routes, Roles & Ownership Check

| Method & Path | Unauthenticated / Unknown Session | `buyer` | `admin` | Ownership Rule |
|---|---|---|---|---|
| `GET /api/v1/Product` | `200` (public catalog read) or `401` if gated | `200` | `200` | N/A (public catalog) |
| `GET /api/v1/Product/:id` | `200` / `404` | `200` / `404` | `200` / `404` | N/A |
| `POST /api/v1/Product` | `401 UNAUTHENTICATED` | `403 FORBIDDEN` | `201` (or `409`/`422`) | Admin role required |
| `PUT /api/v1/Product/:id` | `401 UNAUTHENTICATED` | `403 FORBIDDEN` | `200` (or `404`/`409`/`422`) | Admin role required |
| `DELETE /api/v1/Product/:id` | `401 UNAUTHENTICATED` | `403 FORBIDDEN` | `200` (or `404`) | Admin role required |
| `GET /api/v1/orders/:id` *(Week 8)* | `401 UNAUTHENTICATED` | `200` if `order.userId === currentUser.id`, else `403 FORBIDDEN` | `200` | Ownership check: `buyer` may only access their own order |

---

## 3. Session Lifecycle

1. **Login (Week 8):** Verify credentials on the server, generate an unpredictable session ID, store `{ id, role }` in server-side session storage, and set cookie attributes:
   - `HttpOnly: true` (blocks `document.cookie` access from JavaScript)
   - `SameSite: "lax"`
   - `Path: "/"`
   - `Secure: true` (when served over HTTPS)
2. **Per-request resolution (`derive()`):** Read the session cookie, look up the session ID on the server, and attach `currentUser` (`User | null`) to the request context before route handlers run (after boundary validation).
3. **Authorization & ownership check:** In protected route handlers, return `401 UNAUTHENTICATED` if `!currentUser`, and `403 FORBIDDEN` if the user's `role` or resource ownership does not permit the action.
4. **Logout (Week 8):** Delete the session from the server store and clear the browser cookie with `cookie.<name>.remove()`.

---

## 4. Planned Test Cases

| Case | Actor / Cookie | Target Route | Expected Status & Error/Result |
|---|---|---|---|
| Missing session cookie | No cookie | `POST /api/v1/Product` | `401` `{"error":{"code":"UNAUTHENTICATED"}}` (no row inserted) |
| Unknown session cookie | Invalid session ID | `DELETE /api/v1/Product/:id` | `401` `{"error":{"code":"UNAUTHENTICATED"}}` (no row deleted) |
| Insufficient role | `buyer` session | `POST /api/v1/Product` | `403` `{"error":{"code":"FORBIDDEN"}}` (no row inserted) |
| Authorized admin write | `admin` session | `POST /api/v1/Product` | `201` `{ data: Product }` |
| Ownership violation *(Week 8)* | `buyer-01` session | `GET /api/v1/orders/:otherUserOrderId` | `403` `{"error":{"code":"FORBIDDEN"}}` |
| Owner read *(Week 8)* | `buyer-01` session | `GET /api/v1/orders/:ownOrderId` | `200` `{ data: Order }` |

---

## 5. Out of Scope for Week 7 (Deferred to Week 8)

- Password/credential verification and user registration
- Persistent database-backed sessions and `POST /login` / `POST /logout` integration with `/api/v1/Product`
