const { copyFileSync, mkdirSync, rmSync } = require('node:fs');
const { dirname, join } = require('node:path');
const { page, scripts } = require('./game-files.cjs');

// Rebuild from scratch so even a local rebuild excludes stale or historical scripts.
process.chdir(join(__dirname, '..'));
rmSync('dist', { recursive: true, force: true });
for (const file of ['game.css', ...scripts]) {
  const target = join('dist', file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(file, target);
}
copyFileSync(page, 'dist/index.html');
copyFileSync('docs/images/banner.png', 'dist/banner.png');
