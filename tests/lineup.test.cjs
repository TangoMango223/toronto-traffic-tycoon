const test = require('node:test');
const assert = require('node:assert/strict');
const loadGame = require('./load-game.cjs');
const { createGame, createLineup, GameCards, Course, Drive, SpeedTrap, CoffeeRush } = loadGame();

test('duplicate entries cannot steal a slot, game, code or shortcut', () => {
  const [first, second] = GameCards;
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
