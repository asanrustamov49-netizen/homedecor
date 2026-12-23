import { z } from "zod";

// Messages are codes: the interface translates them, see "Validation".
const emailSchema = z
  .string("required")
  .trim()
  .toLowerCase()
  .max(254, "too_long")
  .pipe(z.email("email"));

const newPasswordSchema = z
  .string("required")
  .min(8, "password_short")
  .max(128, "password_long");

export const nameSchema = z
  .string("required")
  .trim()
  .min(1, "required")
  .max(100, "too_long");

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: newPasswordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string("required").min(1, "required").max(128, "password_long"),
});

export const demoLoginSchema = z.object({
  role: z.enum(["customer", "admin"]),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z.object({ password: newPasswordSchema });

export const forgotPasswordRequestSchema = forgotPasswordSchema.extend({
  locale: z.enum(["ru", "ky"]).default("ru"),
});

export const resetPasswordRequestSchema = resetPasswordSchema.extend({
  token: z.string().min(1).max(200),
});
