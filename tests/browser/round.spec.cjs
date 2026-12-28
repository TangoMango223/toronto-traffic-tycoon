const { test, expect } = require('./fixtures.cjs');

// A small, playable example. Only the test page receives this registration.
function addSignal() {
  const signal = {
    name: 'SIGNAL', duration: 8, goal: 1, total: 1,
    controls: [['Space', 'HONK']],
    win: 'HEARD YOU!', lose: 'TOO QUIET!',
    hint() { return 'SPACE TO HONK'; },
    init(s, random) { s.task.light = random() < 0.5 ? 'LEFT' : 'RIGHT'; },
    press(s, key, actions) {
      if (key === 'Space' && !s.hits) actions.hit('BEEP!');
    },
    update(s) { return s.hits === 1; },
    draw({ g, t }) {
      g.oval(t.light === 'LEFT' ? -36 : 36, 0, 14, 14, g.palette.gold);
    },
  };
  GameCards.push({
    id: 'signal', event: signal, daily: 4, code: '500099', key: '4',
    icon: 'drive', color: '#ffdc47', goal: 'HONK ONCE', tip: 'Try the horn.',
    help: input => input.touch ? 'TAP HONK' : signal.hint(),
    ready(s, input) { return { title: signal.name, action: this.help(input), goal: s.task.light }; },
  });
}

test('a fourth registration supports a complete round and disappears on removal', async ({ page, hasTouch }) => {
  const route = '**/js/assets/lineup.js';
  await page.route(route, async request => {
    const response = await request.fetch();
    const body = await response.text() + '\n(' + addSignal.toString() + ')();';
    await request.fulfill({ response, body, headers: { ...response.headers(), 'cache-control': 'no-store' } });
  });
  const button = name => page.getByRole('button', { name, exact: true });
  const click = name => button(name).click();
  const start = button('START NOW');
  await page.goto('/');
  await expect(button('DAILY COMMUTE')).toHaveAccessibleDescription(/4 games/);
  await click('GAME MODES');
  await click('SIGNAL');
  await expect(start).toHaveAccessibleDescription(/SIGNAL/);
  await click('START NOW');
  await click('Pause drive');
  await click('RESUME');
  if (hasTouch) await button('HONK').tap();
  else await page.keyboard.press('Space');
  await click('REPLAY');
  await expect(start).toHaveAccessibleDescription(/SIGNAL/);
  async function home() {
    await click('Pause drive');
    await click('TITLE');
    await expect(button('GAME MODES')).toBeVisible();
  }
  await home();
  await page.keyboard.press('4');
  await expect(start).toHaveAccessibleDescription(/SIGNAL/);
  await home();
  await click('CHEAT CODES');
  await page.locator('#code').fill('500099');
  await click('PLAY CODE');
  await expect(start).toHaveAccessibleDescription(/SIGNAL/);
  const description = await start.getAttribute('aria-description');
  await click('Pause drive');
  await click('RESTART');
  await expect(start).toHaveAccessibleDescription(description);
  await home();
  const daily = () => page.evaluate(() => {
    const game = createGame({ reset() {}, down: () => false }, { threeGameFocus: true });
    game.start(261226);
    const { state } = game;
    for (let i = 0; i < 3000 && state.mode === 'play'; i++) {
      if (state.phase === 'ready') game.startNow();
      if (state.event.name === 'SIGNAL') game.press('Space');
      game.advance(0.1);
    }
    return state.results.map(r => r.name);
  });
  const games = ['401 EXPRESS', 'SPEED CAMERA HELL', 'COFFEE RUSH'];
  expect(await daily()).toEqual([...games, 'SIGNAL']);

  await page.unroute(route);
  await page.reload();
  await expect(button('DAILY COMMUTE')).toHaveAccessibleDescription(/3 games/);
  expect(await daily()).toEqual(games);
  await page.keyboard.press('4');
  await click('GAME MODES');
  await expect(button('SIGNAL')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await click('CHEAT CODES');
  await page.locator('#code').fill('500099');
  await expect(page.locator('#codeSummary')).toContainText('listed codes');
});
