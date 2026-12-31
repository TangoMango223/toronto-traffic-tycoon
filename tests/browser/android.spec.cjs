const { test, expect, originalPace } = require('./fixtures.cjs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { useLineup } = require('./lineup.cjs');

const button = (page, name) => page.getByRole('button', { name, exact: true });
async function openGame(page, url = '/') {
  await originalPace(page);
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  await page.goto(url);
  await expect(button(page, 'GAME MODES')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  // Observe the running game without bypassing any input or physics.
  await page.evaluate(() => {
    for (const event of [Drive, SpeedTrap, CoffeeRush]) {
      const init = event.init;
      event.init = function (state, random) {
        window.run = state;
        return init.call(this, state, random);
      };
    }
  });
  const tap = name => button(page, name).tap();
  const tick = ms => page.clock.runFor(ms);
  async function start(code) {
    await tap('CHEAT CODES');
    await page.locator('#codeChoices button').filter({ hasText: code }).tap();
    await tap('PLAY CODE');
    await tick(200);
    await tap('START NOW');
  }
  const session = await page.context().newCDPSession(page);
  const touch = (type, ...touchPoints) =>
    session.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints });
  const point = async name => {
    const { x, y, width, height } = await button(page, name).boundingBox();
    return { x: x + width / 2, y: y + height / 2, id: 1 };
  };
  return { tap, tick, start, touch, point };
}

test('turn sideways before starting, keep menus and allow optional buttons', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/');
  const prompt = page.getByRole('heading', { name: /Turn your device/ });
  await expect(prompt).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('1');
  await expect(prompt).toBeVisible();
  await page.setViewportSize({ width: 780, height: 360 });
  const tap = name => button(page, name).tap();
  await tap('CHEAT CODES');
  await page.locator('#code').fill('500007');
  await page.setViewportSize({ width: 360, height: 780 });
  await expect(prompt).toBeVisible();
  await page.setViewportSize({ width: 780, height: 360 });
  await expect(page.locator('#code')).toHaveValue('500007');
  await tap('PLAY CODE');
  await tap('START NOW');
  await tap('Pause drive');
  await tap('TITLE');
  await tap('SETTINGS');
  await tap('BUTTONS');
  await tap('DONE');
  await page.reload();
  await tap('GAME MODES');
  await tap('401 EXPRESS');
  await tap('START NOW');
  await tap('HONK');
  await tap('Pause drive');
  await tap('SETTINGS');
  await tap('SWIPES');
  await tap('DONE');
  await tap('RESUME');
  await expect(button(page, 'HONK')).toHaveCount(0);
  await expect(button(page, 'GAS')).toBeVisible();
});

test('401 steers once while accelerating and rotation releases both fingers', async ({ page }) => {
  await checkSteering(page, '/');
});

test('401 motion trial keeps swipe and pedal targets through rotation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await checkSteering(page, '/#401-motion');
});

async function checkSteering(page, url) {
  const { start, tick, touch, point, tap } = await openGame(page, url);
  await start('500007');
  await tick(100);
  const gas = await point('GAS');
  const lane = () => page.evaluate(() => window.run.task.lane);
  await touch('Start', gas);
  await touch('Start', gas, { x: 300, y: 180, id: 2 });
  await touch('Move', gas, { x: 230, y: 180, id: 2 });
  await tick(500);
  expect(await lane()).toBe(-1);
  expect(await page.evaluate(() => window.run.speed)).toBeGreaterThan(100);
  expect(await page.evaluate(() => window.run.horn)).toBe(0);
  await page.setViewportSize({ width: 360, height: 780 });
  await expect(page.locator('#rotate')).toBeVisible();
  const clock = () => page.evaluate(() => window.run.remaining);
  const paused = await clock();
  await touch('Cancel');
  await tick(1000);
  await page.setViewportSize({ width: 780, height: 360 });
  await expect(page.locator('#rotate')).toBeHidden();
  await tick(200);
  expect(await clock()).toBe(paused);
  await tap('RESUME');
  await tick(300);
  expect(await page.evaluate(() => window.run.speed)).toBeLessThan(100);
  expect(await lane()).toBe(-1);
  await touch('Start', { x: 280, y: 170 });
  await touch('Cancel');
  expect(await page.evaluate(() => window.run.horn)).toBe(0);
  await page.touchscreen.tap(280, 170);
  expect(await page.evaluate(() => window.run.horn)).toBeGreaterThan(0);
}

