const { test, expect } = require('./fixtures.cjs');

const key = 'toronto-traffic-tycoon-rush-best';

// Catch the 504 once on the left-hand route, then let three visits time out.
async function playShift(page, full = false) {
  return page.evaluate(({ key, full }) => {
    const save = Storage.prototype.setItem;
    if (full) {
      Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
    }
    const game = createGame({ reset() {}, down: () => false });
    game.setDifficulty('hard');
    const wait = frames => {
      for (let i = 0; i < frames && game.state.mode === 'play'; i++) game.advance(1 / 60);
    };
    const act = (key, count = 1) => {
      for (let i = 0; i < count; i++) {
        game.press(key);
        wait(12);
      }
    };
    game.start(900006, false, true);
    act('Enter');
    act('ArrowLeft', 3);
    act('ArrowUp', 2);
    wait(60);
    act('Space');
    act('ArrowRight', 2);
    wait(156);
    act('Space');
    act('ArrowRight', 7);
    act('ArrowDown');
    wait(3600);
    const { mode, rush } = game.state;
    game.retry();
    const replay = game.state.rush.record;
    game.coffeeRush();
    const newRun = game.state.rush.record;
    const stored = localStorage.getItem(key);
    Storage.prototype.setItem = save;
    game.retry();
    const recovered = game.state.rush;
    return { mode, record: rush.record, sessionOnly: rush.sessionOnly, replay, newRun, stored,
      recovered: recovered.record, sessionOnlyAfterRetry: recovered.sessionOnly };
  }, { key, full });
}

test('Rush replaces an invalid record and loads the saved streak after reload', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(key => localStorage.setItem(key, 'Infinity'), key);
  expect(await playShift(page)).toMatchObject({ mode: 'finish', record: 1, sessionOnly: false, stored: '1' });
  await page.reload();
  const record = await page.evaluate(() => {
    const game = createGame({ reset() {} });
    game.setDifficulty('hard');
    game.coffeeRush();
    return game.state.rush.record;
  });
  expect(record).toBe(1);
});

test('Rush keeps a session record through Replay and New Run if storage is full', async ({ page }) => {
  await page.goto('/');
  expect(await playShift(page, true)).toEqual({
    mode: 'finish', record: 1, sessionOnly: true, replay: 1, newRun: 1, stored: null,
    recovered: 1, sessionOnlyAfterRetry: false,
  });
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe('1');
});

test('Rush reads the original save until a current record exists', async ({ page }) => {
  await page.goto('/');
  const read = () => page.evaluate(() => {
    const game = createGame({ reset() {} }, { threeGameFocus: true });
    game.setDifficulty('hard');
    game.coffeeRush();
    return game.state.rush.record;
  });
  await page.evaluate(() => localStorage.setItem('traffic-hell-rush-best', '7'));
  await page.reload();
  expect(await read()).toBe(7);
  await page.evaluate(key => localStorage.setItem(key, '9'), key);
  await page.reload();
  expect(await read()).toBe(9);
  expect(await page.evaluate(() => localStorage.getItem('traffic-hell-rush-best'))).toBe('7');
});
