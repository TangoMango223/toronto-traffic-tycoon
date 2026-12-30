const { defineConfig, devices } = require('@playwright/test');
const standard = require('./playwright.config.cjs');

module.exports = defineConfig({
  ...standard,
  timeout: 90000,
  projects: [
    ...['firefox', 'webkit'].map(browserName => ({
      name: browserName,
      use: { browserName },
      testMatch: ['focus.spec.cjs', 'cafe.spec.cjs', 'offline.spec.cjs', 'king-street.spec.cjs', 'difficulty.spec.cjs', 'instructions.spec.cjs'],
    })),
    {
      name: 'iphone-webkit',
      use: { ...devices['iPhone 14 landscape'], browserName: 'webkit' },
      testMatch: ['apple.spec.cjs', 'motion.spec.cjs', 'offline.spec.cjs', 'king-street.spec.cjs', 'difficulty.spec.cjs', 'instructions.spec.cjs'],
    },
    { name: 'rendering', testMatch: 'performance.cjs' },
  ],
});
