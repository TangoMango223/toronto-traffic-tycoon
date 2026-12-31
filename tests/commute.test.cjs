const test = require('node:test');
const assert = require('node:assert/strict');
const loadGame = require('./load-game.cjs');
const {
  Highway, Wallet, PitStop, Course, createGame, Drive, Parking, CoffeeShop,
  CoffeeRush, coffeePrompt, SpeedTrap, Union, Sardines,
} = loadGame();

function run(seed, readingTime = 2) {
  const keys = new Set();
  const game = createGame({ reset: () => keys.clear(), down: (key) => keys.has(key) });
  game.setInstructionTime(readingTime);
  game.start(seed);
  return { game, state: game.state, keys };
}
test('three-game focus rejects Random Day and Coffee Run codes and paused modes before touching a run', () => {
  const game = createGame({ reset() {}, down: () => false }, { threeGameFocus: true });
  const s = game.state;
  function tryPausedGames() {
    for (const code of [500003, 900000]) game.start(code);
    for (const event of [Parking, CoffeeShop, Union, Sardines]) game.practice(event);
    game.randomDay();
    game.coffeeRun();
    game.gasRun();
  }
  tryPausedGames();
  assert.equal(s.mode, 'title');
  assert.equal(s.wallet, undefined);
  for (const event of [Drive, SpeedTrap, CoffeeRush]) {
    if (event === CoffeeRush) game.coffeeRush();
    else game.practice(event);
    assert.equal(s.playlist.length, 1);
    assert.equal(s.event, event);
    const { seed, task } = s;
    tryPausedGames();
    assert.equal(s.task, task);
    game.startNow();
    for (let i = 0; i < 6000 && s.mode === 'play'; i++) game.advance(1 / 60);
    assert.equal(s.mode, 'finish');
    assert.equal(s.personalBest, null);
    game.retry();
    assert.equal(s.mode, 'play');
    assert.equal(s.event, event);
    assert.equal(s.seed, seed);
  }
});

test('focused Daily always plays one 401, camera and café visit, even on repeat-drive days', () => {
  const game = createGame({ reset() {}, down: () => false }, { threeGameFocus: true });
  const s = game.state;
  game.setDifficulty('hard');
  game.start();
  assert.equal(s.seed, Course.dailyCode());
  for (const seed of [261011, 261225, 261226]) {
    game.start(seed);
    const route = s.playlist;
    assert.deepEqual(Array.from(route, r => r.event), [Drive, SpeedTrap, CoffeeRush]);
    assert.equal(s.day, 'DAILY COMMUTE');
    assert.equal(s.task.drive.ramp, false);
    assert.equal(s.wallet.solo, true);
    for (let i = 0; i < 8000 && s.stage < 2; i++) {
      if (s.phase === 'ready') game.startNow();
      game.advance(1 / 60);
      if (s.task.stop) assert.ok(['coast', 'done'].includes(s.task.stop.kind));
    }
    assert.equal(s.event, CoffeeRush);
    assert.equal(s.phase, 'ready');
    assert.equal(s.remaining, 10.5);
    assert.equal(s.rush, null);
    assert.equal(s.task.race.rivals.length, 1);
    assert.notEqual(s.task.mark, s.task.race.rivals[0].mark);
    assert.ok(s.task.street.finale);
    const minutes = s.minutes;
    catchStreetcar({ game, state: s }, false);
    assert.equal(s.task.ride.checks, 4);
    assert.equal(s.minutes, minutes);
    game.advance(game.resultSeconds);
    assert.equal(s.mode, 'finish');
    assert.equal(s.results.length, 3);
    assert.equal(s.results[2].passed, true);
    assert.equal(s.personalBest, null);
    game.retry();
    assert.deepEqual(s.playlist, route);
    assert.equal(s.event, Drive);
    for (let i = 0; i < 10800 && s.mode === 'play'; i++) game.advance(1 / 60);
    assert.equal(s.mode, 'finish');
    assert.equal(s.results.length, 3);
    assert.equal(s.results[2].passed, false);
  }
});

test('restoring all modes finds the same commute, garage and Rush saves', () => {
  const data = new Map();
  const localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  function load(threeGameFocus) {
    const app = loadGame(localStorage);
    const game = app.createGame({ reset() {}, down: () => false }, { threeGameFocus });
    game.setDifficulty('hard');
    return { ...app, game };
  }
  function finish(game) {
    for (let i = 0; i < 10800 && game.state.mode === 'play'; i++) game.advance(1 / 60);
    assert.equal(game.state.mode, 'finish');
  }
  const original = load(false);
  original.game.start(500003);
  finish(original.game);
  data.set(original.Wallet.key, JSON.stringify({ bank: 4200, premium: 700, owned: ['hybrid'] }));
  data.set('toronto-traffic-tycoon-rush-best', '8');
  const saved = new Map(data);
  const focus = load(true);
  focus.game.start();
  finish(focus.game);
  for (const event of [focus.Drive, focus.SpeedTrap]) {
    focus.game.practice(event);
    finish(focus.game);
  }
  focus.game.coffeeRush();
  assert.equal(focus.game.state.rush.record, 8);
  finish(focus.game);
  assert.deepEqual(data, saved);
  const restored = load(false);
  assert.equal(restored.game.records.read().recent[0].seed, 500003);
  assert.equal(restored.Wallet.profile.bank, 4200);
  assert.equal(restored.Wallet.profile.owned[0], 'hybrid');
  restored.game.start(500003);
  assert.equal(restored.game.state.playlist.length, 5);
});

test('Toronto Traffic Tycoon reads earlier saves and prefers newer progress', () => {
  const data = new Map([
    ['traffic-hell-wallet-v1', JSON.stringify({ bank: 10000, premium: 0, owned: [] })],
    ['traffic-hell-rush-best', '42'],
  ]);
  const localStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  function load() {
    const { Wallet, createGame } = loadGame(localStorage);
    const game = createGame({ reset() {} });
    game.setDifficulty('hard');
    game.coffeeRush();
    return { wallet: Wallet, record: game.state.rush.record };
  }
  const first = load();
  assert.equal(first.wallet.profile.bank, 10000);
  assert.equal(first.record, 42);
  first.wallet.buy('transponder');
  assert.ok(data.has('toronto-traffic-tycoon-wallet-v1'));
  data.set('toronto-traffic-tycoon-rush-best', '44');
  const next = load();
  assert.equal(next.wallet.profile.bank, 6500);
  assert.equal(next.record, 44);
});
test('every title code starts its advertised challenge and run length', () => {
  const featured = Course.featured.map(({ code }) => {
    const { state: s } = run(code);
    const t = s.task;
    const first = s.event === Parking ? [t.venue, t.crowd] :
      s.event === Sardines ? [t.station, t.reader] :
      s.event === Union ? [t.signs[t.target]] : [t.card?.kind];
    return [code, s.playlist.length, s.event.name, ...first];
  });
  assert.deepEqual(Array.from(featured), [
    [500000, 5, 'PARKING', 'DOWNTOWN GREEN P', 'BOXING DAY'],
    [500005, 5, 'TTC SARDINES', 'BLOOR-YONGE', null],
    [500006, 5, 'TTC SARDINES', 'ST GEORGE', 'TAP'],
    [500017, 5, 'UNION SPRINT', 'BARRIE'],
    [900000, 1, 'COFFEE RUN', 'pay'],
  ]);
});
test('Toronto midnight changes the next daily challenge', () => {
  assert.equal(Course.dailyCode(new Date('2026-12-25T04:59:59Z')), 261224);
  assert.equal(Course.dailyCode(new Date('2026-12-25T05:00:00Z')), 261225);
  assert.equal(Course.dailyCode(new Date('2026-07-01T04:00:00Z')), 260701);
});
test('a shuffle includes every scene once and replay keeps its order and seeds', () => {
  const daily = Course.build(261224).map((r) => r.event);
  const { game, state } = run(586451);
  const first = state.playlist;
  assert.notDeepEqual(
    first.map((r) => r.event),
    daily,
  );
  assert.deepEqual(new Set(first.map((r) => r.event)), new Set(daily));
  game.retry();
  assert.deepEqual(state.playlist, first);
});
test('instructions allow ten seconds by default, freeze on pause and respect changes', () => {
  const game = createGame({ reset() {}, down: () => false });
  const s = game.state;
  game.setInstructionTime(-5);
  game.start(261224);
  const full = s.remaining;
  assert.equal(s.phaseTime, 10);
  game.advance(9.75);
  game.pause();
  game.advance(60);
  game.press('Enter');
  assert.equal(s.phaseTime, 0.25);
  game.pause();
  game.advance(0.25);
  assert.equal(s.phase, 'active');
  game.pause();
  game.setInstructionTime(30);
  game.pause();
  assert.equal(s.remaining, full);
  assert.equal(s.elapsed, 0);
  game.retry();
  assert.equal(s.phaseTime, 30);
  game.pause();
  game.setInstructionTime(15);
  game.pause();
  game.advance(14);
  assert.equal(s.phaseTime, 1);
  game.advance(1);
  assert.equal(s.phase, 'active');
});

