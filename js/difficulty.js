'use strict';

// One game second takes 1 + extraPercent / 100 real seconds. Keep the original
// save keys on Hard so existing scores stay tied to the pace that earned them.
const Difficulty = (() => {
  const levels = [
    { id: 'easy', label: 'Easy', extraPercent: 60 },
    { id: 'medium', label: 'Medium', extraPercent: 25 },
    { id: 'hard', label: 'Hard', extraPercent: 0 },
  ];
  const find = id => levels.find(level => level.id === id);
  function seconds(state, dt) {
    if (state.mode === 'pause') return 0;
    if (state.mode !== 'play' || state.phase === 'ready' || state.phase === 'result') return dt;
    return dt / (1 + state.difficulty.extraPercent / 100);
  }
  const recordKey = (key, id) => id === 'hard' ? key : key + '-' + id;
  return { levels, find, defaultLevel: find('medium'), seconds, recordKey };
})();
