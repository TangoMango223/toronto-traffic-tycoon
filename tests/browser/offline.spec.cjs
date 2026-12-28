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

test('Settings shows the README highlights offline from the title and pause screens', async ({ page, hasTouch }) => {
  const { read } = require('../../scripts/game-files.cjs');
  const section = read('README.md').split('## Release notes\n')[1].split('\n## ')[0];
  const highlights = section.split('\n').filter(line => line.startsWith('- '))
    .map(line => line.slice(2).replaceAll('**', '').replace(' — ', ' '));
  expect(highlights).toHaveLength(3);
  expect(section).not.toMatch(/unreleased/i);
  const date = read('CHANGELOG.md').match(/^## (\d{4}-\d{2}-\d{2}) · /m)[1];
  const label = new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
  expect(section).toContain('### ' + label);

  await page.context().setOffline(true);
  await page.goto(pathToFileURL(resolve(__dirname, '../../toronto-traffic-tycoon.html')).href);
  const select = async name => {
    const button = page.getByRole('button', { name, exact: true });
    if (hasTouch) await button.tap();
    else await button.press('Enter');
  };
  const toggle = /release notes/i;
  const notes = page.locator('#releaseNotes');
  await select('SETTINGS');
  await expect(notes).toBeHidden();
  await select(toggle);
  await expect(notes).toBeVisible();
  await expect(notes.locator('time')).toHaveAttribute('datetime', date);
  await expect(notes.locator('time')).toHaveText(label);
  await expect(notes.getByRole('listitem')).toHaveText(highlights);
  await expect(notes.getByRole('listitem').first()).toBeInViewport();
  await select('DONE');
  await select('DAILY COMMUTE');
  await select('Pause drive');
  await select('SETTINGS');
  await expect(notes).toBeHidden();
  await select(toggle);
  await expect(notes).toBeVisible();
  await select(toggle);
  await expect(notes).toBeHidden();
  await select('DONE');
  await expect(page.getByRole('button', { name: 'RESUME' })).toBeFocused();
});
