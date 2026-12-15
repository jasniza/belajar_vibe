import { Elysia } from "elysia";
import { env } from "../config/env";

/** Global error handler plugin for standardized HTTP error responses. */
export const errorHandler = new Elysia({ name: "error-handler" }).onError(
  ({ code, error, set }) => {
    if (code === "VALIDATION") {
      set.status = 400;
      return {
        error: "Validation Error",
        message: error.message,
      };
    }

    if (code === "NOT_FOUND") {
      set.status = 404;
      return {
        error: "Not Found",
        message: "Resource not found",
      };
    }

    set.status = 500;
    return {
      error: "Internal Server Error",
      message: env.isProduction
        ? "An unexpected error occurred"
        : error instanceof Error
          ? error.message
          : "Unknown error",
    };
  }
);
