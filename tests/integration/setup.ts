import { vi } from "vitest";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

/** Neon pooled and direct addresses of one database differ only by "-pooler". */
function databaseId(connectionString: string) {
  const { host, pathname } = new URL(connectionString);
  return host.replace("-pooler", "") + pathname;
}

const testUrl = process.env.TEST_DATABASE_URL;

if (!testUrl) {
  throw new Error("TEST_DATABASE_URL is not set. See .env.example.");
}

for (const name of ["DATABASE_URL", "DATABASE_URL_UNPOOLED"]) {
  const url = process.env[name];

  if (url && databaseId(url) === databaseId(testUrl)) {
    throw new Error(`TEST_DATABASE_URL points to the same database as ${name}`);
  }
}

process.env.DATABASE_URL = testUrl;

// Cookies and after() work only inside a running request.
vi.mock("next/headers", async () => {
  const { cookieStore } = await import("./request-mocks");
  return { cookies: async () => cookieStore };
});
vi.mock("next/server", async () => {
  const { after } = await import("./request-mocks");
  return { after };
});

// Cache functions work only inside a running Next.js server.
vi.mock("next/cache", () => ({
  cacheLife: () => {},
  cacheTag: () => {},
  io: async () => {},
  revalidateTag: vi.fn(),
}));
