const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const scripts = [...read('toronto-traffic-tycoon.html').matchAll(/<script defer src="([^"]+)"/g)]
  .map(m => m[1]).filter(file => file !== 'js/main.js');
const { Course, Drive, CoffeeShop, Sardines, Parking, SpeedTrap, Wallet, Highway, Express, createGame } =
  runInNewContext(scripts.map(read).join('\n') +
    '\n;({Course,Drive,CoffeeShop,Sardines,Parking,SpeedTrap,Wallet,Highway,Express,createGame})');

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

test('a ninth lane still leaves time to signal and cross from the far left to the exit', () => {
  const { game, s, keys } = start(501221);
  game.start(501221, Drive);
  const t = s.task;
  assert.equal(t.road.width, 8);
  assert.equal(t.road.gates[1].signs.length, 9);
  driveToFinish(game);
  assert.equal(t.exitRun.kind, 'BLINKER TAX');
  assert.equal(t.exitRun.right - t.lane, 8);
  keys.add('Space');
  for (let i = 0; i < 90; i++) game.advance(dt);
  keys.delete('Space');
  keys.add('ArrowRight');
  for (let i = 0; i < 240 && t.exitRun.won === undefined; i++) game.advance(dt);
  assert.equal(t.exitRun.won, true);
  assert.equal(t.hearts, 3);
  assert.equal(t.wrong, 0);
});

