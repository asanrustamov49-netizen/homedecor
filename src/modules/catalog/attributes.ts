/** Codes stored in the database. Their names live in the translation files. */
export const MATERIALS = [
  "velvet",
  "fabric",
  "leather",
  "oak",
  "walnut",
  "metal",
  "plastic",
  "ceramic",
] as const;

export const COLOR_SWATCHES = {
  white: "#f4f2ec",
  beige: "#d9c8ae",
  gray: "#9b9b98",
  black: "#262523",
  natural: "#c89f6d",
  brown: "#8a5a35",
  copper: "#b56b43",
  terracotta: "#b8492a",
  yellow: "#dca526",
  green: "#2f5a4c",
  blue: "#6d8ba6",
} as const;

export type Material = (typeof MATERIALS)[number];
export type Color = keyof typeof COLOR_SWATCHES;

export const COLORS = Object.keys(COLOR_SWATCHES) as [Color, ...Color[]];

/** Here and not next to the schemas: the filter form would bring zod along. */
export const SORT_OPTIONS = [
  "featured",
  "newest",
  "price_asc",
  "price_desc",
] as const;
