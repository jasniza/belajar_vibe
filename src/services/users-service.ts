import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

/** Domain error thrown when attempting to register with an existing email. */
export class EmailAlreadyExistsError extends Error {
  readonly status = 400;

  constructor(message = "Email sudah terdaftar") {
    super(message);
    this.name = "EmailAlreadyExistsError";
  }
}

function isDuplicateEntryError(error: unknown): boolean {
  const candidates = [
    error,
    error instanceof Error ? (error as Error & { cause?: unknown }).cause : null,
  ];

  return candidates.some((candidate) => {
    if (!candidate || typeof candidate !== "object") {
      return false;
    }
    const err = candidate as { code?: unknown; errno?: unknown };
    return err.code === "ER_DUP_ENTRY" || err.errno === 1062;
  });
}

/** Register a new user after checking email uniqueness and hashing the password with bcrypt. */
export async function registerUser(
  input: RegisterUserInput,
  dbClient: typeof db = db
): Promise<void> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  const existing = await dbClient
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    throw new EmailAlreadyExistsError();
  }

  const hashedPassword = await Bun.password.hash(input.password, {
    algorithm: "bcrypt",
    cost: 10,
  });

  try {
    await dbClient.insert(users).values({
      name,
      email,
      password: hashedPassword,
    });
  } catch (error) {
    if (isDuplicateEntryError(error)) {
      throw new EmailAlreadyExistsError();
    }
    throw error;
  }
}
