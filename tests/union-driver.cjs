// Wait for the board. Search one time layer at a time so a wait can open a
// crossing, then replay the route through the real input and collision code.
module.exports = function solve(Union, t, left) {
  if (!t.announced) throw new Error('No peeking at the departure board');
  const [L, R, U, D] = Union.directions;
  const exit = 1 + 3 * t.target;
  let frontier = new Map([[t.y * 12 + t.x, []]]);
  for (let beat = 0; beat <= left * 4; beat++) {
    const next = new Map();
    const blocked = new Set(Union.crowd({ ...t, left: left - beat / 4 }).map(p => p.y * 12 + p.x));
    for (const [cell, route] of frontier) {
      if (cell === exit) return [...route, U, L, R, L, R, ...(t.philosopher ? ['Space'] : [])];
      for (const [dest, key] of [[cell - 12, U], [cell + 1, R], [cell - 1, L], [cell + 12, D], [cell, null]]) {
        if (dest < 0 || dest >= 96 || next.has(dest) || (key && blocked.has(dest))) continue;
        if ((key === L && cell % 12 === 0) || (key === R && cell % 12 === 11)) continue;
        next.set(dest, [...route, key]);
      }
    }
    frontier = next;
  }
  throw new Error('Unreachable platform');
};
