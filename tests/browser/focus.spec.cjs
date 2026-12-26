const { test, expect } = require('@playwright/test');
const { useLineup } = require('./lineup.cjs');

useLineup(true);

test('the three standalone games work on wide and narrow screens', async ({ page, hasTouch }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const button = name => page.getByRole('button', { name, exact: true });
  const select = name => hasTouch ? button(name).tap() : button(name).press('Enter');
  const games = ['401 EXPRESS', 'SPEED CAMERA HELL', 'COFFEE RUSH'];
  await page.goto('/');
  for (const width of [1280, 400]) {
    await page.setViewportSize({ width, height: 720 });
    for (const name of games) {
      await expect(button(name)).toBeInViewport({ ratio: 1 });
      await select(name);
      await select('START NOW');
      await expect(button('START NOW')).toHaveCount(0);
      if (hasTouch) {
        const pad = { '401 EXPRESS': 'HONK', 'SPEED CAMERA HELL': 'BRAKE', 'COFFEE RUSH': 'UP' };
        await button(pad[name]).tap();
      }
      await select('Pause drive');
      await select('TITLE');
      await expect(button('401 EXPRESS')).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test('only active games launch, including after help and settings', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  await page.goto('/');
  await expect(button('401 EXPRESS')).toBeVisible();
  await expect(page.locator('#controls button')).toHaveText([
    '401 EXPRESS', 'SPEED CAMERA HELL', 'COFFEE RUSH', 'LOOK (T)', 'Toggle fullscreen', 'How to play', 'SETTINGS',
  ]);
  await expect(page.locator('#modeChoices button, #singleChoices button, #codeChoices button')).toHaveCount(0);
  for (const key of ['r', 'g', 'c']) await page.keyboard.press(key);
  await button('How to play').click();
  await expect(button('DAILY')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await button('SETTINGS').click();
  await button('Wait for me').click();
  await button('DONE').click();
  await expect(button('401 EXPRESS')).toBeFocused();
  for (const key of ['Enter', '2', '3', '1', 'h']) {
    await page.keyboard.press(key);
    await expect(button('START NOW')).toBeVisible();
    await page.keyboard.press('p');
    await button('RESTART').click();
    await expect(button('START NOW')).toBeVisible();
    await page.keyboard.press('p');
    await button('TITLE').click();
    await expect(button('401 EXPRESS')).toBeVisible();
  }
});
