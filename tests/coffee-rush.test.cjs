const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createGame, CoffeeRush, CoffeeLine, KingStreet } = require('./load-game.cjs')();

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
function order(sim, line) {
  const { s, game, walk } = sim, t = s.task;
  walk('x', CoffeeRush.tills[line]);
  walk('y', CoffeeRush.waiting(t, line));
  assert.equal(CoffeeRush.action(t), 'ORDER');
  game.press('Space');
  walk('x', t.rail.first);
  walk('y', 1);
  return t.rail.cups.find(c => c.mark === t.mark).start;
}

test('the third visit follows two misses, replays the deal and leaves the full lineup alone', () => {
  for (const focus of [true, false]) {
    const { game, s, skip } = shift(900006, focus);
    const first = JSON.stringify([s.task.race, s.task.street]);
    for (let run = 0; run < 2; run++) {
      assert.equal(JSON.stringify([s.task.race, s.task.street]), first);
      assert.equal(!!s.task.race, focus);
      skip();
      assert.equal(s.task.race?.batch, focus ? 1 : undefined);
      skip();
      assert.equal(s.rush.lives, 1);
      assert.equal(s.task.street?.event, focus ? 'riders' : undefined);
      assert.equal(s.task.street?.side, focus ? 3 : undefined);
      assert.equal(s.task.mark, focus ? 'STAR' : undefined);
      assert.equal(s.cost, 0);
      game.retry();
      game.startNow();
    }
  }
});

test('the last footprint never auto-advances, losing the slot allows switching and costs only one order', () => {
  for (const stay of [true, false]) {
    const { game, s, walk, tick } = shift(), t = s.task;
    walk('x', 3);
    walk('y', 2);
    assert.equal(CoffeeLine.pot(t, 0), 'LAST SPOT');
    game.press('ArrowUp');
    tick(1.6);
    assert.equal(t.y, 2);
    assert.equal(CoffeeLine.pot(t, 0), 'NEXT POT');
    if (!stay) {
      walk('x', 9);
      walk('y', 0);
    }
    game.press('Space');
    game.press('Space');
    assert.equal(t.rail.choice, stay ? 'NEXT POT' : 'FRESH POT');
    assert.equal(t.rail.cups[0].mark, 'RING');
    assert.equal(s.cost, 2);
    assert.equal(s.wallet.lines.filter(l => l.includes('DOUBLE DOUBLE')).length, 1);
  }
});

test('all three slots work in both directions, with one marked lid and a single fresh catch', () => {
  for (const line of [0, 1]) for (const step of [0, 1, 2]) {
    const sim = shift(), { game, s, walk, tick, held } = sim, t = s.task;
    const start = order(sim, line);
    walk('x', t.rail.first + t.rail.dir * step);
    held.add('Space');
    tick(start + step * t.rules.railStep - t.age);
    assert.ok(!t.cup);
    assert.equal(CoffeeLine.visible(t).filter(c => c.mark === t.mark).length, 1);
    held.clear();
    game.press('Space');
    assert.ok(t.cup && t.caught);
    assert.equal(CoffeeRush.action(t), 'SPRINT');
    assert.ok(!CoffeeRush.donutAvailable(t));
    assert.ok(!CoffeeLine.visible(t).some(c => c.mark === t.mark));
  }
});

test('wrong lids cost a beat across pause and a missed cup stops only at the far end', () => {
  const sim = shift(), { game, s, walk, tick } = sim;
  sim.skip();
  const t = s.task, start = order(sim, 0);
  tick(t.rail.cups[0].start - t.age);
  game.press('Space');
  assert.match(t.notice, /WRONG LID/);
  game.pause();
  game.playerName = 'Jane';
  game.advance(2);
  game.pause();
  tick(start - t.age - 0.2);
  assert.equal(CoffeeLine.visible(t).find(c => c.slot === t.x).mark, t.mark);
  game.press('Space');
  assert.ok(!t.cup);
  tick(1.5);
  game.press('Space');
  assert.ok(!t.cup);
  walk('x', t.pickup);
  tick(0.35);
  assert.equal(CoffeeRush.action(t), 'GRAB');
  game.press('Space');
  tick(t.rules.recovery - 0.05);
  assert.ok(!t.cup);
  game.press('ArrowDown');
  tick(0.1);
  assert.equal(t.y, 1);
  assert.ok(t.cup && !t.caught);
});

