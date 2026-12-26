const { test, expect } = require('@playwright/test');
const { useLineup } = require('./lineup.cjs');

useLineup(false);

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
  const startNow = button('START NOW');
  await expect(startNow).toBeVisible();
  if (hasTouch) await startNow.tap();
  else await page.keyboard.press('Enter');
  await expect(startNow).toBeHidden();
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

test('instruction time and player name persist and can be changed while paused', async ({ page, hasTouch }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const choose = name => hasTouch ? button(name).tap() : button(name).click();
  await page.goto('/');
  await choose('SETTINGS');
  await expect(button('10 seconds')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('John Smith')).toHaveAttribute('aria-pressed', 'true');
  await choose('Jane Smith');
  await choose('Wait for me');
  await choose('DONE');
  await page.reload();
  await choose('SETTINGS');
  await expect(button('Wait for me')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('Jane Smith')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('John Smith')).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Escape');
  await expect(button('DAILY COMMUTE')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(button('START NOW')).toBeVisible();
  await choose('Pause drive');
  await choose('SETTINGS');
  await choose('30 seconds');
  await choose('DONE');
  await expect(button('RESUME')).toBeFocused();
  await page.keyboard.press('Enter');
  await choose('START NOW');
  await expect(button('START NOW')).toBeHidden();
});

test('coffee accepts taps after Start and cup picks after the shuffle', async ({ page, hasTouch }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const choose = name => hasTouch ? button(name).tap() : button(name).click();
  await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
  await page.goto('/');
  await page.clock.pauseAt(new Date('2026-12-24T12:01:00Z'));
  async function visit(code) {
    await choose('REPLAY CODES');
    await page.locator('#code').fill(code);
    await page.locator('#code').press('Enter');
    await page.clock.runFor(48);
    await expect(button('START NOW')).toBeVisible();
  }
  async function checkWin(message) {
    await page.clock.runFor(2800);
    await choose('RECEIPT');
    await expect(page.locator('#account')).toContainText(message);
    await choose('BACK');
  }
  await visit('900000');
  await expect(button('TAP')).toBeHidden();
  await choose('START NOW');
  await page.clock.runFor(48);
  for (let i = 0; i < 5; i++) {
    if (hasTouch) await button('TAP').tap();
    else await page.keyboard.press('Space');
  }
  await checkWin('THE BANK CAVED!');
  await choose('TITLE');
  await page.clock.runFor(48);
  await visit('900047');
  await expect(button('>')).toBeHidden();
  await choose('START NOW');
  await page.clock.runFor(2000);
  await expect(button('>')).toBeHidden();
  await page.keyboard.press('ArrowLeft'); // Too early to count.
  await page.clock.runFor(500);
  if (hasTouch) await button('>').tap();
  else await page.keyboard.press('ArrowRight');
  await checkWin('FOUND YOUR CAFFEINE!');
});

test('settings still work for this session when storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'SETTINGS' }).click();
  const quick = page.getByRole('button', { name: '2 seconds', exact: true });
  await quick.click();
  const jane = page.getByRole('button', { name: 'Jane Smith' });
  await jane.click();
  await expect(jane).toHaveAttribute('aria-pressed', 'true');
  await expect(quick).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#timingStatus')).toContainText('This session only');
});

test('Look follows the theme and stays usable after returning to the title', async ({ page, hasTouch }) => {
  await page.goto('/');
  const look = page.locator('#lookButton');
  await expect(look).toBeInViewport({ ratio: 1 });
  if (hasTouch) await look.tap();
  else await page.keyboard.press('t');
  const picker = page.locator('#lookPicker');
  await picker.getByRole('button', { name: 'Night Shift', exact: true }).click();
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

test('a READY hold wins the wallet and stray Space leaves the scorecard open', async ({ page, hasTouch }) => {
  await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
  await page.goto('/');
  const button = name => page.getByRole('button', { name, exact: true });
  await button('REPLAY CODES').click();
  await page.locator('#code').fill('900023');
  await page.clock.pauseAt(new Date('2026-12-24T12:01:00Z'));
  await page.locator('#code').press('Enter');
  await page.clock.runFor(9500);
  // Playwright's tap releases immediately. Keep a finger down across the READY boundary.
  const touch = hasTouch && await page.context().newCDPSession(page);
  if (touch) {
    const pad = await button('HOLD').boundingBox();
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: pad.x + pad.width / 2, y: pad.y + pad.height / 2 }],
    });
  } else {
    await page.keyboard.down('Space');
  }
  await page.clock.runFor(1620);
  if (touch) await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  else await page.keyboard.up('Space');
  await page.clock.runFor(3300);
  await expect(button('REPLAY')).toBeVisible();
  await page.keyboard.press('Space');
  await page.clock.runFor(100);
  await expect(button('REPLAY')).toBeVisible();
  await button('RECEIPT').click();
  await expect(page.locator('#account')).toContainText(/PLAY [1-9]\d*\s+COFFEE \+300\s+TIME \+180/);
  await button('BACK').click();
  await button('REPLAY').press('Enter');
  await page.clock.runFor(100);
  await expect(button('Pause drive')).toBeVisible();
});
