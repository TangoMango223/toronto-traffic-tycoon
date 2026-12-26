const { test, expect } = require('@playwright/test');
const { useLineup } = require('./lineup.cjs');

useLineup(false);

test('title shortcuts start games directly on wide and narrow desktops', async ({ page, hasTouch }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  await page.goto('/');
  for (const width of [1280, 450]) {
    await page.setViewportSize({ width, height: 720 });
    for (const name of ['UNION SPRINT', 'COFFEE RUSH']) {
      const shortcut = button(name);
      await expect(shortcut).toBeInViewport({ ratio: 1 });
      if (hasTouch) await shortcut.tap();
      else if (width === 1280) await shortcut.press('Enter');
      else await shortcut.click();

      await expect(page.locator('dialog[open]')).toHaveCount(0);
      await button('START NOW').click();
      await expect(shortcut).toHaveCount(0);
      if (hasTouch && name === 'UNION SPRINT') await expect(button('UP')).toBeVisible();
      await button('Pause drive').click();
      await button('TITLE').click();
      await expect(button('DAILY COMMUTE')).toBeVisible();
    }
  }
});
