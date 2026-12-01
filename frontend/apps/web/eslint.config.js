import { createNextConfig } from "@workspace/eslint-config/next-js";
import { defineConfig } from "eslint/config";

export default defineConfig([
  ...createNextConfig(import.meta.dirname),
  {
    // Vendored React Bits and 21st.dev code (added by the shadcn CLI, not edited by hand).
    // The same noisy stylistic / `any`-strictness rules as packages/ui's vendored code are relaxed.
    files: ["components/**"],
    rules: {
      "@typescript-eslint/consistent-type-definitions": "off",
      "@typescript-eslint/no-confusing-void-expression": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-unnecessary-type-assertion": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/prefer-nullish-coalescing": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);
