import photosIndent from "./scripts/photos-indent.mjs";
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import astro from "eslint-plugin-astro";
import * as mdx from "eslint-plugin-mdx";
import globals from "globals";
import ts from "typescript-eslint";

export default defineConfig(
  {
    ignores: [
      "dist/**",
      "_site/**",
      ".astro/**",
      "public/**",
      "js/**",
      "src/generated/**",
    ],
  },
  {
    files: ["**/*.{mjs,ts,astro}"],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  { files: ["**/*.ts"], extends: [ts.configs.recommended] },
  {
    files: ["tools/editor/*.{js,jsx}"],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: globals.browser,
      parser: ts.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  astro.configs.recommended,
  {
    files: ["scripts/migration/browser.mjs"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["scripts/migration/convert.mjs"],
    rules: { "no-unused-vars": ["error", { ignoreRestSiblings: true }] },
  },
  {
    files: ["**/*.astro"],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
  {
    files: ["src/components/Layout.astro/**"],
    rules: {
      "no-var": "off",
      "prefer-rest-params": "off",
      "@typescript-eslint/no-unused-expressions": "off",
    },
  },
  {
    ...mdx.flat,
    files: ["**/*.mdx"],
    plugins: {
      ...mdx.flat.plugins,
      site: { rules: { "photos-indent": photosIndent } },
    },
    rules: { ...mdx.flat.rules, "site/photos-indent": "error" },
  },
);
