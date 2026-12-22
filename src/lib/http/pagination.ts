import { z } from "zod";

/** `?page=&limit=` of every list. Wrong values fall back to the first page. */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  limit: z.coerce.number().int().min(1).max(50).catch(20),
});
