'use strict';

const Highway = (() => {
  const exits = [
    ['YONGE', '359'],
    ['KENNEDY', '379'],
    ['WARDEN', '378'],
    ['DUFFERIN', '364'],
    ['KEELE', '362'],
    ['JANE', '358'],
    ['ISLINGTON', '356'],
    ['KIPLING', '355'],
    ['DON MILLS', '375'],
    ['MORNINGSIDE', '387'],
    ['MARKHAM RD', '383'],
    ['BARRIE', '400 N'],
    ['AIRPORT', '427 S'],
    ['DOWNTOWN', 'DVP S'],
    ['HAMILTON', 'QEW'],
    ['ZOO', '389'],
  ];
  function bounds(road, d) {
    if (!road) {
      return { left: -1, right: 1 };
    }
    return d < road.change ? road.start : road.end;
  }
  // Only accept a row if the preceding lane can reach it. Backtrack when
  // a three-row window would leave a stationary escape route.
  function layout(rows, random, i = 0, previous = 0, costs = [[0, 0]]) {
    if (i === rows.length) {
      // Holding either arrow follows the shoulder even after a width change.
      return [() => 0, (r) => r.lanes[0], (r) => r.lanes.at(-1)].every(
        (lane) => rows.filter((r) => r.block.includes(lane(r))).length >= 3,
      );
    }
    const row = rows[i],
      lanes = row.lanes;
    const stale =
      i < 2
        ? []
        : lanes.filter((l) => rows[i - 1].free.includes(l) && rows[i - 2].free.includes(l));
    if (stale.length > 2) {
      return false;
    }
    const options = [];
    const sparse = random() < [0, 0, 1, 0.28, 0.16, 0.06][lanes.length];
    for (const a of lanes) {
      for (const b of lanes) {
        if (b < a || (lanes.length === 2 && a !== b)) {
          continue;
        }
        const block = a === b ? [a] : [a, b];
        if (stale.some((l) => !block.includes(l))) {
          continue;
        }
        const free = lanes.filter((l) => !block.includes(l));
        for (const gap of free) {
          if (Math.abs(previous - gap) > 1) {
            continue;
          }
          const rank = random() + (sparse === (a === b) ? 1 : 0) + (gap !== previous ? 0.25 : 0);
          options.push({ gap, free, block, rank });
        }
      }
    }
    for (const option of options.sort((a, b) => b.rank - a.rank)) {
      // Break up a metronomic A-B-A-B-A slalom.
      const gap = option.gap;
      if (
        i >= 4 &&
        gap === rows[i - 2].gap &&
        gap === rows[i - 4].gap &&
        rows[i - 1].gap === rows[i - 3].gap
      ) {
        continue;
      }
      // Count lane changes on the cheapest path to every opening, including
      // shortcuts off the planned route. Allow two rows of breathing room.
      const next = option.free.map((lane) => [
        lane,
        Math.min(...costs.map(([from, moves]) => moves + Math.abs(lane - from))),
      ]);
      if (next.some(([, moves]) => moves < i + 1 - 2)) {
        continue;
      }
      Object.assign(row, option);
      if (layout(rows, random, i + 1, gap, next)) {
        return true;
      }
    }
    return false;
  }
  function build(random) {
    const pick = (arr) => arr[Math.floor(random() * arr.length)];
    const n = pick([8, 9, 9, 10, 10, 10]),
      width = pick([2, 3, 4, 5]);
    const opening = width === 2 || (width < 5 && random() < 0.47);
    const left = opening ? -Math.floor((width - 1) / 2) : -Math.floor(width / 2);
    const start = { left, right: left + width - 1 };
    const hov = opening && random() < 0.5;
    const end = opening ? { left: left - 1, right: start.right } : { left, right: start.right - 1 };
    const split = Math.floor(n / 2);
    const first = 48 + Math.floor(random() * 6);
    const extra = 305 - first - 25 * (n - 1) - Math.floor(random() * 5);
    const weights = Array.from({ length: n - 1 }, () => 0.24 + random() ** 3);
    const cluster = pick(weights.map((_, i) => i).filter((i) => i !== split - 1));
    weights[cluster] = 0;
    weights[split - 1] += 1.5;
    const sum = weights.reduce((a, b) => a + b);
    let at = first;
    const rows = Array.from({ length: n }, (_, i) => {
      const limits = i < split ? start : end;
      if (i) {
        at += 25 + Math.floor((weights[i - 1] * extra) / sum);
      }
      return {
        at: Math.min(at, 305),
        lanes: Array.from(
          { length: limits.right - limits.left + 1 },
          (entry, j) => limits.left + j,
        ),
      };
    });
    if (!layout(rows, random)) {
      throw Error('Unreachable road');
    }
    const change = rows[split - 1].at + Math.round((rows[split].at - rows[split - 1].at) * 0.5);
    const target = pick(exits);
    const gateRows = [pick([1, 2]), pick([n - 3, n - 2])];
    const gates = gateRows.map((index, k) => {
      const row = rows[index],
        pool = exits.filter((e) => e !== target);
      let twin = k;
      const signs = row.lanes.map((l) => {
        if (l === row.gap) {
          return target;
        }
        if (twin) {
          twin = false;
          return [target[0], target[1] === 'DVP S' ? 'GARDINER' : '401 W'];
        }
        return pool.splice(Math.floor(random() * pool.length), 1)[0];
      });
      return { at: row.at + 7, lane: row.gap, lanes: row.lanes, signs };
    });
    // Keep cut-ins clear of the pickup and signs. Prefer a car moving into
    // the previous gap, but vary its starting side and the length of its move.
    const candidates = rows.map((_, i) => i).filter((i) => i > 0 && !gateRows.includes(i));
    const coffee = pick(candidates.slice(0, -1));
    const merges = new Map();
    candidates.splice(candidates.indexOf(coffee), 1);
    const count = pick([2, 3]);
    while (merges.size < count) {
      const index = candidates.splice(Math.floor(random() * candidates.length), 1)[0];
      const row = rows[index];
      const lanes = row.block.filter((l) => row.free.some((f) => Math.abs(f - l) === 1));
      const previous = rows[index - 1].gap;
      const lane = lanes.includes(previous) ? previous : pick(lanes);
      const from = pick(row.free.filter((f) => Math.abs(f - lane) === 1));
      const signal = pick([25, 29, 34, 40]);
      const start = signal - 7;
      const end = pick([8, 10, 12]);
      merges.set(index, { lane, from, signal, start, end });
    }
    const traffic = [];
    for (const [index, row] of rows.entries()) {
      const merge = merges.get(index);
      row.items = row.block.map((lane) => {
        const cutIn = merge?.lane === lane;
        const type = cutIn ? 'car' : pick(['cone', 'hole', 'truck', 'car', 'car', 'car']);
        const item = { at: row.at, lane, type, id: type === 'truck' ? 4 : pick([1, 2, 3, 5, 6]) };
        if (cutIn) {
          Object.assign(item, merge, { role: 'MERGE' });
        } else if (type === 'car') {
          const roles = ['STUDENT', 'MATTRESS', 'DELIVERY'];
          if (lane === row.lanes[0] && !merge) roles.push('90 KM/H');
          item.role = pick(roles);
          if (item.role === 'DELIVERY') {
            item.id = 5;
          }
        }
        traffic.push(item);
        return item;
      });
      if (index === coffee) {
        traffic.push({ at: row.at, lane: row.gap, type: 'coffee' });
      }
    }
    return {
      rows,
      traffic,
      gates,
      target,
      start,
      end,
      change,
      opening,
      hov,
      width,
      report: ['MOVING, ALLEGEDLY', 'LEAFS JUST GOT OUT', 'ONE LANE OPEN. PROBABLY.'][n - 8],
      warning: opening
        ? hov
          ? 'HOV OPENS LEFT. NO MANNEQUINS!'
          : 'EXPRESS OPENS LEFT!'
        : 'LANE ENDS! MERGE LEFT',
    };
  }
  // Build a reachable line first. The lane we just left is the natural target
  // for a cut-in. Incidents replace traffic instead of adding a second collision.
  function daily(random, number) {
    const pick = list => list[Math.floor(random() * list.length)];
    const take = list => list.splice(Math.floor(random() * list.length), 1)[0];
    const first = number === 1;
    const width = first ? 3 : number === 2 ? pick([3, 4]) : pick([3, 4, 5]);
    const left = -Math.floor(width / 2), right = left + width - 1;
    const lanes = Array.from({ length: width }, (_, i) => left + i);
    const rows = [], gates = [], traffic = [];
    const target = pick(exits);
    const gateIndex = pick([2, 4, 5]);
    const incidents = ['EXIT', 'MATTRESS', 'JAM', 'WORK'];
    const events = new Map();
    if (!first) events.set(pick([1, 2]), take(incidents));
    if (number === 3) events.set(pick([4, 5]), take(incidents));
    const pool = first ? [1, 3, 6] : [0, 1, 2, 3, 4, 5, 6].filter(i => !events.has(i));
    const cuts = new Set();
    const count = first ? 1 : number === 2 ? pick([3, 4]) : 5;
    if ([...events.values()].includes('EXIT')) cuts.add([...events.keys()].find(i => events.get(i) === 'EXIT'));
    while (cuts.size < count) cuts.add(take(pool));

    let previous = 0;
    for (let i = 0; i < (first ? 8 : 7); i++) {
      const at = first ? 62 + 35 * i : 38 + 29 * i;
      const incident = events.get(i);
      const adjacent = lanes.filter(l => Math.abs(l - previous) === 1);
      const gap = first && (i === gateIndex + 1 || i === 7) && !cuts.has(i) ? previous : pick(adjacent);
      const blocked = gap === previous ? pick(adjacent) : previous;
      const items = [];
      const car = lane => ({ at, lane, type: 'car', id: pick([1, 2, 3, 5, 6]) });
      const item = car(blocked);
      if (cuts.has(i)) {
        // A last-second exit sweeps two lanes, always ending on the shoulder side.
        const far = incident === 'EXIT' && (gap > previous ? left : right);
        if (incident === 'EXIT') item.lane = far;
        const from = incident === 'EXIT' ? far + (far === left ? 2 : -2) : gap;
        Object.assign(item, { role: 'MERGE', from, signal: first ? 35 : 29, start: 22, end: 7 });
      } else if (incident === 'MATTRESS') {
        item.role = 'MATTRESS';
        item.loose = true;
      } else if (incident === 'WORK') {
        item.type = 'cone';
      } else if (!incident) {
        item.type = pick(['car', 'car', 'cone', 'hole']);
      }
      items.push(item);
      if (incident === 'JAM' || incident === 'WORK') {
        for (const lane of lanes) {
          if (lane !== gap && lane !== blocked) items.push(incident === 'JAM' ? car(lane) : { at, lane, type: 'cone' });
        }
      } else if (!first && incident !== 'EXIT') {
        const lane = pick(lanes.filter(l => l !== gap && l !== blocked));
        items.push(car(lane));
      }
      if (incident === 'JAM') for (const o of items) o.jam = true;
      const block = items.map(o => o.lane);
      rows.push({ at, lanes, gap, block, free: lanes.filter(l => !block.includes(l)), items, incident });
      traffic.push(...items);
      if (first && i === gateIndex) {
        const others = exits.filter(e => e !== target);
        gates.push({ at: at + 6, lane: gap, lanes, signs: lanes.map(l => l === gap ? target : take(others)) });
      }
      if (first && i === 0) traffic.push({ at, lane: gap, type: 'coffee' });
      previous = gap;
    }
    return {
      rows, gates, traffic, target, width, start: { left, right }, end: { left, right },
      change: Infinity, opening: true, hov: false,
      report: ['MORNING RUSH', 'BACK ON THE 401', 'GTA APOCALYPSE'][number - 1],
    };
  }
  function laneOf(item, z) {
    if (item.from === undefined) {
      return item.lane;
    }
    const progress = Math.max(0, Math.min(1, (item.start - z) / (item.start - item.end)));
    return item.from + (item.lane - item.from) * progress;
  }
  return { build, daily, bounds, laneOf };
})();
