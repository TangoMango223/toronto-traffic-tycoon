const js = require('@eslint/js');
const globals = require('globals');
const { scripts, read } = require('../../scripts/game-files.cjs');

// Classic deferred scripts share top-level declarations across files.
const shared = {};
for (const file of scripts) {
  for (const [, name] of read(file).matchAll(/^(?:const|let|var|function|class) (\w+)/gm)) {
    shared[name] = 'readonly';
  }
}
module.exports = [
  js.configs.recommended,
  {
    rules: {
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-unused-vars': ['warn', { vars: 'local', args: 'none', caughtErrors: 'none' }],
    },
  },
  {
    files: ['js/**/*.js'],
    rules: { 'no-redeclare': ['error', { builtinGlobals: false }] },
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...shared } },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['tests/browser/*.spec.cjs'],
    languageOptions: { globals: { ...globals.browser, ...shared } },
  },
];
