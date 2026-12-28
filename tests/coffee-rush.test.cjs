const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createGame, CoffeeRush } = require('./load-game.cjs')();

function shift(seed = 900006, focus = true, difficulty = 'hard') {
  const held = new Set();
  const game = createGame({ reset: () => held.clear(), down: key => held.has(key) }, { threeGameFocus: focus });
  const s = game.state;
  game.setDifficulty(difficulty);
  game.start(seed, false, true);
  game.startNow();
  function skip() {
    game.advance(s.remaining);
    game.advance(0.71);
  }
  function tick(seconds) {
    // Vary frame boundaries without skipping collisions between steps.
    let frame = 0;
    while (seconds > 1e-9) {
      const dt = Math.min(seconds, [0.016, 0.009, 0.02][frame++ % 3]);
      game.advance(dt);
      seconds -= dt;
    }
  }
  function walk(axis, target) {
    const t = s.task;
    for (let i = 0; i < 18 && t[axis] !== target && !t.result; i++) {
      const right = t[axis] < target;
      game.press(axis === 'x' ? right ? 'ArrowRight' : 'ArrowLeft' : right ? 'ArrowDown' : 'ArrowUp');
      tick(0.18);
    }
    assert.equal(t[axis], target);
  }
  return { game, s, held, skip, walk, tick };
}
function cards(t) {
  return [t.office && 'office', t.mark && 'double', t.riderRow && 'riders'].filter(Boolean);
}

test('the third visit follows two misses, replays the deal and leaves the full lineup alone', () => {
  for (const focus of [true, false]) {
    const { game, s, skip } = shift(900006, focus);
    for (let run = 0; run < 2; run++) {
      assert.equal(s.task.rope, undefined);
      assert.equal(s.task.pickup, 5);
      skip();
      assert.deepEqual(cards(s.task), focus ? ['office'] : []);
      skip();
      assert.equal(s.rush.lives, 1);
      assert.deepEqual(cards(s.task), focus ? ['double', 'riders'] : []);
      assert.equal(s.task.seatRow, focus ? 3 : undefined);
      assert.equal(s.task.mark, focus ? 'STAR' : undefined);
      game.advance(9);
      assert.ok(!CoffeeRush.seatOpen(s.task));
      assert.equal(s.cost, 0);
      game.retry();
      game.startNow();
    }
  }
});

test('Office Run flips the waits once and lets the player switch and pay only once', () => {
  const { game, s, skip, walk } = shift();
  skip();
  const t = s.task;
  walk('x', 3);
  game.advance(0.79 - t.age);
  assert.deepEqual(Array.from(t.lines, q => q.seconds), [2, 6]);
  game.advance(0.01);
  assert.deepEqual(Array.from(t.lines, q => q.seconds), [6, 3]);
  walk('y', 3);
  assert.equal(t.line, 0);
  walk('x', 9);
  walk('y', 1);
  assert.equal(t.line, 1);
  game.advance(3 - t.age);
  assert.equal(CoffeeRush.action(t), 'ORDER');
  game.press('Space');
  game.press('Space');
  assert.equal(s.cost, 2);
  assert.equal(s.wallet.lines.filter(line => line.includes('DOUBLE DOUBLE')).length, 1);
});

test('a new deck every three visits never repeats adjacent events', () => {
  for (let seed = 900000; seed < 900030; seed++) {
    const { game, s, skip } = shift(seed);
    let previous = [], group = [];
    for (let visit = 1; visit <= 15; visit++) {
      const t = s.task, current = cards(t);
      assert.equal(current.length, visit === 1 ? 0 : visit === 3 ? 2 : 1);
      assert.equal(!!t.seatRow, visit % 3 === 0);
      assert.ok(!current.some(id => previous.includes(id)));
      previous = current;
      group.push(...current);
      if (visit % 3 === 0) {
        assert.equal(new Set(group).size, 3);
        group = [];
      }
      // Supply enough lives for this schedule test even on an idle shift.
      s.rush.lives = 3;
      skip();
    }
    game.retry();
    assert.equal(s.rush.visit, 1);
  }
});

