# Week 6 — Action 3 Smoke Test

**Date:** 2026-12-10  
**Database:** `DATABASE_PATH=./data/week6-check.sqlite`

---

## Server & Requests

Started server from `microservices/`:
```sh
DATABASE_PATH=./data/week6-check.sqlite bun run start
```

Probed endpoints:
```sh
curl -i -sS http://localhost:3000/health
curl -i -sS http://localhost:3000/api/v1/Product
```

## Observed Responses

### `GET /health`
```http
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Thu, 10 Dec 2026 01:53:32 GMT
Content-Length: 15

{"status":"ok"}
```

### `GET /api/v1/Product`
```http
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Thu, 10 Dec 2026 01:53:32 GMT
Content-Length: 11

{"data":[]}
```

Server stopped cleanly after verification.
