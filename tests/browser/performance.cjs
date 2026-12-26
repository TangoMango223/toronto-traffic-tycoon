const { test, expect } = require('@playwright/test');
const { appendFileSync } = require('node:fs');

test('report frame timing during a fixed 401 drive', async ({ page }) => {
  await page.goto('/');
  const button = name => page.getByRole('button', { name, exact: true });
  await button('CHEAT CODES').click();
  await page.locator('#code').fill('500007');
  await button('PLAY CODE').click();
  await button('START NOW').click();
  const times = await page.evaluate(() => new Promise(resolve => {
    const frames = [];
    function tick(now) {
      frames.push(now);
      if (now - frames[0] < 5000) globalThis.requestAnimationFrame(tick);
      else resolve(frames);
    }
    globalThis.requestAnimationFrame(tick);
  }));
  await expect(button('Pause drive')).toBeVisible();
  const intervals = times.slice(1).map((end, i) => end - times[i]).sort((a, b) => a - b);
  const p95 = intervals[Math.floor(intervals.length * 0.95)];
  const fps = intervals.length * 1000 / (times.at(-1) - times[0]);
  const summary = '401 Express (500007) averaged ' + fps.toFixed(1) +
    ' fps with a 95th percentile frame interval of ' + p95.toFixed(1) + ' ms.';
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  if (p95 > 50) console.warn('::warning::Slow frames in the five-second 401 sample. Compare recent runs.');
});
