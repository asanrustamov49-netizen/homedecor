import { expect, it } from "vitest";
import { detectImageType } from "./image-type";

const bytes = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));

it.each([
  ["\xff\xd8\xff\xe0", "jpg"],
  ["\x89PNG\r\n\x1a\n....", "png"],
  ["RIFF....WEBPVP8 ", "webp"],
  ["\0\0\0 ftypavif", "avif"],
  ["<svg onload=alert(1)>", null],
  ["GIF89a", null],
  ["", null],
])("%j is %s", (content, type) => {
  expect(detectImageType(bytes(content))).toBe(type);
});