test('landscape pedals, glove box and branching replies work on a short screen', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 250 });
  const { start, tick, touch, point, tap } = await openGame(page);
  await start('500003');
  async function hold(name, ms) {
    await touch('Start', await point(name));
    await tick(ms);
    await touch('End');
  }
  for (const [i, tenths] of [2, -6, -6, 10, -7, -5, 8, -9, 3, -4, 1, 5].entries()) {
    const duration = Math.abs(tenths) * 100;
    await hold(tenths > 0 ? 'GAS' : 'BRAKE', duration);
    await tick([3000, 2600, 2400][Math.floor(i / 4)] - duration);
  }
  await tick(4800);
  await hold('BRAKE', 1700);
  await tick(2300);
  const request = await page.evaluate(() => window.run.task.police.request.map(item => item.label));
  expect(request).toEqual(['2019 receipt', 'Ketchup']);
  await expect(button(page, 'Pull Condo fob')).toHaveAccessibleDescription(/Find 2019 receipt and Ketchup/);
  async function drag(label, x, holdMs = 0) {
    await touch('Start', await point('Pull ' + label));
    await touch('Move', { x, y: 201, id: 1 });
    if (holdMs) await tick(holdMs);
    await touch('End');
  }
  const left = 155, right = 413;
  const clock = () => page.evaluate(() => window.run.task.police.time);
  const beforeDrop = await clock();
  await drag('Condo fob', left);
  // Check the actual result before advancing a single frame.
  expect(await page.evaluate(() => window.run.task.police.stacks.flat().some(i => i.id === 'fob'))).toBe(false);
  expect(await clock()).toBe(beforeDrop);
  await tick(100);
  await tap('Pull Licence');
  await tick(100);
  await expect(button(page, 'Pull Licence')).toBeVisible();
  const trash = button(page, 'THROW OUT Licence');
  expect((await trash.boundingBox()).height).toBeGreaterThanOrEqual(48);
  await expect(trash).toHaveAccessibleDescription('Extra item. Throw out.');
  await trash.tap();
  await tick(100);
  await drag(request[1], right, 700);
  expect(await page.evaluate(() => window.run.task.police.found.length)).toBe(1);
  await tick(100);
  await touch('Start', await point('Pull TTC transfer'));
  await touch('Move', { x: left, y: 201, id: 1 });
  await tick(200);
  await page.setViewportSize({ width: 250, height: 568 });
  await expect(page.locator('#rotate')).toBeVisible();
  const paused = await clock();
  await touch('Cancel');
  await tick(1000);
  await page.setViewportSize({ width: 568, height: 250 });
  await expect(page.locator('#rotate')).toBeHidden();
  await tick(200);
  expect(await clock()).toBe(paused);
  await tap('RESUME');
  await tick(100);
  await drag('TTC transfer', left);
  await tick(100);
  // Missing both destinations keeps the item at its starting point.
  const receipt = await point('Pull 2019 receipt');
  await drag(request[0], 284);
  await tick(100);
  expect(await point('Pull 2019 receipt')).toEqual(receipt);
  const give = button(page, 'GIVE 2019 receipt TO OFFICER');
  await expect(give).toHaveAccessibleDescription('Requested. Give to officer.');
  expect((await give.boundingBox()).height).toBeGreaterThanOrEqual(48);
  await touch('Start', receipt);
  await touch('Move', { x: right, y: 203, id: 1 });
  await touch('End');
  expect(await page.evaluate(() => window.run.task.police.awards[1])).toBe(150);
  await tick(5500);
  for (const answer of ['A sandwich.', 'To the diner?', 'The menu.']) {
    expect((await button(page, answer).boundingBox()).height).toBeGreaterThanOrEqual(48);
    await touch('Start', await point(answer));
    expect(await page.evaluate(() => window.run.task.police.phase)).toBe('reaction');
    await touch('End');
    await tick(2100);
  }
  await tick(7300);
  await tap('RECEIPT');
  await expect(page.locator('#account')).toContainText('CAMERAS / 4/4 4/4 4/4');
  await expect(page.locator('#account')).toContainText('POLICE / +500 PTS');
});

