import { z } from "zod";
import { parsePrice, toPriceInput } from "@/lib/utils/price";
import { idSchema } from "@/modules/catalog/admin-schemas";
import {
  hasFairOldPrice,
  oldPriceIssue,
  productInputSchema,
  variantInputSchema,
} from "./admin-schemas";
import type { EditableProduct } from "./manage-products";

const product = productInputSchema.shape;
const variant = variantInputSchema.shape;

// NaN is rejected by the number schemas with their own error code.
const toInteger = (text: string) =>
  /^\d+$/.test(text.trim()) ? Number(text) : NaN;
const isEmpty = (text: string) => text.trim() === "";

const sizeText = z
  .string()
  .transform((text) => (isEmpty(text) ? null : toInteger(text)))
  .pipe(product.widthCm);

const variantFormSchema = variantInputSchema
  .extend({
    price: z
      .string()
      .transform((text) => parsePrice(text) ?? NaN)
      .pipe(variant.price),
    compareAtPrice: z
      .string()
      .transform((text) => (isEmpty(text) ? null : (parsePrice(text) ?? NaN)))
      .pipe(variant.compareAtPrice),
    stockQuantity: z.string().transform(toInteger).pipe(variant.stockQuantity),
  })
  .refine(hasFairOldPrice, oldPriceIssue);

/** Form fields hold text. The parsed result is what the API accepts. */
export const productFormSchema = productInputSchema.extend({
  categoryId: z.string().min(1, "required").transform(Number).pipe(idSchema),
  widthCm: sizeText,
  heightCm: sizeText,
  depthCm: sizeText,
  variants: z.array(variantFormSchema).min(1, "variant_required").max(30),
});

export type ProductFormValues = z.input<typeof productFormSchema>;

export const EMPTY_VARIANT: ProductFormValues["variants"][number] = {
  sku: "",
  color: "white",
  price: "",
  compareAtPrice: "",
  stockQuantity: "0",
  knownStockQuantity: 0,
  isActive: true,
};

export const EMPTY_PRODUCT: ProductFormValues = {
  categoryId: "",
  slug: "",
  name: { ru: "", ky: "" },
  description: { ru: "", ky: "" },
  material: "oak",
  widthCm: "",
  heightCm: "",
  depthCm: "",
  isFeatured: false,
  isActive: true,
  variants: [EMPTY_VARIANT],
};

export function toFormValues(saved: EditableProduct): ProductFormValues {
  return {
    categoryId: String(saved.categoryId),
    slug: saved.slug,
    name: saved.name,
    description: saved.description,
    material: saved.material,
    widthCm: String(saved.widthCm ?? ""),
    heightCm: String(saved.heightCm ?? ""),
    depthCm: String(saved.depthCm ?? ""),
    isFeatured: saved.isFeatured,
    isActive: saved.isActive,
    variants: saved.variants.map((item) => ({
      ...item,
      price: toPriceInput(item.price),
      compareAtPrice:
        item.compareAtPrice === null ? "" : toPriceInput(item.compareAtPrice),
      stockQuantity: String(item.stockQuantity),
      knownStockQuantity: item.stockQuantity,
    })),
  };
}
