import { expect, test } from "bun:test";
import { app } from "../src/app";

const EXPECTED_RESOURCES = [
  { id: "res-201", code: "ADP-USB-C-01", name: "USB-C Adapter" },
  { id: "res-202", code: "KBD-WL-02", name: "Wireless Keyboard" },
];

function request(path: string, cookie?: string) {
  const headers: Record<string, string> = cookie ? { cookie } : {};
  return app.handle(new Request("http://localhost" + path, { headers }));
}

test("rejects resources request without a session", async () => {
  const response = await request("/api/v1/week7/demo/resources");
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({
    error: { code: "UNAUTHENTICATED" },
  });
});

test("rejects resources request with an unknown session", async () => {
  const response = await request(
    "/api/v1/week7/demo/resources",
    "demo_session=unknown",
  );
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({
    error: { code: "UNAUTHENTICATED" },
  });
});

test("allows buyer resources but denies admin audit", async () => {
  const cookie = "demo_session=week7-test-buyer";
  const resources = await request("/api/v1/week7/demo/resources", cookie);
  const audit = await request("/api/v1/week7/demo/admin/audit", cookie);
  expect(resources.status).toBe(200);
  expect(await resources.json()).toEqual({
    data: EXPECTED_RESOURCES,
  });
  expect(audit.status).toBe(403);
  expect(await audit.json()).toEqual({
    error: { code: "FORBIDDEN" },
  });
});

test("allows the seeded admin session to access resources and admin audit", async () => {
  const cookie = "demo_session=week7-test-admin";
  const resources = await request("/api/v1/week7/demo/resources", cookie);
  const audit = await request("/api/v1/week7/demo/admin/audit", cookie);

  expect(resources.status).toBe(200);
  expect(await resources.json()).toEqual({
    data: EXPECTED_RESOURCES,
  });
  expect(audit.status).toBe(200);
  expect(await audit.json()).toEqual({ data: { allowed: true } });
});

test("rejects admin audit request without a session", async () => {
  const response = await request("/api/v1/week7/demo/admin/audit");
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({
    error: { code: "UNAUTHENTICATED" },
  });
});

test("rejects admin audit request with an unknown session", async () => {
  const response = await request(
    "/api/v1/week7/demo/admin/audit",
    "demo_session=unknown",
  );
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({
    error: { code: "UNAUTHENTICATED" },
  });
});
