import { z } from "zod";
import { COLORS, MATERIALS } from "@/modules/catalog/attributes";
import {
  idSchema,
  localizedDescriptionSchema,
  localizedNameSchema,
  slugFieldSchema,
} from "@/modules/catalog/admin-schemas";

const priceSchema = z
  .number("price")
  .int("price")
  .min(1, "price")
  .max(1e12, "price");
const stockSchema = z
  .number("number")
  .int("number")
  .min(0, "number")
  .max(1e6, "number");
const sizeSchema = z
  .number("number")
  .int("number")
  .min(1, "number")
  .max(10_000, "number")
  .nullable();

export const variantInputSchema = z.object({
  /** Absent for a new variant. */
  id: idSchema.optional(),
  sku: z.string("required").trim().min(1, "required").max(60, "too_long"),
  color: z.enum(COLORS, "required"),
  price: priceSchema,
  compareAtPrice: priceSchema.nullable(),
  stockQuantity: stockSchema,
  /**
   * The stock the administrator saw when the form was opened. Only the
   * difference is applied, so an order placed meanwhile is not lost.
   */
  knownStockQuantity: stockSchema.default(0),
  isActive: z.boolean(),
});

type PricedVariant = { price: number; compareAtPrice: number | null };

export const hasFairOldPrice = (variant: PricedVariant) =>
  variant.compareAtPrice === null || variant.compareAtPrice > variant.price;

export const oldPriceIssue = {
  message: "old_price",
  path: ["compareAtPrice"],
};

export const productInputSchema = z.object({
  categoryId: idSchema,
  slug: slugFieldSchema,
  name: localizedNameSchema,
  description: localizedDescriptionSchema,
  material: z.enum(MATERIALS, "required"),
  widthCm: sizeSchema,
  heightCm: sizeSchema,
  depthCm: sizeSchema,
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  variants: z
    .array(variantInputSchema.refine(hasFairOldPrice, oldPriceIssue))
    .min(1, "variant_required")
    .max(30),
});

export type ProductInput = z.output<typeof productInputSchema>;
export type VariantInput = ProductInput["variants"][number];

export const imageOrderSchema = z.object({
  imageIds: z.array(idSchema).max(50),
});

export const imageVariantSchema = z.object({
  variantId: idSchema.nullable(),
});
