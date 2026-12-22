const BASE = "http://internal.invalid";

/** Allows only a path of this site, so a login link cannot lead elsewhere. */
export function safeNextPath(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return fallback;
  }

  try {
    const url = new URL(value, BASE);
    const path = `${url.pathname}${url.search}`;
    return url.origin === BASE && !path.startsWith("//") ? path : fallback;
  } catch {
    return fallback;
  }
}