test('Wait for me keeps every challenge still until confirmation', () => {
  const events = new Set();
  for (const code of [261224, 500000, 900023, 500003, 500005, 500017, null]) {
    const { game, state } = run(code ?? 261224, 0);
    if (code === null) game.gasRun();
    events.add(state.event);
    const before = JSON.stringify(state);
    game.press('Space');
    game.advance(120);
    assert.equal(JSON.stringify(state), before);
    game.press('Enter');
    assert.equal(state.phase, 'active');
    assert.equal(state.elapsed, 0);
    assert.equal(state.hits + state.misses, 0);
  }
  assert.equal(events.size, 7);
});

test('reading time changes the wait at each stop without affecting replay results or ETA', () => {
  function idle(seconds) {
    const { game, state } = run(500227, seconds);
    let frames = 0;
    while (state.mode === 'play' && frames < 130 * 60) {
      game.advance(1 / 60);
      frames++;
    }
    assert.equal(state.mode, 'finish');
    const result = [game.eta(), state.score, state.results, state.wallet.cash];
    return { frames, result };
  }
  const quick = idle(2);
  const normal = idle(10);
  assert.deepEqual(normal.result, quick.result);
  assert.ok(Math.abs(normal.frames - quick.frames - 40 * 60) <= 5);
});

test('Coffee Rush waits only on the first visit of each run, even with Wait for me', () => {
  const { game, state } = run(900222, 0);
  game.start(900222, false, true);
  game.advance(60);
  assert.equal(state.phase, 'ready');
  game.startNow();
  for (let i = 0; i < 960 && state.rush.visit === 1; i++) game.advance(1 / 60);
  assert.equal(state.rush.visit, 2);
  assert.equal(state.phase, 'active');
  game.retry();
  assert.equal(state.phase, 'ready');
});

test('two-second instructions reach the card in under 90s and a pause freezes the simulation', () => {
  const { game, state } = run(261224);
  for (let i = 0; i < 355; i++) game.advance(1 / 60);
  game.pause();
  const paused = JSON.stringify(state);
  for (let i = 0; i < 150; i++) game.advance(1 / 60);
  assert.equal(JSON.stringify(state), paused);
  game.pause();
  for (let i = 355; i < 5400 && state.mode === 'play'; i++) game.advance(1 / 60);
  assert.equal(state.mode, 'finish');
  assert.equal(state.results.length, 5);
  const { play, coffee, time, wallet } = state.scoreParts;
  assert.equal(play + coffee + time + wallet, state.score);
  assert.equal(wallet, Math.max(-play - coffee - time, Math.round(state.wallet.net / 50)));
});

test('READY accepts an ongoing wallet hold but ignores stale taps and cancelled grips', () => {
  const { game, state, keys } = run(900023);
  function hold() {
    keys.add('Space');
    game.press('Space');
  }
  hold();
  game.advance(2);
  assert.equal(state.task.held, 0);
  game.advance(1.1);
  keys.clear();
  game.advance(.01);
  assert.equal(state.task.outcome, true);
  game.retry();
  hold();
  keys.clear();
  game.advance(2);
  game.advance(.1);
  assert.equal(state.task.holding, false);
  game.retry();
  hold();
  game.pause();
  game.pause();
  game.advance(2);
  assert.equal(state.task.holding, false);
  game.start(900000);
  hold();
  game.advance(2);
  game.advance(.2);
  assert.equal(state.task.count, 0);
  assert.equal(keys.size, 0);
});

test('a missed standalone coffee shows zero play points and both finish bonuses', () => {
  const { game, state } = run(900023);
  for (let i = 0; i < 500; i++) game.advance(1 / 60);
  assert.equal(state.score, 468);
  assert.deepEqual({ ...state.scoreParts }, { play: 0, coffee: 300, time: 168, wallet: 0 });
  game.retry();
  assert.equal(state.scoreParts, null);
});

function focusCameras(seed = 500003, daily = false, difficulty = 'hard') {
  const keys = new Set();
  const game = createGame({ reset: () => keys.clear(), down: key => keys.has(key) }, { threeGameFocus: true });
  game.setDifficulty(difficulty);
  if (daily) {
    game.start(seed);
    game.startNow();
    for (let i = 0; i < 600 && game.state.stage === 0; i++) game.advance(0.1);
    assert.equal(game.state.event, SpeedTrap);
  } else game.start(seed, SpeedTrap);
  game.startNow();
  return { game, state: game.state, t: game.state.task, keys };
}

test('camera courses always leave time and room to change speed, including after a miss', () => {
  const lengths = new Set(), events = new Set();
  for (let seed = 500000; seed < 500300; seed++) {
    const { game, state, t } = focusCameras(seed);
    const count = t.cameraRounds.length;
    lengths.add(count);
    assert.equal(t.shots.length, count * 4);
    assert.ok(Math.abs(state.remaining - [12, 22.4, 32][count - 1]) < 1e-8);
    const seen = new Set();
    t.shots.forEach(({ round, low, high, seconds, event }, i) => {
      assert.equal(round, Math.floor(i / 4));
      assert.ok([[14], [8, 10], [4, 6]][round].includes(high - low));
      const previous = t.shots[i - 1];
      if (previous) assert.ok(low - previous.high >= 10 || previous.low - high >= 10);
      const centre = (low + high) / 2;
      const early = event === 'hold' ? 0.6 : event === 'coast' ? 0.3 : 0;
      assert.ok(Math.max(centre, 120 - centre) / 53 + 0.5 <= seconds - early);
      if (event) {
        assert.ok(!seen.has(event));
        seen.add(event);
        events.add(event);
      }
      if (i % 4 === 3) assert.equal(seen.size, [0, 1, 3][round]);
    });
    game.retry();
    assert.deepEqual(state.task.shots, t.shots);
  }
  assert.deepEqual(lengths, new Set([3]));
  assert.deepEqual(events, new Set(['dip', 'hold', 'coast']));
});

test('one shared camera goal and one bonus across one, two or three rounds', () => {
  const lengths = new Set();
  for (let seed = 261001; seed < 261101 && lengths.size < 3; seed++) {
    const count = focusCameras(seed, true).t.cameraRounds.length;
    if (lengths.has(count)) continue;
    lengths.add(count);
    for (const passed of [true, false]) {
      const { game, state, t } = focusCameras(seed, true);
      const hits = 3 * count - Number(!passed);
      for (const [i, shot] of t.shots.entries()) {
        // Miss the first photos, then recover. Land at the centre after coasting.
        t.speed = i < t.shots.length - hits ? 0 :
          (shot.low + shot.high) / 2 - 1.8 * shot.seconds - (shot.event === 'dip' ? 6.2 : 0);
        game.advance(shot.seconds);
      }
      assert.equal(!!t.police, count === 3);
      for (let i = 0; i < 15 && state.phase === 'active'; i++) game.advance(t.police.time);
      assert.equal(state.phase, 'result');
      assert.equal(state.results.length, 2);
      const result = state.results[1];
      assert.equal(result.policePoints, count === 3 ? 50 : undefined);
      assert.equal(result.passed, passed);
      assert.equal(result.points, passed ? 250 : 0);
      assert.equal(result.total, count * 4);
      assert.equal(result.hits, hits);
      assert.equal(result.cameraRounds.reduce((a, b) => a + b), hits);
      assert.equal(state.remaining, 0);
    }
  }
  assert.equal(lengths.size, 3);
});

test('POLICE accepts both stripes and rejects early and late stops across frame rates', () => {
  // At 18 m/s it takes 13.5 m to brake. The front axle must land between 39 and 54 m.
  for (const fps of [30, 60, 144]) {
    for (const distance of [38.9, 39, 54, 54.1]) {
      const { game, keys, t } = focusCameras();
      game.advance(32);
      keys.add('ArrowDown');
      game.advance(3);
      assert.equal(keys.size, 0);
      game.advance((distance - 13.5) / 18);
      keys.add('ArrowDown');
      for (let i = 0; i < 1.5 * fps; i++) game.advance(1 / fps);
      assert.equal(t.police.phase, 'parked');
      assert.ok(Math.abs(t.police.distance - distance) < 1e-8);
      assert.equal(t.police.points, distance >= 39 && distance <= 54 ? 150 : 0);
      assert.equal(keys.size, 0);
    }
  }
});

