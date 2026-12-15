import { describe, expect, it } from "bun:test";
import { Elysia } from "elysia";
import { createUsersRoute } from "../src/routes/users-route";
import {
  EmailAlreadyExistsError,
  registerUser,
} from "../src/services/users-service";
import { errorHandler } from "../src/utils/errors";

function createFakeDb(options: {
  existingIds?: number[];
  insertError?: unknown;
}) {
  const inserted: Array<{ name: string; email: string; password: string }> = [];

  const fakeDb = {
    select: () => ({
      from: () => ({
        where: () => ({
          limit: async () =>
            (options.existingIds ?? []).map((id) => ({ id })),
        }),
      }),
    }),
    insert: () => ({
      values: async (row: {
        name: string;
        email: string;
        password: string;
      }) => {
        if (options.insertError) {
          throw options.insertError;
        }
        inserted.push(row);
      },
    }),
  };

  return {
    db: fakeDb as unknown as Parameters<typeof registerUser>[1],
    inserted,
  };
}

describe("registerUser service", () => {
  it("hashes password with bcrypt and inserts normalized user", async () => {
    const { db, inserted } = createFakeDb({});

    await registerUser(
      {
        name: "  jko  ",
        email: "  JKO@Localhost ",
        password: "rahasia",
      },
      db
    );

    expect(inserted).toHaveLength(1);
    const saved = inserted[0]!;
    expect(saved.name).toBe("jko");
    expect(saved.email).toBe("jko@localhost");
    expect(saved.password).not.toBe("rahasia");
    expect(saved.password.startsWith("$2")).toBe(true);
    expect(await Bun.password.verify("rahasia", saved.password)).toBe(true);
  });

  it("throws EmailAlreadyExistsError when email already exists", async () => {
    const { db } = createFakeDb({ existingIds: [1] });

    await expect(
      registerUser(
        {
          name: "jko",
          email: "jko@localhost",
          password: "rahasia",
        },
        db
      )
    ).rejects.toThrow(EmailAlreadyExistsError);
  });

  it("converts MySQL ER_DUP_ENTRY into EmailAlreadyExistsError", async () => {
    const { db } = createFakeDb({
      insertError: Object.assign(new Error("Duplicate entry"), {
        code: "ER_DUP_ENTRY",
        errno: 1062,
      }),
    });

    await expect(
      registerUser(
        {
          name: "jko",
          email: "jko@localhost",
          password: "rahasia",
        },
        db
      )
    ).rejects.toThrow(EmailAlreadyExistsError);
  });
});

describe("POST /api/users route", () => {
  it("returns 201 and { data: 'OK' } on valid registration including @localhost", async () => {
    const { db, inserted } = createFakeDb({});
    const app = new Elysia()
      .use(errorHandler)
      .use(createUsersRoute((input) => registerUser(input, db)));

    const res = await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "jko",
          email: "jko@localhost",
          password: "rahasia",
        }),
      })
    );

    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ data: "OK" });
    expect(inserted).toHaveLength(1);
  });

  it("returns 400 and { error: 'Email sudah terdaftar' } on duplicate email", async () => {
    const { db } = createFakeDb({ existingIds: [1] });
    const app = new Elysia()
      .use(errorHandler)
      .use(createUsersRoute((input) => registerUser(input, db)));

    const res = await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "jko",
          email: "jko@localhost",
          password: "rahasia",
        }),
      })
    );

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Email sudah terdaftar" });
  });

  it("returns 400 when request body fails validation", async () => {
    const { db } = createFakeDb({});
    const app = new Elysia()
      .use(errorHandler)
      .use(createUsersRoute((input) => registerUser(input, db)));

    const res = await app.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "   ",
          email: "invalid-email",
          password: "",
        }),
      })
    );

    expect(res.status).toBe(400);
  });
});
