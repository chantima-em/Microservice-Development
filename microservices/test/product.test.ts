/**
 * Product API v1 integration tests (Week 6 CRUD contract).
 *
 * IMPORTANT:
 * - Use a dedicated test database (`DATABASE_PATH=./data/week6-check.sqlite`), never production data.
 * - Migrations are applied idempotently in `beforeAll` so fresh test databases work out of the box.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { app } from "../src/app";
import { db } from "../src/db/client";
import { products } from "../src/db/schema";
import { createProductsInTransaction, listProducts } from "../src/products";

const BASE_URL = "http://localhost/api/v1/Product";

type Product = {
  id: string;
  code: string;
  name: string;
  satang: number;
  available: boolean;
};

type DataResponse<T> = { data: T };
type ErrorResponse = {
  error: {
    code: string;
    message: string;
  };
};

async function sendRequest(
  path = "",
  method = "GET",
  payload?: unknown,
): Promise<Response> {
  const headers = payload === undefined
    ? undefined
    : { "content-type": "application/json" };

  return app.handle(
    new Request(`${BASE_URL}${path}`, {
      method,
      headers,
      body: payload === undefined ? undefined : JSON.stringify(payload),
    }),
  );
}

async function readProducts(): Promise<Product[]> {
  const response = await sendRequest();
  expect(response.status).toBe(200);

  const body = (await response.json()) as DataResponse<Product[]>;
  expect(Array.isArray(body.data)).toBe(true);
  return body.data;
}

async function createProductRequest(
  code: string,
  name = `Test ${code}`,
  satang = 12900,
): Promise<{ response: Response; product?: Product }> {
  const response = await sendRequest("", "POST", { code, name, satang });
  if (response.status !== 201) {
    return { response };
  }

  const body = (await response.json()) as DataResponse<Product>;
  return { response, product: body.data };
}

async function expectApiError(
  response: Response,
  status: number,
  expectedCode?: string,
): Promise<void> {
  expect(response.status).toBe(status);
  const body = (await response.json()) as ErrorResponse;
  expect(body.error).toMatchObject({
    code: expectedCode ?? expect.any(String),
    message: expect.any(String),
  });
}

async function expectPostRejectedWithoutNewRow(
  payload: unknown,
  status: 409 | 422,
  expectedCode?: string,
): Promise<void> {
  const before = await readProducts();
  const response = await sendRequest("", "POST", payload);
  await expectApiError(response, status, expectedCode);

  const after = await readProducts();
  expect(after).toEqual(before);
  expect(after).toHaveLength(before.length);
}

async function expectPutRejectedWithoutChangingRows(
  id: string,
  payload: unknown,
  status: 409 | 422,
  expectedCode?: string,
): Promise<void> {
  const before = await readProducts();
  const response = await sendRequest(`/${encodeURIComponent(id)}`, "PUT", payload);
  await expectApiError(response, status, expectedCode);
  expect(await readProducts()).toEqual(before);
}

describe("Product API v1", () => {
  beforeAll(() => {
    migrate(db, { migrationsFolder: "./drizzle" });
  });

  beforeEach(() => {
    db.delete(products).run();
  });

  afterAll(() => {
    db.delete(products).run();
  });

  test("GET Product คืน { data: [] } เมื่อไม่มีข้อมูล", async () => {
    const response = await sendRequest();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [] });
  });

  test("GET Product เรียง B02, A01 เป็น A01, B02", async () => {
    const first = await createProductRequest("B02", "สินค้า B02");
    const second = await createProductRequest("A01", "สินค้า A01");

    expect(first.response.status).toBe(201);
    expect(second.response.status).toBe(201);

    const list = await readProducts();
    expect(list.map((item) => item.code)).toEqual(["A01", "B02"]);
  });

  test("POST เพิ่ม Product ถูกต้องได้ 201 และ GET ตาม id อ่านกลับได้", async () => {
    const { response, product } = await createProductRequest(
      "NOTE-001",
      "สมุดบันทึก",
      12900,
    );

    expect(response.status).toBe(201);
    expect(product).toBeDefined();

    const createdProduct = product!;
    expect(createdProduct.id).toEqual(expect.any(String));
    expect(createdProduct.id.length).toBeGreaterThan(0);
    expect(createdProduct).toEqual({
      id: createdProduct.id,
      code: "NOTE-001",
      name: "สมุดบันทึก",
      satang: 12900,
      available: true,
    });

    const readResponse = await sendRequest(`/${encodeURIComponent(createdProduct.id)}`);
    expect(readResponse.status).toBe(200);
    expect(await readResponse.json()).toEqual({ data: createdProduct });
  });

  test("GET id ที่ไม่มีอยู่คืน 404 และ error.code เป็น NOT_FOUND", async () => {
    const response = await sendRequest("/missing-product-id");

    await expectApiError(response, 404, "NOT_FOUND");
  });

  test("POST code ซ้ำคืน 409 และไม่เพิ่มรายการ", async () => {
    const original = await createProductRequest("E-USB-C", "USB-C Adapter");
    expect(original.response.status).toBe(201);

    await expectPostRejectedWithoutNewRow(
      { code: "E-USB-C", name: "USB-C Adapter รุ่นซ้ำ", satang: 15900 },
      409,
      "CODE_ALREADY_EXISTS",
    );
  });

  test("POST code ว่างคืน 422 และไม่เพิ่มรายการ", async () => {
    await expectPostRejectedWithoutNewRow(
      { code: "", name: "สินค้าทดสอบ", satang: 1000 },
      422,
    );
  });

  test("POST code ที่มีแต่ช่องว่างคืน 422 และไม่เพิ่มรายการ", async () => {
    await expectPostRejectedWithoutNewRow(
      { code: "   \t  ", name: "สินค้าทดสอบ", satang: 1000 },
      422,
    );
  });

  test("POST name ว่างหรือมีแต่ช่องว่างคืน 422 และไม่เพิ่มรายการ", async () => {
    await expectPostRejectedWithoutNewRow(
      { code: "VALID-001", name: "   ", satang: 1000 },
      422,
    );
  });

  test("POST satang ติดลบคืน 422 และไม่เพิ่มรายการ", async () => {
    await expectPostRejectedWithoutNewRow(
      { code: "VALID-002", name: "สินค้าทดสอบ", satang: -1 },
      422,
    );
  });

  test("PUT แก้ไข Product ที่มีอยู่และอ่านค่าหลังแก้ไขได้", async () => {
    const created = await createProductRequest("E-USB-C", "USB-C Adapter", 12900);
    expect(created.response.status).toBe(201);
    expect(created.product).toBeDefined();

    const id = created.product!.id;
    const updatePayload = {
      code: "E-USB-C-2M",
      name: "USB-C Adapter 2m",
      satang: 18900,
      available: false,
    };

    const updateResponse = await sendRequest(
      `/${encodeURIComponent(id)}`,
      "PUT",
      updatePayload,
    );

    expect(updateResponse.status).toBe(200);
    const updatedBody = (await updateResponse.json()) as DataResponse<Product>;
    expect(updatedBody.data).toEqual({ id, ...updatePayload });

    const readResponse = await sendRequest(`/${encodeURIComponent(id)}`);
    expect(readResponse.status).toBe(200);
    const readBody = (await readResponse.json()) as DataResponse<Product>;
    expect(readBody.data).toEqual(updatedBody.data);
  });

  test("PUT id ที่ไม่มีอยู่คืน 404 และ NOT_FOUND", async () => {
    const response = await sendRequest(
      "/missing-product-id",
      "PUT",
      {
        code: "MISSING-001",
        name: "ไม่มีรายการนี้",
        satang: 1000,
        available: true,
      },
    );

    await expectApiError(response, 404, "NOT_FOUND");
    expect(await readProducts()).toEqual([]);
  });

  test("PUT code ซ้ำกับ Product อื่นคืน 409 และข้อมูลเดิมไม่เปลี่ยน", async () => {
    const first = await createProductRequest("UPDATE-001", "รายการแรก");
    const second = await createProductRequest("UPDATE-002", "รายการที่สอง");
    expect(first.response.status).toBe(201);
    expect(second.response.status).toBe(201);

    await expectPutRejectedWithoutChangingRows(
      second.product!.id,
      {
        code: "UPDATE-001",
        name: "พยายามใช้ code ซ้ำ",
        satang: 2000,
        available: false,
      },
      409,
      "CODE_ALREADY_EXISTS",
    );
  });

  test("PUT code ว่างคืน 422 และข้อมูลเดิมไม่เปลี่ยน", async () => {
    const created = await createProductRequest("UPDATE-003", "รายการทดสอบ");
    expect(created.response.status).toBe(201);

    await expectPutRejectedWithoutChangingRows(
      created.product!.id,
      { code: "   ", name: "รายการทดสอบใหม่", satang: 1500, available: false },
      422,
    );
  });

  test("PUT name ที่มีแต่ช่องว่างคืน 422 และข้อมูลเดิมไม่เปลี่ยน", async () => {
    const created = await createProductRequest("UPDATE-004", "รายการทดสอบ");
    expect(created.response.status).toBe(201);

    await expectPutRejectedWithoutChangingRows(
      created.product!.id,
      { code: "UPDATE-004", name: "   ", satang: 1500, available: false },
      422,
    );
  });

  test("DELETE id ที่ไม่มีอยู่คืน 404 และ NOT_FOUND", async () => {
    const response = await sendRequest("/missing-product-id", "DELETE");

    await expectApiError(response, 404, "NOT_FOUND");
    expect(await readProducts()).toEqual([]);
  });

  test("DELETE Product ที่มีอยู่คืน 200 ตาม contract และอ่านซ้ำไม่พบ", async () => {
    const created = await createProductRequest("DEL-001", "สินค้าสำหรับลบทดสอบ");
    expect(created.response.status).toBe(201);
    expect(created.product).toBeDefined();

    const id = created.product!.id;
    const deleteResponse = await sendRequest(
      `/${encodeURIComponent(id)}`,
      "DELETE",
    );

    expect(deleteResponse.status).toBe(200);
    expect(await deleteResponse.json()).toEqual({
      data: { id, deleted: true },
    });

    const readAfterDelete = await sendRequest(`/${encodeURIComponent(id)}`);
    await expectApiError(readAfterDelete, 404, "NOT_FOUND");
    expect((await readProducts()).some((item) => item.id === id)).toBe(false);
  });

  test("POST ขาดฟิลด์ satang คืน 422 VALIDATION_ERROR และไม่เพิ่มรายการ", async () => {
    await expectPostRejectedWithoutNewRow(
      { code: "MISSING-PRICE", name: "สินค้าไม่มีราคา" },
      422,
      "VALIDATION_ERROR",
    );
  });

  test("Transaction rollback เมื่อรายการที่ 2 ซ้ำ code A01 รายการแรกต้องไม่ถูกบันทึก", async () => {
    const existing = await createProductRequest("A01", "สินค้า A01 เดิม", 5000);
    expect(existing.response.status).toBe(201);

    expect(() =>
      createProductsInTransaction([
        { code: "TX-ROLLBACK-01", name: "รายการแรกใน transaction", satang: 1000 },
        { code: "A01", name: "รายการที่สองซ้ำ code A01", satang: 2000 },
      ]),
    ).toThrow();

    const rows = listProducts();
    expect(rows.map((item) => item.code)).toEqual(["A01"]);
    expect(rows.some((item) => item.code === "TX-ROLLBACK-01")).toBe(false);
  });
});