test('POLICE awards each phase independently and pays once even after twelve misses', () => {
  for (let mask = 0; mask < 8; mask++) {
    const { game, state, keys, t } = focusCameras();
    t.speed = 120;
    game.advance(32);
    const { score, elapsed, wallet, hits } = state;
    const cash = wallet.cash;
    const p = t.police;
    assert.equal(hits, 0);
    assert.equal(p.phase, 'mirror');
    game.advance(3);
    game.advance(mask & 1 ? 1.8 : 0.3);
    keys.add('ArrowDown');
    game.advance(1.5);
    assert.equal(p.phase, 'parked');
    game.advance(p.time);
    assert.equal(p.phase, 'glove');
    giveItem(game, p, p.request[0].id);
    game.press('lift0');
    game.advance(0.6);
    game.press('ArrowRight');
    assert.ok(p.joke);
    assert.equal(p.found.length, 1);
    if (mask & 2) giveItem(game, p, p.request[1].id);
    else game.advance(8);
    assert.equal(p.phase, 'searched');
    game.advance(p.time);
    game.advance(p.time);
    for (let i = 0; i < 3; i++) {
      const q = p.question;
      assert.equal(p.phase, 'question');
      game.pause();
      game.advance(10);
      game.press('ArrowUp');
      assert.equal(p.time, 5);
      game.pause();
      if (mask & 4) {
        const index = q.choices.findIndex(c => c.smiles === 1);
        game.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'][index]);
        assert.equal(p.reply, q.choices[index].reply);
      } else game.advance(5);
      assert.equal(p.phase, 'reaction');
      game.advance(2);
    }
    const awards = [1, 2, 4].map(bit => mask & bit ? 150 : 0);
    const bonus = 50 + awards.reduce((a, b) => a + b);
    assert.equal(p.phase, 'verdict');
    assert.deepEqual([...p.awards], awards);
    assert.equal(state.score, score + bonus);
    game.advance(4);
    assert.equal(state.elapsed, elapsed);
    assert.equal(wallet.cash, cash);
    assert.equal(state.results.length, 1);
    assert.equal(state.results[0].policePoints, bonus);
    assert.equal(state.results[0].passed, false);
    game.advance(t.resultSeconds);
    assert.equal(state.mode, 'finish');
    assert.equal(state.scoreParts.play, score + bonus);
  }
});

test('glove box scoring uses item IDs even if the labels or jokes change', () => {
  const { game } = focusCameras();
  const p = openGloveBox(game);
  p.stacks[0][0] = { ...p.stacks[0][0], label: p.request[0].label, joke: '' };
  game.press('lift0');
  game.advance(0.6);
  game.press('ArrowRight');
  assert.equal(p.found.length, 0);
  for (const target of p.request) {
    const stack = p.stacks.find(items => items.includes(target));
    stack[stack.indexOf(target)] = { id: target.id, label: 'New label', joke: 'Found it!' };
    giveItem(game, p, target.id);
  }
  assert.equal(p.phase, 'searched');
  assert.equal(p.awards[1], 150);
});

function openGloveBox(game) {
  game.advance(32);
  const p = game.state.task.police;
  for (const phase of ['mirror', 'brake', 'parked']) {
    assert.equal(p.phase, phase);
    game.advance(p.time);
  }
  assert.equal(p.phase, 'glove');
  return p;
}

function giveItem(game, p, id) {
  const i = p.stacks.findIndex(stack => stack.some(item => item.id === id));
  assert.ok(i >= 0);
  const depth = p.stacks[i].findIndex(item => item.id === id);
  for (let j = 0; j <= depth; j++) {
    game.press('lift' + i);
    game.advance(0.6);
    assert.ok(p.inHand);
    game.press(j < depth ? 'ArrowLeft' : 'ArrowRight');
  }
  assert.ok(p.found.includes(id));
}

test('glove box selects in place and resolves a last-instant drop on release', () => {
  const { game } = focusCameras();
  const p = openGloveBox(game);
  const original = JSON.stringify(p.stacks);
  for (let i = 0; i < 3; i++) game.press('lift' + i);
  assert.equal(JSON.stringify(p.stacks), original);
  assert.equal(p.inHand, p.stacks[2][0]);
  game.pause();
  const time = p.time;
  game.advance(10);
  assert.equal(p.time, time);
  game.pause();
  game.press('lift2Left');
  assert.equal(p.stacks[2][0].id, 'oldReceipt');
  game.press('Space');
  assert.equal(p.inHand.id, 'oldReceipt');
  game.press('ArrowLeft');
  assert.equal(p.stacks[2][0].id, 'oldReceipt');
  giveItem(game, p, 'ketchup');
  game.advance(p.time - 0.001);
  game.press('lift2Right');
  assert.equal(p.phase, 'searched');
  assert.equal(p.awards[1], 150);
});

test('burial depth scales with difficulty and all requests work in either order', () => {
  for (const [level, depths] of Object.entries({ easy: [0, 1], medium: [1, 1], hard: [1, 2], '6ix-hell': [2, 2] })) {
    const pairs = new Set();
    for (let seed = 500000; seed < 500040; seed++) {
      const { game } = focusCameras(seed, false, level);
      const p = openGloveBox(game);
      pairs.add(p.request.map(item => item.id).sort().join());
      const original = JSON.stringify(p.stacks);
      const items = p.stacks.flat();
      assert.equal(new Set(items.map(item => item.id)).size, items.length);
      assert.ok(items.every(item => item.label && item.joke));
      const covers = p.stacks.map(stack => stack.findIndex(item => p.request.includes(item)));
      assert.deepEqual([...covers].filter(n => n >= 0).sort(), depths);
      for (const item of p.request) giveItem(game, p, item.id);
      assert.equal(p.awards[1], 150);
      game.retry();
      game.startNow();
      const replay = openGloveBox(game);
      assert.deepEqual(replay.request, p.request);
      assert.equal(JSON.stringify(replay.stacks), original);
      assert.equal(replay.prop, p.prop);
      for (const item of [...p.request].reverse()) giveItem(game, replay, item.id);
      assert.equal(replay.awards[1], 150);
    }
    assert.equal(pairs.size, 6);
  }
});

test('POLICE varies the requested pair on consecutive New Runs', () => {
  const { game } = focusCameras();
  let previous;
  for (let i = 0; i < 50; i++) {
    const pair = openGloveBox(game).request.map(item => item.id).sort().join();
    assert.notEqual(pair, previous);
    previous = pair;
    game.practice(SpeedTrap);
    game.startNow();
  }
});

const replyKeys = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
function beginTalk(game) {
  const p = openGloveBox(game);
  for (const phase of ['glove', 'searched', 'intro']) {
    assert.equal(p.phase, phase);
    game.advance(p.time);
  }
  assert.equal(p.awards[1], 0);
  return p;
}

test('500003 follows what was said and repeats the same replies on retry', () => {
  const { game } = focusCameras();
  function conversation(...answers) {
    const p = beginTalk(game);
    const questions = [];
    for (const text of answers) {
      questions.push(p.question);
      const i = p.question.choices.findIndex(c => c.text === text);
      assert.ok(i >= 0, text);
      game.press(replyKeys[i]);
      game.advance(p.time);
    }
    game.retry();
    game.startNow();
    return { questions, reply: p.reply, next: p.question.ask };
  }
  const diner = conversation('A sandwich.', 'To the diner?');
  assert.equal(diner.reply, 'No. To 2019.');
  assert.equal(diner.next, 'What should I bring back from 2019?');
  assert.deepEqual(conversation('A sandwich.', 'To the diner?'), diner);
  const parking = conversation('Just the parking.', 'In a jam.');
  assert.equal(parking.questions[1].ask, 'Where did you park?');
  assert.equal(parking.next, "What's for lunch today?");
});

test('all six stories and five officers give three turns on every path including silence', () => {
  const pairs = new Set(), seen = new Set();
  for (let seed = 500000; seed < 500200; seed++) {
    const { game } = focusCameras(seed, false, '6ix-hell');
    const p = beginTalk(game);
    const pair = p.request.map(item => item.id).sort().join();
    pairs.add(pair);
    const key = pair + p.prop;
    if (seen.has(key)) continue;
    seen.add(key);
    const visited = new Set();
    // Replay each prefix to try all four buttons and a timeout at every question.
    function visit(prefix) {
      game.retry();
      game.startNow();
      const run = beginTalk(game);
      let smiles = 0;
      for (const button of prefix) {
        assert.equal(run.phase, 'question');
        assert.equal(run.time, 4);
        const choice = run.question.choices[button];
        if (choice) game.press(replyKeys[button]);
        else game.advance(run.time);
        assert.equal(run.phase, 'reaction');
        assert.ok(run.reply);
        if (choice) assert.equal(run.reply, choice.reply);
        smiles = Math.min(3, smiles + (choice?.smiles || 0));
        assert.equal(run.smiles, smiles);
        game.advance(run.time);
      }
      if (prefix.length === 3) {
        assert.equal(run.phase, 'verdict');
        assert.equal(run.awards[2], smiles === 3 ? 150 : 0);
        return;
      }
      assert.equal(run.phase, 'question');
      const { ask, choices } = run.question;
      if (visited.has(ask)) return;
      visited.add(ask);
      assert.equal(new Set(choices.map(c => c.text)).size, 4);
      assert.deepEqual(Array.from(choices, c => c.smiles).sort(), [0, 0, 1, 2]);
      assert.ok(choices.every(c => c.text && c.reply));
      for (let i = 0; i <= 4; i++) visit([...prefix, i]);
    }
    visit([]);
    assert.equal(visited.size, 5, key);
  }
  assert.equal(pairs.size, 6);
  assert.equal(seen.size, 30);
});

