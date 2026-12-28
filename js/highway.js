'use strict';

const Highway = (() => {
  const metres = 750;
  // Toronto interchanges on the eastbound 401. Keep seed order stable.
  const exits = [
    ['YONGE', '369'],
    ['KENNEDY', '379'],
    ['WARDEN', '378'],
    ['DUFFERIN', '364'],
    ['KEELE', '362'],
    ['WESTON', '357'],
    ['ISLINGTON', '356'],
    ['BAYVIEW', '371'],
    ['LESLIE', '373'],
    ['MORNINGSIDE', '387'],
    ['MARKHAM RD', '383'],
    ['HWY 400 N', '359'],
    ['HWY 427', '352'],
    ['DVP / 404', '375'],
    ['MCCOWAN', '381'],
    ['MEADOWVALE', '389'],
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
    // Start with the reachable gap. Wider roads can offer a second way out
    // without enumerating every possible wall of up to eight vehicles.
    const options = [];
    for (const gap of lanes) {
      if (Math.abs(previous - gap) > 1 || stale.includes(gap)) continue;
      if (i && !rows[i - 1].lanes.includes(gap)) continue;
      const alternatives = lanes.filter(l => l !== gap && lanes.length > 2 && !stale.includes(l));
      for (const other of [gap, ...alternatives]) {
        const free = gap === other ? [gap] : [gap, other];
        const block = lanes.filter(l => !free.includes(l));
        const rank = random() + (gap !== previous ? 0.5 : 0) +
          (lanes.length >= 4 && gap !== other ? 0.45 : 0);
        options.push({ gap, free, block, rank });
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
      // shortcuts off the planned route. Allow four rows of breathing room.
      const next = option.free.map((lane) => [
        lane,
        Math.min(...costs.map(([from, moves]) => moves + Math.abs(lane - from))),
      ]);
      if (next.some(([, moves]) => moves < i + 1 - 4)) {
        continue;
      }
      Object.assign(row, option);
      if (layout(rows, random, i + 1, gap, next)) {
        return true;
      }
    }
    return false;
  }
  function lanePlan(random) {
    // Reuse the width draw to keep the other 93% of lane plans stable.
    const roll = random();
    if (roll >= 0.99) return { width: 9, opening: false };
    if (roll >= 0.98) return { width: 8, opening: true };
    if (roll >= 0.95) return { width: 8, opening: false };
    if (roll >= 0.93) return { width: 7, opening: true };
    const width = 2 + Math.floor(roll * 6);
    return { width, opening: width === 2 || (width < 7 && random() < 0.47) };
  }
  function build(random, rules = Difficulty.original.drive) {
    const pick = (arr) => arr[Math.floor(random() * arr.length)];
    const minRows = 19;
    const n = minRows + Math.floor(random() * 3);
    const { width, opening } = lanePlan(random);
    const left = opening ? -Math.floor((width - 1) / 2) : -Math.floor(width / 2);
    const start = { left, right: left + width - 1 };
    const hov = opening && random() < 0.5;
    const end = opening ? { left: left - 1, right: start.right } : { left, right: start.right - 1 };
    const split = Math.floor(n / 2);
    const first = 48 + Math.floor(random() * 6);
    const gateRows = [pick([2, 3]), n - 1];
    // Keep extra room after the first split and on the last approach.
    const buffers = [gateRows[0], pick([n - 4, n - 3])];
    // Leave 27 m to react at top speed even when holding through a split.
    const extra = metres - 40 - first - 27 * (n - 1) - buffers.length * 7 - Math.floor(random() * 5);
    const weights = Array.from({ length: n - 1 }, () => 0.24 + random() ** 3);
    const cluster = pick(weights.map((_, i) => i).filter((i) => i !== split - 1));
    weights[cluster] = 0;
    weights[split - 1] += 1.5;
    const sum = weights.reduce((a, b) => a + b);
    let at = first;
    const rows = Array.from({ length: n }, (_, i) => {
      const limits = i < split ? start : end;
      if (i) {
        at += 27 + (buffers.includes(i - 1) ? 7 : 0) + Math.floor((weights[i - 1] * extra) / sum);
      }
      return {
        at,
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
    const gates = gateRows.map((index, k) => {
      const row = rows[index],
        pool = exits.filter((e) => e !== target);
      // The second gantry adds a nearby real number as the decoy.
      if (k) pool.sort((a, b) => Math.abs(a[1] - target[1]) - Math.abs(b[1] - target[1]));
      const signs = row.lanes.map((l) => {
        if (l === row.gap) {
          return target;
        }
        if (k && pool.length === exits.length - 1) return pool.shift();
        return pool.splice(Math.floor(random() * pool.length), 1)[0];
      });
      return { at: k ? metres : row.at + 7, final: !!k, lane: row.gap, lanes: row.lanes, signs };
    });
    const take = list => list.splice(Math.floor(random() * list.length), 1)[0];
    // Use the existing reachable path. Only the lights may overlap a traffic event.
    const events = [];
    function reserve(kind, index, size) {
      const group = rows.slice(index, index + size);
      const event = {
        kind, start: Math.max(gates[0].at, group[0].at - 54), end: group.at(-1).at,
      };
      for (const row of group) {
        row.event = kind;
        if (kind !== 'COSTCO') {
          row.free = [row.gap];
          row.block = row.lanes.filter(l => l !== row.gap);
        }
      }
      events.push(event);
      return event;
    }
    const widthEvent = reserve(opening ? 'EXPAND' : 'BUILD', split, 2);
    widthEvent.start = change - 42;
    // Leave a full warning window between physical events, including on
    // the shortest road. Lights can share either window.
    const slots = [pick([4, 5]), split + 3];
    const deck = ['COSTCO', 'AMBULANCE', 'LIGHTS'];
    // Costco needs two cut-ins of its own. Keep room for the late exit.
    if (rules.cutIns[0] < 3) deck.shift();
    const eventCount = pick(rules.events);
    const deals = Math.min(eventCount - 1, deck.length);
    for (let i = 0; i < deals; i++) {
      const kind = take(deck);
      if (kind === 'LIGHTS') {
        // The mirror and the overhead signs share the skyline.
        if (eventCount > 1 + deals) {
          // Separate bursts of glare can coincide with each physical hazard.
          const starts = [rows[5].at, rows[split + 3].at, rows[split].at];
          for (const at of starts.slice(0, eventCount - deals)) {
            const start = Math.max(gates[0].at, at - 45);
            events.push({ kind, start, end: at + 15 });
          }
        } else {
          const start = Math.max(gates[0].at, 110 + Math.floor(random() * 440));
          events.push({ kind, start, end: start + 100 });
        }
      } else if (kind === 'AMBULANCE') {
        const index = take(slots);
        const event = reserve(kind, index, 1);
        const row = rows[index];
        const previous = rows[index - 1].gap;
        event.lane = previous !== row.gap ? previous : pick(row.block);
        row.ambulanceLane = event.lane;
      } else {
        reserve(kind, take(slots), 2);
      }
    }
    events.sort((a, b) => a.start - b.start);
    const candidates = rows.filter((row, i) => i > 0 && !row.event && !gateRows.includes(i));
    const coffee = pick(candidates.slice(0, -1));
    candidates.splice(candidates.indexOf(coffee), 1);

    // Reserve separate rows for surprises. A late exit needs two clear
    // lanes beside a blocked shoulder so the car never sweeps through traffic.
    const incidents = ['JAM', 'WORK', 'MATTRESS'];
    const merges = new Map();
    const count = pick(rules.cutIns);
    const exitsAvailable = [];
    for (const row of candidates) {
      for (const dir of [-1, 1]) {
        const lane = dir === 1 ? row.lanes[0] : row.lanes.at(-1);
        if (row.block.includes(lane) && row.free.includes(lane + dir) && row.free.includes(lane + 2 * dir)) {
          exitsAvailable.push({ row, lane, from: lane + 2 * dir });
        }
      }
    }
    if (exitsAvailable.length && random() < 0.65) {
      const { row, lane, from } = pick(exitsAvailable);
      candidates.splice(candidates.indexOf(row), 1);
      row.incident = 'EXIT';
      merges.set(row, { lane, from, signal: 29, start: 22, end: 7 });
    }
    for (let i = merges.size; i < 3; i++) {
      const row = take(candidates);
      row.incident = take(incidents);
      if (row.incident !== 'MATTRESS') {
        row.free = [row.gap];
        row.block = row.lanes.filter(l => l !== row.gap);
      }
    }
    // Two loaded vans contest successive openings, preferring a rightward cut.
    for (const row of rows.filter(row => row.event === 'COSTCO')) {
      const from = row.free.find(l => row.block.includes(l + 1)) ?? row.free.find(l => row.block.includes(l - 1));
      const lane = row.block.includes(from + 1) ? from + 1 : from - 1;
      merges.set(row, { lane, from, signal: 40, start: 32, end: 9, costco: true });
    }
    while (merges.size < count && candidates.length) {
      const row = take(candidates);
      const lanes = row.block.filter(l => row.free.some(f => Math.abs(f - l) === 1));
      const previous = rows[rows.indexOf(row) - 1].gap;
      const lane = lanes.includes(previous) ? previous : pick(lanes);
      const from = pick(row.free.filter(f => Math.abs(f - lane) === 1));
      const signal = pick([27, 29, 34, 40]);
      merges.set(row, { lane, from, signal, start: signal - 7, end: pick([8, 10, 12]) });
    }
    const traffic = [];
    const tireRow = pick(rows.filter(row => !row.event && !row.incident && !merges.has(row) && row !== coffee));
    for (const row of rows) {
      const merge = merges.get(row);
      const hazard = pick(row.block);
      // Vary ordinary traffic only. Protect the winning route, the full
      // sweep of a cut-in, the tire and all authored incidents.
      if (!row.event && !row.incident && rules.density !== 1) {
        if (rules.density < 1) {
          row.block = row.block.filter(lane => lane === merge?.lane ||
            (row === tireRow && lane === hazard) || random() < rules.density);
        } else {
          const extra = row.free.find(lane => lane !== row.gap && lane !== merge?.from);
          if (extra !== undefined && random() < row.block.length * (rules.density - 1)) {
            row.block.push(extra);
          }
        }
        row.free = row.lanes.filter(lane => !row.block.includes(lane));
      }
      row.items = row.block.map((lane) => {
        const cutIn = merge?.lane === lane;
        const loose = row.incident === 'MATTRESS' && lane === hazard;
        const cones = row.incident === 'WORK' ||
          (row.event === 'BUILD' && row.block.slice(-3).includes(lane));
        const type = cones ? 'cone'
          : row.event ? 'car'
          : cutIn || loose || row.incident === 'JAM' ? 'car'
          : row === tireRow && lane === hazard ? 'tire'
          : pick(['cone', 'hole', 'truck', 'car', 'car', 'car']);
        const item = { at: row.at, lane, type, id: type === 'truck' ? 4 : pick([1, 2, 3, 5, 6]) };
        if (lane === row.ambulanceLane) {
          item.role = 'AMBULANCE';
          item.id = 2;
        } else if (cones) {
          if (Math.abs(row.gap - lane) === 1) item.merge = Math.sign(row.gap - lane);
        } else if (row.incident === 'JAM' || row.event === 'EXPAND' || row.event === 'AMBULANCE') {
          item.jam = true;
        } else if (loose) {
          Object.assign(item, { role: 'MATTRESS', loose: true });
        } else if (cutIn) {
          Object.assign(item, merge, { role: 'MERGE' });
          if (merge.costco) item.id = 6;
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
      if (row === coffee) {
        traffic.push({ at: row.at, lane: row.gap, type: 'coffee' });
      }
    }
    return {
      rows,
      traffic,
      gates,
      events,
      target,
      start,
      end,
      change,
      opening,
      hov,
      width,
      report: ['MOVING, ALLEGEDLY', 'LEAFS JUST GOT OUT', 'ONE LANE OPEN. PROBABLY.'][n - minRows],
      warning: opening
        ? hov
          ? 'HOV OPENS LEFT. NO MANNEQUINS!'
          : 'EXPRESS OPENS LEFT!'
        : 'LANE ENDS! MERGE LEFT',
    };
  }
  function laneOf(item, z) {
    if (item.from === undefined) {
      return item.lane;
    }
    const progress = Math.max(0, Math.min(1, (item.start - z) / (item.start - item.end)));
    return item.from + (item.lane - item.from) * progress;
  }
  return { metres, build, bounds, laneOf };
})();
