import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: { alias: { "@": root } },
  test: {
    environment: "jsdom",
    // node:test suites (server/shared) run through `node --test`, not vitest.
    include: ["app.test.tsx"],
  },
});
