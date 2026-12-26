const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const solve = require('./union-driver.cjs');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const scripts = [...read('toronto-traffic-tycoon.html').matchAll(/<script defer src="([^"]+)"/g)]
  .map(m => m[1]).filter(file => file !== 'js/main.js');
const { Union, Sardines, Course, createGame } = vm.runInNewContext(
  scripts.map(read).join('\n') + '\n;({Union,Sardines,Course,createGame})',
);
const [L, R, U, D] = Union.directions;
function start(code = 500017) {
  const keys = new Set();
  const game = createGame({ reset: () => keys.clear(), down: k => keys.has(k) });
  game.setInstructionTime(2);
  game.start(code);
  const s = game.state;
  assert.equal(s.event, Union);
  game.advance(game.readySeconds);
  return { game, keys, s, t: s.task };
}
function pause({ game, s }) {
  game.pause();
  const frozen = JSON.stringify(s);
  game.press('Space');
  game.advance(20);
  assert.equal(JSON.stringify(s), frozen);
  game.pause();
}
function replay(game, route, hz = 60) {
  for (const key of route) {
    if (key) game.press(key);
    for (let f = 0; f < hz / 4; f++) game.advance(1 / hz);
  }
}
test('1,000 repeatable Random Days have a no-purchase route after the announcement', () => {
  const foods = new Set(), doors = new Set(), readers = new Set(), reveals = new Set();
  let count = 0, longest = 0, margin = Infinity;
  for (let code = 500000; count < 1000; code++) {
    const list = Course.build(code);
    assert.equal(list.length, 5);
    assert.equal(list.filter(r => r.event === Union || r.event === Sardines).length, 1);
    const round = list.find(r => r.event === Union);
    if (!round) continue;
    const { game, s, t } = start();
    Union.init(s, Course.randomSource(round.seed));
    const copy = { task: {}, remaining: Union.duration, cost: s.cost };
    Union.init(copy, Course.randomSource(round.seed));
    assert.deepEqual({ ...t }, copy.task);
    game.advance(Union.duration - t.reveal - 0.01);
    assert.equal(t.announced, false);
    game.advance(0.51); // half a second to read the new platform
    const route = solve(Union, t, s.remaining);
    replay(game, route, [32, 60, 120][count % 3]);
    assert.equal(t.result, 'caught', 'code ' + code);
    assert.equal(t.order, null);
    assert.equal(t.fare, 0);
    assert.equal(s.hits, 1);
    assert.equal(t.spills, 0);
    longest = Math.max(longest, route.length / 4 + 0.5);
    margin = Math.min(margin, t.margin);
    foods.add(t.food);
    readers.add(t.issue);
    doors.add(t.target);
    reveals.add(t.reveal);
    count++;
  }
  assert.deepEqual([foods.size, doors.size, readers.size, reveals.size], [6, 4, 5, 5]);
  assert.ok(reveals.has(8) && reveals.has(12) && margin > 0);
  console.log({ count, longest, margin });
});
test('two-second instructions keep a five-stop idle commute under 90s even with an empty tank', () => {
  for (const code of [500017, 500030, 500227, 500644]) {
    const { game, s } = start(code);
    let frames = game.readySeconds * 60;
    for (; frames < 5400 && s.mode === 'play'; frames++) game.advance(1 / 60);
    assert.equal(s.mode, 'finish');
    assert.ok(frames < 5400);
    assert.equal(s.results.length, 5);
    assert.equal(s.wallet.lines.filter(line => line === 'NEXT TRAIN  +47 MIN').length, 1);
    if (code === 500030) assert.ok(s.wallet.dry);
  }
});
test('walkaways pay once and never collect, even at the tip terminal', () => {
  for (let i = 0; i < Union.menu.length; i++) {
    for (const leave of [true, false]) {
      const sim = start(), { game, s, t } = sim;
      t.food = i;
      t.complication = i === 1 ? 'HASH BROWN' : 'TIP';
      t.surprise = 0;
      s.coffee = 94;
      const cash = s.wallet.cash;
      replay(game, [L, L]);
      assert.equal(Union.action(t), 'ORDER');
      game.press('Space');
      pause(sim);
      if (leave) game.press(R);
      game.press('Space');
      game.advance(4);
      game.press('Space');
      assert.equal(s.wallet.cash, cash - Union.menu[i][1] * 100);
      assert.equal(t.order.pending, false);
      assert.equal(s.score, leave ? 0 : [0, 0, 100, 250, 0, 50][i]);
      assert.equal(s.coffee, !leave && i === 0 ? 100 : 94);
      assert.equal(!!t.slow, !leave && i === 3);
      assert.equal(t.boost > t.age, !leave && i === 1);
      assert.match(s.wallet.lines.at(-1), leave ? /LEFT AT COUNTER/ : /PICKED UP/);
    }
  }
});
test('reader failures, autoload and repeat taps reconcile to the cent', () => {
  for (const issue of ['', 'LOW', 'AUTO', 'DOUBLE', 'ERROR', 'WALLET']) {
    const { game, s, t } = start();
    const cash = s.wallet.cash;
    t.issue = issue === 'AUTO' ? 'LOW' : issue;
    if (issue === 'AUTO') s.wallet.owned.push('presto');
    game.press(R);
    game.press('Space');
    if (issue === 'LOW') {
      assert.equal(Union.action(t), 'RELOAD');
      game.press('Space');
      assert.equal(t.paid, false);
    } else if (issue === 'ERROR') {
      assert.equal(t.paid, false);
      t.y = 1;
      t.gate = true;
      game.press('Space');
      assert.equal(t.paid, false);
      game.advance(0.3125);
    } else if (issue === 'WALLET') {
      assert.equal(t.paid, false);
      game.advance(1);
    }
    for (let i = 0; i < 5; i++) game.press('Space');
    assert.equal(t.paid, true);
    assert.equal(t.fare, issue === 'DOUBLE' ? 650 : 325);
    assert.equal(cash - s.wallet.cash, t.fare + (['AUTO', 'LOW'].includes(issue) ? 2000 : 0));
  }
});
test('wrong doors allow recovery and a wrong train requires a fresh action', () => {
  for (const commit of [false, true]) {
    const { game, s, keys, t } = start();
    t.x = 1 + 3 * t.wrong;
    t.y = 0;
    t.inspect = false;
    game.press(U);
    assert.ok(!t.detour);
    game.advance(Union.duration - t.reveal);
    keys.add(U);
    game.press(U);
    game.advance(0.5);
    assert.equal(t.result, null);
    assert.equal(Union.action(t), 'BOARD ' + t.signs[t.wrong]);
    keys.clear();
    if (commit) {
      game.press('Space');
      game.advance(0.1);
      assert.equal(t.result, 'wrong');
      assert.equal(s.minutes, 25 + 25);
      assert.equal(s.results.length, 1);
    } else {
      replay(game, solve(Union, t, s.remaining));
      assert.equal(t.result, 'caught');
      assert.equal(s.minutes, 25);
    }
  }
});
test('seat thresholds, zero-time boarding, inspection and one result per ticket', () => {
  for (const left of [0, 0.499, 0.5, 1.999, 2, 4.999, 5]) {
    for (const valid of [false, true]) {
      const sim = start(), { game, s, t } = sim;
      const cash = s.wallet.cash;
      t.inspect = true;
      t.philosopher = true;
      t.transfer = 1;
      t.x = 1 + 3 * t.target;
      t.y = 0;
      game.advance(Union.duration - left - 2);
      replay(game, [U, L, R, L, R]);
      pause(sim);
      assert.equal(Union.action(t), 'SQUEEZE');
      game.advance(s.remaining - left);
      game.press('Space');
      assert.equal(t.result, 'caught');
      assert.equal(t.inspection, 2);
      pause(sim);
      game.press(L);
      if (valid) game.press(R);
      game.advance(2.05);
      assert.equal(t.margin, left);
      assert.equal(t.bonus, left >= 5 ? 100 : left >= 2 ? 50 : 0);
      assert.equal(t.photo, left < 0.5);
      assert.equal(s.wallet.cash, cash - (valid ? 0 : 3500));
      assert.equal(s.wallet.lines.at(-1), 'UNION TOTAL ' + (valid ? '$0.00' : '$35.00'));
      assert.equal(s.results.length, 1);
      assert.equal(s.results[0].passed, true);
      assert.equal(s.minutes, 25);
    }
  }
});
test('pausing clears a held direction and a miss applies exactly one delay', () => {
  const sim = start(), { game, keys, s, t } = sim;
  keys.add(R);
  game.press(R);
  game.advance(0.24);
  assert.equal(t.x, 7);
  pause(sim);
  game.advance(1);
  assert.equal(t.x, 7);
  game.advance(Union.duration);
  assert.equal(s.minutes, 72);
  assert.equal(s.results.length, 1);
  assert.equal(s.misses, 1);
  assert.equal(t.result, 'missed');
});
test('one stumble per collision, a single stair trip and a clean receipt', () => {
  const { game, s, t } = start();
  const cup = Union.crowd(t).find(p => p.kind === 'coffee');
  t.x = cup.x;
  t.y = cup.y + 1;
  s.score = 200;
  game.press(U);
  game.advance(0.4);
  game.press(U);
  assert.equal(t.spills, 1);
  assert.equal(s.score, 175);
  assert.equal(s.coffee, 95);
  game.advance(Union.duration - t.reveal);
  t.x = t.target * 3 + 1;
  t.y = 0;
  game.press(U);
  game.press(L);
  game.press(L);
  assert.equal(t.climb.tripped, true);
  const until = t.next;
  game.advance(0.4);
  game.press(L);
  assert.equal(t.next, until);
  replay(game, [R, L, R]);
  assert.equal(t.result, 'caught');
  assert.ok(s.wallet.lines.some(row => row.includes('1 SPILL / FARE $0.00')));
  assert.ok(s.wallet.lines.some(row => row.includes('PLATFORM 9 / BOARDED BARRIE')));
});
test('food timing cannot change the announcement or duplicate a pickup', () => {
  const { game, t, s } = start(500644);
  assert.equal(t.complication, 'HASH BROWN');
  const before = s.wallet.cash;
  game.advance(Union.duration - t.reveal - 1);
  replay(game, [L, L]);
  game.press('Space');
  game.advance(0.5);
  assert.ok(t.announced && t.order.pending);
  assert.ok(Math.abs(s.remaining - t.reveal) < 1e-7);
  game.advance(3.5);
  assert.equal(t.boost, t.age + 6);
  assert.equal(s.wallet.cash, before - 600);
  const other = start(500644);
  other.game.advance(t.age);
  assert.equal(t.target, other.t.target);
  assert.deepEqual(Union.crowd(t), Union.crowd(other.t));
  assert.equal(t.inspect, other.t.inspect);
});
