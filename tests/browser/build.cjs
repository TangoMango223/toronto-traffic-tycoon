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

// Messaging apps read the initial HTML without running the game.
const meta = Object.fromEntries(Array.from(
  html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g),
  match => [match[1], match[2]],
));
const banner = readFileSync('dist/banner.png');
assert.deepEqual(banner, readFileSync('docs/images/banner.png'));
assert.equal(meta['og:url'], 'https://toronto-traffic-tycoon.vercel.app/');
assert.equal(meta['og:title'], 'Toronto Traffic Tycoon');
assert.equal(meta['og:type'], 'website');
assert.ok(meta['og:description'] && meta['og:description'] === meta.description);
assert.equal(meta['og:image'], meta['og:url'] + 'banner.png');
assert.equal(meta['og:image:type'], 'image/png');
assert.ok(meta['og:image:alt']);
assert.equal(Number(meta['og:image:width']), banner.readUInt32BE(16));
assert.equal(Number(meta['og:image:height']), banner.readUInt32BE(20));
assert.equal(meta['twitter:card'], 'summary_large_image');

const assets = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), match => match[1]);
assert.ok(assets.includes('game.css') && assets.includes('js/main.js'));
const built = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter(entry => !entry.isDirectory())
  .map(entry => path.relative('dist', path.join(entry.parentPath, entry.name)).split(path.sep).join('/'));
const gameFiles = ['index.html', ...assets];
assert.deepEqual(built.sort(), [...gameFiles, 'banner.png'].sort(), 'Ship only the game and its link preview');
for (const asset of assets) {
  assert.deepEqual(readFileSync(path.join('dist', asset)), readFileSync(asset), asset);
}
console.log(`Verified the homepage, ${assets.length} game assets and the link preview in dist.`);

// The preview image is only fetched by link readers, outside the game’s cold load.
const files = gameFiles.map(file => readFileSync(path.join('dist', file)));
const raw = files.reduce((bytes, file) => bytes + file.length, 0);
const gzip = files.reduce((bytes, file) => bytes + gzipSync(file).length, 0);
const summary = `Game build uses ${raw} bytes across ${files.length} files, approximately ${gzip} bytes gzipped.`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
if (gzip > 160 * 1024) console.warn('::warning::Compressed game size exceeds 160 KiB. Review new assets.');
