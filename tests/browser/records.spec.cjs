const { test, expect } = require('@playwright/test');
const { useLineup } = require('./lineup.cjs');

useLineup(false);

test('Records shows completed commutes after reload and keeps shortcuts inside the dialog', async ({ page, hasTouch }) => {
  await page.goto('/');
  const records = page.getByRole('button', { name: 'RECORDS', exact: true });
  const open = () => hasTouch ? records.tap() : records.press('Enter');
  await open();
  await expect(page.locator('#noRuns')).toBeVisible();
  await page.keyboard.press('r');
  await expect(page.locator('#records')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(records).toBeFocused();

  // Advance the real simulation without waiting for thousands of rendered frames.
  const daily = await page.evaluate(() => {
    const game = createGame({ reset() {}, down: () => false });
    for (const code of [261224, 500017]) {
      game.start(code);
      for (let i = 0; i < 10800 && game.state.mode === 'play'; i++) game.advance(1 / 60);
      if (game.state.mode !== 'finish') throw Error('Run did not finish');
    }
    return game.records.read().daily;
  });
  await page.reload();
  await page.setViewportSize({ width: 380, height: 700 });
  await open();
  await expect(page.locator('#noRuns')).toBeHidden();
  await expect(page.locator('#dailyBest')).toHaveText(daily.toLocaleString('en-CA') + ' pts');
  await expect(page.locator('#history tbody tr')).toHaveCount(2);
  await expect(page.locator('#history tbody tr').first()).toContainText('500017');
  await expect(page.locator('#recordTotals')).toContainText('2 commutes');
  await expect(page.locator('#achievements li').first()).toContainText('Earned');
  await page.getByRole('button', { name: 'BACK' }).click();
  await expect(records).toBeFocused();
});

test('blocked browser storage is explained in Records', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw Error('blocked'); } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'RECORDS', exact: true }).click();
  await expect(page.locator('#recordStatus')).toContainText('until you reload');
});
