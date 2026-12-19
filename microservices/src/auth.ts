import { Elysia, t } from "elysia";

type DemoUser = {
  id: string;
  role: "buyer" | "admin";
};

const demoSessions = new Map<string, DemoUser>([
  ["week7-test-buyer", { id: "buyer-01", role: "buyer" }],
  ["week7-test-admin", { id: "admin-01", role: "admin" }],
]);

const DemoResourceSchema = t.Object({
  id: t.String(),
  code: t.String(),
  name: t.String(),
});

const UnauthenticatedErrorSchema = t.Object({
  error: t.Object({
    code: t.Literal("UNAUTHENTICATED"),
  }),
});

const ForbiddenErrorSchema = t.Object({
  error: t.Object({
    code: t.Literal("FORBIDDEN"),
  }),
});

export const authDemoRoutes = new Elysia({ name: "week7-auth-demo" })
  .derive(({ cookie: { demo_session } }) => {
    const sessionId = demo_session?.value;
    const currentUser =
      typeof sessionId === "string"
        ? (demoSessions.get(sessionId) ?? null)
        : null;

    return { currentUser };
  })
  .get(
    "/api/v1/week7/demo/resources",
    ({ currentUser, status }) => {
      if (!currentUser) {
        return status(401, { error: { code: "UNAUTHENTICATED" as const } });
      }

      return {
        data: [
          { id: "res-201", code: "ADP-USB-C-01", name: "USB-C Adapter" },
          { id: "res-202", code: "KBD-WL-02", name: "Wireless Keyboard" },
        ],
      };
    },
    {
      response: {
        200: t.Object({
          data: t.Array(DemoResourceSchema),
        }),
        401: UnauthenticatedErrorSchema,
      },
    },
  )
  .get(
    "/api/v1/week7/demo/admin/audit",
    ({ currentUser, status }) => {
      if (!currentUser) {
        return status(401, { error: { code: "UNAUTHENTICATED" as const } });
      }

      if (currentUser.role !== "admin") {
        return status(403, { error: { code: "FORBIDDEN" as const } });
      }

      return { data: { allowed: true } };
    },
    {
      response: {
        200: t.Object({
          data: t.Object({
            allowed: t.Boolean(),
          }),
        }),
        401: UnauthenticatedErrorSchema,
        403: ForbiddenErrorSchema,
      },
    },
  );
