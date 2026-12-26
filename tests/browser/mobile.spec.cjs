const { test, expect } = require('./fixtures.cjs');

test('mobile stays on the notice after taps, shortcuts and rotation', async ({ page }) => {
  await page.goto('/');
  const notice = page.getByRole('heading', { name: 'Mobile play is paused' });
  await expect(notice).toBeInViewport({ ratio: 1 });
  await notice.tap();
  await page.keyboard.press('Enter');
  await page.keyboard.press('r');
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(notice).toBeInViewport({ ratio: 1 });
  await expect(page.locator('canvas, #controls')).toHaveCount(0);
  await page.reload();
  await expect(notice).toBeVisible();
});

test('an iPad requesting a desktop site uses the touch layout', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'platform', { value: 'MacIntel' });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'DAILY COMMUTE' }).tap();
  await page.getByRole('button', { name: 'START NOW' }).tap();
  await expect(page.getByRole('button', { name: 'GAS' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'HONK' })).toHaveCount(0);
});
