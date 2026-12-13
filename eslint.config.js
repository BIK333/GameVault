const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  {
    ignores: [
      "hosted/*Bundle.js",
      "hosted/bundle.js",
    ],
  },
  js.configs.recommended,
  {
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      "no-console": "warn",
    },
  },
  {
    files: ["client/**/*.js"],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
  },
];