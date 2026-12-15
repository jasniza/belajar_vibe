import { Elysia, t } from "elysia";
import { checkDatabaseConnection } from "../../db";

/** Health check route module. */
export const healthModule = new Elysia({ prefix: "/health" }).get(
  "/",
  async () => {
    const isDbConnected = await checkDatabaseConnection();

    return {
      status: "ok",
      database: isDbConnected
        ? ("connected" as const)
        : ("disconnected" as const),
      timestamp: new Date().toISOString(),
    };
  },
  {
    response: t.Object({
      status: t.String(),
      database: t.Union([t.Literal("connected"), t.Literal("disconnected")]),
      timestamp: t.String(),
    }),
  }
);
