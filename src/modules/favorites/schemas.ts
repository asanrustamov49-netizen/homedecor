import { z } from "zod";

export const productIdsSchema = z.object({
  productIds: z
    .array(z.number().int().positive().max(Number.MAX_SAFE_INTEGER))
    .max(200),
});
