import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client, type ClientBase } from "pg";

const MIGRATION_NAME = /^\d{3}_[a-z0-9_]+\.sql$/;
const LOCK_ID = 726354;

export async function runMigrations(
  client: ClientBase,
  directory: string,
): Promise<string[]> {
  const files = (await readdir(directory))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const invalidName = files.find((file) => !MIGRATION_NAME.test(file));

  if (invalidName) {
    throw new Error(`Invalid migration name: ${invalidName}`);
  }

  await client.query("SELECT pg_advisory_lock($1)", [LOCK_ID]);

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    const { rows } = await client.query<{ name: string }>(
      "SELECT name FROM schema_migrations",
    );
    const applied = new Set(rows.map((row) => row.name));
    const pending = files.filter((file) => !applied.has(file));

    for (const file of pending) {
      const sql = await readFile(path.join(directory, file), "utf8");
      await applyMigration(client, file, sql);
    }

    return pending;
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [LOCK_ID]);
  }
}

async function applyMigration(client: ClientBase, name: string, sql: string) {
  await client.query("BEGIN");

  try {
    await client.query(sql);
    await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [
      name,
    ]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw new Error(`Migration ${name} failed`, { cause: error });
  }
}

async function main() {
  const connectionString = process.env.DATABASE_URL_UNPOOLED;

  if (!connectionString) {
    throw new Error("DATABASE_URL_UNPOOLED is not set. See .env.example.");
  }

  const client = new Client({ connectionString });
  await client.connect();

  try {
    const directory = fileURLToPath(new URL("./migrations", import.meta.url));
    const applied = await runMigrations(client, directory);
    console.log(
      applied.length > 0
        ? `Applied: ${applied.join(", ")}`
        : "Database is up to date",
    );
  } finally {
    await client.end();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
