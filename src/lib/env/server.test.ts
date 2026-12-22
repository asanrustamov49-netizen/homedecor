import { describe, expect, it } from "vitest";
import { parseServerEnv } from "./server";

describe("parseServerEnv", () => {
  it("accepts a PostgreSQL connection string", () => {
    const DATABASE_URL = "postgresql://user:pass@localhost:5432/homedecor";
    expect(parseServerEnv({ DATABASE_URL })).toEqual({ DATABASE_URL });
  });

  it("names the missing variable", () => {
    expect(() => parseServerEnv({})).toThrow(/DATABASE_URL/);
  });

  it("does not print the rejected value", () => {
    const parse = () => parseServerEnv({ DATABASE_URL: "secret-value" });
    expect(parse).toThrow(/DATABASE_URL/);
    expect(parse).not.toThrow(/secret-value/);
  });
});
