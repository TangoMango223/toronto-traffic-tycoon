const test = require('node:test');
const assert = require('node:assert/strict');
const loadGame = require('./load-game.cjs');
const input = { reset() {}, down: () => false };
const levels = [['easy', 1.6], ['medium', 1.25], ['hard', 1]];

test('difficulty only changes challenge time and cannot change during a run', () => {
  const { createGame, Difficulty, Drive } = loadGame();
  const game = createGame(input, { threeGameFocus: true });
  const s = game.state;
  game.setDifficulty('unknown');
  assert.equal(s.difficulty.id, 'medium');
  for (const [id, seconds] of levels) {
    game.setDifficulty(id);
    assert.equal(Difficulty.seconds(s, 1), 1);
    game.start(500007, Drive);
    assert.equal(Difficulty.seconds(s, 1), 1);
    game.startNow();
    game.setDifficulty(id === 'easy' ? 'hard' : 'easy');
    assert.equal(Difficulty.seconds(s, seconds), 1);
    game.pause();
    game.setDifficulty('medium');
    assert.equal(Difficulty.seconds(s, 1), 0);
    game.retry();
    assert.equal(s.difficulty.id, id);
    game.startNow();
    while (s.phase === 'active') game.advance(1 / 60);
    assert.equal(s.phase, 'result');
    assert.equal(Difficulty.seconds(s, 1), 1);
    game.advance(2);
    game.nextDrive();
    assert.equal(s.driveLabel, 'DRIVE 2/3');
    assert.equal(s.difficulty.id, id);
    game.changeMode('title');
  }
});

test('same game time gives the same Daily routes, police stop, score, ETA and café deals', () => {
  const { createGame, Difficulty } = loadGame();
  function commute(id, seconds) {
    const game = createGame(input, { threeGameFocus: true });
    game.setDifficulty(id);
    game.start(261226);
    const s = game.state;
    const stops = [];
    let police = false;
    for (let i = 0; i < 16000 && s.mode === 'play'; i++) {
      if (s.phase === 'ready') {
        const t = s.task;
        stops.push(JSON.stringify([s.event.name, t.road, t.shots, t.lines, t.pickup, t.seatRow]));
        game.startNow();
      }
      if (s.task.police) police = true;
      const dt = (s.phase === 'active' ? seconds : 1) / 64;
      game.advance(Difficulty.seconds(s, dt));
    }
    assert.equal(s.mode, 'finish');
    assert.equal(stops.length, 3);
    assert.equal(police, true);
    return { stops, results: s.results, score: s.scoreParts, eta: game.eta() };
  }
  const original = commute('hard', 1);
  for (const [id, seconds] of levels.slice(0, 2)) assert.deepEqual(commute(id, seconds), original);
});

for (const blocked of [false, true]) {
  test('commute and streak records stay separate with storage ' + (blocked ? 'blocked' : 'available'), () => {
    const saves = new Map([['traffic-hell-rush-best', '9']]);
    const storage = {
      getItem(key) { return saves.get(key) ?? null; },
      setItem(key, value) {
        if (blocked) throw Error('full');
        saves.set(key, value);
      },
    };
    const game = loadGame(storage).createGame(input);
    for (const [index, [id]] of levels.entries()) {
      game.setDifficulty(id);
      assert.equal(game.records.read().trips, 0);
      const trip = { seed: 261226, score: index + 1, playlist: Array(5), results: Array(5).fill({ passed: true }) };
      assert.equal(game.records.finish(trip).sessionOnly, blocked);
      game.coffeeRush();
      assert.equal(game.state.rush.record, id === 'hard' ? 9 : 0);
      game.startNow();
      game.state.wallet.best = index + 1;
      game.advance(16);
      game.changeMode('title');
    }
    const restored = blocked ? game : loadGame(storage).createGame(input);
    for (const [index, [id]] of levels.entries()) {
      restored.setDifficulty(id);
      assert.equal(restored.records.read().daily, index + 1);
      restored.coffeeRush();
      assert.equal(restored.state.rush.record, id === 'hard' ? 9 : index + 1);
      restored.changeMode('title');
    }
  });
}
