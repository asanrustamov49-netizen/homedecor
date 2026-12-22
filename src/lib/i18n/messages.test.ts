import { expect, it } from "vitest";
import { COLORS, MATERIALS } from "@/modules/catalog/attributes";
import ky from "./messages/ky.json";
import ru from "./messages/ru.json";

function keyPaths(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

function placeholders(value: unknown): string[] {
  if (typeof value === "string") {
    return [...value.matchAll(/\{(\w+)/g)].map((match) => match[1]).sort();
  }
  return [];
}

function valueAt(source: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (current, key) => (current as Record<string, unknown>)[key],
      source,
    );
}

it("has the same keys in both languages", () => {
  expect(keyPaths(ky).sort()).toEqual(keyPaths(ru).sort());
});

it("uses the same placeholders in both languages", () => {
  for (const path of keyPaths(ru)) {
    expect([
      path,
      new Set(placeholders(valueAt(ky, path))),
    ]).toEqual([path, new Set(placeholders(valueAt(ru, path)))]);
  }
});

it("names every material and color", () => {
  expect(Object.keys(ru.Materials).sort()).toEqual([...MATERIALS].sort());
  expect(Object.keys(ru.Colors).sort()).toEqual([...COLORS].sort());
});
