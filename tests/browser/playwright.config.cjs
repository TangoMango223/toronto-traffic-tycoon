const { defineConfig, devices } = require('@playwright/test');

const mobileTests = ['mobile.spec.cjs', 'android.spec.cjs', 'apple.spec.cjs', 'motion.spec.cjs'];
const baseURL = 'http://127.0.0.1:4173';
module.exports = defineConfig({
  webServer: {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory ../../dist',
    url: baseURL,
  },
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['junit', { outputFile: 'test-results/results.xml' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', testIgnore: mobileTests },
    { name: 'touch desktop', testIgnore: mobileTests, use: { hasTouch: true } },
    {
      name: 'android',
      testMatch: ['android.spec.cjs', 'motion.spec.cjs', 'offline.spec.cjs', 'king-street.spec.cjs', 'difficulty.spec.cjs', 'instructions.spec.cjs'],
      use: { ...devices['Galaxy S24 landscape'], deviceScaleFactor: 1 },
    },
    {
      name: 'iphone',
      testMatch: ['apple.spec.cjs', 'motion.spec.cjs', 'offline.spec.cjs', 'king-street.spec.cjs', 'difficulty.spec.cjs', 'instructions.spec.cjs'],
      use: { ...devices['iPhone 14 landscape'], browserName: 'chromium', deviceScaleFactor: 1 },
    },
    {
      name: 'mobile',
      testMatch: 'mobile.spec.cjs',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