test('standalone 401 offers three fresh drives with Daily rules and replays just the current one', () => {
  const game = createGame({ reset() {}, down: () => false }, { threeGameFocus: true });
  const s = game.state;
  game.start(261225);
  const daily = s.task;
  game.start(261225, Drive);
  assert.deepEqual(s.task.road, daily.road);
  assert.equal(s.task.exitBoss, daily.exitBoss);
  const seeds = new Set();
  for (let round = 1; round <= 3; round++) {
    assert.equal(s.previousDrives.length, round - 1);
    assert.equal(s.task.hearts, 3);
    assert.equal(s.remaining, 33);
    assert.equal(s.score, 0);
    assert.ok(s.wallet.solo && !s.task.drive.ramp);
    const { seed, task, previousDrives } = s;
    seeds.add(seed);
    game.nextDrive();
    assert.equal(s.task, task);
    game.retry();
    assert.deepEqual(s.task.road, task.road);
    assert.equal(s.task.exitBoss, task.exitBoss);
    assert.deepEqual(s.previousDrives, previousDrives);
    if (round === 2) game.startNow();
    else driveToFinish(game);
    if (round === 3) assert.ok(s.task.exitRun?.kind);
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

test('only the third standalone round guarantees a boss, even after two misses', () => {
  const game = createGame({ reset() {}, down: () => false }, { threeGameFocus: true });
  const s = game.state;
  const history = [{ seed: 500022, passed: false }, { seed: 500032, passed: false }];
  const seen = new Set();
  for (let code = 261201; code <= 261300; code++) {
    game.start(code);
    const daily = s.task;
    game.start(code, Drive, false, history.slice(0, 1));
    assert.equal(s.task.exitBoss, daily.exitBoss);
    game.start(code, Drive, false, history);
    const { exitBoss } = s.task;
    assert.ok(exitBoss);
    assert.deepEqual(s.task.road, daily.road);
    game.retry();
    assert.equal(s.task.exitBoss, exitBoss);
    seen.add(exitBoss);
    if (code === 261224) {
      assert.equal(daily.exitBoss, null);
      driveToFinish(game);
      assert.equal(s.task.exitRun.kind, exitBoss);
    }
  }
  assert.deepEqual([...seen].sort(), ['BLINDING LIGHTS', 'BLINKER TAX', 'CANADIAN STANDOFF']);
});

test('three-stop Daily sends the driver straight to an optional exit before cameras', () => {
  const keys = new Set();
  const game = createGame({ reset: () => keys.clear(), down: k => keys.has(k) }, { threeGameFocus: true });
  const s = game.state;
  for (const code of [261224, 261225]) {
    game.start(code);
    const t = s.task;
    driveToFinish(game);
    assert.equal(s.distance, 750);
    assert.ok(t.passed && !t.detour);
    if (code === 261225) {
      assert.equal(t.exitRun.kind, 'BLINKER TAX');
      assert.ok(t.exitRun.right - t.lane >= 5);
      keys.add('ArrowRight');
      keys.add('Space');
    } else {
      assert.equal(t.exitRun, undefined);
    }
    for (let i = 0; i < 600 && s.event === Drive; i++) game.advance(dt);
    if (t.exitRun) assert.equal(t.exitRun.won, true);
    assert.equal(s.event, SpeedTrap);
    assert.equal(s.results.length, 1);
    assert.equal(s.results[0].passed, true);
  }
  game.start(261225);
  game.startNow();
  const failed = s.task;
  for (let i = 0; i < Drive.duration * 60 && !failed.stop; i++) game.advance(dt);
  assert.equal(failed.passed, false);
  assert.equal(failed.exitRun, undefined);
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

test('real exit numbers and all three exit challenges replay without rerolling the road', () => {
  const choices = new Map();
  const signs = new Map();
  for (let code = 500000; code < 501000; code++) {
    const { game, s } = start(code);
    game.start(code, Drive);
    const { exitBoss, road } = s.task;
    choices.set(exitBoss, (choices.get(exitBoss) || 0) + 1);
    for (const gate of road.gates) {
      for (const [name, number] of gate.signs) {
        if (signs.has(name)) assert.equal(signs.get(name), number);
        signs.set(name, number);
      }
    }
    game.retry();
    assert.equal(s.task.exitBoss, exitBoss);
    assert.deepEqual(s.task.road, road);
  }
  assert.equal(choices.size, 4);
  assert.ok(choices.get(null) >= 250 && choices.get(null) <= 350);
  assert.equal(signs.get('YONGE'), '369');
  assert.equal(signs.get('DVP / 404'), '375');
  assert.equal(signs.get('KENNEDY'), '379');
  assert.equal(signs.get('HWY 400 N'), '359');
  assert.equal(new Set(signs.values()).size, 16);
});

test('free exit challenges need both the action and the lane, and settle only once', () => {
  for (const [code, boss, number] of [
    [500021, 'BLINKER TAX', '362'],
    [500015, 'BLINDING LIGHTS', '387'],
    [500009, 'CANADIAN STANDOFF', '378'],
  ]) {
    for (const attempt of ['win', 'wrong lane', 'no action']) {
      const { game, s, keys } = approach(code);
      const t = s.task;
      for (let i = 0; i < 40 && t.detour; i++) game.advance(dt);
      const e = t.exitRun;
      assert.equal(e.kind, boss);
      assert.equal(t.road.target[1], number);
      const { score, remaining, minutes, distance } = s;
      const { wrong, hearts } = t;
      const fuel = s.wallet.range;
      game.pause();
      const frozen = JSON.stringify(e);
      game.advance(8);
      assert.equal(JSON.stringify(e), frozen);
      game.pause();
      const frames = n => { for (let i = 0; i < n; i++) game.advance(dt); };
      game.press('ArrowLeft');
      frames(16);
      if (attempt !== 'no action') {
        if (boss === 'BLINKER TAX') {
          keys.add('Space');
          frames(32);
          keys.delete('Space');
          frames(1);
          assert.equal(e.signal, 0);
          keys.add('Space');
          frames(74);
        } else if (boss === 'BLINDING LIGHTS') {
          game.press('ArrowDown');
          assert.equal(e.open, false);
          frames(21); // Clear the 320 ms retry lock while still inside the band.
          game.press('ArrowDown');
        } else {
          game.press('Space');
          assert.equal(e.open, false);
          frames(50);
          game.press('Space');
        }
        assert.ok(e.open);
      }
      if (attempt !== 'wrong lane') game.press('ArrowRight');
      for (let i = 0; i < 370 && e.won === undefined; i++) game.advance(dt);
      const won = attempt === 'win';
      assert.equal(e.won, won);
      game.press('Space');
      frames(30);
      assert.equal(s.score, score + (won ? 100 : 0));
      assert.equal(s.minutes, minutes + (won ? 0 : 3));
      assert.equal(t.wrong, wrong + (won ? 0 : 1));
      assert.equal(t.hearts, hearts);
      assert.ok(t.passed);
      assert.equal(s.remaining, remaining);
      assert.equal(s.distance, distance);
      assert.equal(s.wallet.range, fuel);
      assert.equal(s.wallet.lines.filter(l => l.startsWith(boss + ' / EXIT ' + number)).length, 1);
      frames(60);
      assert.equal(t.stop.kind, 'gas');
    }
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
      assert.equal(t.exitRun, undefined);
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
