import { describe, expect, it } from "vitest";
import {
  parseFilters,
  parseFiltersLeniently,
  toRawSearchParams,
} from "./filters";

describe("catalog filters", () => {
  it("reads repeated values and converts soms to tyiyn", () => {
    const params = new URLSearchParams(
      "material=oak&material=walnut&color=black&priceMin=1500&inStock=1&q=",
    );

    expect(parseFilters(toRawSearchParams(params))).toEqual({
      material: ["oak", "walnut"],
      color: ["black"],
      priceMin: 150000,
      inStock: true,
      sort: "featured",
      page: 1,
      limit: 12,
    });
  });

  it("rejects invalid values in the API", () => {
    expect(() => parseFilters({ page: "0" })).toThrow();
    expect(() => parseFilters({ limit: "1000" })).toThrow();
  });

  it("drops only the invalid values on a page", () => {
    const filters = parseFiltersLeniently({
      page: "abc",
      sort: "'; DROP TABLE",
      color: ["black", "unknown"],
      material: "oak",
    });

    expect(filters).toMatchObject({
      page: 1,
      sort: "featured",
      color: [],
      material: ["oak"],
    });
  });
});
