const { test, expect } = require('./fixtures.cjs');
const { appendFileSync } = require('node:fs');

// Opt in locally to paired mobile samples. Never run timing comparisons in parallel.
const compare = process.env.COMPARE_401 === '1';
const samples = compare ? ['500007', '500007#401-motion'] : ['500007', '500003', '900006'];
if (compare) {
  const { devices } = require('@playwright/test');
  test.use({ ...devices['Galaxy S24 landscape'], viewport: { width: 568, height: 250 }, deviceScaleFactor: 1 });
}

// Keep the clock real. Scripted outcomes are checked separately in the Node suites.
for (const level of ['medium', 'hard', 'easy', '6ix-hell']) {
  for (const sample of samples) {
    const [code, trial] = sample.split('#');
    test('frame timing for ' + sample + ' on ' + level, async ({ page }) => {
      await page.addInitScript(id => globalThis.localStorage.setItem('toronto-traffic-tycoon-difficulty', id), level);
      await page.goto(trial ? '/#' + trial : '/');
      const button = name => page.getByRole('button', { name, exact: true });
      await button('CHEAT CODES').click();
      await page.locator('#code').fill(code);
      await button('PLAY CODE').click();
      await button('START NOW').click();
      // Walk across the back aisle or move the needle through the first flash.
      const key = code === '900006' ? 'ArrowLeft' : code === '500003' ? 'ArrowUp' : null;
      if (key) await page.keyboard.down(key);
      const times = await page.evaluate(() => new Promise(resolve => {
        const frames = [];
        function tick(now) {
          frames.push(now);
          if (now - frames[0] < 5000) globalThis.requestAnimationFrame(tick);
          else resolve(frames);
        }
        globalThis.requestAnimationFrame(tick);
      }));
      if (key) await page.keyboard.up(key);
      await expect(button('Pause drive')).toBeVisible();
      const intervals = times.slice(1).map((end, i) => end - times[i]).sort((a, b) => a - b);
      const percentile = p => intervals[Math.floor(intervals.length * p)].toFixed(1);
      const p95 = percentile(0.95);
      const fps = intervals.length * 1000 / (times.at(-1) - times[0]);
      const summary = sample + ' (' + level + ') averaged ' + fps.toFixed(1) +
        ' fps, median ' + percentile(0.5) + ' ms, p95 ' + p95 + ' ms, gaps over 50 ms ' +
        intervals.filter(ms => ms > 50).length + '.';
      console.log(summary);
      if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
      if (p95 > 50) console.warn('::warning::Slow frames in the five-second sample. Compare recent runs.');
    });
  }
}
