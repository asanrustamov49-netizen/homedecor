import { expect, it } from "vitest";
import { phoneSchema } from "./phone";

it.each([
  ["0555 12-34-56", "+996555123456"],
  ["996 (555) 123456", "+996555123456"],
  ["+996555123456", "+996555123456"],
  ["+7 999 123-45-67", "+79991234567"],
])("normalizes %s", (input, expected) => {
  expect(phoneSchema.parse(input)).toBe(expected);
});

it.each(["", "12345", "phone", "+0555123456"])("rejects %j", (input) => {
  expect(phoneSchema.safeParse(input).success).toBe(false);
});
