import { expect, it } from "vitest";
import { safeNextPath } from "./next-path";

it.each(["/checkout", "/catalog?color=green&page=2"])("keeps %s", (path) => {
  expect(safeNextPath(path)).toBe(path);
});

it.each([
  "https://example.com",
  "//example.com",
  "/\\example.com",
  "/\t/example.com",
  "/.//example.com",
  "javascript:alert(1)",
  "",
  undefined,
  ["/checkout"],
])("rejects %j", (value) => {
  expect(safeNextPath(value)).toBe("/account");
});
