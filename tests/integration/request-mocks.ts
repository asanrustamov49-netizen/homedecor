/** Stand-ins for the parts of Next.js that need a running request. */
const jar = new Map<string, string>();
const scheduled: Promise<unknown>[] = [];

export const cookieStore = {
  get: (name: string) =>
    jar.has(name) ? { name, value: jar.get(name) as string } : undefined,
  set: (name: string, value: string) => void jar.set(name, value),
  delete: (name: string) => void jar.delete(name),
};

export function clearCookies() {
  jar.clear();
}

/** Returns a function that puts the current cookies back. */
export function rememberCookies() {
  const saved = [...jar];
  return () => {
    jar.clear();
    saved.forEach(([name, value]) => jar.set(name, value));
  };
}

export function after(callback: () => Promise<unknown>) {
  scheduled.push(callback());
}

export async function finishScheduled() {
  await Promise.all(scheduled.splice(0));
}

export function jsonRequest(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new Request(`http://localhost${path}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { origin: "http://localhost", ...headers },
  });
}