test('School Zone checks the whole hold, freezes on pause and charges at most once', () => {
  for (const [start, end, outcome] of [[50, 60, 'CLEAR'], [49, 55, 'HOLD MISSED'], [61, 62, '$65 FINE']]) {
    const { game, state, t } = focusCameras();
    game.advance(14);
    assert.equal(t.shots[4].event, 'hold');
    const cost = state.cost;
    t.speed = start;
    game.advance(0.1);
    game.pause();
    game.advance(10);
    assert.ok(Math.abs(t.countdown - 0.5) < 1e-8);
    game.pause();
    t.speed = end - 0.9;
    game.advance(0.5);
    assert.equal(t.photos[4].outcome, outcome);
    assert.equal(state.cost - cost, end > 60 ? 65 : 0);
  }
});

test('Spadina checks both pedals and even a press released between frames', () => {
  for (const action of ['release', 'tap', 'both']) {
    const { game, keys, t } = focusCameras();
    game.advance(24.5);
    assert.equal(t.shots[8].event, 'coast');
    t.speed = 55;
    if (action === 'tap') game.press('ArrowDown');
    if (action === 'both') keys.add('ArrowUp').add('ArrowDown');
    game.advance(0.3);
    assert.equal(t.photos[8].outcome, action === 'release' ? 'CLEAR' : 'PEDAL DOWN');
    assert.equal(t.failure, null);
  }
});

test('Don Valley Dip speeds up coasting only for its last second', () => {
  const { game, keys, t } = focusCameras();
  game.advance(28.4);
  assert.equal(t.shots[10].event, 'dip');
  t.speed = 49;
  game.advance(0.3);
  assert.ok(Math.abs(t.speed - (49 + 0.2 * 1.8 + 0.1 * 8)) < 1e-8);
  keys.add('ArrowDown');
  game.advance(0.1);
  keys.clear();
  game.advance(0.8);
  assert.equal(t.photos[10].outcome, 'CLEAR');
  const speed = t.speed;
  game.advance(1);
  assert.ok(Math.abs(t.speed - speed - 1.8) < 1e-8);
});

test('camera readings keep their original target and the last flash expires after pause', () => {
  const { game, state } = run(500003);
  game.advance(2);
  const t = state.task;
  game.advance(3);
  assert.deepEqual({ ...t.photos[0] }, { speed: 77, band: '30-50', outcome: '$65 FINE' });
  t.speed = 39;
  game.advance(3);
  assert.deepEqual({ ...t.photos[1] }, { speed: 44, band: '60-80', outcome: 'TOO SLOW' });
  game.advance(3);
  t.speed = 85;
  game.advance(3);
  assert.equal(t.photos.length, 4);
  assert.equal(t.photos[3].outcome, 'CLEAR');
  assert.equal(state.hits, 2);
  assert.equal(state.cost, 65);
  assert.equal(state.phase, 'result');
  game.pause();
  game.advance(1);
  assert.equal(state.flash, .18);
  game.pause();
  game.advance(.18);
  assert.equal(state.flash, 0);
});

