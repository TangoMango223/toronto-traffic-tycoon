const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const Looks = require('node:vm').runInNewContext(
  readFileSync(join(__dirname, '../js/looks.js'), 'utf8') + '\nLooks',
);

test('daily looks use the encoded calendar day, including leap day and month boundaries', () => {
  assert.deepEqual([261224, 261225, 261226, 270101, 240229].map(code => Looks.fromCode(code).id),
    ['sunset', 'lake', 'night', 'lake', 'night']);
  for (const code of [260229, 260431, 261301]) {
    assert.equal(Looks.fromCode(code), Looks.choices[code % 3]);
  }
});

test('random and coffee codes give each look an equal share within rounding', () => {
  for (const [start, end] of [[500000, 900000], [900000, 1000000]]) {
    const counts = { sunset: 0, night: 0, lake: 0 };
    for (let code = start; code < end; code++) counts[Looks.fromCode(code).id]++;
    const values = Object.values(counts);
    assert.ok(Math.max(...values) - Math.min(...values) <= 1);
  }
});
