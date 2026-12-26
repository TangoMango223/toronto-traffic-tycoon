const assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
const { gzipSync } = require('node:zlib');
const { readFileSync, readdirSync, appendFileSync } = require('node:fs');
const path = require('node:path');
const { buildCommand, outputDirectory, git } = require('../../vercel.json');

process.chdir(path.resolve(__dirname, '../..'));
assert.deepEqual(git.deploymentEnabled, { '**': false, main: true },
  'Only main should deploy automatically on Vercel');
assert.equal(outputDirectory, 'dist');
execSync(buildCommand, { stdio: 'inherit' });

const html = readFileSync('dist/index.html', 'utf8');
assert.equal(html, readFileSync('toronto-traffic-tycoon.html', 'utf8'));

const assets = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), match => match[1]);
assert.ok(assets.includes('game.css') && assets.includes('js/main.js'));
const built = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter(entry => !entry.isDirectory())
  .map(entry => path.relative('dist', path.join(entry.parentPath, entry.name)).split(path.sep).join('/'));
assert.deepEqual(built.sort(), ['index.html', ...assets].sort(), 'Ship only files used by the game');
for (const asset of assets) {
  assert.deepEqual(readFileSync(path.join('dist', asset)), readFileSync(asset), asset);
}
console.log(`Verified the homepage and ${assets.length} assets in dist.`);

// Estimate a cold load with each asset compressed independently.
const files = built.map(file => readFileSync(path.join('dist', file)));
const raw = files.reduce((bytes, file) => bytes + file.length, 0);
const gzip = files.reduce((bytes, file) => bytes + gzipSync(file).length, 0);
const summary = `Game build uses ${raw} bytes across ${files.length} files, approximately ${gzip} bytes gzipped.`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
if (gzip > 160 * 1024) console.warn('::warning::Compressed game size exceeds 160 KiB. Review new assets.');
