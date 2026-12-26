const { test, expect } = require('@playwright/test');
const { useLineup } = require('./lineup.cjs');

useLineup(false);

const key = 'toronto-traffic-tycoon-wallet-v1';
async function seed(page) {
  await page.goto('/');
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({
    bank: 10000, premium: 600, owned: [],
  })), key);
  await page.reload();
}
const garage = page => page.getByRole('button', { name: 'GARAGE', exact: true }).click();

test('two open Garages keep both purchases and the remaining balance', async ({ page, context }) => {
  await seed(page);
  const other = await context.newPage();
  await other.goto('/');
  await garage(page);
  await garage(other);
  const presto = other.getByRole('button', { name: /Presto autoload/ });
  await presto.focus();
  await page.getByRole('button', { name: /407 transponder/ }).click();
  await expect(other.locator('#account')).toContainText('Savings $65.00');
  await expect(presto).toBeFocused();
  await presto.press('Enter');
  await expect(page.locator('#account')).toContainText('Savings $45.00');
  await page.reload();
  await garage(page);
  const dialog = page.locator('#account');
  await expect(dialog).toContainText('Savings $45.00');
  await expect(dialog).toContainText('407 transponder OWNED');
  await expect(dialog).toContainText('Presto autoload OWNED');
  await expect(dialog).toContainText('premium $6.00');
  await expect(dialog.getByRole('button', { name: /Costco/ })).toBeDisabled();
});

test('failed saves keep purchases in this tab and warn before reload', async ({ page }) => {
  await seed(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
  });
  await garage(page);
  await page.getByRole('button', { name: /407 transponder/ }).click();
  await page.keyboard.press('Escape');
  await garage(page);
  await expect(page.locator('#account')).toContainText('Savings $65.00 / Changes last until reload.');
  await expect(page.locator('#account')).toContainText('407 transponder OWNED');
});
