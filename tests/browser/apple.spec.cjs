const { test, expect, originalPace } = require('./fixtures.cjs');
const { useLineup } = require('./lineup.cjs');

const button = (page, name) => page.getByRole('button', { name, exact: true });

test('rotation and app switching keep the code and pause the drive without fullscreen', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const rotate = page.locator('#rotate');
  await expect(rotate).toContainText('Rotation Lock');
  await expect(rotate).toBeVisible();
  await page.keyboard.press('Enter');
  await page.setViewportSize({ width: 844, height: 320 });
  await expect(button(page, 'Toggle fullscreen')).toHaveCount(0);
  await button(page, 'CHEAT CODES').tap();
  await page.locator('#code').fill('500007');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(rotate).toBeVisible();
  await page.setViewportSize({ width: 844, height: 320 });
  await expect(rotate).toBeHidden();
  await expect(page.locator('#code')).toHaveValue('500007');
  await button(page, 'PLAY CODE').tap();
  await button(page, 'START NOW').tap();
  await button(page, 'GAS').tap();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(rotate).toBeVisible();
  await page.setViewportSize({ width: 844, height: 320 });
  await button(page, 'RESUME').tap();
  await expect(button(page, 'BRAKE')).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await expect(button(page, 'RESUME')).toBeVisible();
  await expect(button(page, 'FULLSCREEN')).toHaveCount(0);
  await button(page, 'SETTINGS').tap();
  await button(page, 'BUTTONS').tap();
  await button(page, 'DONE').tap();
  await button(page, 'RESUME').tap();
  await expect(button(page, 'HONK')).toBeVisible();
});

test('both landscape directions protect pedals and menus from camera and Home indicator', async ({ page }) => {
  await page.setViewportSize({ width: 812, height: 300 });
  await page.goto('/');
  await page.addStyleTag({ content: '.mobile { --left: 54px; --right: 12px; --bottom: 21px }' });
  await button(page, 'GAME MODES').tap();
  const modes = await page.locator('#modes').boundingBox();
  expect(modes.x).toBeGreaterThanOrEqual(54);
  expect(modes.x + modes.width).toBeLessThanOrEqual(800);
  await button(page, 'SPEED CAMERA HELL').tap();
  await button(page, 'START NOW').tap();
  for (const [left, right] of [[54, 12], [12, 54]]) {
    await page.addStyleTag({ content: '.mobile { --left: ' + left + 'px; --right: ' + right + 'px }' });
    for (const name of ['BRAKE', 'GAS', 'Pause drive']) {
      await expect(button(page, name)).toBeVisible();
      const rect = await button(page, name).boundingBox();
      expect(rect.x).toBeGreaterThanOrEqual(left);
      expect(rect.x + rect.width).toBeLessThanOrEqual(812 - right);
      expect(rect.height).toBeGreaterThanOrEqual(48);
      expect(rect.y + rect.height).toBeLessThanOrEqual(279);
    }
  }
});

