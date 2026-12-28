const { test, expect } = require('./fixtures.cjs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const button = (page, name) => page.getByRole('button', { name, exact: true });

test('offline Settings defaults to Medium, saves Easy and locks it during play', async ({ page, hasTouch, isMobile }) => {
  const choose = name => hasTouch ? button(page, name).tap() : button(page, name).press('Enter');
  if (isMobile) await page.setViewportSize({ width: 568, height: 250 });
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(resolve(__dirname, '../../toronto-traffic-tycoon.html')).href);
  await choose('SETTINGS');
  await expect(button(page, 'Medium')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#difficultyStatus')).toContainText('90% speed · 4 hearts');
  for (const name of ['Easy', 'Medium', 'Hard', '6ix Hell']) await expect(button(page, name)).toBeInViewport({ ratio: 1 });
  await choose('6ix Hell');
  await expect(page.locator('#difficultyStatus')).toContainText('110% speed · 2 hearts · 2 café lives');
  await choose('Hard');
  await expect(page.locator('#difficultyStatus')).toContainText('100% speed · 3 hearts');
  await choose('Easy');
  await expect(page.locator('#difficultyStatus')).toContainText('75% speed · 5 hearts');
  await choose('DONE');
  await page.reload();
  await choose('DAILY COMMUTE');
  await choose('Pause drive');
  await choose('SETTINGS');
  await expect(button(page, 'Easy')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Medium')).toBeDisabled();
  await expect(page.locator('#difficultyStatus')).toContainText('title screen');
  await choose('DONE');
  await expect(button(page, 'RESUME')).toBeFocused();
  await choose('TITLE');
  await expect(button(page, 'DAILY COMMUTE')).toBeVisible();
  await choose('SETTINGS');
  await expect(button(page, 'Medium')).toBeEnabled();
  await choose('6ix Hell');
  await choose('DONE');
  await page.reload();
  await choose('SETTINGS');
  await expect(button(page, '6ix Hell')).toHaveAttribute('aria-pressed', 'true');
  await choose('DONE');
  await expect(button(page, 'DAILY COMMUTE')).toBeFocused();
});

test('a blocked save still lets players change difficulty for the session', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw Error('blocked'); } });
  });
  await page.goto('/');
  await button(page, 'SETTINGS').click();
  await button(page, 'Hard').click();
  await button(page, 'DONE').click();
  await button(page, 'SETTINGS').click();
  await expect(button(page, 'Hard')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#timingStatus')).toContainText('This session only');
});

test('the live clock applies each pace to all three games', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  await page.goto('/');
  await expect(button(page, 'SETTINGS')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  await page.evaluate(() => {
    for (const event of [Drive, SpeedTrap, CoffeeRush]) {
      const init = event.init;
      event.init = function (state, random) {
        window.run = state;
        return init.call(this, state, random);
      };
    }
  });
  const tick = ms => page.clock.runFor(ms);
  const select = name => button(page, name).press('Enter');
  for (const [level, elapsed] of [['Medium', 1.8], ['Hard', 2], ['Easy', 1.5], ['6ix Hell', 2.2]]) {
    await select('SETTINGS');
    await select(level);
    await select('DONE');
    // The dialog's close event restores focus asynchronously. Wait for it
    // before sending Enter to Game Modes so the key reaches the right button.
    await expect(button(page, 'DAILY COMMUTE')).toBeFocused();
    for (const name of ['401 EXPRESS', 'SPEED CAMERA HELL', 'COFFEE RUSH']) {
      await select('GAME MODES');
      await select(name);
      await tick(1000);
      expect(await page.evaluate(() => window.run.phaseTime)).toBeCloseTo(9, 4);
      await select('START NOW');
      await tick(2000);
      expect(await page.evaluate(() => window.run.elapsed)).toBeCloseTo(elapsed, 4);
      await select('Pause drive');
      await tick(200);
      await select('TITLE');
      await tick(200);
    }
  }
});
