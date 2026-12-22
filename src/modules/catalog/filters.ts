import { z } from "zod";
import { COLORS, MATERIALS } from "./attributes";

export const SORT_OPTIONS = [
  "featured",
  "newest",
  "price_asc",
  "price_desc",
] as const;

export const slugSchema = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const TYIYN_IN_SOM = 100;

/** Prices in the address are whole soms, the rest of the code uses tyiyn. */
const priceSchema = z.coerce
  .number()
  .int()
  .min(0)
  .max(100_000_000)
  .transform((soms) => soms * TYIYN_IN_SOM);

function listOf<Values extends readonly [string, ...string[]]>(values: Values) {
  return z.preprocess(
    (value) => (typeof value === "string" ? [value] : value),
    z.array(z.enum(values)).max(values.length).default([]),
  );
}

export const catalogFiltersSchema = z.object({
  category: slugSchema.optional(),
  q: z
    .string()
    .max(100)
    .transform((text) => text.replaceAll("\0", "").trim())
    .optional(),
  priceMin: priceSchema.optional(),
  priceMax: priceSchema.optional(),
  material: listOf(MATERIALS),
  color: listOf(COLORS),
  inStock: z
    .enum(["1"])
    .optional()
    .transform((value) => value === "1"),
  sort: z.enum(SORT_OPTIONS).default("featured"),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

export type CatalogFilters = z.output<typeof catalogFiltersSchema>;
export type RawSearchParams = Record<string, string | string[] | undefined>;

/** Empty form fields arrive as "" and mean "not set". */
function withoutEmptyValues(params: RawSearchParams): RawSearchParams {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== ""),
  );
}

export function parseFilters(params: RawSearchParams): CatalogFilters {
  return catalogFiltersSchema.parse(withoutEmptyValues(params));
}

/** For pages: an invalid parameter is ignored instead of breaking the page. */
export function parseFiltersLeniently(params: RawSearchParams): CatalogFilters {
  const cleaned = withoutEmptyValues(params);
  const result = catalogFiltersSchema.safeParse(cleaned);

  if (result.success) {
    return result.data;
  }

  const invalid = new Set(result.error.issues.map((issue) => issue.path[0]));
  return catalogFiltersSchema.parse(
    Object.fromEntries(
      Object.entries(cleaned).filter(([name]) => !invalid.has(name)),
    ),
  );
}

export function toRawSearchParams(params: URLSearchParams): RawSearchParams {
  return Object.fromEntries(
    [...new Set(params.keys())].map((name) => {
      const values = params.getAll(name);
      return [name, values.length > 1 ? values : values[0]];
    }),
  );
}
