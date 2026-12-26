const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const solve = require('./sardines-driver.cjs');

// Use the actual commute clock, input dispatch, wallet and score. The other
// events only supply identities here. Full runs live in commute.test.
const { Sardines, Course, createGame } = vm.runInNewContext(
  'const Drive={}, CoffeeShop={}, CoffeeRush={}, Parking={}, SpeedTrap={};\n' +
  ['wallet', 'sardines', 'union', 'course', 'records', 'game'].map(name =>
    fs.readFileSync(path.join(__dirname, '../js/' + name + '.js'), 'utf8')).join('\n') +
  '\n;({Sardines,Course,createGame})'
);
function start(code = 500005) {
  const game = createGame({ reset() {}, down: () => false });
  game.start(code);
  assert.equal(game.state.event, Sardines);
  game.advance(game.readySeconds);
  return game;
}
function deal(code) {
  const round = Course.build(code).find(r => r.event === Sardines);
  const s = { task: {} };
  Sardines.init(s, Course.randomSource(round.seed));
  return s.task;
}
function play(game, route, fps = 60) {
  for (const key of route) {
    for (let i = 0; i < fps / 4; i++) game.advance(1 / fps);
    if (key) game.press(key);
  }
}
test('1,000 commute codes replay and solve with the moving obstacle and timed reader', () => {
  const routes = new Map(), boards = new Set(), riders = new Set(), readers = new Set();
  let holds = 0, buses = 0, seats = 0, longest = 0;
  let randomCode = 500500;
  for (let i = 0; i < 1000; i++) {
    let code = 261001 + i;
    if (i >= 500) {
      while (!Course.build(randomCode).some(r => r.event === Sardines)) randomCode++;
      code = randomCode++;
    }
    const t = deal(code);
    assert.deepEqual(t, deal(code));
    assert.equal(t.board.length, 49);
    assert.equal(t.board.split('T').length, 3);
    boards.add(t.board);
    for (const k of t.board) riders.add(k);
    readers.add(t.reader);
    holds += t.signal;
    buses += t.bus;
    const id = [t.board, t.reader, t.signal].join('/');
    if (!routes.has(id)) routes.set(id, solve(Sardines, t));
    const route = routes.get(id);
    longest = Math.max(longest, route.length / 4);
    const game = start();
    const s = game.state;
    s.task = t;
    s.remaining = [9, 10, 12][i % 3];
    const cash = s.wallet.cash, reader = t.reader;
    play(game, route, [32, 60, 120][i % 3]);
    game.advance(1/60);
    assert.equal(s.phase, 'result', 'code ' + code);
    assert.equal(s.hits, 1);
    assert.equal(s.misses, 0);
    assert.equal(s.streak, 1);
    assert.equal(s.wallet.cash, cash - (reader === 'DOUBLE' ? 650 : reader === 'LOW' ? 325 : 0));
    assert.equal(s.score, 100 + s.results[0].points + (t.seat ? 100 : 0));
    assert.match(s.wallet.lines.at(-1), /TTC SARDINES 1\/1 PASS/);
    seats += t.seatWon;
  }
  assert.equal(boards.size, 14);
  assert.equal(readers.size, 6);
  for (const k of 'RDOGSMHJXL') assert.ok(riders.has(k));
  assert.ok(holds && buses && seats && longest <= 9);
  console.log({ layouts: boards.size, longest, holds, buses, seats });
});

test('both ghost directions match the actual bag, blocked moves and turns are free', () => {
  const game = start(), s = game.state, t = s.task;
  const before = [s.score, s.minutes, s.wallet.cash, s.coffee];
  for (const key of ['Space', 'Shift+Space']) {
    t.turn = key === 'Space' ? 1 : -1;
    const next = Sardines.ghost(t);
    game.press(key);
    assert.equal(Sardines.bag(t), next);
  }
  game.press('ArrowUp');
  assert.equal(t.player, 38);
  assert.equal(t.bounce, 31);
  game.press('Shift+Space');
  assert.equal(t.dir, 0);
  assert.equal(t.bounce, Sardines.ghost(t));
  game.press('ArrowRight');
  assert.equal(t.bounce, -1);
  assert.equal(t.player, 39);
  assert.deepEqual([s.score, s.minutes, s.wallet.cash, s.coffee], before);
  assert.equal(s.misses, 0);
});
test('a pack defers an entire interval for either square, and pause freezes the warning', () => {
  for (const player of [25, 32, 38]) {
    const game = start(), t = game.state.task;
    assert.equal(t.moving, 25);
    game.advance(1.5);
    assert.equal(t.extended, false);
    game.advance(1.75);
    assert.equal(t.warning, true);
    game.pause();
    const frozen = JSON.stringify(game.state);
    game.press('Space');
    game.advance(4);
    assert.equal(JSON.stringify(game.state), frozen);
    game.pause();
    t.player = player;
    t.dir = player === 32 ? 3 : 1;
    game.advance(0.75);
    assert.equal(t.extended, player === 38);
    t.player = 38;
    t.dir = 0;
    game.advance(1.49);
    assert.equal(t.extended, player === 38);
    game.advance(0.01);
    assert.equal(t.extended, false);
  }
});
test('a final turn on the deadline wins once, one square and idle each lose just once', () => {
  for (const outcome of ['pass', 'one', 'none']) {
    const game = start(), s = game.state, t = s.task;
    const cash = s.wallet.cash;
    if (outcome !== 'none') {
      play(game, ['ArrowRight', 'Space', 'ArrowUp', null, null, 'ArrowUp', 'ArrowUp', 'ArrowUp']);
      assert.equal(Sardines.covered(t), 1);
    }
    s.remaining = 0;
    if (outcome === 'pass') game.press('Space');
    game.advance(0.01);
    game.press('Space');
    game.advance(0.1);
    const win = outcome === 'pass';
    assert.equal(s.results.length, 1);
    assert.equal(s.results[0].passed, win);
    assert.equal(s.hits + s.misses, 1);
    assert.equal(s.wallet.cash, cash);
    assert.equal(s.minutes, win ? 25 : 31);
    assert.equal(s.coffee, win ? 100 : 95);
    assert.equal(s.wallet.lines.filter(x => x.includes('TTC SARDINES')).length, 1);
    assert.match(t.outcome, win ? /BREATHE/ : outcome === 'one' ? /YOUR BAG/ : /NEXT TRAIN/);
  }
});
test('signal interruptions pause the door clock twice without stopping the crowd', () => {
  const game = start(500111);
  for (const second of [3, 7]) {
    game.advance(second - game.state.task.age);
    const remaining = game.state.remaining;
    game.advance(0.6);
    assert.ok(game.state.task.stalled);
    assert.ok(Math.abs(game.state.remaining - remaining) < 1e-6);
    game.advance(0.4);
    assert.ok(!game.state.task.stalled);
    assert.ok(Math.abs(game.state.remaining - remaining + 0.2) < 1e-6);
  }
});
test('skipping a fare or missing the reader unlocks the board without a cash or score penalty', () => {
  for (const reader of ['LOW', 'DOUBLE', 'ERROR', 'TAP']) {
    const game = start(), s = game.state, t = s.task;
    const cash = s.wallet.cash;
    t.reader = reader;
    if (reader !== 'LOW') game.press('Space');
    game.advance(1.5);
    game.press('ArrowRight');
    assert.equal(t.player, 39);
    assert.equal(s.wallet.cash, cash);
    assert.equal(s.misses, 0);
    assert.equal(s.minutes, 25);
  }
});