test('café swipes and a separate sprint finger order, catch, brake and board the 504', async ({ page }) => {
  const { start, tick, touch, tap, point } = await openGame(page);
  await start('900006');
  await tick(200);
  async function swipe(dx, dy, held = 0) {
    await touch('Start', { x: 230, y: 180 });
    await touch('Move', { x: 230 + dx, y: 180 + dy });
    if (held) await tick(held);
    await touch('End');
    await tick(200);
  }
  await swipe(-60, 0, 400);
  expect(await page.evaluate(() => window.run.task.x)).toBe(3);
  await swipe(0, -60);
  await swipe(0, -60);
  await swipe(0, -60);
  await tap('ORDER');
  await tick(200);
  await swipe(60, 0);
  await swipe(60, 0);
  await swipe(0, -60);
  await tick(800);
  await tap('CATCH');
  await tick(200);
  const sprint = await point('SPRINT');
  await touch('Start', sprint);
  await touch('Start', sprint, { x: 230, y: 180, id: 2 });
  await touch('Move', sprint, { x: 170, y: 180, id: 2 });
  await tick(100);
  expect(await page.evaluate(() => CoffeeRush.risky(window.run.task))).toBe(true);
  await touch('End');
  await tick(200);
  expect(await page.evaluate(() => CoffeeRush.risky(window.run.task))).toBe(false);
  await swipe(0, 60, 3300);
  expect(await page.evaluate(() => window.run.rush.wins)).toBe(1);
});

test('exiting fullscreen after a rejected lock pauses only once', async ({ page }) => {
  await page.addInitScript(() => {
    screen.orientation.lock = async direction => {
      window.lockTried = direction;
      throw new DOMException('Lock unavailable');
    };
  });
  await page.goto('/');
  await button(page, 'Toggle fullscreen').tap();
  await expect.poll(() => page.evaluate(() => window.lockTried)).toBe('landscape');
  await button(page, 'DAILY COMMUTE').tap();
  await button(page, 'START NOW').tap();
  await page.evaluate(async () => {
    await document.exitFullscreen();
    window.dispatchEvent(new Event('blur'));
  });
  await button(page, 'RESUME').tap();
  await expect(button(page, 'GAS')).toBeVisible();
});

test('fullscreen denial leaves Daily playable through receipt and replay offline', async ({ page }) => {
  await page.context().setOffline(true);
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = () => Promise.reject(new DOMException('Denied'));
  });
  const file = pathToFileURL(resolve(__dirname, '../../toronto-traffic-tycoon.html'));
  const { tap, tick } = await openGame(page, file.href);
  await tap('Toggle fullscreen');
  await tap('DAILY COMMUTE');
  await tick(180000);
  await tap('RECEIPT');
  for (const line of ['401 DRIVE 1', 'CAMERAS /', 'STILL IN LINE']) {
    await expect(page.locator('#account')).toContainText(line);
  }
  await tap('BACK');
  await tap('REPLAY');
  await tick(200);
  await expect(button(page, 'START NOW')).toBeVisible();
});

test.describe('full lineup', () => {
  useLineup(false);
  test('Android keeps the notice outside the three-game build', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mobile play is paused' })).toBeVisible();
    await expect(page.locator('canvas, #controls')).toHaveCount(0);
  });
});
