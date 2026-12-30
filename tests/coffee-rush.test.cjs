const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createGame, CoffeeRush, KingStreet } = require('./load-game.cjs')();

function shift(seed = 900006, focus = true, difficulty = 'hard') {
  const held = new Set();
  const game = createGame({ reset: () => held.clear(), down: key => held.has(key) }, { threeGameFocus: focus });
  const s = game.state;
  game.setDifficulty(difficulty);
  game.start(seed, false, true);
  game.startNow();
  function skip() {
    game.advance(s.remaining);
    game.advance(s.phaseTime + 0.01);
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
    for (let i = 0; i < 24 && t[axis] !== target && !t.result; i++) {
      const right = t[axis] < target;
      game.press(axis === 'x' ? right ? 'ArrowRight' : 'ArrowLeft' : right ? 'ArrowDown' : 'ArrowUp');
      tick(0.18);
    }
    assert.equal(t[axis], target, [seed, s.rush.visit, t.age, t.x, t.street?.event, t.notice].join(' '));
  }
  return { game, s, held, skip, walk, tick };
}
function cards(t) {
  return [t.office && 'office', t.mark && 'double', t.riders && 'riders'].filter(Boolean);
}

test('the third visit follows two misses, replays the deal and leaves the full lineup alone', () => {
  for (const focus of [true, false]) {
    const { game, s, skip } = shift(900006, focus);
    for (let run = 0; run < 2; run++) {
      assert.equal(s.task.street?.slide, focus ? false : undefined);
      assert.equal(s.task.pickup, 5);
      skip();
      assert.deepEqual(cards(s.task), focus ? ['office'] : []);
      skip();
      assert.equal(s.rush.lives, 1);
      assert.deepEqual(cards(s.task), focus ? ['double', 'riders'] : []);
      assert.equal(s.task.street?.side, focus ? 3 : undefined);
      assert.equal(s.task.mark, focus ? 'STAR' : undefined);
      game.advance(9);
      if (focus) assert.equal(KingStreet.stop(s.task).blocked, null);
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
      assert.equal(t.street.finale, visit % 5 === 0);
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

// Start at the mat of the third practice visit for precise timing and input boundaries.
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

test('a single fresh catch checks the stripes and correct mat, then falls back to pickup', () => {
  for (const delta of [-0.32, -0.31, 0, 0.31, 0.32]) for (const wrong of [false, true]) {
    const { game, t } = finale();
    t.age = 4 + delta;
    if (wrong) t.x = 7;
    assert.equal(CoffeeRush.action(t), 'CATCH');
    game.press('Space');
    assert.equal(t.cup, !wrong && Math.abs(delta) <= 0.31);
    assert.equal(KingStreet.slide(t), null);
    if (!t.cup) {
      t.x = t.pickup;
      game.press('Space');
      assert.equal(t.cup, false);
      game.advance(5 - t.age);
      game.press('Space');
      assert.equal(t.cup, true);
      assert.equal(t.caught, false);
    }
    assert.equal(CoffeeRush.donutAvailable(t), false);
  }
  const { game, t } = finale();
  Object.assign(t, { x: 0, y: 1, age: 3 });
  game.press('Space');
  assert.ok(t.donut);
  game.advance(1);
  assert.equal(KingStreet.slide(t), null);
});

test('both mats have three tiles, the planter stops movement and the sidewalk allows changing doors', () => {
  const { game, t, walk } = finale();
  game.press('Space');
  for (let x = 0; x <= 12; x++) {
    Object.assign(t, { x, y: 5, next: 0 });
    game.press('ArrowDown');
    assert.equal(t.y, [2, 3, 4, 8, 9, 10].includes(x) ? 6 : 5);
  }
  Object.assign(t, { x: 6, y: 5, next: 0 });
  game.press('ArrowDown');
  walk('x', 4);
  walk('y', 8);
  walk('x', 9);
  walk('y', 9);
  assert.ok(t.boarded);
});

test('the streetcar waits for a cup, arrival and an open door, including the final frame', () => {
  const cases = [
    ['normal', 5.39, 3, false], ['normal', 5.4, 3, true], ['normal', 7, 6, false],
    ['short', 4.5, 3, false], ['short', 7, 3, true], ['packed', 7, 3, false],
    ['packed', 7, 9, true], ['last', 12, 3, false], ['last', 15, 9, true],
    ['bunched', 6, 3, false], ['bunched', 6, 9, true], ['bunched', 7.4, 9, false],
    ['bunched', 8.6, 3, true], ['riders', 8.39, 3, false], ['riders', 8.4, 3, true],
  ];
  for (const [event, age, x, ok] of cases) {
    const { game, s, t } = finale();
    Object.assign(t, { x, y: 8, age });
    s.remaining = 15 - age;
    t.street.event = event;
    game.press('ArrowDown');
    assert.equal(t.y, 8);
    t.cup = true;
    if (ok) assert.equal(KingStreet.stop(t).offset, 0);
    game.press('ArrowDown');
    game.advance(0.01);
    assert.equal(s.hits, Number(ok), [event, age, x].join(' '));
  }
  const { game, s, t, held } = finale();
  Object.assign(t, { age: 14.99, x: 3, y: 8, cup: true });
  held.add('ArrowDown');
  game.advance(0.01);
  assert.equal(s.hits, 1);
  assert.equal(s.remaining, 0);
});

test('riders telegraph then spill once per protection period, even with a second cup', () => {
  for (const pair of [false, true]) {
    const { game, t, held } = finale();
    t.street.pair = pair;
    t.x = 3;
    t.y = 8;
    t.cup = true;
    assert.equal(KingStreet.stop(t).blocked, 3);
    assert.ok(!CoffeeRush.crowd(t).some(p => p.kind === 'rider'));
    game.advance(0.93);
    assert.equal(t.street.fill, pair ? 1 : 2);
    assert.equal(t.next, t.age + 0.25);
    held.add('ArrowRight');
    game.advance(0.24);
    assert.equal(t.x, 3);
    game.advance(0.02);
    assert.equal(t.x, 4);
    held.clear();
    t.x = 3;
    game.advance(0.59);
    assert.equal(t.street.fill, pair ? 1 : 2);
    game.advance(0.85);
    assert.equal(t.street.fill, pair ? 0 : 1);
    assert.ok(t.cup);
  }
});

test('bonuses appear exactly once, spills forfeit full delivery and a miss forfeits everything', () => {
  for (const pair of [true, false]) for (const fill of [3, 2, 0]) {
    for (const extra of ['caught', 'donut', 'none']) for (const boarded of [true, false]) {
      const { game, t, s } = finale();
      Object.assign(t, { x: 9, y: 8, age: 15, cup: true, donut: extra === 'donut', caught: extra === 'caught' });
      Object.assign(t.street, { pair, fill });
      s.remaining = 0;
      if (boarded) game.press('ArrowDown');
      game.advance(0.01);
      game.advance(0.1);
      const delivery = fill === 3 ? pair ? 200 : 100 : 0;
      assert.equal(s.score, boarded ? 350 + delivery + (extra === 'none' ? 0 : 100) : 0);
      assert.equal(s.streak, Number(boarded));
      assert.equal(s.rush.lives, Number(boarded));
      assert.equal(s.wallet.lines.filter(line => line.includes('FULL DELIVERY')).length, Number(boarded && fill === 3));
      assert.equal(s.wallet.lines.filter(line => line.includes('CATCH')).length, Number(boarded && extra === 'caught'));
      assert.equal(s.wallet.lines.filter(line => line.includes('DONUT')).length, Number(boarded && extra === 'donut'));
    }
  }
});

function rideAtDoor() {
  const sim = shift();
  const { s, game, held } = sim;
  for (let i = 0; i < 4; i++) {
    s.rush.lives = 3;
    sim.skip();
  }
  const t = s.task;
  Object.assign(t, { age: 15, ordered: 2, cup: true, x: 12 - t.street.side, y: 8 });
  s.remaining = 0;
  held.add('ArrowDown');
  game.advance(0.01);
  assert.ok(t.ride);
  assert.equal(held.size, 0);
  return { ...sim, t };
}

test('a final-frame boarding starts four beats with its own frozen ETA, pause and scoring', () => {
  const { s, game, t, held, tick } = rideAtDoor();
  const elapsed = s.elapsed;
  for (let beat = 0; beat < 4; beat++) {
    tick(0.3);
    assert.equal(Math.sign(t.ride.tilt), t.street.jolts[beat]);
    const key = t.ride.tilt > 0 ? 'ArrowLeft' : 'ArrowRight';
    game.press(key);
    held.add(key);
    game.pause();
    game.advance(5);
    assert.ok(Math.abs(t.ride.time - beat - 0.3) < 1e-7);
    game.pause();
    assert.equal(held.size, 0);
    game.press(key);
    tick(0.7);
  }
  game.advance(1e-6);
  assert.equal(s.elapsed, elapsed);
  assert.equal(s.hits, 1);
  assert.equal(s.remaining, 0);
  assert.equal(s.score, 650);
  assert.equal(s.rush.blockScore, 650);
  assert.equal(s.rush.bestFive, 650);
  assert.equal(s.wallet.lines.filter(line => line === 'STEADY HANDS +200 PTS').length, 1);
  const idle = rideAtDoor();
  idle.game.advance(4);
  assert.equal(idle.s.hits, 1);
  assert.ok(idle.t.ride.points < 200);
  assert.equal(idle.s.rush.lives, 2);
});

test('250 seeded shifts on each difficulty have a route at the 11-second floor through all five visits', () => {
  const events = new Set(), scored = new Set();
  for (const level of ['easy', 'medium', 'hard', '6ix-hell']) {
    for (let seed = 900000; seed < 900250; seed++) {
      const { game, s, walk, tick } = shift(seed, true, level);
      for (let visit = 1; visit <= 5; visit++) {
        const t = s.task, st = t.street;
        assert.equal(st.stage, visit);
        assert.equal(st.pair, visit === 4);
        assert.equal(st.slide, visit !== 1);
        if (level === '6ix-hell') assert.equal(cards(t).length, 2);
        if (visit === 3) assert.equal(st.event, 'riders');
        events.add(st.event);
        assert.equal(t.duration, visit === 1 ? 15 : 11);
        tick(t.office ? 1.1 : 0.3);
        const i = t.lines.findIndex(q => q.seconds <= 3);
        walk('x', CoffeeRush.tills[i]);
        while (t.line < 0 && !t.result) {
          game.press('ArrowUp');
          tick(0.18);
        }
        tick(t.lines[i].seconds - t.age);
        game.press('Space');
        assert.ok(t.ordered !== null);
        tick(1.1);
        walk('x', t.pickup);
        const early = visit > 1 && seed % 2 === 0;
        tick((early ? 2 : 3.3) - CoffeeRush.brew(t));
        game.press('Space');
        assert.ok(t.cup);
        assert.equal(!!t.caught, early);
        walk('x', 12 - st.side);
        walk('y', 9);
        if (st.finale) game.advance(4);
        assert.equal(s.hits, 1, [seed, visit, level].join(' '));
        assert.ok(s.remaining >= 0.5);
        if (st.fill === 3) scored.add(st.event);
        assert.equal(s.cost, visit * 2);
        s.rush.wins = 12;
        game.advance(s.phaseTime + 0.01);
      }
      assert.equal(s.rush.visit, 6);
      assert.equal(s.rush.blockStart, s.score);
    }
  }
  assert.deepEqual(events, new Set(['normal', 'riders', 'packed', 'bunched', 'short', 'last', 'van']));
  assert.deepEqual(scored, events);
});

test('both tills still allow a regular pickup and boarding through the third-visit crowd', () => {
  for (let seed = 900000; seed < 900250; seed++) for (const i of [0, 1]) {
    const { game, s, walk, tick, skip } = shift(seed);
    skip();
    skip();
    const t = s.task;
    tick(0.3);
    walk('x', CoffeeRush.tills[i]);
    while (t.line < 0 && !t.result) {
      game.press('ArrowUp');
      tick(0.18);
    }
    tick(t.lines[i].seconds + 0.3 - t.age);
    game.press('Space');
    tick(1.3);
    walk('x', t.pickup);
    tick(3.3 - CoffeeRush.brew(t));
    game.press('Space');
    walk('x', 12 - t.street.side);
    walk('y', 9);
    assert.equal(s.hits, 1);
    assert.ok(s.remaining > 0.5);
  }
});

test('a van leaves a way around it, and last call appears before the first door shuts', () => {
  const { t, game, walk } = finale();
  Object.assign(t, { x: 3, y: 6, cup: true, age: 7 });
  t.street.event = 'van';
  game.press('ArrowDown');
  assert.equal(t.y, 6);
  walk('x', 4);
  walk('y', 8);
  walk('x', 9);
  t.street.event = 'last';
  t.age = 11;
  assert.ok(KingStreet.stop(t).warning);
  assert.equal(KingStreet.stop(t).blocked, null);
  t.age = 12;
  assert.equal(KingStreet.stop(t).blocked, 3);
  walk('y', 9);
  assert.ok(t.boarded);
});

test('the ride grades the same held corrections at 30, 60 and 120 frames per second', () => {
  const outcomes = [30, 60, 120].map(fps => {
    const { game, held, t } = rideAtDoor();
    for (let i = 0; i < fps * 4; i++) {
      if (i % fps === fps / 3) held.add(t.ride.tilt > 0 ? 'ArrowLeft' : 'ArrowRight');
      if (i % fps === fps * 2 / 3) held.clear();
      game.advance(1 / fps);
    }
    assert.ok(t.result);
    assert.ok(Math.abs(t.ride.tilt) < 1e-7);
    assert.equal(t.ride.points, 200);
    return t.ride.results;
  });
  assert.deepEqual(outcomes[0], outcomes[1]);
  assert.deepEqual(outcomes[0], outcomes[2]);
});
