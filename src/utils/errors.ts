import { Elysia } from "elysia";
import { env } from "../config/env";
import { EmailAlreadyExistsError } from "../services/users-service";

/** Global error handler plugin for standardized HTTP error responses. */
export const errorHandler = new Elysia({ name: "error-handler" }).onError(
  { as: "global" },
  ({ code, error, set }) => {
    if (error instanceof EmailAlreadyExistsError) {
      set.status = error.status;
      return {
        error: error.message,
      };
    }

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
