const { test, expect } = require('@playwright/test');

const key = 'toronto-traffic-tycoon-rush-best';

// Rush seed 900018 starts with Card Declined. Serve one order, then miss three.
async function playShift(page) {
  return page.evaluate(() => {
    const game = createGame({ reset() {}, down: () => false });
    game.start(900018, false, true);
    game.press('Enter');
    for (let i = 0; i < 5; i++) game.press('Space');
    for (let i = 0; i < 3000 && game.state.mode === 'play'; i++) game.advance(1 / 60);
    const { mode, rush } = game.state;
    game.retry();
    const replay = game.state.rush.record;
    game.coffeeRush();
    return [mode, rush.record, rush.sessionOnly, replay, game.state.rush.record];
  });
}

test('Rush replaces an invalid record and loads the saved streak after reload', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(key => localStorage.setItem(key, 'Infinity'), key);
  expect(await playShift(page)).toEqual(['finish', 1, false, 1, 1]);
  await page.reload();
  const record = await page.evaluate(() => {
    const game = createGame({ reset() {} });
    game.coffeeRush();
    return game.state.rush.record;
  });
  expect(record).toBe(1);
});

test('Rush keeps a session record through Replay and New Run if storage is full', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
  });
  expect(await playShift(page)).toEqual(['finish', 1, true, 1, 1]);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
});
