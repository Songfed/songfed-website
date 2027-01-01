import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier";
import astro from "eslint-plugin-astro";
import sortImports from "eslint-plugin-simple-import-sort";
import globals from "globals";
import ts from "typescript-eslint";

/** Limits that keep files and functions small enough to read in one go. */
const readable = {
  "max-lines": ["error", { max: 275, skipBlankLines: true, skipComments: true }],
  "max-lines-per-function": ["error", { max: 110, skipBlankLines: true, skipComments: true }],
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

const blocks = ["if", "for", "while", "do", "switch", "try"];

/** Braces and empty lines, so that the steps of a function are easy to tell apart. */
const spacing = {
  curly: ["error", "all"],
  "@stylistic/padding-line-between-statements": [
    "error",
    { blankLine: "always", prev: "*", next: "return" },
    { blankLine: "always", prev: ["const", "let"], next: "*" },
    { blankLine: "any", prev: ["const", "let"], next: ["const", "let"] },
    { blankLine: "always", prev: "*", next: blocks },
    { blankLine: "always", prev: blocks, next: "*" },
  ],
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
    rules: { "max-lines": ["error", 600], "max-lines-per-function": "off" },
  },

  // Prettier owns the layout, so this turns off every rule about it.
  prettier,

  // Prettier has no opinion on these, and keeps what they do. They come after it to stay on.
  { plugins: { "@stylistic": stylistic }, rules: spacing },
);
