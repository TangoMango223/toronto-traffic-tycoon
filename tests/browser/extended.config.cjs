const { defineConfig } = require('@playwright/test');
const standard = require('./playwright.config.cjs');

module.exports = defineConfig({
  ...standard,
  timeout: 90000,
  projects: [
    ...['firefox', 'webkit'].map(browserName => ({
      name: browserName,
      use: { browserName },
      testMatch: ['focus.spec.cjs', 'cafe.spec.cjs', 'offline.spec.cjs'],
    })),
    { name: 'rendering', testMatch: 'performance.cjs' },
  ],
});