test('glove box drops and the next reply clear the iPhone safe areas', async ({ page }) => {
  await originalPace(page);
  await page.setViewportSize({ width: 812, height: 300 });
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  await page.goto('/');
  await page.addStyleTag({ content: '.mobile { --left: 54px; --right: 12px; --bottom: 21px }' });
  await expect(button(page, 'CHEAT CODES')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  const tap = name => button(page, name).tap();
  await tap('CHEAT CODES');
  await page.locator('#code').fill('500003');
  await tap('PLAY CODE');
  await page.clock.runFor(200);
  await tap('START NOW');
  // Coast through all twelve flashes and the pull-over.
  await page.clock.runFor(42500);
  async function target(name) {
    const rect = await button(page, name).boundingBox();
    expect(rect.x).toBeGreaterThanOrEqual(54);
    expect(rect.x + rect.width).toBeLessThanOrEqual(800);
    expect(rect.y + rect.height).toBeLessThanOrEqual(279);
    expect(rect.height).toBeGreaterThanOrEqual(48);
    return [rect.x + rect.width / 2, rect.y + rect.height / 2];
  }
  await tap('Pull Condo fob');
  await page.clock.runFor(100);
  const trash = await target('THROW OUT Condo fob');
  const give = await target('GIVE Condo fob TO OFFICER');
  await tap('THROW OUT Condo fob');
  await page.clock.runFor(100);
  // WebKit exposes drag input through the mouse API.
  for (const [label, corner] of [['Licence', trash], ['Ketchup', give], ['TTC transfer', trash], ['2019 receipt', give]]) {
    await page.mouse.move(...await target('Pull ' + label));
    await page.mouse.down();
    await page.mouse.move(...corner);
    await page.mouse.up();
    await page.clock.runFor(100);
  }
  await page.clock.runFor(5400);
  await target('A sandwich.');
  await tap('A sandwich.');
  await page.clock.runFor(2100);
  await expect(button(page, 'To the diner?')).toBeVisible();
});

test('a short visual viewport keeps code entry and Play Code above the keyboard', async ({ page }) => {
  await page.goto('/');
  await button(page, 'CHEAT CODES').tap();
  await page.locator('#code').fill('900006');
  await page.evaluate(() => {
    Object.defineProperties(visualViewport, { height: { value: 105 }, offsetTop: { value: 24 } });
    visualViewport.dispatchEvent(new Event('resize'));
  });
  for (const control of [page.locator('#code'), button(page, 'PLAY CODE')]) {
    const box = await control.boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(24);
    expect(box.y + box.height).toBeLessThanOrEqual(129);
  }
  await button(page, 'PLAY CODE').tap();
  await button(page, 'START NOW').tap();
  await button(page, 'Pause drive').tap();
  await expect(button(page, 'RESUME')).toBeVisible();
});

test('a held walk and flicks order coffee, catch the 504 and save the streak', async ({ page }) => {
  await originalPace(page);
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  await page.goto('/');
  await expect(button(page, 'CHEAT CODES')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  await button(page, 'CHEAT CODES').tap();
  await page.locator('#code').fill('900006');
  await button(page, 'PLAY CODE').tap();
  await page.clock.runFor(200);
  await button(page, 'START NOW').tap();
  await page.clock.runFor(200);
  // WebKit exposes pointer drags through the mouse API. Use touch for the action.
  async function drag(dx, dy, hold = 0) {
    await page.mouse.move(300, 190);
    await page.mouse.down();
    await page.mouse.move(300 + dx, 190 + dy);
    if (hold) await page.clock.runFor(hold);
    await page.mouse.up();
    await page.clock.runFor(200);
  }
  await drag(-60, 0, 400);
  await drag(0, -60);
  await drag(0, -60);
  await page.clock.runFor(1000);
  await button(page, 'ORDER').tap();
  await page.clock.runFor(200);
  await drag(60, 0);
  await drag(60, 0);
  await page.clock.runFor(2600);
  await button(page, 'GRAB').tap();
  await page.clock.runFor(200);
  await expect(button(page, 'GRAB')).toHaveCount(0);
  for (let i = 0; i < 7; i++) await drag(60, 0);
  await drag(0, 60);
  // Let the three remaining lives expire, then check the completed shift.
  await page.clock.runFor(53000);
  await button(page, 'RECEIPT').tap();
  await expect(page.locator('#account')).toContainText('CAUGHT THE 504!');
  await expect(page.locator('#account p').filter({ hasText: 'DOUBLE DOUBLE' })).toHaveCount(1);
  await expect(page.locator('#account p').filter({ hasText: 'STILL IN LINE' })).toHaveCount(3);
  expect(await page.evaluate(() => localStorage.getItem('toronto-traffic-tycoon-rush-best'))).toBe('1');
});

test.describe('iPad Home Screen', () => {
  test.use({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
    viewport: { width: 1024, height: 768 } });
  test('opens without redundant fullscreen and replays Daily', async ({ page }) => {
    test.slow();
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'standalone', { value: true });
      Object.defineProperty(document, 'fullscreenEnabled', { value: true });
      window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
    });
    await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
    await page.goto('/');
    await expect(button(page, 'DAILY COMMUTE')).toBeVisible();
    await expect(button(page, 'Toggle fullscreen')).toHaveCount(0);
    await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
    await button(page, 'DAILY COMMUTE').tap();
    await page.clock.runFor(180000);
    await button(page, 'RECEIPT').tap();
    await expect(page.locator('#account')).toContainText('CAMERAS /');
    await button(page, 'BACK').tap();
    await button(page, 'REPLAY').tap();
    await page.clock.runFor(200);
    await expect(button(page, 'START NOW')).toBeVisible();
  });
});

test.describe('full lineup', () => {
  useLineup(false);
  test('keeps the pause notice on iPhone', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mobile play is paused' })).toBeVisible();
    await expect(page.locator('canvas, #controls')).toHaveCount(0);
  });
});
