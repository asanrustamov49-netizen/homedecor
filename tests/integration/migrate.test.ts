import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { Client } from "pg";
import { afterEach, beforeEach, expect, it } from "vitest";
import { runMigrations } from "../../db/migrate.mjs";

const SCHEMA = "migrate_test";
let directory: string;
let clients: Client[];

async function connect() {
  const client = new Client({
    connectionString: process.env.TEST_DATABASE_URL,
  });
  await client.connect();
  clients.push(client);
  await client.query(`SET search_path TO ${SCHEMA}`);
  return client;
}

async function tableNames(client: Client) {
  const { rows } = await client.query<{ tablename: string }>(
    "SELECT tablename FROM pg_tables WHERE schemaname = $1 ORDER BY tablename",
    [SCHEMA],
  );
  return rows.map((row) => row.tablename);
}

function addMigration(name: string, sql: string) {
  return writeFile(path.join(directory, name), sql);
}

beforeEach(async () => {
  clients = [];
  directory = await mkdtemp(path.join(tmpdir(), "homedecor-migrations-"));
  const client = await connect();
  await client.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
  await client.query(`CREATE SCHEMA ${SCHEMA}`);
});

afterEach(async () => {
  await clients[0].query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
  await Promise.all(clients.map((client) => client.end()));
  await rm(directory, { recursive: true });
});

it("applies migrations in order and only once", async () => {
  await addMigration("002_b.sql", "ALTER TABLE a ADD COLUMN title text");
  await addMigration("001_a.sql", "CREATE TABLE a (id int)");

  expect(await runMigrations(clients[0], directory)).toEqual([
    "001_a.sql",
    "002_b.sql",
  ]);
  expect(await runMigrations(clients[0], directory)).toEqual([]);
});

it("leaves no partial schema when a migration fails", async () => {
  await addMigration("001_a.sql", "CREATE TABLE a (id int)");
  await addMigration("002_b.sql", "CREATE TABLE b (id int); SELECT broken;");

  await expect(runMigrations(clients[0], directory)).rejects.toThrow(
    "002_b.sql",
  );
  expect(await tableNames(clients[0])).toEqual(["a", "schema_migrations"]);
});

it("applies each migration once when two runs overlap", async () => {
  await addMigration("001_a.sql", "CREATE TABLE a (id int)");
  const second = await connect();

  const results = await Promise.all([
    runMigrations(clients[0], directory),
    runMigrations(second, directory),
  ]);

  expect(results.flat()).toEqual(["001_a.sql"]);
});

it("rejects a file whose name breaks the order", async () => {
  await addMigration("1-a.sql", "SELECT 1");

  await expect(runMigrations(clients[0], directory)).rejects.toThrow(
    "Invalid migration name",
  );
});
