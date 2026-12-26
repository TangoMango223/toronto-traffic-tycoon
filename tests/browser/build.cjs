const assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
const { readFileSync, readdirSync } = require('node:fs');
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
