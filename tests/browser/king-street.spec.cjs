const { test, expect, originalPace } = require('./fixtures.cjs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

test('900006 survives two misses and boards with the donut via the clear 504 door', async ({ page, hasTouch, isMobile }, info) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const choose = name => hasTouch ? button(name).tap() : button(name).press('Enter');
  const tick = ms => page.clock.runFor(ms);
  const pads = info.project.name === 'android';
  if (isMobile) await page.setViewportSize({ width: 568, height: 250 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await originalPace(page);
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(resolve(__dirname, '../../toronto-traffic-tycoon.html')).href);
  await expect(button('CHEAT CODES')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  // Read the actual canvas captions while exercising the real controls.
  await page.evaluate(() => {
    const draw = drawRushHud;
    window.drawRushHud = (graphics, ...args) => {
      window.captions = [];
      draw({ ...graphics, letters(text, ...rest) {
        window.captions.push(text);
        graphics.letters(text, ...rest);
      } }, ...args);
    };
  });
  const captions = () => page.evaluate(() => window.captions);
  if (pads) {
    await choose('SETTINGS');
    await choose('BUTTONS');
    await choose('DONE');
  }
  await choose('CHEAT CODES');
  await page.locator('#code').fill('900006');
  await choose('PLAY CODE');
  await tick(200);
  await choose('START NOW');
  await tick(12400);
  expect(await captions()).toContain('NEXT POT');
  await tick(10200);
  expect(await captions()).toEqual(expect.arrayContaining(['1 LIFE', 'RUSH 3']));
  async function walk(direction, count = 1) {
    const [pad, dx, dy] = { Left: ['←', -50, 0], Right: ['→', 50, 0],
      Up: ['UP', 0, -50], Down: ['DOWN', 0, 50] }[direction];
    for (let i = 0; i < count; i++) {
      if (!hasTouch) await page.keyboard.press('Arrow' + direction);
      else if (pads || !isMobile) await choose(pad);
      else {
        await page.mouse.move(210, 130);
        await page.mouse.down();
        await page.mouse.move(210 + dx, 130 + dy);
        await page.mouse.up();
      }
      await tick(200);
    }
  }
  async function action(name) {
    if (hasTouch) await choose(name);
    else await page.keyboard.press('Space');
    await tick(200);
  }
  await walk('Left', 3);
  await walk('Up', 3);
  await tick(400);
  await action('ORDER');
  await walk('Left', 3);
  await action('DONUT');
  await walk('Up');
  await walk('Right', 7);
  await tick(1200);
  expect(await captions()).toEqual(expect.arrayContaining(['JOHN / STAR', 'GRAB AT 3']));
  expect(await captions()).toContain('LET US OFF!');
  if (isMobile) {
    await page.setViewportSize({ width: 250, height: 568 });
    await expect(page.locator('#rotate')).toBeVisible();
    await page.setViewportSize({ width: 568, height: 250 });
    // The game skips all animation frames while the portrait dialog is open.
    await expect(page.locator('#rotate')).toBeHidden();
  } else await choose('Pause drive');
  await tick(200);
  await choose('SETTINGS');
  await choose('Jane Smith');
  await choose('DONE');
  await tick(9000);
  await choose('RESUME');
  await tick(100);
  expect(await captions()).toContain('JANE / STAR');
  await action('GRAB');
  await tick(1000);
  await walk('Right');
  await walk('Down', 12);
  expect(await captions()).toContain('CAUGHT THE 504!');
  await tick(17000);
  await choose('RECEIPT');
  const lines = page.locator('#account p');
  for (const line of ['LAST DONUT +100 PTS', 'CAUGHT THE 504!']) {
    await expect(lines.filter({ hasText: line })).toHaveCount(1);
  }
  await choose('BACK');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(card) { window.scoreCard = card; },
    } });
  });
  await choose('COPY CARD');
  const card = await page.evaluate(() => window.scoreCard.split('\n'));
  expect(card.filter(line => line.includes('WINDOW SEAT'))).toEqual([]);
  expect(card.filter(line => line.includes('LAST DONUT'))).toEqual(['LAST DONUT +100 PTS']);
  await choose('REPLAY');
  await tick(200);
  await expect(button('START NOW')).toBeVisible();
});

test('early catch and fifth-visit balance use real controls and persist a separate five-visit score', async ({ page, hasTouch, isMobile }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const choose = name => hasTouch ? button(name).tap() : button(name).press('Enter');
  const tick = ms => page.clock.runFor(ms);
  if (isMobile) await page.setViewportSize({ width: 568, height: 250 });
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
    localStorage.setItem('toronto-traffic-tycoon-difficulty', 'easy');
    localStorage.setItem('toronto-traffic-tycoon-mobile-movement', 'buttons');
  });
  await page.goto('/');
  await expect(button('CHEAT CODES')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  await page.evaluate(() => {
    const init = CoffeeRush.init;
    CoffeeRush.init = (state, random) => {
      window.run = state;
      init(state, random);
    };
  });
  await choose('CHEAT CODES');
  await page.locator('#code').fill('900006');
  await choose('PLAY CODE');
  await tick(200);
  await choose('START NOW');
  // Easy has five lives. Leave the first four visits idle, with real transitions.
  await tick(83200);
  expect(await page.evaluate(() => window.run.rush.visit)).toBe(5);
  async function press(key, label, count = 1) {
    for (let i = 0; i < count; i++) {
      if (hasTouch) await choose(label);
      else await page.keyboard.press(key);
      await tick(300);
    }
  }
  await press('ArrowRight', '→', 3);
  await press('ArrowUp', 'UP', 5);
  await tick(400);
  await press('Space', 'ORDER');
  await press('ArrowLeft', '←', 2);
  await tick(2600);
  await press('Space', 'CATCH');
  expect(await page.evaluate(() => window.run.task.caught)).toBe(true);
  await press('ArrowLeft', '←', 4);
  await press('ArrowDown', 'DOWN', 9);
  const before = await page.evaluate(() => window.run.task.ride);
  expect(before.checks).toBe(0);
  await choose('Pause drive');
  await tick(1200);
  expect(await page.evaluate(() => window.run.task.ride)).toEqual(before);
  await choose('RESUME');
  await tick(100);
  await press('ArrowLeft', '←', 2);
  await tick(500);
  expect(await page.evaluate(() => window.run.task.ride.points)).toBe(50);
  await tick(4200);
  const result = await page.evaluate(() => ({
    wins: window.run.rush.wins, score: window.run.score,
    five: Number(localStorage.getItem('toronto-traffic-tycoon-rush-five-easy')),
    streak: Number(localStorage.getItem('toronto-traffic-tycoon-rush-best-easy')),
    hard: localStorage.getItem('toronto-traffic-tycoon-rush-five'),
  }));
  expect(result).toMatchObject({ wins: 1, streak: 1, hard: null });
  expect(result.five).toBe(result.score);
  expect(result.five).toBeGreaterThan(500);
});