test('Easy buffers a tap at 200ms real time and never skids', () => {
  const { game, s, tick } = shift(900006, true, 'easy');
  game.press('ArrowLeft');
  tick(0.15);
  game.press('ArrowLeft');
  tick(0.02);
  assert.equal(s.task.x, 4);
  assert.equal(s.task.rules.skidAfter, 0);
});

test('the toque occupies one door briefly, then the player can board there', () => {
  const sim = shift(), { game, s, tick } = sim, t = s.task;
  const start = order(sim, 0);
  tick(start - t.age);
  game.press('Space');
  tick(6.2 - t.age);
  Object.assign(t, { x: 3, y: 8, next: 0 });
  game.press('ArrowDown');
  assert.equal(t.y, 8);
  assert.match(t.notice, /TOQUE/);
  tick(0.85);
  game.press('ArrowDown');
  assert.ok(t.boarded);
});

// Isolate the streetcar schedule from the regular's separate boarding time.
function finale() {
  const sim = shift();
  sim.skip();
  sim.skip();
  const t = sim.s.task;
  Object.assign(t, { x: 5, y: 0, ordered: 2, age: 5 });
  return { ...sim, t };
}

test('releasing sprint plants a turn, holding it slides one more tile and spills once', () => {
  for (const brake of [true, false]) {
    const { game, held, t, tick } = finale();
    held.add('Space');
    held.add('ArrowRight');
    t.cup = true;
    tick(0.15);
    held.delete('ArrowRight');
    assert.equal(t.x, 7);
    assert.ok(CoffeeRush.risky(t));
    if (brake) held.clear();
    tick(0.08);
    game.press('ArrowDown');
    assert.deepEqual([t.x, t.y], brake ? [7, 1] : [8, 0]);
    assert.equal(t.street.fill, brake ? 3 : 2);
  }
});

test('both mats have three tiles, the planter stops movement and the sidewalk allows changing doors', () => {
  const { game, t, walk } = finale();
  t.cup = true;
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
    ['packed', 7, 9, true], ['last', 7.5, 3, false], ['last', 10.5, 9, true],
    ['bunched', 6, 3, false], ['bunched', 6, 9, true], ['bunched', 7.4, 9, false],
    ['bunched', 8.6, 3, true], ['riders', 8.39, 3, false], ['riders', 8.4, 3, true],
  ];
  for (const [event, age, x, ok] of cases) {
    const { game, s, t } = finale();
    Object.assign(t, { x, y: 8, age });
    s.remaining = t.duration - age;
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
  Object.assign(t, { age: t.duration - 0.01, x: 9, y: 8, cup: true });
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
    assert.equal(t.street.fill, pair ? 3 : 2);
    assert.equal(t.next, t.age + 0.25);
    held.add('ArrowRight');
    game.advance(0.24);
    assert.equal(t.x, 3);
    game.advance(0.02);
    assert.equal(t.x, 4);
    held.clear();
    t.x = 3;
    game.advance(0.1);
    assert.equal(t.street.pair, false);
    assert.equal(t.street.fill, pair ? 3 : 2);
    game.advance(0.49);
    assert.equal(t.street.fill, pair ? 2 : 1);
    assert.ok(t.cup);
  }
});

test('only Hard and 6ix Hell fail on an empty cup, even at the door', () => {
  for (const level of ['easy', 'medium', 'hard', '6ix-hell']) {
    const { game, s } = shift(900006, true, level), t = s.task;
    Object.assign(t, { age: 6, ordered: 2, x: 9, y: 8, cup: true });
    t.street.fill = 0;
    game.press('ArrowDown');
    game.advance(0.01);
    assert.equal(t.result, ['hard', '6ix-hell'].includes(level) ? 'EMPTY CUP!' : 'CAUGHT THE 504!');
    assert.equal(t.bonus || 0, 0);
  }
});

