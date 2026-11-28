import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    maxWorkers: 2,
    coverage: {
      provider: "v8",
      include: ["src/core/**/*.ts", "src/review/model.ts", "src/privacy/**/*.ts", "src/pipeline/**/*.ts", "src/firebase/config.ts", "src/firebase/pipeline-transport.ts"],
      exclude: ["src/**/*.test.ts", "src/core/types.ts"],
      reporter: ["text", "json-summary", "lcov", "html"],
      thresholds: { lines: 90, statements: 90, functions: 90, branches: 80 },
    },
  },
});
