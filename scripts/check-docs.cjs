const { execFileSync } = require('node:child_process');
const { readFileSync, existsSync, readdirSync } = require('node:fs');
const { dirname, resolve } = require('node:path');

const errors = [];
const docs = execFileSync('git', ['ls-files', '-z', '*.md'], { encoding: 'utf8' }).split('\0').filter(Boolean);
for (const file of docs) {
  const text = readFileSync(file, 'utf8').replace(/```[^]*?```/g, '');
  for (const [, link] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(?:[a-z]+:|#|\/\/)/i.test(link)) continue;
    const path = decodeURIComponent(link.split(/[?#]/)[0]);
    if (!existsSync(resolve(dirname(file), path))) errors.push(file + ' links to missing ' + path);
  }
}
const index = readFileSync('AGENTS.md', 'utf8');
for (const spec of readdirSync('specs').filter(name => /^\d+-/.test(name))) {
  for (const name of ['spec.md', 'tasks.md']) {
    const path = 'specs/' + spec + '/' + name;
    if (!docs.includes(path) || !index.includes('](' + path + ')')) errors.push('Missing file or index entry for ' + path);
  }
}
if (errors.length) throw Error(errors.join('\n'));
console.log('Checked local file links in ' + docs.length + ' documents and the spec index.');
