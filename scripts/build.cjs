const { copyFileSync, mkdirSync, readFileSync, rmSync } = require('node:fs');
const { dirname, join } = require('node:path');

process.chdir(join(__dirname, '..'));
const page = 'toronto-traffic-tycoon.html';
const html = readFileSync(page, 'utf8');

// The offline page is the manifest. Keep historical scripts and local files out of dist.
const scripts = Array.from(html.matchAll(/<script defer src="([^"]+)"/g), match => match[1]);
for (const file of scripts) {
  if (!/^js\/(?:[\w-]+\/)*[\w-]+\.js$/.test(file)) throw Error('Unexpected script path: ' + file);
}

rmSync('dist', { recursive: true, force: true });
for (const file of ['game.css', ...scripts]) {
  const target = join('dist', file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(file, target);
}
copyFileSync(page, 'dist/index.html');
