'use strict';

function createRecords(level = 'hard') {
  const key = Difficulty.recordKey('toronto-traffic-tycoon-records-v1', level);
  const count = n => Number.isSafeInteger(n) && n >= 0;
  const best = n => n === null || count(n);
  function valid(data) {
    return data && best(data.daily) && best(data.random) &&
      count(data.trips) && count(data.points) && count(data.passed) && count(data.sweeps) &&
      data.passed <= 5 * data.trips && data.sweeps <= data.trips &&
      Array.isArray(data.recent) && data.recent.length === Math.min(10, data.trips) &&
      data.recent.every(r => r && count(r.seed) && r.seed < 900000 &&
        count(r.score) && count(r.passed) && r.passed <= 5);
  }
  let sessionOnly = false;
  let data = empty();
  function empty() {
    return { daily: null, random: null, trips: 0, points: 0, passed: 0, sweeps: 0, recent: [] };
  }

  // Refresh before each read or finish so an older tab sees intervening runs.
  function read() {
    if (sessionOnly) return data;
    let raw;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      sessionOnly = true;
      return data;
    }
    try {
      const saved = JSON.parse(raw);
      data = valid(saved) ? saved : empty();
    } catch {
      data = empty();
    }
    return data;
  }

  function finish({ seed, score, results, playlist, practice, rush }) {
    if (practice || rush || playlist.length !== 5 || results.length !== 5) return null;
    const stats = read();
    const mode = seed < 500000 ? 'daily' : 'random';
    const improved = stats[mode] === null || score > stats[mode];
    if (improved) stats[mode] = score;
    const passed = results.filter(r => r.passed).length;
    stats.trips++;
    stats.points += score;
    stats.passed += passed;
    if (passed === 5) stats.sweeps++;
    stats.recent.unshift({ seed, score, passed });
    stats.recent = stats.recent.slice(0, 10);
    if (!sessionOnly) {
      try {
        window.localStorage.setItem(key, JSON.stringify(stats));
      } catch {
        sessionOnly = true;
      }
    }
    return { best: stats[mode], improved, sessionOnly };
  }

  return { finish, read, get sessionOnly() { return sessionOnly; } };
}

function createRushRecords(keyBase = 'toronto-traffic-tycoon-rush-best') {
  const rushRecords = new Map();
  return function rushRecord(id, best = 0) {
    const key = Difficulty.recordKey(keyBase, id);
    const last = rushRecords.get(id);
    let record = best, sessionOnly = false;
    try {
      const saved = Number(window.localStorage.getItem(key) ??
        (id === 'hard' && keyBase === 'toronto-traffic-tycoon-rush-best'
          ? window.localStorage.getItem('traffic-hell-rush-best') : null));
      const previous = Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;
      // Retry an unsaved streak, but respect a cleared save after a successful write.
      record = Math.max(best, previous, last?.sessionOnly ? last.record : 0);
      if (record > previous) window.localStorage.setItem(key, String(record));
    } catch {
      record = Math.max(record, last?.record ?? 0);
      sessionOnly = true;
    }
    rushRecords.set(id, { record, sessionOnly });
    return rushRecords.get(id);
  };
}
