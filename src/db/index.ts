import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { env } from "../config/env";
import * as schema from "./schema";

/** Reusable MySQL connection pool. */
export const pool = mysql.createPool({
  uri: env.databaseUrl || undefined,
  waitForConnections: true,
  connectionLimit: 10,
});

/** Drizzle ORM instance bound to the MySQL pool and schema. */
export const db = drizzle(pool, { schema, mode: "default" });

/** Check whether the MySQL database is reachable. */
export async function checkDatabaseConnection(): Promise<boolean> {
  if (!env.databaseUrl) {
    return false;
  }

  try {
    await pool.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}
