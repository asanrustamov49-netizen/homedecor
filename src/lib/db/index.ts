import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { io } from "next/cache";
import { Pool, types, type PoolClient, type QueryResultRow } from "pg";
import { getServerEnv } from "@/lib/env/server";
import { parseBigInt } from "./parse-bigint";

let pool: Pool | undefined;

function logConnectionError(error: Error) {
  console.error("Database connection failed:", error.message);
}

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: getServerEnv().DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 5000,
      connectionTimeoutMillis: 10000,
      types: {
        getTypeParser: (oid, format) =>
          oid === types.builtins.INT8 && format !== "binary"
            ? parseBigInt
            : types.getTypeParser(oid, format),
      },
    });
    // Without these listeners a dropped connection would crash the process:
    // the pool reports idle clients, each client reports itself while in use.
    pool.on("error", logConnectionError);
    pool.on("connect", (client) => client.on("error", logConnectionError));
    attachDatabasePool(pool);
  }

  return pool;
}

export async function query<Row extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<Row[]> {
  // Opening a connection uses random values, which must not run in a prerender.
  await io();
  const result = await getPool().query<Row>(text, params);
  return result.rows;
}

export async function withTransaction<Result>(
  callback: (client: PoolClient) => Promise<Result>,
): Promise<Result> {
  await io();
  const client = await getPool().connect();
  let brokenConnection: Error | undefined;

  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      brokenConnection =
        rollbackError instanceof Error
          ? rollbackError
          : new Error("Rollback failed");
    }
    throw error;
  } finally {
    // Passing an error removes the connection from the pool.
    client.release(brokenConnection);
  }
}

export async function closePool(): Promise<void> {
  await pool?.end();
  pool = undefined;
}