test('250 shifts leave a clean route from either till and half a second to spare racing the goose', () => {
  const pairs = new Set();
  for (let seed = 900000; seed < 900250; seed++) {
    for (const route of ['left', 'right', 'race']) {
      const { game, s, skip, walk, tick } = shift(seed);
      skip();
      const race = route === 'race';
      if (race) s.rush.wins = 12;
      skip();
      const t = s.task;
      pairs.add(cards(t).join());
      assert.equal(s.remaining, race ? 11 : 15);
      assert.notEqual(t.riderRow, t.seatRow);
      // Allow 300 ms to read the opening or the phone before committing.
      tick(t.office ? 1.1 : 0.3);
      const i = race ? t.lines.findIndex(q => q.seconds <= 3) : Number(route === 'right');
      walk('x', CoffeeRush.tills[i]);
      while (t.line < 0 && !t.result) {
        game.press('ArrowUp');
        tick(0.18);
      }
      tick(t.lines[i].seconds - t.age);
      game.press('Space');
      assert.ok(t.ordered !== null);
      tick(1.3);
      walk('x', t.pickup);
      tick(3.3 - CoffeeRush.brew(t));
      game.press('Space');
      walk('x', 8);
      walk('y', t.seatRow);
      walk('x', 12);
      assert.equal(s.hits, 1);
      assert.equal(t.immune, 0, 'unexpected collision on seed ' + seed);
      if (race) {
        assert.ok(t.age <= 8, 'tight seat race on seed ' + seed + ' at ' + t.age);
        assert.ok(t.seatWon);
      }
    }
  }
  assert.equal(pairs.size, 3);
});

// Start at the mat of the practice finale for precise timing and input boundaries.
function finale() {
  const sim = shift();
  sim.skip();
  sim.skip();
  const t = sim.s.task;
  Object.assign(t, { x: 5, y: 0, ordered: 2, age: 5 });
  return { ...sim, t };
}

test('Double Take accepts only the marked cup, even after a pause or a name change', () => {
  const { game, t, held } = finale();
  t.age = 4.9;
  t.x = 7;
  game.press('Space');
  assert.equal(t.notice, 'STILL BREWING!');
  game.advance(0.1);
  assert.ok(CoffeeRush.decoy(t));
  held.add('ArrowDown');
  game.pause();
  game.playerName = 'Jane';
  game.advance(2);
  game.pause();
  assert.equal(t.age, 5);
  game.press('Space');
  assert.match(t.notice, /OTHER/);
  assert.ok(!t.cup);
  game.advance(1);
  assert.ok(!CoffeeRush.decoy(t));
  game.press('Space');
  assert.match(t.notice, /GONE/);
  assert.equal(t.y, 0);
  t.x = 5;
  game.press('Space');
  assert.ok(t.cup);
});

test('the rope allows an immediate turn and riders give warning, a stumble and recovery', () => {
  const { game, t, held } = finale();
  game.press('Space');
  t.x = 9;
  game.press('ArrowRight');
  assert.equal(t.x, 9);
  game.press('ArrowDown');
  assert.equal(t.y, 1);
  const riders = () => CoffeeRush.crowd(t).filter(p => p.kind === 'rider');
  game.advance(0.79);
  assert.equal(riders().length, 0);
  t.x = 10;
  game.advance(0.51);
  assert.ok(riders().length);
  const next = t.next;
  assert.equal(next, t.age + 0.25);
  assert.equal(t.immune, next + 1);
  held.add('ArrowRight');
  game.advance(0.24);
  assert.equal(t.x, 10);
  game.advance(0.02);
  assert.equal(t.x, 11);
  assert.ok(t.cup);
  assert.equal(t.immune, next + 1);
});

