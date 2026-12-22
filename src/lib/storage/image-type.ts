const IMAGE_TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
} as const;

export type ImageExtension = keyof typeof IMAGE_TYPES;

export function getContentType(extension: ImageExtension): string {
  return IMAGE_TYPES[extension];
}

/** Reads the real type from the first bytes: a file name proves nothing. */
export function detectImageType(bytes: Uint8Array): ImageExtension | null {
  const text = (start: number, end: number) =>
    String.fromCharCode(...bytes.subarray(start, end));

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpg";
  }
  if (text(0, 8) === "\x89PNG\r\n\x1a\n") {
    return "png";
  }
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") {
    return "webp";
  }
  if (text(4, 8) === "ftyp" && ["avif", "avis"].includes(text(8, 12))) {
    return "avif";
  }
  return null;
}
