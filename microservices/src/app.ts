import { Elysia, t } from "elysia";
import { authDemoRoutes } from "./auth";
import { productRoutes } from "./product";

export function createApp() {
  return new Elysia()
    .get(
      "/health",
      () => ({ status: "ok" as const }),
      {
        response: t.Object({ status: t.Literal("ok") }),
      },
    )
    .use(productRoutes)
    .use(authDemoRoutes);
}

export const app = createApp();
