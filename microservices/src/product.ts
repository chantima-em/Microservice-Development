import { Elysia, t } from "elysia";
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
} from "./products";

const ProductSchema = t.Object({
  id: t.String(),
  code: t.String(),
  name: t.String(),
  satang: t.Integer(),
  available: t.Boolean(),
});

const ErrorResponseSchema = t.Object({
  error: t.Object({
    code: t.String(),
    message: t.String(),
  }),
});

const ProductParamsSchema = t.Object({
  id: t.String(),
});

function createErrorResponse(code: string, message: string) {
  return {
    error: {
      code,
      message,
    },
  };
}

function normalizeProductFields(
  code: string,
  name: string,
  satang: number,
): { ok: true; code: string; name: string; satang: number } | { ok: false } {
  const trimmedCode = code.trim();
  const trimmedName = name.trim();
  if (trimmedCode === "" || trimmedName === "" || satang < 0) {
    return { ok: false };
  }
  return { ok: true, code: trimmedCode, name: trimmedName, satang };
}

export const productRoutes = new Elysia({ prefix: "/api/v1/Product" })
  .onError(({ code, set }) => {
    if (code === "VALIDATION") {
      set.status = 422;
      return createErrorResponse(
        "VALIDATION_ERROR",
        "Invalid request body or parameters",
      );
    }
  })
  .get(
    "/",
    () => ({
      data: listProducts(),
    }),
    {
      response: {
        200: t.Object({
          data: t.Array(ProductSchema),
        }),
      },
    },
  )
  .get(
    "/:id",
    ({ params: { id }, set }) => {
      const product = getProductById(id);
      if (!product) {
        set.status = 404;
        return createErrorResponse("NOT_FOUND", "Product not found");
      }

      return {
        data: product,
      };
    },
    {
      params: ProductParamsSchema,
      response: {
        200: t.Object({ data: ProductSchema }),
        404: ErrorResponseSchema,
      },
    },
  )
  .post(
    "/",
    ({ body, set }) => {
      const normalized = normalizeProductFields(body.code, body.name, body.satang);
      if (!normalized.ok) {
        set.status = 422;
        return createErrorResponse(
          "VALIDATION_ERROR",
          "Code and name must not be empty after trim, and satang must be >= 0",
        );
      }

      const result = createProduct({
        code: normalized.code,
        name: normalized.name,
        satang: normalized.satang,
      });

      if (!result.ok) {
        set.status = 409;
        return createErrorResponse("CODE_ALREADY_EXISTS", "Code already exists");
      }

      set.status = 201;
      return {
        data: result.product,
      };
    },
    {
      body: t.Object({
        code: t.String(),
        name: t.String(),
        satang: t.Integer(),
      }),
      response: {
        201: t.Object({ data: ProductSchema }),
        409: ErrorResponseSchema,
        422: ErrorResponseSchema,
      },
    },
  )
  .put(
    "/:id",
    ({ params: { id }, body, set }) => {
      const normalized = normalizeProductFields(body.code, body.name, body.satang);
      if (!normalized.ok) {
        set.status = 422;
        return createErrorResponse(
          "VALIDATION_ERROR",
          "Code and name must not be empty after trim, and satang must be >= 0",
        );
      }

      const result = updateProduct(id, {
        code: normalized.code,
        name: normalized.name,
        satang: normalized.satang,
        available: body.available,
      });

      if (!result.ok) {
        if (result.reason === "NOT_FOUND") {
          set.status = 404;
          return createErrorResponse("NOT_FOUND", "Product not found");
        }
        set.status = 409;
        return createErrorResponse("CODE_ALREADY_EXISTS", "Code already exists");
      }

      return {
        data: result.product,
      };
    },
    {
      params: ProductParamsSchema,
      body: t.Object({
        code: t.String(),
        name: t.String(),
        satang: t.Integer(),
        available: t.Boolean(),
      }),
      response: {
        200: t.Object({ data: ProductSchema }),
        404: ErrorResponseSchema,
        409: ErrorResponseSchema,
        422: ErrorResponseSchema,
      },
    },
  )
  .delete(
    "/:id",
    ({ params: { id }, set }) => {
      const deleted = deleteProduct(id);
      if (!deleted) {
        set.status = 404;
        return createErrorResponse("NOT_FOUND", "Product not found");
      }

      return {
        data: {
          id,
          deleted: true as const,
        },
      };
    },
    {
      params: ProductParamsSchema,
      response: {
        200: t.Object({
          data: t.Object({
            id: t.String(),
            deleted: t.Literal(true),
          }),
        }),
        404: ErrorResponseSchema,
      },
    },
  );