function respond({ keys, game, state }) {
  keys.clear();
  const t = state.task;
  if (state.phase !== 'active') return;
  switch (state.event) {
    case Drive: {
      if (t.stop) break;
      const row = t.road.rows.find((r) => !r.done);
      const next = t.gate && (!row || t.gate.at < row.at) ? t.gate.lane : row?.gap;
      if (next !== undefined && next !== t.lane)
        keys.add(t.lane < next ? 'ArrowRight' : 'ArrowLeft');
      break;
    }
    case Parking: {
      if (t.wait || t.age < 0.35) break;
      const space = t.current.bays.find((b) => !b.illegal);
      if (t.key) {
        if (t.depth < (space.tight ? 0.59 : 0.75)) keys.add(t.key);
      } else if (t.column !== space.column) {
        const dx = Math.sign(space.column - t.column);
        const c = t.current.crossing;
        if (c && t.column + dx / 2 === c.edge && t.age < c.end) break;
        game.press(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      } else if (t.age >= space.opens) {
        const key = space.row === 1 ? 'ArrowDown' : 'ArrowUp';
        keys.add(key);
        game.press(key);
      }
      break;
    }
    case SpeedTrap: {
      const { low, high } = t.shots[t.photos.length];
      const diff = (low + high) / 2 - t.speed;
      if (Math.abs(diff) > 2) keys.add(diff > 0 ? 'ArrowUp' : 'ArrowDown');
      break;
    }
    case Sardines: {
      const key = require('./sardines-driver.cjs')(Sardines, t)[0];
      if (key) game.press(key);
      break;
    }
    case CoffeeShop:
      playCoffee(game, state, keys);
      break;
  }
}
function playCoffee(game, s, keys) {
  const t = s.task,
    c = t.card,
    press = game.press;
  if (t.outcome !== null || t.watch > 0 || t.age < 0.12) return;
  const u = CoffeeShop.marker(t),
    goal = CoffeeShop.target(t);
  const grip = () => {
    if (!t.holding) press('Space');
    keys.add('Space');
  };
  const steer = (n) => {
    if (Math.abs(n) > 0.075) keys.add(n > 0 ? 'ArrowRight' : 'ArrowLeft');
  };
  switch (c.kind) {
    case 'order':
    case 'upsell':
      press(c.keys[t.count]);
      break;
    case 'coins':
      press(
        c.controls[
          c.coins.findIndex((value, i) => value !== 325 - c.total && !t.coins.includes(i))
        ][0],
      );
      break;
    case 'swap':
    case 'match':
    case 'donut':
    case 'heist':
      press(c.answer);
      break;
    case 'tip':
      if (!c.custom) press(c.answer);
      else if (u >= goal - 0.012) press('Space');
      break;
    case 'lid':
    case 'brake':
    case 'goose':
    case 'rim':
      if (u >= goal - 0.012) press('Space');
      break;
    case 'catch':
      steer(c.landings[t.caught] - t.tray);
      break;
    case 'reverse':
      if (CoffeeShop.reverseSignal(t) === 'BACK!') keys.add('ArrowDown');
      break;
    case 'balance':
    case 'office':
      steer(-t.tilt);
      break;
    case 'pay':
      press('Space');
      break;
    case 'stir':
      press(t.count % 2 ? 'ArrowLeft' : 'ArrowRight');
      break;
    case 'sugar':
    case 'wallet':
    case 'pass':
      if (u < goal - 0.01) grip();
      break;
    case 'brace':
      if (CoffeeShop.progress(t) > 0.2) grip();
      break;
    case 'dodge':
      if (t.lane !== c.gaps[t.strip]) press(t.lane < c.gaps[t.strip] ? 'ArrowRight' : 'ArrowLeft');
      break;
    case 'mobile':
      press('ArrowRight');
      break;
    case 'machine':
      if (t.pressure < 0.65) grip();
      break;
  }
}
test('all five games can be cleared with player inputs in either order', () => {
  for (const code of [261224, 261225, 610213, 753624]) {
    const sim = run(code);
    for (let frame = 0; frame < 10800 && sim.state.mode === 'play'; frame++) {
      if (frame % 6 === 0) respond(sim);
      sim.game.advance(1 / 60);
    }
    assert.equal(sim.state.results.length, 5);
    for (const r of sim.state.results) assert.equal(r.hits, r.total, r.name);
  }
});
test('coffee prompts follow a grip, pause, release window and payoff', () => {
  for (const code of [900023, 900987]) {
    const { game, state, keys } = run(code);
    const t = state.task;
    assert.equal(coffeePrompt(t, false)[0], 'HOLD SPACE');
    assert.equal(coffeePrompt(t, true)[0], 'PRESS AND HOLD');
    game.advance(game.readySeconds);
    game.press('Space');
    keys.add('Space');
    game.advance(0.1);
    assert.equal(coffeePrompt(t, false)[0], 'RELEASE IN STRIPES');
    game.pause();
    game.pause();
    assert.equal(coffeePrompt(t, false)[0], 'HOLD SPACE');
    game.press('Space');
    keys.add('Space');
    for (let frame = 0; frame < 240 && coffeePrompt(t, false)[0] !== 'LET GO!'; frame++) {
      game.advance(1 / 60);
    }
    assert.equal(coffeePrompt(t, true)[0], 'LET GO!');
    keys.clear();
    game.advance(1 / 60);
    assert.equal(t.outcome, true);
    assert.deepEqual([...coffeePrompt(t, false)], [t.punch, t.receipt]);
  }
});

test('watch prompts switch to picking only when the choice opens', () => {
  for (const code of [901431, 900099]) {
    const { game, state } = run(code);
    const t = state.task;
    game.advance(game.readySeconds);
    game.advance(t.watch - 0.01);
    assert.match(coffeePrompt(t, false)[0], /^(FOLLOW|WAIT)/);
    game.advance(0.02);
    assert.match(coffeePrompt(t, true)[0], /^PICK/);
    game.press(t.card.answer);
    assert.equal(t.outcome, true);
  }
});

test('reverse prompts match all four phases on keyboard and touch', () => {
  const { game, state } = run(900248);
  const t = state.task;
  game.advance(game.readySeconds);
  assert.equal(coffeePrompt(t, false)[0], 'HOLD ↓');
  assert.equal(coffeePrompt(t, true)[0], 'HOLD BACK');
  game.advance(t.card.stopAt * t.card.seconds - 0.2);
  assert.equal(coffeePrompt(t, false)[0], 'LET GO!');
  game.advance(0.21);
  assert.equal(coffeePrompt(t, true)[0], 'WAIT');
  game.advance(t.card.seconds * 0.14);
  assert.deepEqual([...coffeePrompt(t, false)], ['HOLD ↓', '']);
});

test('1,000 Quick Coffee visits replay identically and have a winning input path', () => {
  const seen = new Set(),
    prizes = new Set(),
    totals = new Set(),
    variants = new Set();
  for (let seed = 900000; seed < 901000; seed++) {
    const sim = run(seed),
      { game, state: s } = sim,
      c = s.task.card;
    seen.add(c.kind);
    const [keyboard] = coffeePrompt(s.task, false);
    const [touch] = coffeePrompt(s.task, true);
    assert.ok(keyboard && touch, c.kind);
    assert.doesNotMatch(touch, /SPACE/);
    if (c.prize) prizes.add(c.prize);
    if (c.variant) variants.add(c.variant);
    if (c.total) {
      totals.add(c.total);
      assert.equal(c.coins.filter((n) => 325 - n === c.total).length, 1);
    }
    game.advance(2);
    const steps = [1 / 60, 1 / 30, 1 / 75, 0.043];
    for (let i = 0; i < 700 && s.mode === 'play'; i++) {
      respond(sim);
      game.advance(steps[(seed + i) % 4]);
    }
    assert.equal(s.results.length, 1);
    assert.equal(s.hits, 1, c.kind + ' ' + seed);
    assert.equal(s.misses, 0);
    assert.equal(s.cost >= 2, true);
    game.retry();
    assert.deepEqual(s.task.card, c);
  }
  assert.equal(seen.size, 25);
  assert.equal(prizes.size, 7);
  assert.equal(totals.size, 3);
  assert.equal(variants.size, 6);
});
test('inactivity only applies the listed penalty once, with free wait for Mobile Order', () => {
  const seen = new Set();
  for (let seed = 900000; seed < 901000 && seen.size < 25; seed++) {
    const { game, state: s } = run(seed),
      c = s.task.card;
    if (seen.has(c.kind)) continue;
    seen.add(c.kind);
    s.coffee = 55;
    for (let i = 0; i < 800 && s.mode === 'play'; i++) game.advance(1 / 60);
    const type = c.kind === 'tip' ? 'cold' : c.kind === 'mobile' ? 'mobile' : c.miss;
    const [coffee, delay, cost] = {
      cold: [50, 2, 2],
      mobile: [65, 3, 2],
      spill: [40, 2, 6],
      disaster: [30, 4, 10],
      wrong: [50, 2, 2],
      delay: [55, 2, 2],
      theft: [55, 2, 4],
      prize: [55, 0, 2],
    }[type];
    assert.deepEqual([s.coffee, s.minutes - 25, s.cost], [coffee, delay, cost], c.kind);
    assert.equal(s.hits + s.misses, 1);
    assert.equal(s.mode, 'finish');
    game.retry();
    assert.deepEqual(s.task.card, c);
  }
  assert.equal(seen.size, 25);
});

test('1,000 seeded highways are repeatable, varied and beatable at full throttle', () => {
  const peaks = Array(10).fill(0);
  const widths = new Set(),
    counts = new Set(),
    changes = new Set();
  for (let code = 261001; code <= 262000; code++) {
    const { game, state: s, keys } = run(code);
    const dailyRoad = s.task.road;
    game.start(code, Drive);
    assert.deepEqual(s.task.road, dailyRoad);
    assert.equal(s.remaining, 33);
    assert.equal(s.task.length, 750);
    const t = s.task,
      r = t.road,
      rows = r.rows;
    widths.add(r.width);
    const lastWidth = r.end.right - r.end.left + 1;
    assert.equal(lastWidth, r.width + (r.opening ? 1 : -1));
    peaks[Math.max(r.width, lastWidth)]++;
    counts.add(rows.length);
    assert.ok(r.report?.length);
    changes.add(r.opening);
    assert.deepEqual(Highway.build(Course.randomSource(s.playlist[0].seed)), r);
    assert.ok(rows[0].at >= 48 && rows.at(-1).at <= 710 && rows.at(-1).at >= 680);
    assert.ok(rows.filter((row) => row.block.includes(0)).length >= 3);
    let prev = 0;
    for (const [i, row] of rows.entries()) {
      assert.ok(row.lanes.length >= 2 && row.lanes.length <= 9);
      assert.ok(row.block.length >= 1 && row.free.includes(row.gap));
      assert.deepEqual(row.items.map(o => o.lane), row.block);
      assert.ok(Math.abs(row.gap - prev) <= 1);
      if (i) assert.ok(row.at - rows[i - 1].at >= 27);
      if (i > 1)
        assert.ok(
          !row.free.some((l) => rows[i - 1].free.includes(l) && rows[i - 2].free.includes(l)),
        );
      prev = row.gap;
    }
    for (const g of r.gates) {
      if (g.final) {
        assert.equal(g.at, t.length);
        assert.equal(g.lane, rows.at(-1).gap);
        assert.ok(g.at - rows.at(-1).at >= 27);
      } else {
        assert.ok(rows.find(row => row.at > g.at).at - g.at >= 27);
      }
      assert.equal(g.signs.length, g.lanes.length);
      assert.equal(g.signs.filter((sign) => String(sign) === String(r.target)).length, 1);
      assert.equal(g.signs[g.lanes.indexOf(g.lane)], r.target);
      assert.equal(new Set(g.signs.map((sign) => sign[1])).size, g.signs.length);
    }
    game.advance(2.1);
    keys.add('ArrowUp');
    let previousRow, reaction;
    for (let frame = 0; !t.stop && frame < Drive.duration * 60; frame++) {
      const row = rows.find((row) => !row.done);
      // Stay through the split, then allow 400 ms to react to the next row
      // or its turn signal, whichever appears later.
      if (row !== previousRow) {
        previousRow = row;
        reaction = 0;
      }
      if (row && (!t.gate || row.at < t.gate.at)) {
        const merge = row.items.find((o) => o.role === 'MERGE');
        if (row.at - s.distance <= (merge?.signal ?? 54)) reaction++;
        if (reaction > 24 && row.gap !== t.lane)
          game.press(row.gap > t.lane ? 'ArrowRight' : 'ArrowLeft');
      }
      game.advance(1 / 60);
    }
    assert.equal(s.hits, rows.length, 'code ' + code);
    assert.equal(t.wrong, 0, 'code ' + code);
    assert.ok(t.passed);
  }
  assert.deepEqual([...widths].sort(), [2, 3, 4, 5, 6, 7, 8, 9]);
  // Count either half of a drive, including a new ninth lane after the split.
  assert.ok(peaks[9] >= 10 && peaks[9] <= 30);
  assert.ok(peaks[8] >= 35 && peaks[8] <= 65);
  assert.deepEqual([...counts].sort(), [19, 20, 21]);
  assert.equal(changes.size, 2);
});
test('401 shortcuts, cut-ins and pickups vary without trapping the driver', () => {
  const directions = new Set(), signals = new Set(), pickups = new Set(), splits = new Set();
  for (let code = 261001; code <= 262000; code++) {
    const { game, state } = run(code);
    game.start(code, Drive);
    const { rows, gates, traffic } = state.task.road;
    const coffee = traffic.find((o) => o.type === 'coffee');
    const pickup = rows.findIndex((r) => r.at === coffee.at);
    assert.equal(coffee.lane, rows[pickup].gap);
    pickups.add(pickup);
    splits.add(gates.map((g) => rows.findIndex((r) => r.at + 7 === g.at)).join());
    for (const edge of [0, -1]) {
      assert.ok(rows.filter((r) => r.block.includes(r.lanes.at(edge))).length >= 3);
    }
    // Try every open lane, even ones that miss the exits.
    function shortcut(i, lane, budget) {
      if (budget < 0) return false;
      if (i === rows.length) return true;
      return rows[i].free.some((l) => shortcut(i + 1, l, budget - Math.abs(l - lane)));
    }
    assert.equal(shortcut(0, 0, rows.length - 5), false, 'code ' + code);
    const merges = traffic.filter((o) => o.role === 'MERGE');
    assert.ok(merges.length >= 5 && merges.length <= 8);
    assert.ok(traffic.some(o => o.type === 'tire'));
    for (const car of merges) {
      const row = rows.find((r) => r.at === car.at);
      assert.ok(row.free.includes(car.from) && row.block.includes(car.lane));
      assert.notEqual(row.at, coffee.at);
      assert.ok(!gates.some((g) => g.at === row.at + 7));
      assert.equal(Math.abs(car.from - car.lane), row.incident === 'EXIT' ? 2 : 1);
      if (row.incident === 'EXIT') assert.ok(row.free.includes((car.from + car.lane) / 2));
      assert.ok(car.signal >= 27 && car.signal > car.start && car.start > car.end && car.end > 0);
      assert.equal(Highway.laneOf(car, car.signal), car.from);
      assert.equal(Highway.laneOf(car, (car.start + car.end) / 2), (car.from + car.lane) / 2);
      assert.equal(Highway.laneOf(car, 0), car.lane);
      directions.add(car.lane - car.from);
      signals.add(car.signal);
    }
  }
  for (const variants of [directions, signals, pickups, splits]) assert.ok(variants.size > 1);
});
test('braking clears a phantom jam or the swerving car without removing other hazards', () => {
  const { game, state: s, keys } = run(261025);
  for (const incident of ['EXIT', 'JAM']) {
    game.retry();
    game.startNow();
    const row = s.task.road.rows.find(r => r.incident === incident);
    for (const earlier of s.task.road.rows) earlier.done = earlier.at < row.at;
    s.distance = row.at - 28;
    keys.add('ArrowDown');
    game.advance(0.2);
    assert.ok(row.items.every(o => !o.yielded));
    game.advance(0.06);
    assert.ok(row.items.some(o => o.yielded));
    for (const item of row.items) {
      assert.equal(!!item.yielded, incident === 'JAM' || item.role === 'MERGE');
    }
  }
});
test('401 Express can dodge or recover before the Kennedy exit on practice seed 500656', () => {
  const { game, state: s } = run(500656);
  function coastTo(metres) {
    for (let step = 0; s.distance < metres && step < 1000; step++) game.advance(1 / 360);
    assert.ok(s.distance >= metres);
  }
  game.start(500656, Drive);
  for (const dodge of [true, false]) {
    if (!dodge) game.retry();
    game.press('Enter');
    const { road } = s.task;
    const gate = road.gates[0];
    assert.equal(road.target.join(' '), 'KENNEDY 379');
    coastTo(38);
    if (dodge) game.press('ArrowRight');
    coastTo(52);
    if (!dodge) {
      // The first truck boosts the draft before the 60% impact.
      assert.equal(road.rows[0].items[0].type, 'truck');
      assert.equal(s.task.delta, 68);
      game.press('ArrowRight');
    }
    coastTo(58);
    assert.equal(s.position, 1);
    if (!dodge) assert.ok(s.bump > 0);
    game.press('ArrowLeft');
    coastTo(94);
    assert.equal(s.speed, 88);
    game.press('ArrowRight');
    coastTo(126);
    game.press('ArrowLeft');
    coastTo(gate.at);
    assert.ok(gate.done && !gate.late);
    assert.equal(s.task.wrong, 0);
    assert.equal(s.task.hearts, dodge ? 3 : 2);
    assert.equal(s.hits, dodge ? 4 : 3);
  }
});
test('impacts scale from braking and cruising, with one fee and frozen recovery on pause', () => {
  for (const [type, loss, recovery, fee] of [
    ['cone', 0.2, 0.25, 15],
    ['hole', 0.35, 0.45, 35],
    ['tire', 0.35, 0.45, 35],
    ['car', 0.45, 0.6, 75],
    ['truck', 0.6, 0.8, 75],
  ]) {
    for (const speed of [38, 100]) {
      const { game, state: s, keys } = run(261224);
      game.advance(2.1);
      const row = s.task.road.rows[0];
      row.items = [
        { type, lane: 0 },
        { type, lane: 0 },
      ];
      s.distance = row.at;
      s.speed = speed;
      game.advance(1e-9);
      assert.ok(Math.abs(s.speed - speed * (1 - loss)) < 1e-5);
      assert.equal(s.task.hearts, 2);
      assert.equal(s.cost, fee);
      assert.equal(s.bump, recovery);
      game.pause();
      game.advance(1);
      game.pause();
      assert.equal(s.bump, recovery);
      const after = s.speed;
      keys.add('ArrowUp');
      keys.add(row.lanes.includes(-1) ? 'ArrowLeft' : 'ArrowRight');
      game.advance(0.1);
      assert.ok(s.speed - after <= 1.20001);
      assert.notEqual(s.position, 0);
    }
  }
});
test('third hit fails only the 401 and timeout also earns zero bonus', () => {
  for (const timeout of [false, true]) {
    const { game, state: s, keys } = run(261224);
    game.advance(2.1);
    if (timeout) keys.add('ArrowDown');
    else {
      const row = s.task.road.rows.at(-1);
      s.task.hearts = 1;
      s.misses = 2;
      s.distance = row.at - 0.01;
      for (const other of s.task.road.rows) if (other !== row) other.done = true;
      row.items = [{ type: 'car', lane: 0 }];
      s.hits = 5;
      game.advance(0.02);
      assert.equal(s.task.hearts, 0);
      assert.equal(s.remaining, 3);
      assert.ok(s.speed <= 60);
      assert.match(s.toast.text, /GO TRAIN/);
    }
    for (let i = 0; i < 2100 && !s.stage; i++) game.advance(1 / 60);
    assert.equal(s.stage, 1);
    assert.equal(s.results[0].passed, false);
    assert.equal(s.results[0].points, 0);
    game.retry();
    assert.equal(s.task.hearts, 3);
  }
});

test('the toll decision stays settled after the crossing, even when the payment empties cash', () => {
  for (const route of ['paid', 'locked', 'free']) {
    const { game, state: s } = run(261224);
    game.startNow();
    const t = s.task;
    t.road.rows.forEach(row => { row.done = true; });
    t.gate = null;
    s.traffic = [];
    s.distance = t.length - .05;
    s.position = t.lane = t.road.end.right;
    s.wallet.cash = route === 'locked' ? 0 : s.wallet.toll;
    game.advance(.01);
    assert.ok(t.detour);
    assert.equal(s.wallet.tollPaid, undefined);
    if (route !== 'free') game.press('Space');
    for (let frame = 0; frame < 130; frame++) game.advance(1 / 60);
    assert.equal(s.task.tollResult, route);
    assert.equal(s.wallet.cash, route === 'free' ? s.wallet.toll : 0);
    assert.equal(s.minutes, route === 'paid' ? 13 : 25);
  }
});

test('insurance previews match cash, debt and next premium after either choice or timeout', () => {
  const original = Wallet.profile.premium;
  try {
    for (const key of ['ArrowLeft', 'ArrowRight', null]) {
      Wallet.profile.premium = 600;
      const { state: s } = run(261224);
      Object.assign(s.task, { repairs: 7500, hearts: 2, stop: { kind: 'claim', time: 1 } });
      Object.assign(s.wallet, { daily: false, cash: 500, credit: 3000 });
      const quote = Wallet.claimTerms(s, key === 'ArrowRight');
      assert.deepEqual([s.wallet.cash, s.wallet.credit], [500, 3000]);
      if (key) PitStop.press(s, key);
      else PitStop.update(s, 1);
      assert.deepEqual([s.wallet.cash, s.wallet.credit], [quote.cash, quote.credit]);
      assert.deepEqual([quote.cash, quote.credit, quote.premium],
        key === 'ArrowRight' ? [5000, 0, 1050] : [500, 3000, 450]);
    }
  } finally {
    Wallet.profile.premium = original;
  }
});

test('coffee receipts count the clear bonus once and the coin puzzle keeps the $2 price', () => {
  for (const seed of [900000, 900009, 900036, 900116, 900023]) {
    const sim = run(seed);
    const { game, state: s } = sim;
    game.startNow();
    for (let i = 0; i < 480 && s.mode === 'play'; i++) {
      if (seed !== 900023) respond(sim);
      game.advance(1 / 60);
    }
    assert.equal(s.results[0].passed, seed !== 900023);
    assert.equal(s.task.points, s.scoreParts.play);
    const lines = s.wallet.lines.filter(line => line.startsWith('COFFEE ') && line.endsWith(' PTS'));
    assert.equal(lines.length, 1);
    assert.ok(lines[0].endsWith('+' + s.scoreParts.play + ' PTS'));
    if (s.task.card.kind === 'coins') assert.equal(s.wallet.start - s.wallet.cash, 200);
  }
});

test('wrong exit delays the player without damaging the car and honking has a cooldown', () => {
  const { game, state: s } = run(261224);
  game.advance(2.1);
  const t = s.task,
    g = t.gate;
  t.road.rows.forEach((r) => (r.done = r.at < g.at));
  s.distance = g.at - 0.05;
  s.position = t.lane = g.lanes.find((l) => l !== g.lane);
  game.advance(0.01);
  assert.equal(t.wrong, 1);
  assert.equal(s.minutes, 28);
  assert.equal(t.hearts, 3);
  assert.ok(s.wallet.lines.some((l) => l.includes('SCENIC TOUR')));
  const car = { at: s.distance + 18, role: 'MERGE' };
  s.traffic = [car];
  game.press('Space');
  game.press('Space');
  assert.ok(car.yielded);
  assert.equal(t.rage, 39);
  for (let i = 0; i < 2; i++) {
    for (let n = 0; n < 36; n++) game.advance(1 / 60);
    game.press('Space');
  }
  assert.ok(t.check > 0);
});
test('gas, credit, pump prompts and memberships affect the statement', () => {
  const { state: s } = run(261224),
    w = s.wallet;
  const [cheap, fast] = PitStop.prices(w);
  assert.equal(fast.cost - cheap.cost, 180);
  w.owned.push('costco');
  assert.ok(PitStop.prices(w)[0].cost < cheap.cost);
  s.task.stop = { kind: 'gas' };
  PitStop.press(s, 'ArrowLeft');
  assert.equal(s.minutes, 59);
  assert.equal(s.task.stop.kind, 'hose');
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight']) PitStop.press(s, key);
  assert.ok(s.task.stop.ok);
  Wallet.post(s, 'TEST FINE', -50000);
  s.task.stop = { kind: 'gas', time: 4, duration: 4 };
  PitStop.press(s, 'ArrowRight');
  assert.equal(s.task.stop.time, 7);
  assert.equal(s.task.stop.kind, 'gas');
  w.range = 5;
  PitStop.press(s, 'Space');
  assert.equal(s.task.stop.kind, 'gas');
  assert.equal(w.range, 5);
  assert.equal(s.task.stop.time, 7);
  PitStop.press(s, 'Space');
  assert.equal(s.task.hearts, 3);
  assert.equal(s.minutes, 84);
  Wallet.close(s, 84);
  assert.ok(w.lines.some((l) => l.includes('INTEREST')));
  assert.ok(w.lines.some((l) => l.includes('MINIMUM PAYMENT')));
  assert.equal(w.net, w.cash - w.credit);
});
test('all wallet tiers reach the receipt, even without any inputs', () => {
  const tiers = new Set();
  for (let seed = 261201; seed <= 261231; seed++) {
    const { game, state: s } = run(seed);
    tiers.add(s.wallet.start);
    for (let i = 0; i < 6000 && s.mode === 'play'; i++) game.advance(1 / 60);
    assert.equal(s.mode, 'finish');
    assert.equal(s.results.length, 5);
    assert.ok(s.wallet.lines.some((l) => l.includes('ENDING CASH')));
    if (seed === 261201) assert.ok(s.wallet.lines.some((l) => l.includes('RENT DAY')));
    if (seed === 261225) assert.ok(s.wallet.lines.some((l) => l.includes('FRIDAY')));
  }
  assert.equal(tiers.size, 3);
});

function cafe(seed) {
  const sim = run(seed);
  sim.game.start(seed, false, true);
  return sim;
}
function walkCafe({game, state: s}, axis, target) {
  const t = s.task;
  const positive = t[axis] < target;
  const key = axis === 'x' ? positive ? 'ArrowRight' : 'ArrowLeft' : positive ? 'ArrowDown' : 'ArrowUp';
  for (let j = 0; j < 30 && t[axis] !== target && s.phase === 'active'; j++) {
    game.press(key);
    game.advance(0.2);
  }
  assert.equal(t[axis], target);
}
function catchStreetcar(sim, donut) {
  const {game, state: s} = sim, t = s.task;
  game.startNow();
  const line = t.race ? t.race.batch : t.lines.findIndex(q => q.seconds <= 3);
  walkCafe(sim, 'x', CoffeeRush.tills[line]);
  while (t.line !== line && s.phase === 'active') {
    game.press('ArrowUp');
    game.advance(0.2);
  }
  assert.equal(t.line, line);
  if (!t.race) game.advance(t.lines[line].seconds - t.age);
  assert.equal(CoffeeRush.action(t), 'ORDER');
  const cost = s.cost, lines = s.wallet.lines.length;
  game.press('Space');
  game.press('Space');
  assert.equal(s.cost, cost + 2);
  if (donut) {
    walkCafe(sim, 'x', 0);
    walkCafe(sim, 'y', 1);
    game.press('Space');
    assert.ok(t.donut);
    walkCafe(sim, 'y', 0);
  }
  if (t.race) {
    walkCafe(sim, 'x', t.rail.first);
    walkCafe(sim, 'y', 1);
    game.advance(t.rail.cups.find(c => c.mark === t.mark).start - t.age);
  } else {
    walkCafe(sim, 'x', t.pickup);
    if (!CoffeeRush.ready(t)) game.advance(3 - CoffeeRush.brew(t));
  }
  game.press('Space');
  assert.ok(t.cup);
  if (t.street) {
    walkCafe(sim, 'x', 12 - t.street.side);
    walkCafe(sim, 'y', 9);
    assert.ok(t.ride);
    const elapsed = s.elapsed, remaining = s.remaining;
    game.advance(4);
    assert.equal(s.elapsed, elapsed);
    assert.equal(s.remaining, remaining);
  } else {
    walkCafe(sim, 'y', 1);
    walkCafe(sim, 'x', 12);
  }
  assert.equal(s.phase, 'result');
  assert.equal(s.hits, 1);
  assert.equal(s.wallet.lines.slice(lines).includes('LAST DONUT +100 PTS'), donut);
}

test('Rush cadence, replay, shift floors, strikes and isolated finances', () => {
  const before = JSON.stringify(Wallet.profile);
  const sim = cafe(900222), { game, state: s } = sim;
  const deal = t => [t.lines, t.pickup, t.crowdSeed];
  const first = deal(s.task);
  for (let i = 0; i < 24; i++) {
    assert.equal(s.phase, i ? 'active' : 'ready');
    assert.equal(s.remaining, 15 - Math.min(4, Math.floor(i / 3)));
    assert.equal(s.task.group, i >= 3 || (i + 1) % 10 === 0);
    catchStreetcar(sim, i % 2 === 0);
    assert.equal(s.rush.wins, i + 1);
    game.advance(0.71);
  }
  for (let i = 0; i < 3300 && s.mode === 'play'; i++) game.advance(1 / 60);
  assert.equal(s.mode, 'finish');
  assert.equal(s.rush.lives, 0);
  assert.equal(s.rush.record, 24);
  assert.equal(s.streak, 0);
  assert.equal(JSON.stringify(Wallet.profile), before);
  game.retry();
  assert.deepEqual(deal(s.task), first);
  assert.equal(s.rush.lives, 3);
});

test('both routes reach the 504 at the fastest shift across seeded queues and crowds', () => {
  const deals = new Set();
  for (let seed = 900000; seed < 900250; seed++) {
    for (const donut of [false, true]) {
      const sim = cafe(seed), s = sim.state;
      s.rush.wins = 12;
      CoffeeRush.init(s, Course.randomSource(seed));
      deals.add(s.task.lines.map(q => q.cue).join('/') + s.task.pickup);
      assert.equal(s.remaining, 11);
      catchStreetcar(sim, donut);
    }
  }
  assert.ok(deals.size >= 16);
});

test('Rush chatter replays without affecting traffic and a missed ride forfeits the donut', () => {
  const sim = cafe(900006), { game, state: s } = sim;
  function visit() {
    game.startNow();
    const t = s.task;
    walkCafe(sim, 'x', 3);
    walkCafe(sim, 'y', 3);
    assert.ok(t.aside);
    game.advance(1.5);
    game.press('Space');
    walkCafe(sim, 'x', 0);
    walkCafe(sim, 'y', 1);
    game.press('Space');
    assert.equal(t.donut, true);
    const people = CoffeeRush.crowd(t);
    game.advance(s.remaining);
    assert.equal(s.rush.lives, 2);
    assert.equal(s.score, 0);
    assert.equal(t.result, 'LEFT YOUR COFFEE');
    assert.equal(s.wallet.lines.includes('LAST DONUT +100 PTS'), false);
    return [t.said, people];
  }
  const first = visit();
  game.retry();
  assert.deepEqual(visit(), first);
  game.retry();
  s.rush.previous = first[0];
  const [lines, people] = visit();
  assert.ok(lines.every(line => !first[0].includes(line)));
  assert.deepEqual(people, first[1]);
});

test('Rush allows switching, freezes brewing and rejects early and wrong grabs', () => {
  const sim = cafe(900023), {game, state:s, keys} = sim, t = s.task;
  game.startNow();
  const slow = t.lines.findIndex(q => q.seconds === 6);
  walkCafe(sim, 'x', CoffeeRush.tills[slow]);
  walkCafe(sim, 'y', t.lines[slow].drinks.length);
  assert.equal(t.line, slow);
  walkCafe(sim, 'x', CoffeeRush.tills[1 - slow]);
  walkCafe(sim, 'y', 0);
  game.press('Space');
  walkCafe(sim, 'x', t.pickup);
  game.press('Space');
  keys.add('Space');
  assert.equal(t.cup, false);
  game.pause();
  const age = t.age;
  game.advance(15);
  assert.equal(t.age, age);
  game.pause();
  game.advance(3);
  assert.equal(t.cup, false);
  walkCafe(sim, 'x', 12 - t.pickup);
  game.press('Space');
  assert.equal(t.cup, false);
  assert.match(t.notice, /CHRIS/);
  walkCafe(sim, 'x', t.pickup);
  game.press('Space');
  assert.equal(t.cup, true);
  walkCafe(sim, 'x', 12);
  keys.add('ArrowDown');
  game.advance(s.remaining);
  assert.equal(s.remaining, 0);
  assert.equal(s.rush.wins, 1);
  assert.equal(s.rush.lives, 3);
});

test('terminal charges exactly the chosen tip and ignores extra presses during the payoff', () => {
  for (const percent of [18, 900, 0]) {
    let sim;
    for (let i = 900000; i < 903000; i++) {
      sim = run(i);
      if (sim.state.task.card.tips?.includes(percent)) break;
    }
    const { game, state: s } = sim,
      c = s.task.card;
    game.advance(2);
    game.press(c.controls[c.tips.indexOf(percent)][0]);
    game.press('ArrowRight');
    game.advance(0.7);
    assert.equal(s.task.wait > 0, true);
    assert.equal(s.cost, (200 + 2 * percent) / 100);
    assert.equal(s.hits + s.misses, 1);
    assert.equal(
      s.wallet.lines.filter((l) => l.startsWith('TIP ') && !l.startsWith('TIP THE')).length,
      1,
    );
    game.pause();
    const frozen = JSON.stringify(s);
    game.advance(5);
    assert.equal(JSON.stringify(s), frozen);
  }
});
test('Highway Miracle offsets one toll in either order or expires', () => {
  for (const when of ['before', 'after', 'unused']) {
    const { state: s } = run(261224);
    s.wallet.cash = 40000;
    s.wallet.toll = 7900;
    if (when === 'before') Wallet.payToll(s);
    Wallet.miracle(s);
    if (when === 'after') Wallet.payToll(s);
    assert.equal(s.wallet.cash, when === 'unused' ? 40000 : 34600);
    s.wallet.solo = true;
    Wallet.close(s, 25);
    assert.equal(
      s.wallet.lines.some((l) => l.includes('CREDIT EXPIRED')),
      when === 'unused',
    );
  }
});

test('a parked tray, one sidestep or holding reverse all the way now fails', () => {
  const checked = new Set();
  for (let seed = 900000; seed < 901000 && checked.size < 3; seed++) {
    const sim = run(seed),
      { state: s, game, keys } = sim,
      t = s.task,
      c = t.card;
    if (!['catch', 'reverse', 'dodge'].includes(c.kind) || checked.has(c.kind)) continue;
    game.advance(2);
    for (let i = 0; i < 400 && t.outcome === null; i++) {
      if (c.kind === 'reverse') keys.add('ArrowDown');
      else if (t.caught || t.strip) keys.clear();
      else respond(sim);
      game.advance(1 / 60);
    }
    if (c.kind === 'catch') assert.equal(t.caught, 1);
    if (c.kind === 'dodge') assert.equal(t.strip, 1);
    assert.equal(t.outcome, false, c.kind);
    assert.equal(s.misses, 1);
    checked.add(c.kind);
  }
  assert.equal(checked.size, 3);
});

test('single games replay their own round without changing garage savings', () => {
  const before = JSON.stringify(Wallet.profile);
  const { game, state: s } = run(500000);
  for (const event of [Drive, Parking, SpeedTrap, Sardines, Union, CoffeeShop]) {
    if (event === CoffeeShop) game.coffeeRun();
    else game.practice(event);
    const first = s.playlist;
    assert.equal(first.length, 1);
    assert.equal(s.event, event);
    assert.equal(s.wallet.solo, true);
    for (let i = 0; i < 1800 && s.mode === 'play'; i++) game.advance(1 / 60);
    assert.equal(s.mode, 'finish', event.name);
    assert.equal(s.results.length, 1);
    game.retry();
    assert.deepEqual(s.playlist, first);
    assert.equal(s.event, event);
    assert.equal(s.results.length, 0);
  }
  assert.equal(JSON.stringify(Wallet.profile), before);
});

test('Gas Run freezes the displayed amount, replays and times out without a wallet', () => {
  const { game, state: s } = run(500000);
  game.gasRun();
  assert.equal(s.day, 'GAS RUN');
  assert.equal(s.wallet, null);
  for (const [elapsed, cents] of [[1, 1000], [2, 2000], [2.5, 2500], [3, 3000]]) {
    game.advance(game.readySeconds);
    game.pause();
    game.advance(4);
    game.pause();
    game.advance(elapsed);
    if (elapsed < 3) game.press('Space');
    game.advance(.1);
    assert.equal(s.mode, 'finish');
    assert.equal(s.results[0].cents, cents);
    assert.equal(s.score, cents === 2000 ? 150 : 0);
    game.retry();
  }
  game.start(500000);
  assert.equal(s.playlist.length, 5);
  assert.ok(s.wallet);
});

test('Midnight Hike gives a second chance to buy, or times out without a purchase', () => {
  for (const buy of [true, false]) {
    const { game, state: s } = run(500029);
    assert.equal(s.wallet.hike, true);
    for (let i = 0; i < 1800 && s.task.stop?.kind !== 'gas'; i++) game.advance(1 / 60);
    assert.equal(s.task.stop.kind, 'gas');
    const cash = s.wallet.cash;
    game.press('Space');
    game.advance(4.1);
    assert.equal(s.task.stop.kind, 'gas');
    if (buy) {
      game.press('ArrowRight');
      assert.equal(s.task.stop.kind, 'stop');
      game.advance(2);
      game.press('Space');
      assert.ok(s.task.stop.ok);
      assert.equal(s.wallet.cash, cash - PitStop.prices(s.wallet)[1].cost);
    } else {
      game.advance(3);
      assert.equal(s.wallet.cash, cash);
      assert.equal(s.wallet.lines.filter(line => line.includes('SKIPPED GAS')).length, 1);
    }
  }
});

test('the remaining guide codes still match the listed openings', () => {
  const opening = code => {
    const { state } = run(code);
    assert.equal(state.playlist.length, code >= 900000 ? 1 : 5);
    return state.task;
  };
  assert.deepEqual(Array.from(opening(500003).shots.slice(0, 2), s => [s.low, s.high]), [[30, 50], [60, 80]]);
  assert.equal(run(500007).state.event, Drive);
  const ikea = opening(500014);
  assert.equal(ikea.venue, 'IKEA NORTH YORK');
  assert.ok(ikea.lots[0].bays[0].opens > 0);
  const train = opening(500644);
  assert.equal(train.signs[train.target], 'KITCHENER');
  assert.equal(train.complication, 'HASH BROWN');
  for (const [code, kind] of [[900009, 'coins'], [900047, 'swap'], [900052, 'reverse']]) {
    assert.equal(opening(code).card.kind, kind);
  }
});

test('each level has reachable photo targets, whole-course pass marks and timed police questions', () => {
  for (const [level, percent, width, specials, answer] of [
    ['easy', 50, 22, [0, 0, 0], 8],
    ['medium', 65, 18, [0, 0, 1], 6],
    ['hard', 75, 14, [0, 1, 2], 5],
    ['6ix-hell', 90, 12, [1, 2, 3], 4],
  ]) {
    const lengths = new Set();
    for (const seed of [500003, ...Array.from({ length: 60 }, (_, i) => 261001 + i)]) {
      const { game, t, keys, state } = focusCameras(seed, seed !== 500003, level);
      lengths.add(t.shots.length);
      const required = Math.ceil(t.shots.length * percent / 100);
      assert.equal(t.required, required);
      for (const hits of [required - 1, required]) {
        assert.equal(SpeedTrap.outcome({ task: t, hits }).passed, hits === required);
      }
      assert.equal(t.shots[0].high - t.shots[0].low, width);
      for (const r of t.cameraRounds.keys()) {
        assert.equal(t.shots.filter(shot => shot.round === r && shot.event).length, specials[r]);
      }
      // Use the real pedals. Leave 0.5 seconds to react, then coast through the
      // flash, including the extra downhill drift in the final second.
      for (const shot of t.shots) {
        game.advance(0.5);
        const centre = (shot.low + shot.high) / 2;
        const delta = centre - t.speed - 1.8 * t.countdown - (shot.event === 'dip' ? 6.2 : 0);
        keys.add(delta > 0 ? 'ArrowUp' : 'ArrowDown');
        const rate = delta > 0 ? 53 : -53;
        let press = delta / (rate - 1.8);
        // If the pedal stays down into the dip, gravity only takes over on release.
        if (shot.event === 'dip' && press > t.countdown - 1) {
          press = (centre - t.speed - 8 * t.countdown) / (rate - 8);
        }
        game.advance(press);
        keys.clear();
        game.advance(t.countdown);
        assert.equal(t.photos.at(-1).outcome, 'CLEAR', level + ' ' + seed);
      }
      if (t.police) {
        let questions = 0;
        for (let i = 0; i < 16 && state.phase === 'active'; i++) {
          if (t.police.phase === 'question') {
            assert.equal(t.police.time, answer);
            questions++;
          }
          game.advance(t.police.time);
        }
        assert.equal(questions, 3);
      }
    }
    assert.equal(lengths.size, 3);
  }
});
