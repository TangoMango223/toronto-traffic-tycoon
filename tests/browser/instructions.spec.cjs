const { test, expect, originalPace } = require('./fixtures.cjs');

test('ready cues follow the device, explain the actual round and leave play unobstructed', async ({ page, hasTouch, isMobile }, info) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const select = name => hasTouch ? button(name).tap() : button(name).click();
  if (isMobile) await page.setViewportSize({ width: 568, height: 250 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await originalPace(page);
  await page.goto('/');
  if (!isMobile) await page.setViewportSize({ width: 400, height: 720 });
  await select('SETTINGS');
  await select('Wait for me');
  const buttons = info.project.name === 'android';
  if (buttons) await select('BUTTONS');
  await select('DONE');
  await select('How to play');
  const swipes = isMobile && !buttons;
  await expect(button('BACK')).toHaveAccessibleDescription(swipes ? /SWIPE AND HOLD/ : hasTouch ? /TAP ARROWS/ : /SPACE/);
  await select('BACK');
  const cases = [
    ['500007', swipes ? /SWIPE TO DODGE/ : hasTouch ? /TAP ← → TO DODGE/ : /← → TO DODGE/],
    ['500003', hasTouch ? /CLEAR 9\/12.*HOLD GAS TO 83-97/ : /HOLD ↑ GAS TO 83-97/],
    ['900006', swipes ? /SWIPE TO FOOTPRINTS/ : hasTouch ? /TAP ARROWS TO FOOTPRINTS/ : /USE ARROWS TO FOOTPRINTS/],
  ];
  for (const [code, cue] of cases) {
    await select('CHEAT CODES');
    await page.locator('#code').fill(code);
    await select('PLAY CODE');
    const start = button('START NOW');
    await expect(start).toHaveAccessibleDescription(cue);
    await expect(start).toBeInViewport({ ratio: 1 });
    if (code === '500003' && hasTouch) {
      await expect(button('GAS')).toBeInViewport({ ratio: 1 });
      await expect(button('BRAKE')).toBeInViewport({ ratio: 1 });
    }
    await select('Pause drive');
    await select('RESUME');
    await expect(start).toHaveAccessibleDescription(cue);
    await select('START NOW');
    await expect(start).toHaveCount(0);
    await select('Pause drive');
    await select('TITLE');
  }
});
