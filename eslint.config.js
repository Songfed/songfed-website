import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier";
import astro from "eslint-plugin-astro";
import sortImports from "eslint-plugin-simple-import-sort";
import globals from "globals";
import ts from "typescript-eslint";

/** Limits that keep files and functions small enough to read in one go. */
const readable = {
  "max-lines": ["error", { max: 250, skipBlankLines: true, skipComments: true }],
  "max-lines-per-function": ["error", { max: 100, skipBlankLines: true, skipComments: true }],
  "max-depth": ["error", 4],
  complexity: ["error", 25],
  "no-nested-ternary": "error",
  "no-else-return": "error",
  "one-var": ["error", "never"],
  "object-shorthand": "error",
  "prefer-template": "error",
  "arrow-body-style": ["error", "as-needed"],
  eqeqeq: ["error", "always", { null: "ignore" }],
};

export default defineConfig(
  globalIgnores(["dist/", ".astro/", "test-results/", "playwright-report/", "public/"]),

  js.configs.recommended,
  ts.configs.recommended,
  astro.configs.recommended,

  {
    plugins: { "simple-import-sort": sortImports },
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      ...readable,
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-import-type-side-effects": "error",
    },
  },

  // A test file is a list of cases, so its length says little about how hard it is to read.
  {
    files: ["tests/**"],
    rules: { "max-lines": ["error", 500], "max-lines-per-function": "off" },
  },

  // Prettier owns the layout, so this comes last and turns off every rule about it.
  prettier,
);
