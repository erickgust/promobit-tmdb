import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...cloudflare.ignorePatterns, "src/routeTree.gen.ts"],
  jsPlugins: ["@tanstack/eslint-plugin-query"],
  rules: {
    "@tanstack/query/exhaustive-deps": "error",
    "unicorn/text-encoding-identifier-case": ["error", { withDash: true }],
  },
  overrides: [
    {
      files: ["src/utils/http.ts"],
      rules: { "no-console": "off" },
    },
    {
      files: ["src/utils/http.ts", "src/services/movies-services.ts", "src/routes/$movieId.tsx"],
      rules: {
        "typescript/only-throw-error": [
          "error",
          { allow: [{ from: "package", package: "@tanstack/router-core", name: "NotFoundError" }] },
        ],
      },
    },
  ],
});
