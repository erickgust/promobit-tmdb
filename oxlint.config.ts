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
  ],
});
