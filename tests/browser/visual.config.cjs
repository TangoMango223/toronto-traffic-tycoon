const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testMatch: 'visual.cjs',
  timeout: 90000,
  outputDir: 'test-results/visual',
  snapshotPathTemplate: '{testDir}/test-results/visual/base/{arg}{ext}',
  use: { viewport: { width: 1280, height: 720 }, screenshot: 'only-on-failure' },
});
