import { expect, it } from "vitest";
import { parsePrice, toPriceInput } from "./price";

it.each([
  ["12500,50", 1_250_050],
  ["12 500.5", 1_250_050],
  ["12500", 1_250_000],
  ["0,05", 5],
  ["", null],
  ["12,505", null],
  ["-1", null],
  ["1e5", null],
  ["12 сом", null],
])("%j is %s tyiyn", (text, tyiyn) => {
  expect(parsePrice(text)).toBe(tyiyn);
});

it("writes back what it reads", () => {
  for (const tyiyn of [5, 100, 1_250_050, 1_250_000]) {
    expect(parsePrice(toPriceInput(tyiyn))).toBe(tyiyn);
  }
});
