import { describe, expect, it } from "vitest";
import { slugSchema } from "@/modules/catalog/filters";
import { suggestSku, suggestSlug } from "./suggest";

describe("suggestSlug", () => {
  it("writes Russian and Kyrgyz names with Latin letters", () => {
    expect(suggestSlug("Диван «Арашан» 2.0")).toBe("divan-arashan-2-0");
    expect(suggestSlug("Үстөл «Өзгөн»")).toBe("ustol-ozgon");
  });

  it("gives an address the product form accepts", () => {
    const long = suggestSlug("Щётка — ".repeat(30));
    expect(slugSchema.safeParse(long).success).toBe(true);
    expect(suggestSlug("«»")).toBe("");
  });
});

describe("suggestSku", () => {
  it("takes the first free number", () => {
    expect(suggestSku("stol", [])).toBe("STOL-1");
    expect(suggestSku("stol", ["STOL-1", "STOL-3"])).toBe("STOL-2");
  });
});
