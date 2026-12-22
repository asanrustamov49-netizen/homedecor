import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // The real module throws outside of the React Server Components bundle.
      "server-only": fileURLToPath(
        new URL("./node_modules/server-only/empty.js", import.meta.url),
      ),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
          // Password hashing is slow on purpose.
          testTimeout: 20_000,
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          setupFiles: ["tests/integration/setup.ts"],
          // next-intl imports Next.js without file extensions, Node.js cannot.
          server: { deps: { inline: ["next-intl"] } },
          fileParallelism: false,
          // A remote Neon database answers slower than a local one.
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
