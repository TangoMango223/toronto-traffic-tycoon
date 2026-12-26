const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// The offline page defines the script order for both the build and the Node tests.
const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const page = 'toronto-traffic-tycoon.html';
const html = read(page);
const scripts = Array.from(html.matchAll(/<script defer src="([^"]+)"/g), match => match[1]);
for (const file of scripts) {
  if (!/^js\/(?:[\w-]+\/)*[\w-]+\.js$/.test(file)) throw Error('Unexpected script path: ' + file);
}
if (scripts.at(-1) !== 'js/main.js') throw Error('Expected js/main.js as the last game script');

module.exports = { page, scripts, read };
