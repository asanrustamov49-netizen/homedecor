import { expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

it("accepts only the original password", async () => {
  const hash = await hashPassword("тоо жолу 2026");

  expect(hash).not.toContain("тоо");
  expect(await verifyPassword("тоо жолу 2026", hash)).toBe(true);
  expect(await verifyPassword("тоо жолу 2027", hash)).toBe(false);
});

it("salts equal passwords differently", async () => {
  expect(await hashPassword("same password")).not.toBe(
    await hashPassword("same password"),
  );
});

it("never accepts a password for a missing user", async () => {
  expect(await verifyPassword("")).toBe(false);
});
