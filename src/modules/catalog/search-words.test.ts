import { describe, expect, it } from "vitest";
import { findKeysByName, toSearchStems } from "./search-words";

describe("toSearchStems", () => {
  it.each([
    ["Диваны", ["диван"]],
    ["зелёный диван", ["зелён", "диван"]],
    ["стул", ["стул"]],
    ["«Сон-Куль»!", ["сон", "куль"]],
    ["%", []],
  ])("splits %s", (text, stems) => {
    expect(toSearchStems(text)).toEqual(stems);
  });
});

describe("findKeysByName", () => {
  const colors = [
    { green: "Зелёный", blue: "Синий" },
    { green: "Жашыл", blue: "Көк" },
  ];

  it("knows both languages and both spellings of ё", () => {
    expect(findKeysByName("зелен", colors)).toEqual(["green"]);
    expect(findKeysByName("көк", colors)).toEqual(["blue"]);
    expect(findKeysByName("диван", colors)).toEqual([]);
  });
});
