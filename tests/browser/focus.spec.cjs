const { test, expect } = require('@playwright/test');
const { useLineup } = require('./lineup.cjs');

useLineup(true);

test('the three standalone games work on wide and narrow screens', async ({ page, hasTouch }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const button = name => page.getByRole('button', { name, exact: true });
  const select = name => hasTouch ? button(name).tap() : button(name).press('Enter');
  const games = ['401 EXPRESS', 'SPEED CAMERA HELL', 'COFFEE RUSH'];
  await page.goto('/');
  for (const width of [1280, 400]) {
    await page.setViewportSize({ width, height: 720 });
    for (const name of games) {
      await expect(button(name)).toBeHidden();
      await select('GAME MODES');
      await expect(button(name)).toBeInViewport({ ratio: 1 });
      await select(name);
      await select('START NOW');
      await expect(button('START NOW')).toHaveCount(0);
      if (hasTouch) {
        const pad = { '401 EXPRESS': 'HONK', 'SPEED CAMERA HELL': 'BRAKE', 'COFFEE RUSH': 'UP' };
        await button(pad[name]).tap();
      }
      await select('Pause drive');
      await select('TITLE');
      await expect(button('GAME MODES')).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test('Game Modes and Cheat Codes offer only the active games', async ({ page, hasTouch }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const select = locator => hasTouch ? locator.tap() : locator.press('Enter');
  const games = ['401 EXPRESS', 'SPEED CAMERA HELL', 'COFFEE RUSH'];
  const codes = ['500007', '500003', '900006'];
  const tips = ['Markham Rd', 'same speed targets', 'fast left line'];
  await page.goto('/');
  for (const menu of ['GAME MODES', 'CHEAT CODES']) {
    const modes = menu === 'GAME MODES';
    await page.setViewportSize({ width: modes ? 1280 : 400, height: 720 });
    const choices = page.locator(modes ? '#modeChoices button' : '#codeChoices button');
    await select(button(menu));
    await expect(choices).toHaveCount(3);
    if (modes) {
      for (const [i, name] of games.entries()) await expect(choices.nth(i)).toHaveAccessibleName(name);
      for (const [width, height] of [[1280, 720], [400, 720], [480, 320]]) {
        await page.setViewportSize({ width, height });
        await expect(choices.locator('canvas:visible')).toHaveCount(3);
        for (const choice of await choices.all()) await expect(choice).toBeInViewport({ ratio: 1 });
      }
      await page.keyboard.press('Escape');
    } else {
      await expect(choices).toContainText(games);
      await expect(choices).toContainText(tips);
      await expect(page.locator('#codeSummary')).toContainText('same challenge');
      for (const code of ['500000', '500017', '900000', '261226']) {
        await page.locator('#code').fill(code);
        await page.keyboard.press('Enter');
        await expect(page.locator('#codeSummary')).toContainText('listed codes');
      }
      await select(button('BACK'));
    }
    await expect(button(menu)).toBeFocused();
    for (const [i, name] of games.entries()) {
      await select(button(menu));
      if (modes || hasTouch) await select(choices.nth(i));
      else await page.locator('#code').fill(codes[i]);
      if (!modes) {
        await expect(page.locator('#code')).toHaveValue(codes[i]);
        await expect(page.locator('#codeSummary')).toContainText(name);
        await expect(page.locator('#codeSummary')).toContainText(tips[i]);
        await select(button('PLAY CODE'));
      }
      await select(button('START NOW'));
      if (hasTouch) await expect(button(['HONK', 'BRAKE', 'UP'][i])).toBeVisible();
      await select(button('Pause drive'));
      await select(button('TITLE'));
    }
  }
});

test('only active games launch, including after help and settings', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  await page.goto('/');
  await expect(button('GAME MODES')).toBeVisible();
  await expect(page.locator('#controls button')).toHaveText([
    'DAILY COMMUTE', 'GAME MODES', 'CHEAT CODES',
    'LOOK (T)', 'Toggle fullscreen', 'How to play', 'SETTINGS',
  ]);
  await expect(page.locator('#singleChoices button')).toHaveCount(0);
  for (const key of ['r', 'g', 'c']) await page.keyboard.press(key);
  await button('How to play').click();
  await expect(button('DAILY')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await button('SETTINGS').click();
  await button('Wait for me').click();
  await button('DONE').click();
  await expect(button('DAILY COMMUTE')).toBeFocused();
  for (const key of ['Enter', '2', '3', '1', 'h']) {
    await page.keyboard.press(key);
    await expect(button('START NOW')).toBeVisible();
    await page.keyboard.press('p');
    await button('RESTART').click();
    await expect(button('START NOW')).toBeVisible();
    await page.keyboard.press('p');
    await button('TITLE').click();
    await expect(button('GAME MODES')).toBeVisible();
  }
});

test('standalone 401 offers Next Drive twice and then a new run', async ({ page, hasTouch }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const select = name => hasTouch ? button(name).tap() : button(name).press('Enter');
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  await page.goto('/');
  await expect(button('GAME MODES')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  await select('GAME MODES');
  await select('401 EXPRESS');
  for (let round = 1; round <= 3; round++) {
    await page.clock.runFor(200);
    await select('START NOW');
    await page.clock.runFor(39000);
    await select('RECEIPT');
    await expect(page.locator('#account')).toContainText('DRIVE ' + round + '/3');
    await select('BACK');
    if (round < 3) await select('NEXT DRIVE');
  }
  await expect(button('NEXT DRIVE')).toHaveCount(0);
  await select('NEW RUN');
  await page.clock.runFor(200);
  await expect(button('START NOW')).toBeVisible();
});

test('Daily Commute finishes after the café and replays the drive', async ({ page, hasTouch }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // Run the real animation loop at ten frames per second with a fixed Toronto date.
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  await page.goto('/');
  await expect(button('DAILY COMMUTE')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  if (hasTouch) await button('DAILY COMMUTE').tap();
  else await page.keyboard.press('Enter');
  await page.clock.runFor(180000);
  await expect(button('REPLAY')).toBeVisible();
  await expect(button('RANDOM DAY')).toHaveCount(0);
  await expect(button('NEXT DRIVE')).toHaveCount(0);
  await button('RECEIPT').click();
  await expect(page.locator('#account')).toContainText('401 DRIVE 1');
  await expect(page.locator('#account')).toContainText(/CAMERAS \/ (?:[0-4]\/4\s*){3}/);
  await expect(page.locator('#account')).toContainText('POLICE / +50 PTS');
  await expect(page.locator('#account')).toContainText('STILL IN LINE');
  await button('BACK').click();
  await button('REPLAY').click();
  await page.clock.runFor(200);
  await expect(button('START NOW')).toBeVisible();
  expect(errors).toEqual([]);
});

test('500003 clears all twelve photos, earns the full POLICE bonus and replays', async ({ page, hasTouch }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const select = name => hasTouch ? button(name).tap() : button(name).press('Enter');
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.addInitScript(() => {
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 100);
  });
  await page.goto('/');
  await expect(button('CHEAT CODES')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  await select('CHEAT CODES');
  await page.locator('#code').fill('500003');
  await select('PLAY CODE');
  await page.clock.runFor(200);
  await select('START NOW');
  // Signed tenths of a second on gas (+) or brake (-), then coast to the flash.
  const holds = [2, -6, -6, 10, -7, -5, 8, -9, 3, -4, 1, 5];
  for (const [i, hold] of holds.entries()) {
    const key = hold > 0 ? 'ArrowUp' : 'ArrowDown';
    const duration = Math.abs(hold) * 100;
    if (hasTouch) {
      const pad = await button(hold > 0 ? 'GAS' : 'BRAKE').boundingBox();
      await page.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2);
      await page.mouse.down();
    } else await page.keyboard.down(key);
    await page.clock.runFor(duration);
    if (hasTouch) await page.mouse.up();
    else await page.keyboard.up(key);
    await page.clock.runFor([3000, 2600, 2400][Math.floor(i / 4)] - duration);
  }
  // Wait for the mirror and coast until the projected stop reaches the stripes.
  await page.clock.runFor(4800);
  if (hasTouch) {
    const pad = await button('BRAKE').boundingBox();
    await page.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2);
    await page.mouse.down();
  } else await page.keyboard.down('ArrowDown');
  await page.clock.runFor(1700);
  if (hasTouch) await page.mouse.up();
  else await page.keyboard.up('ArrowDown');
  await page.clock.runFor(2300);
  if (hasTouch) {
    await select('Licence');
    await select('Insurance');
  } else {
    for (const key of ['ArrowDown', 'Space', 'ArrowLeft', 'Space']) await page.keyboard.press(key);
  }
  await page.clock.runFor(5500);
  for (const [key, label] of [['ArrowDown', 'For a brake?'], ['ArrowUp', "Work. I'm late."], ['ArrowUp', 'My keys.']]) {
    await expect(button(label)).toBeInViewport();
    if (hasTouch) await select(label);
    else await page.keyboard.press(key);
    await page.clock.runFor(2100);
  }
  await page.clock.runFor(7300);
  await select('RECEIPT');
  await expect(page.locator('#account')).toContainText('POLICE / +500 PTS');
  await expect(page.locator('#account')).toContainText('CAMERAS / 4/4 4/4 4/4');
  await select('BACK');
  await select('REPLAY');
  await page.clock.runFor(200);
  await expect(button('START NOW')).toBeVisible();
});

test('losing focus pauses the camera timer and clears a held pedal', async ({ page, hasTouch }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  await page.clock.install({ time: new Date('2026-12-26T12:00:00Z') });
  await page.goto('/');
  await page.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));
  // Observe the live camera state without replacing the input or simulation.
  await page.evaluate(() => {
    const init = SpeedTrap.init;
    SpeedTrap.init = function (state, random) {
      init.call(this, state, random);
      window.cameraState = state;
    };
  });
  const sample = () => page.evaluate(() => {
    const { remaining, task } = window.cameraState;
    return { remaining, speed: task.speed, photos: task.photos.length };
  });
  await page.keyboard.press('2');
  await page.clock.runFor(100);
  await button('START NOW').click();
  await page.clock.runFor(100);
  const touch = hasTouch && await page.context().newCDPSession(page);
  const hold = async () => {
    if (!touch) return page.keyboard.down('ArrowUp');
    const { x, y, width, height } = await button('BRAKE').boundingBox();
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x: x + width / 2, y: y + height / 2 }],
    });
  };
  await hold();
  await page.clock.runFor(250);
  const held = await sample();
  expect(hasTouch ? held.speed < 65 : held.speed > 80).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.clock.runFor(5000);
  await expect(button('RESUME')).toBeVisible();
  expect(await sample()).toEqual(held);
  await page.keyboard.press('Escape');
  await page.clock.runFor(300);
  const resumed = await sample();
  expect(resumed.remaining).toBeLessThan(held.remaining);
  expect(Math.abs(resumed.speed - held.speed)).toBeLessThan(2);
  if (touch) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await hold();
    await page.clock.runFor(200);
    const braking = await sample();
    expect(braking.speed).toBeLessThan(resumed.speed - 5);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await page.clock.runFor(300);
    expect(Math.abs((await sample()).speed - braking.speed)).toBeLessThan(2);
  } else await page.keyboard.up('ArrowUp');
  await page.setViewportSize({ width: 400, height: 720 });
  await page.clock.runFor(2500);
  await expect(button('Pause drive')).toBeInViewport();
  expect((await sample()).photos).toBe(1);
});
