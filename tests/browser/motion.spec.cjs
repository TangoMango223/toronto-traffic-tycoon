const { test, expect } = require('./fixtures.cjs');

// Drive the real animation loop with exact timestamps. Record canvas destination
// rectangles, including the renderer's rounding of sprite height and position.
async function opening(page, trial) {
  await page.goto(trial ? '/?sample=2#401-motion' : '/?sample=1');
  return page.evaluate(() => {
    const ctx = document.getElementById('world').getContext('2d');
    const paint = ctx.drawImage;
    let bottom, run;
    ctx.drawImage = function (sprite, x, y, w, h) {
      // The first row on 500007 has a van or a truck 49 m ahead.
      if (sprite.width === 72 && [46, 67].includes(sprite.height)) bottom = Math.max(bottom, y + h);
      return paint.apply(this, arguments);
    };
    const init = Drive.init;
    Drive.init = (state, random) => {
      run = state;
      init(state, random);
    };
    const click = label => [...document.querySelectorAll('button')].find(b => b.textContent === label).click();
    const start = 10000;
    window.paintFrame(start);
    click('CHEAT CODES');
    const field = document.getElementById('code');
    field.value = '500007';
    field.dispatchEvent(new Event('input'));
    click('PLAY CODE');
    window.paintFrame(start);
    click('START NOW');
    const rows = [], distances = [];
    for (let i = 0; i <= 30; i++) {
      bottom = 0;
      window.paintFrame(start + i * 1000 / 60);
      rows.push(bottom);
      distances.push(run.distance);
    }
    return { rows, distances, smooth: ctx.imageSmoothingEnabled };
  });
}

function longestHold(rows) {
  let longest = 1, consecutive = 1;
  for (let i = 1; i < rows.length; i++) {
    consecutive = rows[i] === rows[i - 1] ? consecutive + 1 : 1;
    longest = Math.max(consecutive, longest);
  }
  return longest;
}

for (const [difficulty, look] of [['easy', 'sunset'], ['medium', 'lake'], ['hard', 'night'], ['6ix-hell', 'night']]) {
  test('401 tyres follow the road on ' + difficulty + ' without changing distance', async ({ page }) => {
    await page.setViewportSize({ width: 568, height: 250 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(({ difficulty, look }) => {
      localStorage.setItem('toronto-traffic-tycoon-difficulty', difficulty);
      localStorage.setItem('toronto-traffic-tycoon-look', look);
      window.requestAnimationFrame = fn => { window.paintFrame = fn; };
    }, { difficulty, look });
    const base = await opening(page, false);
    const trial = await opening(page, true);
    expect(trial.smooth).toBe(false);
    expect(trial.distances).toEqual(base.distances);
    expect(trial.rows).toEqual(base.distances.map(d => Math.round(125 + 79.11 * 32 / (81 - d))));
    expect(longestHold(trial.rows)).toBeLessThan(longestHold(base.rows));
  });
}
