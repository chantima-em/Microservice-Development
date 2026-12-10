import { Elysia, t } from "elysia";
import { authDemoRoutes } from './auth';

export const app = new Elysia()
  .use(authDemoRoutes)
  .get(
    "/health",
    () => ({ status: "ok" as const }),
    {
      response: t.Object({ status: t.Literal("ok") }),
    },
  );
