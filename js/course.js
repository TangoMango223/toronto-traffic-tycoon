'use strict';

const Course = (() => {
  const events = [Drive, Parking, CoffeeShop, SpeedTrap, Sardines];
  const dayFormat = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  });
  function dailyCode(date = new Date()) {
    const parts = Object.fromEntries(
      dayFormat.formatToParts(date).map((part) => [part.type, part.value]),
    );
    return Number(parts.year + parts.month + parts.day) % 500000;
  }
  // Codes 500000–899999 shuffle the full day. Codes 900000–999999 replay a coffee visit.
  function randomCode(previous) {
    const seed = 500000 + Math.floor(Math.random() * 400000);
    return seed === previous ? 500000 + ((seed + 1) % 400000) : seed;
  }
  function randomSource(n) {
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }
  // Independent streams keep a detour or a new highway draw from rerolling another stop.
  function draw(seed, stream) {
    let n = Math.imul(seed ^ stream, 0x9e3779b1);
    n = Math.imul(n ^ (n >>> 16), 0x85ebca6b);
    return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
  }
  // Spec 012 keeps all three stops even on dates that normally repeat the 401.
  function focusDay(seed) {
    const random = randomSource(seed);
    const next = () => Math.floor(random() * 4294967296);
    return [
      { event: Drive, seed: next(), drive: { daily: true, number: 1, count: 1, ramp: false } },
      { event: SpeedTrap, seed: next() },
      { event: CoffeeRush, seed: next() },
    ];
  }
  // Never reorder a shared deck. Replay codes depend on the number and order of draws.
  function shuffled(items, random) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function build(seed) {
    const random = randomSource(seed);
    const roster = seed >= 900000 ? [CoffeeShop] : events;
    let rounds = roster.map((event) => ({ event, seed: Math.floor(random() * 4294967296) }));
    if (seed >= 500000 && seed < 900000) {
      rounds = shuffled(rounds, random);
      if (rounds.every((r, i) => r.event === events[i])) {
        rounds.push(rounds.shift());
      }
      // Deal the transit stop last to preserve the shuffle and all other round seeds.
      if (random() >= 0.5) {
        const transit = rounds.find(r => r.event === Sardines);
        transit.event = Union;
        transit.seed = Math.floor(random() * 4294967296);
      }
    }
    if (seed < 500000) {
      const roll = draw(seed, 401);
      if (roll >= 0.30) rounds[3].event = Drive;
      if (roll >= 0.75) rounds[1].event = Drive;
    }
    const drives = rounds.filter(r => r.event === Drive);
    const ramp = Math.floor(draw(seed, 407) * drives.length);
    drives.forEach((round, index) => {
      round.drive = {
        number: index + 1,
        count: drives.length,
        daily: seed < 500000,
        ramp: index === ramp,
        mode: draw(seed, 408),
        bonusSeed: Math.floor(draw(seed, 409) * 4294967296),
      };
    });
    return rounds;
  }
  function coffeeCode(previous) {
    const seed = 900000 + Math.floor(Math.random() * 100000);
    return seed === previous ? 900000 + ((seed + 1) % 100000) : seed;
  }
  const featured = [
    { code: 500000, title: 'Boxing Day at Downtown Green P' },
    { code: 500005, title: 'TTC Sardines at Bloor-Yonge' },
    { code: 500006, title: 'Presto tap at St George' },
    { code: 500017, title: 'Union Sprint to the Barrie train' },
    { code: 900000, title: 'Card declined at Coffee Run' },
  ];
  return { coffeeCode, build, focusDay, randomSource, shuffled, dailyCode, randomCode, featured };
})();