test('the first opening decides the ticket, a tie wins, and missing the ride loses both bonuses', () => {
  for (const row of [1, 3, 5]) for (const age of [8.49, 8.5, 8.51, 15]) {
    for (const donut of [true, false]) {
      const { game, t, s } = finale();
      Object.assign(t, { x: 9, y: row, cup: true, donut, age: 7 });
      game.press('ArrowRight');
      assert.equal(t.ticket, row === 3);
      // Backtrack and try the other opening before boarding.
      Object.assign(t, { x: 9, y: row === 3 ? 1 : 3, age: 7.5 });
      game.press('ArrowRight');
      assert.equal(t.ticket, row === 3);
      Object.assign(t, { x: 11, y: 3, age });
      s.remaining = t.duration - age;
      game.press('ArrowRight');
      game.advance(0.01);
      const won = row === 3 && age <= 8.5;
      assert.equal(t.seatWon, won);
      assert.equal(s.streak, 1);
      assert.equal(s.rush.lives, 1);
      assert.equal(s.score, 100 + s.results.at(-1).points + (won ? 200 : 0) + (donut ? 100 : 0));
      assert.equal(s.wallet.lines.filter(line => line.includes('WINDOW SEAT')).length, Number(won));
      assert.equal(s.wallet.lines.filter(line => line.includes('DONUT')).length, Number(donut));
    }
  }
  const { game, t, s } = finale();
  Object.assign(t, { x: 9, y: 3, cup: true, donut: true });
  game.press('ArrowRight');
  game.advance(10);
  assert.equal(s.rush.lives, 0);
  assert.equal(s.score, 0);
  assert.equal(t.result, 'MISSED IT BY ONE SIP');
});

test('all four shifts can win the seat or board after the goose, even at minimum time', () => {
  const crowds = [], deals = [];
  for (const [level, lives, seat, hint] of [
    ['easy', 5, 10, 'explicit'], ['medium', 4, 9.25, 'subtle'],
    ['hard', 3, 8.5, 'normal'], ['6ix-hell', 2, 8, 'minimal'],
  ]) {
    let people = 0, events = 0;
    for (let seed = 900000; seed < 900100; seed++) {
      const { game, s, walk, tick } = shift(seed, true, level);
      assert.equal(s.rush.lives, lives);
      for (let visit = 1; visit <= 3; visit++) {
        const t = s.task;
        assert.equal(t.rules.hint, hint);
        assert.equal(t.rules.seat, seat);
        assert.equal(s.rush.visit, visit);
        assert.equal(!!t.seatRow, visit === 3);
        if (level === '6ix-hell') assert.equal(cards(t).length, 2);
        events += cards(t).length;
        tick(t.office ? 1.1 : 0.3);
        const i = t.lines.findIndex(q => q.seconds <= 3);
        if (seed === 900006 && visit === 1) assert.equal(i, 0);
        walk('x', CoffeeRush.tills[i]);
        while (t.line < 0 && !t.result) {
          game.press('ArrowUp');
          tick(0.18);
        }
        tick(t.lines[i].seconds - t.age);
        game.press('Space');
        assert.ok(t.ordered !== null);
        const donut = seed === 900006 && visit === 3;
        if (donut) {
          walk('x', 0);
          walk('y', 1);
          game.press('Space');
          assert.ok(t.donut);
          walk('y', 0);
        } else tick(1.3);
        people += CoffeeRush.crowd(t).length;
        walk('x', t.pickup);
        tick(3.3 - CoffeeRush.brew(t));
        game.press('Space');
        walk('x', 8);
        walk('y', t.seatRow || (t.riderRow === 3 ? 1 : 3));
        walk('x', 11);
        const late = visit === 3 && seed % 2 === 1;
        if (late) tick(seat + 0.1 - t.age);
        walk('x', 12);
        assert.equal(s.hits, 1, level + ' ' + seed);
        if (visit === 3) {
          assert.equal(t.duration, 11);
          assert.equal(s.wallet.lines.includes('LAST DONUT +100 PTS'), donut);
          assert.equal(t.seatWon, !late, level + ' ' + seed + ' at ' + t.age);
        } else {
          s.rush.wins = 12;
          game.advance(0.71);
        }
      }
    }
    crowds.push(people);
    deals.push(events);
  }
  for (const counts of [crowds, deals]) assert.ok(counts.every((n, i) => !i || n > counts[i - 1]));
});
