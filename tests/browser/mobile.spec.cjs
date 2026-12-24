const { test, expect } = require('@playwright/test');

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

test('a tablet reporting a desktop browser still shows the notice', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'platform', { value: 'MacIntel' });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
  });
  await page.goto('/');
  await expect(page.getByRole('main')).toContainText('laptop or desktop');
  await expect(page.locator('canvas, #controls')).toHaveCount(0);
});
