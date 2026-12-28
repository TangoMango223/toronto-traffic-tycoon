const test = require('node:test');
const assert = require('node:assert/strict');
const loadGame = require('./load-game.cjs');
const { createGame, createLineup, GameCards, Course, Drive, SpeedTrap, CoffeeRush } = loadGame();

test('duplicate entries cannot steal a slot, game, code or shortcut', () => {
  const [first, second] = GameCards;
  assert.throws(() => createLineup([{ ...first, event: undefined }]), /missing/);
  for (const field of ['id', 'daily', 'event', 'code', 'key']) {
    assert.throws(() => createLineup([first, { ...second, [field]: first[field] }]), /duplicate|invalid/i);
  }
  assert.throws(() => createLineup([first, { ...second, alternate: 'Digit1' }]), /shortcut/);
});

test('moving the cards preserves Daily order, replay draws and every shortcut', () => {
  const lineup = createLineup([...GameCards].reverse());
  const game = createGame({ reset() {} }, { threeGameFocus: true, lineup });
  const seed = 261226, random = Course.randomSource(seed);
  game.start(seed);
  assert.deepEqual(Array.from(game.state.playlist, r => r.event), [Drive, SpeedTrap, CoffeeRush]);
  for (const round of game.state.playlist) assert.equal(round.seed, Math.floor(random() * 4294967296));
  for (const [i, code] of ['500007', '500003', '900006'].entries()) {
    const card = lineup.byCode.get(code);
    assert.equal(lineup.byKey.get('Digit' + (i + 1)), card);
    game.launch(card, Number(code));
    assert.equal(game.state.event, [Drive, SpeedTrap, CoffeeRush][i]);
    assert.equal(game.state.seed, Number(code));
    assert.equal(!!game.state.rush, i === 2);
  }
  assert.equal(lineup.byKey.get('KeyH'), lineup.byCode.get('900006'));
});

test('camera cue chooses the pedal, first band and pass mark from this run', () => {
  const camera = GameCards.find(card => card.event === SpeedTrap);
  for (const [rounds, low, high, arrow, pedal] of [
    [1, 23, 37, '↓', 'BRAKE'], [2, 53, 67, '↓', 'BRAKE'], [3, 83, 97, '↑', 'GAS'],
  ]) {
    const task = { speed: 72, required: rounds * 3, cameraRounds: Array(rounds), shots: Array(rounds * 4).fill({ low, high }) };
    for (const touch of [true, false]) {
      const cue = camera.ready({ task }, { touch });
      assert.ok(cue.title.endsWith('CLEAR ' + rounds * 3 + '/' + rounds * 4));
      assert.equal(cue.action, 'HOLD ' + (touch ? '' : arrow + ' ') + pedal + ' TO ' + low + '-' + high);
    }
  }
});

test('reading instructions never spends play time or changes the first challenge', () => {
  const game = createGame({ reset() {} }, { threeGameFocus: true });
  game.setInstructionTime(0);
  for (const card of GameCards) {
    game.launch(card, Number(card.code));
    const s = game.state;
    const before = JSON.stringify(s);
    for (const input of [{ touch: true, swipes: true }, { touch: true }, {}]) {
      const cue = card.ready(s, input);
      assert.ok(cue.title && cue.action && cue.goal);
      game.advance(60);
      assert.equal(JSON.stringify(s), before);
    }
  }
});
