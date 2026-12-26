const { test, expect } = require('@playwright/test');

test('Coffee Rush orders, picks up and catches the streetcar', async ({ page, hasTouch }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // 900006 starts with three matching orders on the left and pickup at the left mat.
  await page.addInitScript(() => { Math.random = () => 0.000065; });
  await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
  await page.goto('/');
  await page.clock.pauseAt(new Date('2026-12-24T12:01:00Z'));
  // The café draws pixel lettering, so capture the labels passed to the renderer each frame.
  await page.evaluate(() => {
    const draw = drawRushHud;
    window.drawRushHud = (graphics, ...args) => {
      window.cafeText = [];
      draw({ ...graphics, letters(text, ...rest) {
        window.cafeText.push(text);
        graphics.letters(text, ...rest);
      } }, ...args);
    };
  });
  const labels = () => page.evaluate(() => window.cafeText);
  const button = name => page.getByRole('button', { name, exact: true });
  const advance = n => page.clock.runFor(n);
  const act = async (key, name, n = 1, delay = 208) => {
    for (let i = 0; i < n; i++) {
      if (hasTouch) await button(name).tap();
      else await page.keyboard.press(key);
      await advance(delay);
    }
  };
  if (hasTouch && !await button('COFFEE RUSH').isVisible()) await button('GAME MODES').tap();
  await act('h', 'COFFEE RUSH');
  await act('Enter', 'START NOW');
  await act('a', '←', 3);
  await act('w', 'UP', 2);
  await advance(1000);
  await act('Space', 'ORDER');
  expect(await labels()).toEqual(expect.arrayContaining(['JOHN', expect.stringMatching(/^WATCH FOR JOHN\b/)]));
  await act('p', 'Pause drive');
  const choose = name => hasTouch ? button(name).tap() : button(name).click();
  await choose('SETTINGS');
  await choose('Jane Smith');
  await choose('DONE');
  await act('Escape', 'RESUME', 1, 32);
  expect(await labels()).toEqual(expect.arrayContaining(['JANE', expect.stringMatching(/^WATCH FOR JANE\b/)]));
  await act('d', '→', 2);
  await advance(2600);
  expect(await labels()).toEqual(expect.arrayContaining(['JANE', 'JANE!']));
  await act('Space', 'GRAB');
  await act('d', '→', 7);
  await act('s', 'DOWN');
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem('toronto-traffic-tycoon-rush-best'))).toBe('1');
  await advance(750);
  await expect(button('START NOW')).toHaveCount(0);
  expect(errors).toEqual([]);
});
