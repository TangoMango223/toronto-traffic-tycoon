const test = require('node:test');
const assert = require('node:assert/strict');
const loadGame = require('./load-game.cjs');
const {
  Course, Drive, CoffeeShop, Sardines, Parking, SpeedTrap, Wallet, Highway, Express, createGame,
} = loadGame();

function start(seed, seconds = 2) {
  const keys = new Set();
  const game = createGame({ reset: () => keys.clear(), down: k => keys.has(k) });
  game.setInstructionTime(seconds);
  game.start(seed);
  return { game, s: game.state, keys };
}
const dt = 1 / 60;
const step = (game, from, to) => {
  if (from !== to) game.press(from < to ? 'ArrowRight' : 'ArrowLeft');
};

test('1,000 daily schedules replay with a coasting opener and reachable free roads', () => {
  const widths = [new Set(), new Set(), new Set()];
  const counts = new Set(), ramps = new Set(), incidents = new Set();
  for (let code = 261001; code <= 262000; code++) {
    const { game, s, keys } = start(code);
    assert.deepEqual(s.playlist, Course.build(code));
    const drives = s.playlist.filter(r => r.event === Drive);
    counts.add(drives.length);
    assert.equal(drives.filter(r => r.drive.ramp).length, 1);
    ramps.add(drives.find(r => r.drive.ramp).drive.number);
    assert.equal(s.playlist.length, 5);
    assert.equal(s.playlist[1].event, drives.length === 3 ? Drive : Parking);
    assert.equal(s.playlist[2].event, CoffeeShop);
    assert.equal(s.playlist[3].event, drives.length > 1 ? Drive : SpeedTrap);
    assert.equal(s.playlist[4].event, Sardines);
    const random = Course.randomSource(code);
    for (const r of s.playlist) assert.equal(r.seed, Math.floor(random() * 4294967296));
    let reaction = 0, previous, visited = 0;
    for (let frame = 0; frame < 10800 && s.mode === 'play'; frame++) {
      const t = s.task;
      if (s.event === Drive && s.phase === 'ready') {
        visited++;
        assert.equal(t.drive.number, visited);
        assert.equal(t.hearts, 3);
        const { rows, traffic } = t.road;
        const cuts = traffic.filter(o => o.role === 'MERGE');
        widths[visited - 1].add(t.road.width);
        assert.equal(t.length, 750);
        assert.equal(s.remaining, 33);
        assert.ok(cuts.length >= 5 && cuts.length <= 8);
        const events = rows.filter(r => r.incident).map(r => r.incident);
        events.forEach(event => incidents.add(event));
        assert.equal(new Set(events).size, 3);
        if (visited > 1) keys.add('ArrowUp');
        for (const cut of cuts) {
          assert.ok(cut.signal / (138 / 3.6) >= 0.7);
          assert.equal(Highway.laneOf(cut, 0), cut.lane);
        }
        game.startNow();
      }
      if (s.event === Drive && s.phase === 'active' && !t.stop) {
        const row = t.road.rows.find(r => !r.done);
        if (row !== previous) { previous = row; reaction = 0; }
        if (row && (!t.gate || row.at < t.gate.at) && row.at - s.distance <= 27) {
          if (++reaction === 16) step(game, t.lane, row.gap);
        }
      }
      game.advance(dt);
    }
    assert.equal(s.mode, 'finish', String(code));
    assert.equal(visited, drives.length);
    assert.equal(s.results.length, 5);
    assert.equal(s.wallet.tollPaid, undefined);
    for (const result of s.results.filter(r => r.impacts !== undefined)) {
      assert.ok(result.passed && !result.impacts && result.hits === result.total, String(code));
    }
  }
  for (const set of widths) assert.deepEqual([...set].sort(), [2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual([...counts].sort(), [1, 2, 3]);
  assert.deepEqual([...ramps].sort(), [1, 2, 3]);
  assert.deepEqual([...incidents].sort(), ['EXIT', 'JAM', 'MATTRESS', 'WORK']);
});

function driveToFinish(game) {
  const s = game.state;
  game.startNow();
  const t = s.task;
  for (let i = 0; i < Drive.duration * 60 && !t.stop; i++) {
    const row = t.road.rows.find(r => !r.done);
    if (row && row.at - s.distance < 23) step(game, t.lane, row.gap);
    game.advance(dt);
  }
}

test('standalone 401 offers three fresh drives with Daily rules and replays just the current one', () => {
  const game = createGame({ reset() {}, down: () => false }, { threeGameFocus: true });
  const s = game.state;
  game.start(261225);
  const daily = s.task;
  game.start(261225, Drive);
  assert.deepEqual(s.task.road, daily.road);
  const seeds = new Set();
  for (let round = 1; round <= 3; round++) {
    assert.equal(s.previousDrives.length, round - 1);
    assert.equal(s.task.hearts, 4);
    assert.equal(s.remaining, 33);
    assert.equal(s.score, 0);
    assert.ok(s.wallet.solo && !s.task.drive.ramp);
    const { seed, task, previousDrives } = s;
    seeds.add(seed);
    game.nextDrive();
    assert.equal(s.task, task);
    game.retry();
    assert.deepEqual(s.task.road, task.road);
    assert.deepEqual(s.previousDrives, previousDrives);
    if (round === 2) game.startNow();
    else driveToFinish(game);
    if (round !== 2) {
      assert.equal(s.distance, 750);
      assert.equal(s.task.stop.kind, 'coast');
      assert.equal(s.task.stop.duration, 1.1);
      assert.equal(s.task.wrong, 0);
    }
    for (let i = 0; i < 2700 && s.mode === 'play'; i++) game.advance(dt);
    assert.equal(s.mode, 'finish');
    assert.equal(s.results[0].passed, round !== 2);
    assert.equal(game.canContinueDrive(), round < 3);
    game.nextDrive();
  }
  assert.equal(seeds.size, 3);
  assert.equal(s.mode, 'finish');
  assert.deepEqual(Array.from(s.previousDrives, d => d.passed), [true, false]);
  game.practice();
  assert.equal(s.previousDrives.length, 0);
  game.start(261225);
  assert.equal(s.previousDrives, null);
  assert.equal(s.playlist.length, 3);
});

test('Daily Commute proceeds directly from the exit to cameras', () => {
  const game = createGame({ reset() {}, down: () => false }, { threeGameFocus: true });
  game.start(261225);
  driveToFinish(game);
  const s = game.state;
  assert.ok(s.task.passed && !s.task.detour);
  for (let i = 0; s.event === Drive && i < 240; i++) game.advance(dt);
  assert.equal(s.event, SpeedTrap);
});

function approach(code) {
  const sim = start(code);
  const { game, s } = sim;
  const t = s.task;
  driveToFinish(game);
  assert.ok(t.detour);
  for (let i = 0; i < 90; i++) {
    step(game, t.lane, t.detour.right);
    game.advance(dt);
  }
  return sim;
}

test('1,000 standalone roads replay the same events, openings and real exits', () => {
  const choices = new Set(), counts = new Set(), signs = new Map();
  let overlaps = 0;
  for (let code = 500000; code < 501000; code++) {
    const { game, s } = start(code);
    game.start(code, Drive);
    const { road } = s.task;
    const { events, rows } = road;
    counts.add(events.length);
    assert.equal(new Set(events.map(e => e.kind)).size, events.length);
    assert.ok(events.some(e => e.kind === (road.opening ? 'EXPAND' : 'BUILD')));
    let previousEnd = 100;
    for (const e of events) {
      choices.add(e.kind);
      assert.ok(e.start >= 100 && e.end <= 650);
      if (e.kind === 'LIGHTS') {
        if (events.some(o => o !== e && o.start < e.end && o.end > e.start)) overlaps++;
        continue;
      }
      assert.ok(e.start >= previousEnd);
      previousEnd = e.end;
      const group = rows.filter(r => r.event === e.kind);
      assert.equal(group.length, e.kind === 'AMBULANCE' ? 1 : 2);
      assert.equal(group.at(-1).at, e.end);
      assert.ok(group[0].at - e.start >= 27);
      for (const row of group) {
        assert.ok(!row.incident && row.free.includes(row.gap));
        if (e.kind === 'COSTCO') assert.equal(row.items.filter(o => o.costco).length, 1);
        if (e.kind === 'EXPAND') assert.ok(row.items.every(o => o.jam));
        if (e.kind === 'BUILD') {
          assert.equal(row.items.filter(o => o.type === 'cone').length, Math.min(3, row.block.length));
        }
        if (e.kind === 'AMBULANCE') {
          assert.equal(row.items.find(o => o.role === 'AMBULANCE').lane, e.lane);
          assert.notEqual(row.gap, e.lane);
        }
      }
    }
    for (const gate of road.gates) {
      for (const [name, number] of gate.signs) {
        if (signs.has(name)) assert.equal(signs.get(name), number);
        signs.set(name, number);
      }
    }
    game.retry();
    assert.deepEqual(s.task.road, road);
  }
  assert.deepEqual([...choices].sort(), ['AMBULANCE', 'BUILD', 'COSTCO', 'EXPAND', 'LIGHTS']);
  assert.deepEqual([...counts].sort(), [2, 3, 4]);
  assert.ok(overlaps);
  assert.equal(signs.get('YONGE'), '369');
  assert.equal(signs.get('DVP / 404'), '375');
  assert.equal(signs.get('KENNEDY'), '379');
  assert.equal(signs.get('HWY 400 N'), '359');
  assert.equal(new Set(signs.values()).size, 16);
});

function enterRoadAt(code, distance, lane) {
  const sim = start(code);
  const { game, s } = sim;
  game.start(code, Drive);
  game.startNow();
  const t = s.task;
  s.distance = distance;
  t.lane = s.position = lane;
  for (const row of t.road.rows) row.done = row.at < distance;
  for (const item of s.traffic) item.done = item.at < distance;
  t.road.gates[0].done = true;
  t.gate = t.road.gates[1];
  t.changed = distance >= t.road.change;
  return sim;
}

test('high beams track one lane, pause and clear after a sustained lane change', () => {
  const { game, s } = enterRoadAt(500007, 151, 0);
  game.advance(dt);
  assert.ok(s.task.glare);
  game.press('ArrowRight');
  game.advance(0.31);
  assert.equal(s.position, 1);
  assert.ok(s.task.glare);
  game.pause();
  game.advance(2);
  assert.ok(s.task.glare);
  game.pause();
  game.advance(0.35);
  assert.equal(s.task.glare, false);
  game.press('ArrowLeft');
  game.advance(0.25);
  assert.equal(s.task.glare, false);
});

test('a honk makes just one Costco van yield and respects the normal cooldown', () => {
  const { game, s } = enterRoadAt(500001, 465, 0);
  game.advance(dt);
  const vans = s.traffic.filter(o => o.costco);
  assert.equal(s.task.alert.kind, 'COSTCO');
  game.press('Space');
  game.press('Space');
  assert.ok(vans[0].yielded && !vans[1].yielded);
  assert.equal(s.task.rage, Drive.honkRage);
  game.advance(0.65);
  game.press('Space');
  assert.ok(vans[1].yielded);
});

test('let the ambulance through or get a single three-minute delay without damage', () => {
  for (const block of [false, true]) {
    const { game, s } = enterRoadAt(500001, 185, 1);
    const { task: t, minutes } = s;
    game.advance(dt);
    assert.equal(t.alert.kind, 'AMBULANCE');
    assert.equal(t.alert.lane, t.lane);
    if (!block) step(game, t.lane, t.road.rows.find(r => r.event === 'AMBULANCE').gap);
    game.advance(1.1);
    assert.equal(t.alert, undefined);
    assert.equal(t.hearts, 3);
    assert.equal(s.minutes - minutes, block ? 3 : 0);
    assert.equal(s.hits, block ? 0 : 1);
  }
});

test('the 750 m exit settles once on the normal clock even across nine lanes', () => {
  for (const correct of [false, true]) {
    const { game, s } = enterRoadAt(500057, 738, 0);
    const { task: t, score, minutes } = s;
    assert.equal(t.gate.lanes.length, 9);
    t.lane = s.position = correct ? t.gate.lane : t.gate.lanes.find(l => l !== t.gate.lane);
    game.advance(0.8);
    assert.ok(t.passed && t.stop.kind === 'coast');
    assert.equal(t.wrong, correct ? 0 : 1);
    assert.equal(s.minutes - minutes, correct ? 0 : 3);
    assert.equal(s.score - score, correct ? 100 : 0);
    assert.equal(t.hearts, 3);
    assert.equal(t.gate, undefined);
  }
});

test('all four 407 games can be won or missed without a second toll or stop', () => {
  for (const [mode, code] of [261011, 261025, 261224, 261114].entries()) {
    for (const win of [true, false]) {
      const { game, s, keys } = approach(code);
      const { task: t, wallet: w, score, minutes, remaining } = s;
      const { cash, range } = w;
      game.press('Space');
      game.press('Space');
      const d = t.detour;
      assert.equal(d.mode, mode);
      assert.equal(w.cash, cash - w.toll);
      assert.equal(s.minutes, minutes - 12);
      game.pause();
      game.advance(4);
      assert.equal(d.time, -1.2);
      game.pause();
      for (let frame = 0; frame < 500 && t.detour; frame++) {
        keys.clear();
        if (win && d.time >= 0) {
          if (mode === 0 && d.index < 3) step(game, t.lane, d.lanes[d.index]);
          if (mode === 1) {
            const [low, high] = Express.band(d);
            if (s.speed < low) keys.add('ArrowUp');
            if (s.speed > high) keys.add('ArrowDown');
          }
          if (mode === 2) step(game, t.lane, d.exit - 1);
          if (mode === 3 && Express.flash(d)) game.press('Space');
        }
        game.advance(dt);
      }
      assert.equal(t.detour, null);
      assert.equal(s.score, score + (win ? 150 : 0), String(code));
      assert.equal(s.remaining, remaining);
      assert.equal(w.range, range);
      assert.equal(t.hearts, 3);
      assert.equal(w.lines.filter(l => l.startsWith('407 ETR')).length, 1);
      assert.equal(w.lines.filter(l => l.startsWith('407 /')).length, 1);
      for (let i = 0; i < 7200 && s.mode === 'play'; i++) game.advance(dt);
      assert.equal(s.results.length, 5);
      assert.equal(game.records.read().trips, 1);
      game.retry();
      assert.equal(s.wallet.tollPaid, undefined);
      assert.equal(s.task.drive.bonusSeed, t.drive.bonusSeed);
    }
  }
});

test('a fully credited ramp still enters once, and steering alone stays on the 401', () => {
  for (const confirm of [true, false]) {
    const { game, s, keys } = approach(261011);
    s.wallet.toll = 1950;
    Wallet.miracle(s);
    assert.equal(s.wallet.toll, 0);
    keys.add('Space');
    if (confirm) game.press('Space');
    for (let i = 0; i < 130; i++) game.advance(dt);
    assert.equal(s.task.tollResult, confirm ? 'paid' : 'free');
    assert.equal(s.wallet.tollPaid, confirm ? 0 : undefined);
  }
});

test('idle three-drive days settle repairs once, offer one fill and respect timing', () => {
  for (const seconds of [2, 10]) {
    const { game, s } = start(261226, seconds);
    const seen = new Set(), stops = [];
    for (let frame = 0; frame < (90 + (seconds - 2) * 5) * 60 && s.mode === 'play'; frame++) {
      const p = s.task.stop;
      if (s.event === Drive && p && !seen.has(p)) {
        seen.add(p);
        if (p.kind === 'claim' || p.kind === 'gas') stops.push([s.stage, p.kind]);
        if (p.kind === 'claim') {
          assert.equal(s.task.repairs, s.wallet.repairs);
          assert.equal(s.task.claimImpacts, s.wallet.impacts);
          assert.ok(s.task.claimImpacts > 3);
        }
      }
      game.advance(dt);
    }
    assert.equal(s.mode, 'finish');
    assert.deepEqual(stops, [[0, 'gas'], [3, 'claim']]);
    assert.equal(s.results.length, 5);
    assert.equal(s.parkingMemory, null);
    assert.equal(s.wallet.tollPaid, undefined);
  }
});

test('each difficulty keeps a clean path through traffic and counts only lost hearts', () => {
  const totals = [];
  for (const [level, hearts, exit, cuts, events] of [
    ['easy', 5, 160, [1, 2], [1, 2]],
    ['medium', 4, 130, [3, 4], [2, 3]],
    ['hard', 3, 100, [5, 8], [2, 4]],
    ['6ix-hell', 2, 75, [9, 11], [4, 6]],
  ]) {
    const game = createGame({ reset() {}, down: () => false }, { threeGameFocus: true });
    game.setDifficulty(level);
    const s = game.state;
    const seen = new Set();
    let total = 0;
    for (let seed = 500000; seed < 500100; seed++) {
      game.start(seed, Drive);
      const t = s.task, road = t.road;
      assert.equal(t.hearts, hearts);
      assert.equal(t.exitWarning, exit);
      const merges = road.traffic.filter(o => o.role === 'MERGE').length;
      assert.ok(merges >= cuts[0] && merges <= cuts[1]);
      total += road.traffic.length;
      seen.add(road.events.length);
      if (road.events.length > 4) {
        assert.ok(road.events.some((e, i, list) => i && e.start < list[i - 1].end));
      }
      driveToFinish(game);
      assert.equal(t.hearts, hearts, level + ' ' + seed);
      assert.equal(s.wallet.impacts, 0);
      assert.equal(t.wrong, 0);
      assert.ok(t.passed);
      game.changeMode('title');
    }
    assert.equal(Math.min(...seen), events[0]);
    assert.equal(Math.max(...seen), events[1]);
    totals.push(total);
    game.start(500007, Drive);
    game.startNow();
    for (let i = 0; i < 2400 && !s.task.stop; i++) game.advance(dt);
    assert.ok(s.wallet.impacts > 0);
    assert.equal(s.wallet.impacts, hearts - s.task.hearts);
  }
  assert.ok(totals.every((n, i) => !i || n > totals[i - 1]));
});
