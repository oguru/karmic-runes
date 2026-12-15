import eslintConfigPrettier from "eslint-config-prettier";
import globals from "globals";
import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactCompiler from "eslint-plugin-react-compiler";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import stylistic from "@stylistic/eslint-plugin";
import tseslint from "typescript-eslint";

const eslintConfig = tseslint.config(
  { ignores: ["poc/**"] },
  {
    ignores: ["dist", ".wrangler", ".features-gen", ".e2e-state", "worker-configuration.d.ts"],
    extends: [
      js.configs.recommended,
      react.configs.flat.recommended,
      react.configs.flat["jsx-runtime"],
      jsxA11y.flatConfigs.recommended,
      ...tseslint.configs.recommended
    ],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser
    },
    settings: {
      react: {
        version: "detect"
      }
    },
    plugins: {
      "react-compiler": reactCompiler,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "simple-import-sort": simpleImportSort,
      "@stylistic": stylistic
    },
    rules: {
      ...reactHooks.configs["recommended-latest"].rules,
      "@stylistic/comma-dangle": ["error", "only-multiline"],
      "@stylistic/comma-spacing": ["error", { before: false, after: true }],
      "@stylistic/eol-last": ["error", "never"],
      "@stylistic/function-call-spacing": ["error", "never"],
      "@stylistic/indent": ["error", 2],
      "@stylistic/jsx-curly-spacing": [2, "never"],
      "@stylistic/jsx-pascal-case": ["error", {}],
      "@stylistic/jsx-quotes": ["error", "prefer-double"],
      "@stylistic/key-spacing": ["error", { beforeColon: false }],
      "@stylistic/keyword-spacing": "error",
      "@stylistic/max-len": [
        "error",
        {
          code: 100,
          tabWidth: 4,
          ignoreUrls: true,
          ignoreStrings: true,
          ignoreTemplateLiterals: true,
          ignoreComments: true
        }
      ],
      "@stylistic/member-delimiter-style": "error",
      "@stylistic/no-multi-spaces": "error",
      "@stylistic/no-trailing-spaces": "error",
      "@stylistic/object-curly-newline": [
        "error",
        {
          multiline: true,
          minProperties: 4,
          consistent: true
        }
      ],
      "@stylistic/object-property-newline": ["error", { allowAllPropertiesOnSameLine: true }],
      "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: ["const", "let", "var"], next: "*" },
        { blankLine: "any", prev: ["const", "let", "var"], next: ["const", "let", "var"] }
      ],
      "@stylistic/quotes": ["error", "double"],
      "@stylistic/semi": ["error", "always"],
      "@stylistic/semi-spacing": "error",
      "@stylistic/space-before-function-paren": [
        "error",
        {
          anonymous: "never",
          named: "never",
          asyncArrow: "always"
        }
      ],
      "@stylistic/type-annotation-spacing": "error",
      "@typescript-eslint/explicit-function-return-type": [
        "off",
        {
          allowExpressions: true
        }
      ],
      "@typescript-eslint/no-explicit-any": ["off"],
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_"
        }
      ],
      "array-callback-return": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-duplicate-imports": "error",
      "no-else-return": "warn",
      "no-extra-boolean-cast": "off",
      "no-implicit-coercion": ["warn", { allow: ["!!", "+"] }],
      "no-param-reassign": "error",
      "no-self-compare": "error",
      "no-shadow": "warn",
      "no-throw-literal": "error",
      "no-var": "error",
      "object-shorthand": "warn",
      "react-compiler/react-compiler": "error",
      "react-hooks/exhaustive-deps": "error",
      "react-hooks/rules-of-hooks": "error",
      "react/display-name": "off",
      "react/react-in-jsx-scope": "off",
      "react/self-closing-comp": ["error", { component: true, html: true }],
      "require-await": "error",
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "react-refresh/only-export-components": "warn"
    }
  },
  eslintConfigPrettier
);

export default eslintConfig;
