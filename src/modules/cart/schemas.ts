import { z } from "zod";
import { MAX_LINES, MAX_QUANTITY } from "./limits";

const quantitySchema = z.number().int().min(1).max(MAX_QUANTITY);

export const cartItemSchema = z.object({
  variantId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  quantity: quantitySchema,
});

export const cartItemsSchema = z.object({
  items: z.array(cartItemSchema).max(MAX_LINES),
});

export const cartQuantitySchema = cartItemSchema.pick({ quantity: true });

export type CartItem = z.output<typeof cartItemSchema>;
