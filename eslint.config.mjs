import js from "@eslint/js";
import globals from "globals";
import eslintReact from "@eslint-react/eslint-plugin";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs,jsx}"],
    plugins: { js },
    extends: ["js/recommended"],
  },
  {
    files: ["frontend/**/*.{js,jsx}"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["backend/**/*.js"],
    languageOptions: { globals: globals.node },
  },
  eslintReact.configs.recommended,
]);
