const { mkdirSync, writeFileSync } = require('node:fs');
const { resolve, dirname } = require('node:path');
const { pathToFileURL } = require('node:url');
const { test, expect, originalPace } = require('./fixtures.cjs');

// Render the same steps on both revisions with the same fonts and browser.
async function capture(context, info, base, mobile) {
  const page = await context.newPage();
  // Compare matching moments, including the police stop after the twelfth flash.
  await originalPace(page);
  const file = base ? resolve(process.env.VISUAL_BASE, 'toronto-traffic-tycoon.html')
    : resolve(__dirname, '../../dist/index.html');
  const button = name => page.getByRole('button', { name, exact: true });
  const snap = async name => {
    const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
    const filename = name + '.png';
    if (base) {
      const path = info.snapshotPath(filename);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, png);
    } else {
      expect.soft(png).toMatchSnapshot(filename);
    }
  };
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  await page.addInitScript(() => {
    globalThis.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  const open = async () => {
    await page.goto(pathToFileURL(file).href);
    await page.clock.runFor(300);
  };
  await open();
  if (mobile) {
    await expect(page.getByRole('heading', { name: 'Mobile play is paused' })).toBeVisible();
    await snap('mobile');
  } else {
    await snap('title');
    await button('GAME MODES').click();
    await page.clock.runFor(300);
    await snap('games');
    await page.setViewportSize({ width: 400, height: 720 });
    await page.evaluate(() => globalThis.dispatchEvent(new Event('resize')));
    await page.clock.runFor(300);
    await snap('narrow');
    await page.setViewportSize({ width: 1280, height: 720 });
    for (const [code, scene] of [['500007', 'highway'], ['500003', 'camera'], ['900006', 'cafe']]) {
      await open();
      await button('CHEAT CODES').click();
      await page.locator('#code').fill(code);
      await button('PLAY CODE').click();
      await page.clock.runFor(300);
      await button('START NOW').click();
      await page.clock.runFor(1500);
      await snap(scene);
      if (scene === 'highway') {
        await page.keyboard.press('p');
        await page.clock.runFor(300);
        await snap('pause');
        await button('SETTINGS').click();
        await snap('settings');
      }
      if (scene === 'camera') {
        await page.clock.runFor(32000);
        await snap('police');
        await page.clock.runFor(60000);
        await expect(button('REPLAY')).toBeVisible();
        await snap('results');
      }
    }
  }
  await page.close();
}

for (const mobile of [false, true]) {
  test.describe(mobile ? 'phone' : 'desktop', () => {
    if (mobile) test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    test('compare the base and proposed screens', async ({ context }, info) => {
      await context.setOffline(true);
      await capture(context, info, true, mobile);
      await capture(context, info, false, mobile);
    });
  });
}
