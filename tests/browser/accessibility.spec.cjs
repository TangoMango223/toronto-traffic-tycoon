const { test, expect } = require('./fixtures.cjs');

test('title and menus have labelled controls and return keyboard focus', async ({ page }) => {
  await page.goto('/');
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  async function check(screen) {
    const issues = await page.evaluate(async () => {
      const { violations } = await window.axe.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
      return violations.map(v => [v.id, v.help, v.nodes.map(n => n.target)]);
    });
    expect.soft(issues, screen).toEqual([]);
  }
  await check('title');
  for (const name of ['GAME MODES', 'CHEAT CODES', 'SETTINGS']) {
    const opener = page.getByRole('button', { name, exact: true });
    await opener.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await check(name);
    if (name === 'SETTINGS') {
      await page.getByRole('button', { name: /release notes/i }).press('Enter');
      await check('Release notes');
    }
    await page.keyboard.press('Escape');
    // Closing Settings hands control back to the primary action.
    const target = name === 'SETTINGS' ? 'DAILY COMMUTE' : name;
    await expect(page.getByRole('button', { name: target, exact: true })).toBeFocused();
  }
});
