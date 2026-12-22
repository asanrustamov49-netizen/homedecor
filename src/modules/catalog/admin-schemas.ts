import { z } from "zod";
import { slugSchema } from "./filters";

export const idSchema = z
  .number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

export const slugFieldSchema = z
  .string("required")
  .trim()
  .min(1, "required")
  .refine((slug) => slugSchema.safeParse(slug).success, "slug");

export const localizedNameSchema = z.object({
  ru: z.string("required").trim().min(1, "required").max(150, "too_long"),
  ky: z.string("required").trim().min(1, "required").max(150, "too_long"),
});

export const localizedDescriptionSchema = z.object({
  ru: z.string().trim().max(3000, "too_long"),
  ky: z.string().trim().max(3000, "too_long"),
});

export const categoryInputSchema = z.object({
  slug: slugFieldSchema,
  parentId: idSchema.nullable(),
  name: localizedNameSchema,
  description: localizedDescriptionSchema,
  sortOrder: z
    .number("number")
    .int("number")
    .min(0, "number")
    .max(9999, "number"),
  isActive: z.boolean(),
});

export type CategoryInput = z.output<typeof categoryInputSchema>;
