'use strict';

// The order, counter art and commuters all use the same visit clock. No
// additional randomness is consumed by taking a detour or missing a grab.
const CoffeeLine = (() => {
  const marks = ['STAR', 'RING', 'TRIANGLE'];
  function deal(s, random) {
    const t = s.task, rules = t.rules;
    const practice = s.seed === 900006 && s.rush?.visit <= 3;
    const easy = rules.crowd === 'sparse', hell = rules.crowd === 'packed';
    const batch = practice ? Number(s.rush.visit === 2) : Math.floor(random() * 2);
    const close = practice ? s.rush.visit === 2 : random() < 0.42;
    const cutoff = easy ? rules.cutoff : close ? (rules.crowd === 'moderate' ? 1.45 : 0.85) :
      rules.cutoff + (practice ? 0.45 : random() * 0.65);
    const lids = practice ? marks : Course.shuffled(marks.slice(0, hell ? 3 : 2), random);
    t.mark = lids[0];
    const rivals = [{ line: batch, at: cutoff, mark: lids[1], door: random() < 0.5 ? 3 : 9 }];
    if (hell) rivals.push({ line: 1 - batch, at: close ? 2.55 : 1.2, mark: lids[2], door: 12 - rivals[0].door });
    t.race = { batch, rivals, gap: hell ? 1.55 + random() * 0.9 : 1.85 };
  }

  function row(t, line) { return line === t.race.batch ? 2 : 0; }
  function pot(t, line) {
    const rival = t.race.rivals.find(r => r.line === line);
    if (rival && rival.at <= t.age) return 'NEXT POT';
    return line === t.race.batch ? 'LAST SPOT' : 'FRESH POT';
  }
  function order(t) {
    const { rivals, gap } = t.race;
    const choice = pot(t, t.line);
    const delay = { 'LAST SPOT': 1.65, 'FRESH POT': 2.65, 'NEXT POT': 3.85 }[choice];
    const tickets = t.rules.crowd === 'sparse' ? [] : rivals.slice();
    tickets.push({ at: t.age, mark: t.mark });
    tickets.sort((a, b) => a.at - b.at);
    const first = t.line ? 7 : 5;
    const cups = tickets.map(({ mark }, i) => ({
      mark, start: t.age + delay + i * gap * t.rules.railStep,
    }));
    t.rail = { choice, first, dir: 6 - first, cups, locked: 0 };
    t.pickup = 12 - first;
  }
  // Every slot is half a tile wide on either side of its centre. The
  // player's cup alone stays at the stop. Other lids leave the rail.
  function position(t, cup) {
    const step = (t.age - cup.start) / t.rules.railStep;
    const own = cup.mark === t.mark;
    if (step < -0.5 || (!own && step >= 1.5) || (own && t.cup)) return null;
    const end = step >= 2.5;
    const x = t.rail.first + t.rail.dir * Math.min(step, 2);
    return { x, slot: t.rail.first + t.rail.dir * Math.min(2, Math.floor(step + 0.5)), end, mark: cup.mark };
  }
  function visible(t) {
    return t.rail.cups.map(cup => position(t, cup)).filter(Boolean);
  }
  function action(t) {
    if (t.cup) return 'SPRINT';
    if (t.rail.lift || t.age < t.rail.locked || t.y > 1 || t.x < 5 || t.x > 7) return '';
    return visible(t).some(c => c.end && c.slot === t.x) ? 'GRAB' : 'CATCH';
  }
  function catchCup(t, message) {
    const cup = visible(t).find(c => c.slot === t.x);
    if (cup?.mark !== t.mark) {
      t.rail.locked = t.age + t.rules.fumble;
      message(t, cup ? 'WRONG LID! PUT IT BACK' : 'TOO SOON! WATCH THE RAIL');
    } else if (cup.end) {
      t.buffer = undefined;
      t.rail.lift = t.age + t.rules.recovery;
      t.next = t.rail.lift;
    } else {
      t.cup = true;
      t.caught = !t.donut;
      t.noticeUntil = 0;
    }
  }

  // Approach from outside the queue, collect a drink, then use a real
  // entrance. At the curb the regular waits for service like the player.
  function regular(t, rival, car) {
    const till = CoffeeRush.tills[rival.line], y = row(t, rival.line);
    const side = rival.line ? 1 : -1;
    const elapsed = t.age - rival.at;
    const ticket = t.rail?.cups.find(c => c.mark === rival.mark);
    const pickup = ticket ? ticket.start + t.rules.railStep : rival.at + 2.4;
    const time = t.age - pickup;
    const door = t.street.event === 'van' && t.street.side === rival.door ? 12 - rival.door : rival.door;
    const point = (x, y, boarding = false) => ({ x, y, door, boarding, carrying: time >= 0 });
    if (elapsed < 0) return point(till + side * Math.min(3, -elapsed * 2), y + Math.min(3, -elapsed * 1.6));
    if (!t.rail) return { x: till - side * Math.min(1, elapsed * 3), y };
    if (time < 0) {
      const f = Math.min(1, elapsed * 2, 0.5 + 0.5 * Math.max(0, 1 + time));
      return point(till - side * 2 * f, y + (1 - y) * f);
    }
    const start = till - side * 2;
    if (time < 1) return point(start + (door - start) * time, 1 + 3 * time);
    if (time < 2) return point(door, 4 + 4 * (time - 1));
    if (rival.done) return null;
    // Leave a final gap. Nobody starts blocking a door at the last instant.
    const room = rival.boardTime || car.leaves - t.age >= 1;
    return point(door, 8, car.open && car.blocked !== door && !!room);
  }
  function advance(t, dt) {
    if (t.rail?.lift && t.age >= t.rail.lift) {
      t.cup = true;
      t.rail.lift = 0;
      t.noticeUntil = 0;
    }
    if (!t.rail || t.age < 5.4) return;
    const car = KingStreet.stop(t);
    for (const rival of t.race.rivals) {
      if (!regular(t, rival, car)?.boarding) continue;
      rival.boardTime = (rival.boardTime || 0) + dt;
      if (rival.boardTime >= 0.75) rival.done = true;
    }
  }
  return { deal, row, pot, order, visible, action, catchCup, regular, advance };
})();
