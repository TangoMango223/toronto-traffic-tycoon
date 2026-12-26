const { test, expect } = require('@playwright/test');
const { useLineup } = require('./lineup.cjs');

useLineup(false);

test('all seven single games open directly and return to the title', async ({ page, hasTouch }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  const button = name => page.getByRole('button', { name, exact: true });
  const select = control => hasTouch ? control.tap() : control.click();
  for (const game of ['401 EXPRESS', 'PARKING', 'COFFEE RUN', 'SPEED CAMERA HELL',
    'TTC SARDINES', 'UNION SPRINT', 'GAS RUN']) {
    await select(button('GAME MODES'));
    const choice = page.locator('#singleChoices button').filter({ hasText: game });
    await expect(choice).toBeInViewport({ ratio: 1 });
    await select(choice);
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(button('START NOW')).toBeInViewport({ ratio: 1 });
    await select(button('Pause drive'));
    await select(button('TITLE'));
  }
  expect(errors).toEqual([]);
});

test('codes preview the run before launch, even for a featured example', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'REPLAY CODES' }).click();
  const summary = page.locator('#codeSummary');
  for (const [code, first] of [['500000', 'PARKING'], ['500005', 'TTC SARDINES'],
    ['500006', 'TTC SARDINES'], ['500017', 'UNION SPRINT'], ['900000', 'Coffee Run']]) {
    await page.locator('#codeChoices button').filter({ hasText: code }).click();
    await expect(page.locator('#code')).toHaveValue(code);
    await expect(summary).toContainText(first);
    await expect(summary).toContainText(code === '900000' ? '1 stop' : '5 stops');
  }
  await page.locator('#code').fill('000000');
  await page.getByRole('button', { name: 'PLAY CODE', exact: true }).click();
  await expect(page.locator('#codes')).toBeVisible();
  await page.locator('#code').fill('500003');
  await expect(summary).toContainText('5 stops · SPEED CAMERA HELL first');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Pause drive' })).toBeVisible();
});

test('Gas Run has a working stop control, replay and title', async ({ page, hasTouch }) => {
  await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
  await page.goto('/');
  const button = name => page.getByRole('button', { name, exact: true });
  await expect(button('GAME MODES')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-24T12:01:00Z'));
  await page.keyboard.press('g');
  await page.clock.runFor(100);
  await expect(button('START NOW')).toBeVisible();
  if (hasTouch) await button('START NOW').tap();
  else await page.keyboard.press('Enter');
  await page.clock.runFor(2000);
  if (hasTouch) await button('STOP').tap();
  else await page.keyboard.press('Space');
  await page.clock.runFor(50);
  await expect(button('REPLAY')).toBeVisible();
  await expect(button('COPY CARD')).toHaveCount(0);
  await page.keyboard.press('Space');
  await expect(button('REPLAY')).toBeVisible();
  await page.keyboard.press('Enter');
  await page.clock.runFor(50);
  await expect(button('Pause drive')).toBeVisible();
  await button('Pause drive').click();
  await page.clock.runFor(50);
  await button('TITLE').click();
  await page.clock.runFor(50);
  await expect(button('GAME MODES')).toBeVisible();
});
