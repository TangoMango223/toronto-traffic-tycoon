// Breadth-first search with a quarter second to read each step. Reuse the live
// movement and clock so a mirror, a wait or a deferred bag can change the route.
module.exports = function solve(Sardines, initial, seconds = 9) {
  const actions = { hit() {}, miss() {} };
  const keys = ['ArrowUp', 'ArrowRight', 'ArrowLeft', 'ArrowDown', 'Space', 'Shift+Space', null];
  let frontier = [ { task: initial, path: [] } ];
  for (let step = 0; step < seconds * 4; step++) {
    const next = new Map();
    for (const { task, path } of frontier) {
      for (const key of keys) {
        const t = { ...task };
        const s = { task: t, wallet: { lines: [], cash: 1000 }, remaining: 12, score: 0, cost: 0, minutes: 0 };
        Sardines.update(s, 0.25, actions);
        if (t.reader && key !== (t.age >= 0.7 ? 'Space' : null)) continue;
        if (key) Sardines.press(s, key, actions);
        if (t.outcome) return [...path, key];
        const id = t.player * 8 + t.dir * 2 + Number(t.extended);
        if (!next.has(id)) next.set(id, { task: t, path: [...path, key] });
      }
    }
    frontier = next.values();
  }
  throw new Error('No route for ' + initial.station + ' ' + initial.board);
};
