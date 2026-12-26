const { test, expect } = require('@playwright/test');

// Exercise both builds without exposing a player override or changing files on disk.
function useLineup(threeGameFocus) {
  // The focus suite must see the real release default, including accidental changes.
  if (threeGameFocus) return;
  test.beforeEach(async ({ context }) => {
    await context.route('**/js/main.js', async route => {
      const response = await route.fetch();
      const source = await response.text();
      const flag = /const threeGameFocus = (true|false);/;
      expect(source).toMatch(flag);
      const body = source.replace(flag, 'const threeGameFocus = false;');
      await route.fulfill({ response, body });
    });
  });
}
module.exports = { useLineup };
