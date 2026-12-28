import { resolve } from "node:path";
import { defineConfig } from "eslint/config";
import obsidianmd from "eslint-plugin-obsidianmd";

const root = resolve(import.meta.dirname, "..");

export default defineConfig([
  { ignores: ["main.js", "dist/**", "node_modules/**", "tools/**", "docs/**", "tests/**", "*.mjs"] },
  ...obsidianmd.configs.recommended,
  // The community review runs this rule even though "recommended" leaves it off.
  { rules: { "obsidianmd/no-view-references-in-plugin": "error" } },
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: root }
    },
    // The community scorecard counts these as warnings; keep them at zero so the code stays typed.
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-argument": "error",
      "@typescript-eslint/no-unsafe-return": "error"
    }
  }
]);
