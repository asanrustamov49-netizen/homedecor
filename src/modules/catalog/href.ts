import type { RawSearchParams } from "./filters";

/** The same list with some parameters changed. It starts from the first page. */
export function catalogHref(
  basePath: string,
  params: RawSearchParams,
  change: RawSearchParams = {},
): string {
  const query = new URLSearchParams();

  for (const [name, value] of Object.entries({
    ...params,
    page: undefined,
    ...change,
  })) {
    for (const item of [value ?? []].flat()) {
      query.append(name, item);
    }
  }

  const text = query.toString();
  return text ? `${basePath}?${text}` : basePath;
}
