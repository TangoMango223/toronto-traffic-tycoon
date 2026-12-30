'use strict';

// Coffee Rush's storefront, sidewalk, streetcar and four-second bonus ride.
// All deadlines use the visit clock. Drawing and movement read the same stops.
const KingStreet = (() => {
  const doors = [3, 9], shop = 6, curb = 8, platform = 9;
  const doorAt = x => doors.find(col => Math.abs(x - col) <= 1);
  const variants = ['van', 'packed', 'short', 'bunched', 'last'];
  const seconds = 4;
  function deal(s, random) {
    const t = s.task, visit = s.rush?.visit;
    const stage = visit ? (visit - 1) % 5 + 1 : 5;
    const busy = stage === 3 || t.riders;
    let event = 'normal';
    if (busy) event = 'riders';
    else if (!visit || visit > 3) event = variants[Math.floor(random() * variants.length)];
    const side = s.seed === 900006 && visit === 3 ? doors[0] : doors[Math.floor(random() * 2)];
    const turn = random() < 0.5 ? 1 : -1;
    t.street = {
      stage, event, side, pair: stage === 4, slide: stage !== 1 || visit > 5,
      finale: stage === 5, fill: 3, offset: Math.floor(random() * 16),
      jolts: [turn, -turn, random() < 0.5 ? 1 : -1, turn],
    };
  }
  function slide(t) {
    if (!t.street?.slide || t.ordered === null || t.cup || t.donut || t.attempted) return null;
    const time = t.age - t.ordered;
    if (time < 0.8 || time >= 2.7) return null;
    const distance = (time - 2) / t.rules.catchWindow;
    return { distance, inside: Math.abs(distance) <= 1 + 1e-7 };
  }

  // A short turn never boards. On bunched service the first car has one
  // crowded door and the second opens both. The main deadline never resets.
  function stop(t) {
    const { event, side } = t.street;
    const age = t.age;
    const short = event === 'short' && age < 5.8;
    const first = event === 'bunched' && age < 7.5;
    let arrives = 5.4;
    if (event === 'short') arrives = short ? 4.3 : 7;
    if (event === 'bunched' && !first) arrives = 8.6;
    const leaves = short ? 5 : first ? 6.9 : t.duration;
    const offset = age + 1e-7 < arrives ? Math.max(-1, (age - arrives) / 1.1) :
      Math.max(0, Math.min(1, (age - leaves) / 0.6));
    const open = !short && age + 1e-7 >= arrives && age <= leaves + 1e-7;
    const unloading = event === 'riders' && age >= 4.6 && age < 8.4;
    const full = event === 'packed' || first;
    const closing = event === 'last' && t.duration - age <= 3;
    const warning = (event === 'last' && !closing && t.duration - age <= 4.5) ||
      (first && age > leaves - 1 && age <= leaves);
    const blocked = unloading || full || closing ? side : null;
    return { offset, open, short, first, warning, unloading, full, closing, blocked };
  }

  function traffic(t, add) {
    const { event, side, offset } = t.street;
    if (event === 'riders') {
      for (let i = 0; i < 3; i++) {
        const y = platform - (t.age - 5.6 - i * 0.85) * 3;
        if (y >= shop && y <= platform) add(side, y, 'rider');
      }
    }
    if (t.rules.crowd !== 'sparse' && event !== 'van') {
      const x = (offset + t.age * 2.4) % 17 - 1;
      add(x, shop + 1, 'case');
      add(x - 1, shop + 1, 'bag');
    }
    if (t.rules.crowd === 'packed' || t.street.pair) {
      add(13 - (offset + t.age * 3) % 16, curb, 'commuter');
    }
  }

  const vanAt = t => t.street.side === doors[0] ? 2 : 10;
  function enter(t, x, y, message) {
    if (y === shop && !doorAt(x)) {
      message(t, RushLines.mats);
      return false;
    }
    if (t.street.event === 'van' && y === shop + 1 && Math.abs(x - vanAt(t)) <= 1) {
      message(t, RushLines.van);
      return false;
    }
    if (y !== platform) return true;
    const door = doorAt(x), car = stop(t);
    if (!t.cup) message(t, t.ordered === null ? 'ORDER FIRST!' : 'FORGOT YOUR COFFEE!');
    else if (!door) message(t, RushLines.doors);
    else if (!car.open) message(t, car.short ? RushLines.short : RushLines.wait);
    else if (door === car.blocked) message(t, car.unloading ? RushLines.riders : RushLines.other);
    else return true;
    return false;
  }

  function startRide(t, actions) {
    actions.reset();
    t.ride = { time: 0, tilt: 0, points: 0, impulse: 0, checks: 0, results: [] };
  }
  function steer(t, key) {
    const dir = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0;
    if (dir) t.ride.tilt = Math.max(-1, Math.min(1, t.ride.tilt + dir * 0.24));
  }
  // Integrate exactly to each jolt and grading boundary, even on slow frames.
  function balance(t, dt, actions) {
    const ride = t.ride, sum = ride.time + dt;
    // A frame sequence such as 240 updates at 60 Hz can end just shy of 4.
    const end = sum >= seconds - 1e-7 ? seconds : sum;
    const axis = Number(actions.down('ArrowRight')) - Number(actions.down('ArrowLeft'));
    while (ride.time < end && ride.checks < seconds) {
      const beat = ride.checks, jolt = beat + 0.2, check = beat + 1;
      const next = Math.min(end, ride.time < jolt ? jolt : check);
      ride.tilt = Math.max(-1, Math.min(1, ride.tilt + axis * 1.25 * (next - ride.time)));
      ride.time = next;
      if (next === jolt) {
        ride.impulse = t.street.jolts[beat];
        ride.tilt = Math.max(-1, Math.min(1, ride.tilt + ride.impulse * 0.56));
      }
      if (next === check) {
        ride.good = Math.abs(ride.tilt) <= t.rules.balance;
        if (ride.good) ride.points += 50;
        ride.results.push(ride.good);
        ride.checks++;
      }
    }
    return ride.checks === seconds;
  }
  return { doors, shop, curb, platform, doorAt, vanAt, seconds, deal, slide, stop, traffic, enter, startRide, steer, balance };
})();
