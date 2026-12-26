const { defineConfig, devices } = require('@playwright/test');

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
    { name: 'desktop', testIgnore: ['mobile.spec.cjs', 'android.spec.cjs'] },
    { name: 'touch desktop', testIgnore: ['mobile.spec.cjs', 'android.spec.cjs'], use: { hasTouch: true } },
    {
      name: 'android',
      testMatch: ['android.spec.cjs', 'offline.spec.cjs'],
      use: { ...devices['Galaxy S24 landscape'], deviceScaleFactor: 1 },
    },
    {
      name: 'mobile',
      testMatch: 'mobile.spec.cjs',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
