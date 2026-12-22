import { describe, expect, it } from "vitest";
import { parseBigInt } from "./parse-bigint";

describe("parseBigInt", () => {
  it("reads an amount in tyiyn", () => {
    expect(parseBigInt("1250050")).toBe(1250050);
  });

  it("rejects a value that a number cannot hold exactly", () => {
    expect(() => parseBigInt("9007199254740993")).toThrow(RangeError);
  });
});
