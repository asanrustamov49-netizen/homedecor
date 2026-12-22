import { z } from "zod";
import { phoneSchema } from "@/lib/utils/phone";
import { nameSchema } from "@/modules/auth/schemas";
import { DELIVERY_METHODS } from "./delivery";
import { ORDER_STATUSES } from "./status";

export const checkoutSchema = z.object({
  customerName: nameSchema,
  phone: phoneSchema,
  city: z.string("required").trim().min(1, "required").max(100, "too_long"),
  address: z.string("required").trim().min(1, "required").max(300, "too_long"),
  deliveryMethod: z.enum(DELIVERY_METHODS, "required"),
  comment: z.string().trim().max(500, "too_long").default(""),
});

export const createOrderSchema = checkoutSchema.extend({
  /** The total the customer agreed to, in tyiyn. */
  expectedTotal: z.number().int().nonnegative(),
});

export type CreateOrderInput = z.output<typeof createOrderSchema>;

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

export const adminOrderFiltersSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional().catch(undefined),
  q: z.string().trim().max(100).optional().catch(undefined),
});
