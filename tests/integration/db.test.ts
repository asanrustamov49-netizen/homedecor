import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { closePool, query, withTransaction } from "@/lib/db";

beforeAll(async () => {
  await query("DROP TABLE IF EXISTS transaction_test");
  await query("CREATE TABLE transaction_test (amount bigint NOT NULL)");
});

beforeEach(async () => {
  await query("DELETE FROM transaction_test");
});

afterAll(async () => {
  await query("DROP TABLE IF EXISTS transaction_test");
  await closePool();
});

it("commits and reads bigint as a number", async () => {
  await withTransaction((client) =>
    client.query("INSERT INTO transaction_test VALUES ($1)", [1250050]),
  );

  expect(await query("SELECT amount FROM transaction_test")).toEqual([
    { amount: 1250050 },
  ]);
});

it("rolls everything back when the callback fails", async () => {
  const failure = new Error("stop");

  await expect(
    withTransaction(async (client) => {
      await client.query("INSERT INTO transaction_test VALUES (1)");
      throw failure;
    }),
  ).rejects.toBe(failure);

  expect(await query("SELECT amount FROM transaction_test")).toEqual([]);
});

it("returns the connection to the pool after failures", async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await expect(
      withTransaction((client) => client.query("SELECT * FROM missing_table")),
    ).rejects.toThrow();
  }

  expect(await query("SELECT 1 AS value")).toEqual([{ value: 1 }]);
});

it("keeps working after the server drops a connection", async () => {
  await expect(
    withTransaction((client) =>
      client.query("SELECT pg_terminate_backend(pg_backend_pid())"),
    ),
  ).rejects.toThrow();

  expect(await query("SELECT 1 AS value")).toEqual([{ value: 1 }]);
});