test('bonuses appear exactly once, spills forfeit full delivery and a miss forfeits everything', () => {
  for (const pair of [true, false]) for (const fill of [3, 2]) {
    for (const extra of ['caught', 'donut', 'none']) for (const boarded of [true, false]) {
      const { game, t, s } = finale();
      Object.assign(t, { x: 9, y: 8, age: t.duration, cup: true, donut: extra === 'donut', caught: extra === 'caught' });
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
  Object.assign(t, { age: t.duration, ordered: 2, cup: true, x: 12 - t.street.side, y: 8 });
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

function sprint(sim) {
  const { s, held, tick } = sim, t = s.task;
  const door = 12 - t.street.side;
  held.add('Space');
  held.add(t.x < door ? 'ArrowRight' : 'ArrowLeft');
  while (!t.result && t.x !== door) tick(0.02);
  held.clear();
  tick(0.12);
  held.add('Space');
  held.add('ArrowDown');
  while (!t.result && !t.boarded) tick(0.02);
  held.clear();
  if (t.ride) sim.game.advance(4);
}

test('250 shifts per level have a route through all five visits, including recovery at the Easy and Medium floors', () => {
  const events = new Set(), scored = new Set(), choices = new Set();
  for (const level of ['easy', 'medium', 'hard', '6ix-hell']) {
    for (let seed = 900000; seed < 900250; seed++) {
      const sim = shift(seed, true, level), { game, s, walk, tick } = sim;
      for (let visit = 1; visit <= 5; visit++) {
        const t = s.task, st = t.street;
        assert.equal(st.stage, visit);
        assert.equal(st.pair, visit === 4);
        if (visit === 3) assert.equal(st.event, 'riders');
        events.add(st.event);
        assert.equal(t.duration, t.rules.departure - (visit === 1 ? 0 : 4 * t.rules.ramp));
        tick(0.3);
        const line = t.race.rivals[0].at < 1.5 ? 1 - t.race.batch : t.race.batch;
        const start = order(sim, line);
        choices.add(t.rail.choice);
        assert.equal(new Set(t.rail.cups.map(c => c.mark)).size, level === 'easy' ? 1 : level === '6ix-hell' ? 3 : 2);
        const recover = !t.rules.emptyFails;
        if (recover) walk('x', t.pickup);
        tick(start + (recover ? 2.6 * t.rules.railStep : 0.08) - t.age);
        game.press('Space');
        if (recover) tick(t.rules.recovery + 0.05);
        assert.ok(t.cup);
        assert.equal(!!t.caught, !recover);
        sprint(sim);
        assert.equal(s.hits, 1, [seed, visit, level, st.event, t.result, t.x, t.y, t.notice].join(' '));
        if (st.fill === 3) scored.add(st.event);
        assert.equal(s.cost, visit * 2);
        s.rush.wins = 12;
        game.advance(s.phaseTime + 0.01);
      }
      assert.equal(s.rush.visit, 6);
      assert.equal(s.rush.blockStart, s.score);
    }
  }
  assert.deepEqual(choices, new Set(['LAST SPOT', 'FRESH POT']));
  assert.deepEqual(events, new Set(['normal', 'riders', 'packed', 'bunched', 'short', 'last', 'van']));
  assert.deepEqual(scored, events);
});

test('both tills still allow a moving catch and boarding through the third-visit crowd', () => {
  for (let seed = 900000; seed < 900250; seed++) for (const line of [0, 1]) {
    const sim = shift(seed), { game, s, tick, skip } = sim;
    skip();
    skip();
    tick(0.3);
    const start = order(sim, line);
    tick(start - s.task.age);
    game.press('Space');
    sprint(sim);
    assert.equal(s.hits, 1);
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
  t.age = t.duration - 4;
  assert.ok(KingStreet.stop(t).warning);
  assert.equal(KingStreet.stop(t).blocked, null);
  t.age = t.duration - 3;
  t.next = 0;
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
