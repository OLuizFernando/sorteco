import js from "@eslint/js";
import globals from "globals";
import json from "@eslint/json";
import markdown from "@eslint/markdown";
import css from "@eslint/css";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import jest from "eslint-plugin-jest";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  {
    ignores: ["node_modules/**", ".next/**", "next-env.d.ts"],
  },
  {
    files: ["**/*.{js,mjs,cjs,jsx,ts,tsx}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended],
  },
  ...nextVitals,
  {
    files: ["tests/**/*.test.{ts,tsx}"],
    ...jest.configs["flat/recommended"],
    rules: {
      ...jest.configs["flat/recommended"].rules,
      // Um teste que repete a mesma conferência para uma lista de casos passa
      // o `expect` para um helper, e a regra, que só olha o corpo do `test`,
      // o acusaria de não afirmar nada. O prefixo `expect` no nome do helper é
      // o que a regra passa a reconhecer.
      "jest/expect-expect": [
        "warn",
        { assertFunctionNames: ["expect", "expect*"] },
      ],
    },
  },
  {
    // As migrations rodam no Node direto (fora do bundler do Next), então são
    // CommonJS por necessidade — `exports.up` não é resquício, é o formato que
    // o node-pg-migrate carrega.
    files: ["infra/migrations/**/*.js", "infra/scripts/**/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: { ...globals.node },
    },
  },
  {
    files: ["**/*.json"],
    plugins: { json },
    language: "json/json",
    extends: ["json/recommended"],
    ignores: ["package-lock.json"],
  },
  {
    files: ["**/*.md"],
    plugins: { markdown },
    language: "markdown/gfm",
    extends: ["markdown/recommended"],
  },
  {
    // O bloco `nextjs-agent-rules` é injetado no CLAUDE.md pelo próprio pacote
    // do Next e traz um H1 próprio. Não é conteúdo que a gente edite.
    files: ["CLAUDE.md"],
    rules: { "markdown/no-multiple-h1": "off" },
  },
  {
    files: ["**/*.css"],
    plugins: { css },
    language: "css/css",
    extends: ["css/recommended"],
    // O globals.css é escrito no dialeto do Tailwind v4 (`@theme`, resets de
    // namespace como `--radius-*: initial`), que o parser do @eslint/css não
    // reconhece. Quem valida esse arquivo é o próprio build do Tailwind.
    ignores: ["styles/globals.css"],
  },
  prettier,
]);
