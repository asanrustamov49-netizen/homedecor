import path from "node:path";
import { Client } from "pg";
import { runMigrations } from "../../db/migrate.mjs";

/** Applies migrations and removes all rows, so each file starts clean. */
export async function resetDatabase() {
  const client = new Client({
    connectionString: process.env.TEST_DATABASE_URL,
  });
  await client.connect();

  try {
    await runMigrations(client, path.resolve("db/migrations"));
    const { rows } = await client.query<{ name: string }>(`
      SELECT quote_ident(tablename) AS name FROM pg_tables
      WHERE schemaname = 'public' AND tablename <> 'schema_migrations'
    `);
    await client.query(
      `TRUNCATE ${rows.map((row) => row.name).join(", ")} RESTART IDENTITY CASCADE`,
    );
  } finally {
    await client.end();
  }
}
