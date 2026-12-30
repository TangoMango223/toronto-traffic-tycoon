'use strict';

// Speed is a fraction of original game time. Game-specific rules are read at
// round setup, never applied as a second speed multiplier.
const Difficulty = (() => {
  const levels = [
    {
      id: 'easy', label: 'Easy', speed: 0.75,
      drive: { hearts: 5, density: 0.55, cutIns: [1, 2], events: [1, 2], exit: 160 },
      camera: { pass: 50, radius: 4, specials: [0, 0, 0], answer: 8, buried: [0, 1] },
      rush: { lives: 5, crowd: 'sparse', hint: 'explicit', eventChance: 0.25, pair: false, catchWindow: 0.46, balance: 0.34 },
    },
    {
      id: 'medium', label: 'Medium', speed: 0.9,
      drive: { hearts: 4, density: 0.8, cutIns: [3, 4], events: [2, 3], exit: 130 },
      camera: { pass: 65, radius: 2, specials: [0, 0, 1], answer: 6, buried: [1, 1] },
      rush: { lives: 4, crowd: 'moderate', hint: 'subtle', eventChance: 0.6, pair: false, catchWindow: 0.38, balance: 0.28 },
    },
    {
      id: 'hard', label: 'Hard', speed: 1,
      drive: { hearts: 3, density: 1, cutIns: [5, 6, 7, 8], events: [2, 3, 4], exit: 100 },
      camera: { pass: 75, radius: 0, specials: [0, 1, 2], answer: 5, buried: [1, 2] },
      rush: { lives: 3, crowd: 'normal', hint: 'normal', eventChance: 1, pair: false, catchWindow: 0.31, balance: 0.23 },
    },
    {
      id: '6ix-hell', label: '6ix Hell', speed: 1.1,
      drive: { hearts: 2, density: 1.25, cutIns: [9, 10, 11], events: [4, 5, 6], exit: 75 },
      camera: { pass: 90, radius: -1, specials: [1, 2, 3], answer: 4, buried: [2, 2] },
      rush: { lives: 2, crowd: 'packed', hint: 'minimal', eventChance: 1, pair: true, catchWindow: 0.25, balance: 0.18 },
    },
  ];
  const find = id => levels.find(level => level.id === id);
  const original = find('hard');
  // The archived lineup retains its original encounters and three-life shifts.
  const rules = state => state.threeGameFocus ? state.difficulty : original;
  function seconds(state, dt) {
    if (state.mode === 'pause') return 0;
    if (state.mode !== 'play' || state.phase === 'ready' || state.phase === 'result') return dt;
    return dt * state.difficulty.speed;
  }
  // Keep the original save keys on Hard.
  const recordKey = (key, id) => id === 'hard' ? key : key + '-' + id;
  return { levels, find, original, rules, defaultLevel: find('medium'), seconds, recordKey };
})();
