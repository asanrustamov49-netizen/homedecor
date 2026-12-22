import { expect, it } from "vitest";
import { formatPrice } from "./price";

it.each([
  [0, "0 сом"],
  [99_900, "999 сом"],
  [6_850_000, "68 500 сом"],
  [1_250_050, "12 500,50 сом"],
  [123_456_789_05, "123 456 789,05 сом"],
])("formats %d tyiyn", (tyiyn, expected) => {
  expect(formatPrice(tyiyn).replaceAll("\u00a0", " ")).toBe(expected);
});
