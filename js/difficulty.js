'use strict';

// Speed is a fraction of original game time. Game-specific rules are read at
// round setup, never applied as a second speed multiplier.
const Difficulty = (() => {
  const levels = [
    {
      id: 'easy', label: 'Easy', speed: 0.75,
      drive: { hearts: 5, density: 0.55, cutIns: [1, 2], events: [1, 2], exit: 160 },
      camera: { pass: 50, radius: 4, specials: [0, 0, 0], answer: 8, buried: [0, 1] },
      rush: { lives: 5, crowd: 'sparse', balance: 0.34,
        departure: 15, ramp: 1, cutoff: 5, railStep: 0.78, fumble: 0.18, recovery: 0.25,
        carryStep: 0.16, doubleStep: 0.16, skidAfter: 0, emptyFails: false },
    },
    {
      id: 'medium', label: 'Medium', speed: 0.9,
      drive: { hearts: 4, density: 0.8, cutIns: [3, 4], events: [2, 3], exit: 130 },
      camera: { pass: 65, radius: 2, specials: [0, 0, 1], answer: 6, buried: [1, 1] },
      rush: { lives: 4, crowd: 'moderate', balance: 0.28,
        departure: 13, ramp: 0.5, cutoff: 2.7, railStep: 0.57, fumble: 0.4, recovery: 0.65,
        carryStep: 0.16, doubleStep: 0.16, skidAfter: 4, emptyFails: false },
    },
    {
      id: 'hard', label: 'Hard', speed: 1,
      drive: { hearts: 3, density: 1, cutIns: [5, 6, 7, 8], events: [2, 3, 4], exit: 100 },
      camera: { pass: 75, radius: 0, specials: [0, 1, 2], answer: 5, buried: [1, 2] },
      rush: { lives: 3, crowd: 'normal', balance: 0.23,
        departure: 10.5, ramp: 0.325, cutoff: 2.1, railStep: 0.44, fumble: 0.65, recovery: 1.1,
        carryStep: 0.28, doubleStep: 0.38, skidAfter: 2, emptyFails: true },
    },
    {
      id: '6ix-hell', label: '6ix Hell', speed: 1.1,
      drive: { hearts: 2, density: 1.25, cutIns: [9, 10, 11], events: [4, 5, 6], exit: 75 },
      camera: { pass: 90, radius: -1, specials: [1, 2, 3], answer: 4, buried: [2, 2] },
      rush: { lives: 2, crowd: 'packed', balance: 0.18,
        departure: 9.75, ramp: 0.15, cutoff: 1.75, railStep: 0.36, fumble: 0.8, recovery: 1.35,
        carryStep: 0.28, doubleStep: 0.38, skidAfter: 1, emptyFails: true },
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
