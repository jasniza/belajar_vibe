import { Elysia, t } from "elysia";
import {
  EmailAlreadyExistsError,
  registerUser,
  type RegisterUserInput,
} from "../services/users-service";

export type RegisterUserFn = (input: RegisterUserInput) => Promise<void>;

/** Create the users route plugin (supports injecting a service handler for testing). */
export function createUsersRoute(registerFn: RegisterUserFn = registerUser) {
  return new Elysia({ prefix: "/api" }).post(
    "/users",
    async ({ body, status }) => {
      try {
        await registerFn(body);
        return status(201, { data: "OK" as const });
      } catch (error) {
        if (error instanceof EmailAlreadyExistsError) {
          return status(400, { error: error.message });
        }
        throw error;
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1, maxLength: 255, pattern: "\\S" }),
        email: t.String({
          minLength: 3,
          maxLength: 255,
          pattern: "^[^\\s@]+@[^\\s@]+$",
        }),
        password: t.String({ minLength: 1, maxLength: 255 }),
      }),
      response: {
        201: t.Object({
          data: t.Literal("OK"),
        }),
        400: t.Object({
          error: t.String(),
        }),
      },
    }
  );
}

/** User registration routes mounted at /api/users. */
export const usersRoute = createUsersRoute();
