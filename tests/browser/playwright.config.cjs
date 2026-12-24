const { defineConfig } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:4173';
module.exports = defineConfig({
  webServer: {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory ../../dist',
    url: baseURL,
  },
  use: { baseURL },
  projects: [
    { name: 'desktop' },
    {
      name: 'phone',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
