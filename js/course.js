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
  function build(seed) {
    const random = randomSource(seed);
    const roster = seed >= 900000 ? [CoffeeShop] : events;
    const rounds = roster.map((event) => ({ event, seed: Math.floor(random() * 4294967296) }));
    if (seed >= 500000 && seed < 900000) {
      for (let i = rounds.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [rounds[i], rounds[j]] = [rounds[j], rounds[i]];
      }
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
    return rounds;
  }
  function coffeeCode(previous) {
    const seed = 900000 + Math.floor(Math.random() * 100000);
    return seed === previous ? 900000 + ((seed + 1) % 100000) : seed;
  }
  const featured = [
    { code: 500000, label: 'PARKING', title: 'Boxing Day at Downtown Green P' },
    { code: 500005, label: 'BLOOR', title: 'TTC Sardines at Bloor-Yonge' },
    { code: 500006, label: 'PRESTO', title: 'Presto tap at St George' },
    { code: 500017, label: 'UNION', title: 'Union Sprint to the Barrie train' },
    { code: 900000, label: 'DECLINED', title: 'Card declined at Coffee Run' },
  ];
  return { coffeeCode, build, randomSource, dailyCode, randomCode, featured };
})();
