const { test, expect } = require('./fixtures.cjs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

test('the downloaded game opens and starts a commute without a server', async ({ page, hasTouch }) => {
  await page.context().setOffline(true);
  const file = resolve(__dirname, '../../toronto-traffic-tycoon.html');
  await page.goto(pathToFileURL(file).href);
  const daily = page.getByRole('button', { name: 'DAILY COMMUTE', exact: true });
  if (hasTouch) await daily.tap();
  else await daily.press('Enter');
  await expect(page.getByRole('button', { name: 'START NOW' })).toBeVisible();
});
