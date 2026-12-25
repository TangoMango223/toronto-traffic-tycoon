const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

const source = readFileSync(require.resolve('../js/wallet.js'), 'utf8');
function tabs() {
  const data = new Map();
  const localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  const Course = { dailyCode: () => 261224, randomSource: () => () => 0 };
  const load = () => vm.runInNewContext(source + '\nWallet', { window: { localStorage }, Course });
  const first = load();
  data.set(first.key, JSON.stringify({ bank: 10000, premium: 0, owned: [] }));
  return [load(), load(), load];
}

test('a stale tab rechecks prices and ownership even before storage events arrive', () => {
  const [first, second, reload] = tabs();
  first.buy('costco');
  second.buy('costco');
  second.buy('transponder');
  first.buy('presto');
  const { bank, owned } = reload().profile;
  assert.equal(bank, 500);
  assert.deepEqual([...owned], ['costco', 'transponder']);
});

test('finishing a commute adds to newer savings without undoing upgrades or claims', () => {
  const [first, second, reload] = tabs();
  const trip = seed => ({ seed, playlist: Array(5), score: 0, minutes: 25 });
  const daily = trip(261224), random = trip(500017);
  first.open(daily);
  second.open(random);
  first.buy('presto');
  daily.wallet.renewal = 600;
  first.close(daily, 25);
  assert.deepEqual([...random.wallet.owned], []);
  second.close(random, 25);
  const next = reload();
  assert.equal(next.profile.bank, 10000 - 2000 + 2 * 6300);
  assert.equal(next.profile.premium, 450);
  second.open(random);
  assert.deepEqual([...random.wallet.owned], ['presto']);
  assert.equal(random.wallet.cash, random.wallet.start - 450);
  first.open(daily);
  assert.deepEqual([...daily.wallet.owned], []);
});
