/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 15:05:01.782165
+ Revised: 	2026/12/23 15:05:01.782165
*/

// Lint rules for the license page's scripts; scripts/ci.sh runs them. The size limits are the house standard.

const browser = ['console', 'document', 'fetch', 'localStorage', 'navigator', 'window'];

module.exports = [
  {
    files: ['docs/js/*.js'],
    languageOptions: { sourceType: 'module', globals: Object.fromEntries(browser.map((name) => [name, 'readonly'])) },
    rules: {
      complexity: ['error', 10],
      eqeqeq: 'error',
      'max-depth': ['error', 3],
      'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
      'max-params': ['error', 4],
      'no-undef': 'error',
      'no-unused-vars': 'error',
    },
  },
];
