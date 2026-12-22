import { z } from "zod";

/** "0555 12-34-56" and "996555123456" become "+996555123456". */
export function normalizePhone(value: string): string {
  const digits = value.replace(/[\s()-]/g, "");

  if (/^0\d{9}$/.test(digits)) {
    return `+996${digits.slice(1)}`;
  }
  return /^996\d{9}$/.test(digits) ? `+${digits}` : digits;
}

export const phoneSchema = z
  .string("required")
  .transform(normalizePhone)
  .pipe(z.string().regex(/^\+[1-9]\d{8,14}$/, "phone"));
