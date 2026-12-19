import { and, asc, eq, ne } from "drizzle-orm";
import { db } from "./db/client";
import { products } from "./db/schema";

export type ProductRecord = {
  id: string;
  code: string;
  name: string;
  satang: number;
  available: boolean;
};

export type CreateProductInput = {
  code: string;
  name: string;
  satang: number;
};

export type UpdateProductInput = {
  code: string;
  name: string;
  satang: number;
  available: boolean;
};

type CreateProductResult =
  | { ok: true; product: ProductRecord }
  | { ok: false; reason: "CODE_ALREADY_EXISTS" };

type UpdateProductResult =
  | { ok: true; product: ProductRecord }
  | { ok: false; reason: "NOT_FOUND" | "CODE_ALREADY_EXISTS" };

function toProductRecord(row: typeof products.$inferSelect): ProductRecord {
  return {
    id: row.id,
    code: row.sku,
    name: row.name,
    satang: row.satang,
    available: row.available,
  };
}

function isUniqueConstraintError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const message = error.message;
  const code = (error as { code?: string }).code;
  return (
    code === "SQLITE_CONSTRAINT_UNIQUE" ||
    message.includes("UNIQUE constraint failed")
  );
}

/**
 * Lists all products ordered by `code` (`sku`) ascending.
 */
export function listProducts(): ProductRecord[] {
  const rows = db.select().from(products).orderBy(asc(products.sku)).all();
  return rows.map(toProductRecord);
}

/**
 * Finds a single product by primary key `id`.
 */
export function getProductById(id: string): ProductRecord | null {
  const row = db.select().from(products).where(eq(products.id, id)).get();
  return row ? toProductRecord(row) : null;
}

/**
 * Creates a new product with server-generated `id` and `available = true`.
 */
export function createProduct(input: CreateProductInput): CreateProductResult {
  const existing = db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.sku, input.code))
    .get();

  if (existing) {
    return { ok: false, reason: "CODE_ALREADY_EXISTS" };
  }

  const id = `r${crypto.randomUUID().slice(0, 8)}`;

  try {
    const inserted = db
      .insert(products)
      .values({
        id,
        sku: input.code,
        name: input.name,
        satang: input.satang,
        available: true,
      })
      .returning()
      .get();

    return { ok: true, product: toProductRecord(inserted) };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { ok: false, reason: "CODE_ALREADY_EXISTS" };
    }
    throw error;
  }
}

/**
 * Replaces an existing product's `code`, `name`, `satang`, and `available`.
 */
export function updateProduct(
  id: string,
  input: UpdateProductInput,
): UpdateProductResult {
  const existing = db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.id, id))
    .get();

  if (!existing) {
    return { ok: false, reason: "NOT_FOUND" };
  }

  const duplicate = db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.sku, input.code), ne(products.id, id)))
    .get();

  if (duplicate) {
    return { ok: false, reason: "CODE_ALREADY_EXISTS" };
  }

  try {
    const updated = db
      .update(products)
      .set({
        sku: input.code,
        name: input.name,
        satang: input.satang,
        available: input.available,
      })
      .where(eq(products.id, id))
      .returning()
      .get();

    if (!updated) {
      return { ok: false, reason: "NOT_FOUND" };
    }

    return { ok: true, product: toProductRecord(updated) };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { ok: false, reason: "CODE_ALREADY_EXISTS" };
    }
    throw error;
  }
}

/**
 * Deletes a product by `id`. Returns `true` if a row was deleted.
 */
export function deleteProduct(id: string): boolean {
  const deleted = db
    .delete(products)
    .where(eq(products.id, id))
    .returning({ id: products.id })
    .get();

  return Boolean(deleted);
}

/**
 * Inserts multiple products atomically inside a single SQLite transaction.
 * Any constraint failure rolls back all inserts in the batch.
 */
export function createProductsInTransaction(
  items: CreateProductInput[],
): ProductRecord[] {
  return db.transaction((tx) => {
    const created: ProductRecord[] = [];
    for (const item of items) {
      const id = `r${crypto.randomUUID().slice(0, 8)}`;
      const inserted = tx
        .insert(products)
        .values({
          id,
          sku: item.code,
          name: item.name,
          satang: item.satang,
          available: true,
        })
        .returning()
        .get();
      created.push(toProductRecord(inserted));
    }
    return created;
  });
}
