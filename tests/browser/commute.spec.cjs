const { test, expect } = require('@playwright/test');

test('Daily Commute renders, starts, pauses and resumes', async ({ page, hasTouch }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });

  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  expect(errors).toEqual([]);
  const button = name => page.getByRole('button', { name, exact: true });
  const start = button('DAILY COMMUTE');
  const pause = button('Pause drive');
  const resume = button('RESUME');
  await expect(start).toBeInViewport({ ratio: 1 });
  for (const id of ['world', 'display']) {
    const canvas = page.locator('#' + id);
    await expect(canvas).toBeVisible();
    const painted = await canvas.evaluate(el => {
      const { width, height } = el;
      const pixels = el.getContext('2d').getImageData(0, 0, width, height).data;
      return new Uint32Array(pixels.buffer).some(pixel => pixel !== 0);
    });
    expect(painted, `#${id} should contain artwork`).toBe(true);
  }

  if (hasTouch) await start.tap();
  else await page.keyboard.press('Enter');
  await expect(pause).toBeVisible();
  if (hasTouch) {
    await expect(button('GAS')).toBeInViewport({ ratio: 1, timeout: 10000 });
    await button('GAS').tap();
    await pause.tap();
  } else {
    await page.keyboard.press('p');
  }
  await expect(resume).toBeInViewport({ ratio: 1 });
  if (hasTouch) await resume.tap();
  else await page.keyboard.press('Escape');
  await expect(pause).toBeVisible();
  await expect(resume).toBeHidden();
  expect(errors).toEqual([]);
});

test('Look follows the theme and stays usable after returning to the title', async ({ page, hasTouch }) => {
  await page.goto('/');
  const look = page.locator('#lookButton');
  await expect(look).toBeInViewport({ ratio: 1 });
  if (hasTouch) await look.tap();
  else await page.keyboard.press('t');
  const picker = page.locator('#lookPicker');
  await picker.getByText('Night Shift').click();
  await picker.getByText('APPLY').click();
  await expect(look).toHaveAccessibleName('LOOK Night Shift (T)');
  await expect(look).toBeFocused();
  await page.keyboard.press('t');
  await page.keyboard.press('ArrowRight');
  await expect(look).toHaveAccessibleName('LOOK Lake Effect (T)');
  await page.keyboard.press('Escape');
  await expect(look).toHaveAccessibleName('LOOK Night Shift (T)');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Pause drive' }).click();
  await page.getByRole('button', { name: 'TITLE', exact: true }).click();
  await expect(look).toHaveAccessibleName('LOOK Night Shift (T)');
});
