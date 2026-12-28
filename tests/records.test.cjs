const test = require('node:test');
const assert = require('node:assert/strict');
const loadGame = require('./load-game.cjs');
const key = 'toronto-traffic-tycoon-records-v1';

function storage() {
  const values = new Map();
  return {
    getItem: name => values.get(name) ?? null,
    setItem: (name, value) => values.set(name, value),
  };
}
function idle(game) {
  for (let i = 0; i < 10800 && game.state.mode === 'play'; i++) game.advance(1 / 60);
  assert.equal(game.state.mode, 'finish');
}
function trip(seed, score, passed) {
  const results = Array.from({ length: 5 }, (_, i) => ({ passed: i < passed }));
  return { seed, score, playlist: Array(5), results };
}

test('the final wallet-adjusted score saves once per finish, including replay', () => {
  const store = storage();
  const game = loadGame(store).createGame({ reset() {}, down: () => false });
  game.setDifficulty('hard');
  game.start(261224);
  idle(game);
  const { score, scoreParts } = game.state;
  assert.equal(score, Object.values(scoreParts).reduce((sum, n) => sum + n, 0));
  assert.equal(game.state.personalBest.best, score);
  assert.equal(game.state.personalBest.improved, true);
  game.advance(10);
  assert.equal(game.records.read().trips, 1);
  game.retry();
  assert.equal(game.state.personalBest, null);
  idle(game);
  const stats = loadGame(store).createRecords().read();
  assert.equal(stats.trips, 2);
  assert.equal(stats.points, score + game.state.score);
  assert.equal(stats.daily, Math.max(score, game.state.score));
  assert.equal(stats.random, null);
  assert.equal(stats.recent[0].score, game.state.score);
  assert.equal(stats.recent[1].score, score);
});

test('abandoned trips, practice and coffee modes never count as commutes', () => {
  const store = storage();
  const game = loadGame(store).createGame({ reset() {}, down: () => false });
  game.setDifficulty('hard');
  game.start(500017);
  game.advance(1);
  game.changeMode('title');
  for (const args of [[500000, true], [900023], [900023, false, true]]) {
    game.start(...args);
    idle(game);
    assert.equal(game.state.personalBest, null);
  }
  assert.equal(store.getItem(key), null);
});

test('all seven single games leave existing commute records unchanged', () => {
  const store = storage();
  const { createGame, Drive, Parking, SpeedTrap, Sardines, Union } = loadGame(store);
  const game = createGame({ reset() {}, down: () => false });
  game.setDifficulty('hard');
  game.start(500017);
  idle(game);
  const saved = store.getItem(key);
  assert.ok(saved);
  const practice = [Drive, Parking, SpeedTrap, Sardines, Union].map(event => () => game.practice(event));
  for (const launch of [...practice, game.coffeeRun, game.gasRun]) {
    launch();
    idle(game);
    assert.equal(game.state.personalBest, null);
    assert.equal(store.getItem(key), saved);
    assert.equal(game.records.read().trips, 1);
  }
});

test('mode records, zero, ties and lifetime totals survive rolling off the last ten', () => {
  const store = storage();
  const first = loadGame(store).createRecords();
  const second = loadGame(store).createRecords();
  assert.equal(first.finish(trip(261224, 0, 0)).improved, true);
  assert.equal(first.finish(trip(261224, 0, 0)).improved, false);
  second.finish(trip(261224, 2000, 5));
  first.finish(trip(261225, 1000, 2));
  for (let i = 0; i < 10; i++) second.finish(trip(500000 + i, i, 1));
  const stats = first.read();
  assert.equal(stats.daily, 2000);
  assert.equal(stats.random, 9);
  assert.equal(stats.sweeps, 1);
  assert.equal(stats.passed, 17);
  assert.equal(stats.points, 3045);
  assert.equal(stats.trips, 14);
  assert.equal(stats.recent.length, 10);
  assert.equal(stats.recent[0].seed, 500009);
  assert.equal(stats.recent[9].seed, 500000);
});

test('a broken records save resets safely and leaves other keys intact', () => {
  const store = storage();
  const records = loadGame(store).createRecords();
  store.setItem('toronto-traffic-tycoon-rush-best', '42');
  for (const bad of ['{', '{"recent":[]}', '{"trips":-1}', 'null']) {
    store.setItem(key, bad);
    assert.equal(records.read().trips, 0);
    assert.equal(records.finish(trip(500017, 42, 2)).sessionOnly, false);
    assert.equal(records.read().random, 42);
  }
  assert.equal(store.getItem('toronto-traffic-tycoon-rush-best'), '42');
});

test('denied reads and full storage keep session results without overwriting old records', () => {
  for (const method of ['getItem', 'setItem']) {
    const store = storage();
    const records = loadGame(store).createRecords();
    records.finish(trip(261224, 500, 2));
    const blocked = loadGame({ ...store, [method]() { throw Error('blocked'); } }).createRecords();
    assert.equal(blocked.finish(trip(500017, 100, 1)).sessionOnly, true);
    assert.equal(blocked.finish(trip(500017, 50, 0)).best, 100);
    assert.equal(blocked.read().recent[1].score, 100);
    assert.equal(records.read().trips, 1);
  }
});
