'use strict';

const cameraEvents = {
  dip: { name: 'DON VALLEY DIP', seconds: 1, cue: 'DOWNHILL', live: 'DOWNHILL +8' },
  coast: { name: 'SPADINA STREETCAR', seconds: 0.3, cue: 'RELEASE BOTH', live: 'COAST' },
  hold: { name: 'SCHOOL ZONE', seconds: 0.6, cue: 'HOLD RANGE', live: 'HOLD RANGE' },
};

function cameraCourse(random, standalone, rules) {
  const roll = random();
  const count = standalone || roll < 0.5 ? 3 : roll < 5 / 6 ? 2 : 1;
  const take = list => list.splice(Math.floor(random() * list.length), 1)[0];
  const events = Object.keys(cameraEvents);
  const shots = [];
  for (let r = 0; r < count; r++) {
    const slots = [0, 1, 2, 3];
    const round = slots.map(() => ({ seconds: [3, 2.6, 2.4][r], round: r }));
    for (let i = 0; i < rules.specials[r]; i++) {
      if (!events.length) events.push(...Object.keys(cameraEvents));
      round[take(slots)].event = take(events);
    }
    shots.push(...round);
  }

  // Work backwards so a narrow hold window can never strand the preceding shot.
  const apart = (a, b) => a.low - b.high >= 10 || b.low - a.high >= 10;
  const choices = [];
  for (let i = shots.length - 1; i >= 0; i--) {
    const { round, seconds, event } = shots[i];
    const early = event === 'hold' || event === 'coast' ? cameraEvents[event].seconds : 0;
    const reach = (seconds - early - 0.5) * 53;
    const bands = [];
    for (let centre = 30; centre <= 90; centre += [15, 5, 1][round]) {
      if (Math.max(centre, 120 - centre) > reach) continue;
      for (const base of [[7], [4, 5], [2, 3]][round]) {
        const radius = base + rules.radius;
        const band = { low: centre - radius, high: centre + radius };
        if (!choices[i + 1] || choices[i + 1].some(next => apart(band, next))) bands.push(band);
      }
    }
    choices[i] = bands;
  }
  shots.forEach((shot, i) => {
    // Give braking and accelerating equal odds when both directions are possible.
    const previous = shots[i - 1] || { low: 72, high: 72 };
    const slower = choices[i].filter(band => band.high <= previous.low - 10);
    const faster = choices[i].filter(band => band.low >= previous.high + 10);
    const direction = take([slower, faster].filter(list => list.length));
    Object.assign(shot, take(direction));
  });
  return shots;
}

const SpeedTrap = {
  ownsClock: true,
  practiceVariant: Police.storyIndex,
  countsForEta(state) { return !state.task.police; },
  outcome({ task, hits }) {
    const { cameraRounds, police, shots } = task;
    if (!cameraRounds) return {};
    const notes = [];
    if (police) notes.push('POLICE / +' + police.points + ' PTS');
    notes.push('CAMERAS / ' + cameraRounds.map(n => n + '/4').join('  '));
    return {
      passed: hits >= task.required, total: shots.length,
      cameraRounds, policePoints: police?.points, notes,
    };
  },
  createHud(controls) { return createCameraHud(controls); },
  name: 'SPEED CAMERA HELL',
  command: 'HIT GREEN ON 3 OF 4 FLASHES',
  duration: 12,
  goal: 3,
  total: 4,
  win: 'VERY PHOTOGENIC!',
  lose: 'EXPENSIVE SELFIES!',
  controls: [
    ['ArrowDown', 'BRAKE'],
    ['ArrowUp', 'GAS'],
  ],
  init(state, random) {
    const t = state.task;
    if (state.threeGameFocus) {
      const rules = Difficulty.rules(state).camera;
      t.shots = cameraCourse(random, state.practice === SpeedTrap, rules);
      t.required = Math.ceil(t.shots.length * rules.pass / 100);
      t.cameraRounds = Array(t.shots.length / 4).fill(0);
      t.resultSeconds = 3;
    } else {
      t.shots = [40, 80, 50, 90].map(limit => {
        const high = limit + (random() < 0.5 ? 0 : 10);
        return { low: high - 20, high, seconds: 3 };
      });
    }
    t.duration = t.shots.reduce((sum, shot) => sum + shot.seconds, 0);
    state.remaining = t.duration;
    Object.assign(t, { speed: 72, photos: [], countdown: 3, travel: 0 });
  },
  hint() {
    return '↓ BRAKE    ↑ GAS';
  },
  press(state, key, actions) {
    const t = state.task;
    if (t.police) return Police.press(state, key, actions);
    // A quick tap can start and end between animation frames.
    if ((key === 'ArrowUp' || key === 'ArrowDown') &&
        t.shots[t.photos.length]?.event === 'coast' && t.countdown <= cameraEvents.coast.seconds + 1e-8) {
      t.failure = 'PEDAL DOWN';
    }
  },
  update(state, dt, actions) {
    const t = state.task;
    if (t.police) return Police.update(state, dt, actions);
    const gas = actions.down('ArrowUp'), brake = actions.down('ArrowDown');
    const direction = Number(gas) - Number(brake);
    // Split a frame at each marked interval and flash, carrying leftover time forward.
    while (dt > 0) {
      const shot = t.shots[t.photos.length];
      const { event, low, high } = shot;
      const interval = cameraEvents[event]?.seconds || 0;
      const active = interval > 0 && t.countdown <= interval + 1e-8;
      const step = Math.min(dt, active ? t.countdown : t.countdown - interval);
      const coast = active && event === 'dip' ? 8 : 1.8;
      const before = Math.round(t.speed);
      t.speed = Math.min(120, Math.max(0, t.speed + (direction ? direction * 53 : coast) * step));
      const speed = Math.round(t.speed);
      t.travel += step * t.speed;
      t.countdown -= step;
      state.remaining = Math.max(0, state.remaining - step);
      dt -= step;
      if (active && event === 'coast' && (gas || brake)) t.failure = 'PEDAL DOWN';
      if (active && event === 'hold' && (Math.min(before, speed) < low || Math.max(before, speed) > high)) {
        t.failure = 'HOLD MISSED';
      }
      if (t.countdown > 1e-8) continue;

      state.flash = 0.18;
      let outcome;
      if (speed > high) {
        outcome = '$65 FINE';
        actions.miss(speed + ' KM/H! PAY $65', 65, 0);
      } else if (speed < low) {
        outcome = 'TOO SLOW';
        actions.miss('A BIKE PASSED YOU!', 0, 0);
      } else if (t.failure) {
        outcome = t.failure;
        actions.miss(outcome, 0, 0);
      } else {
        outcome = 'CLEAR';
        actions.hit(speed + ' KM/H! NO TICKET!');
        if (t.cameraRounds) t.cameraRounds[shot.round]++;
      }
      t.photos.push({ speed, band: low + '-' + high, outcome });
      t.failure = null;
      if (t.photos.length === t.shots.length) {
        state.remaining = 0;
        if (t.cameraRounds?.length === 3) {
          Police.start(state, actions);
          return false;
        }
        return true;
      }
      t.countdown = t.shots[t.photos.length].seconds;
    }
    return false;
  },
  draw(view) {
    const { g, state, t, edge, bottom, sky, clock } = view;
    if (state.phase === 'active' && t.police) return drawPoliceRoad(view);
    const { box, oval, line, draw, panel, letters } = g;
    const { white, gold, ink, red, mint } = g.palette;
    const shot = t.shots[t.photos.length] || t.shots.at(-1);
    const { high: limit, low } = shot;
    const speed = Math.round(t.speed);
    const safe = speed <= limit && speed >= low;
    draw(sky, 0, 5, edge * 2, bottom + 5);
    box(-edge, -2, edge * 2, bottom + 2, g.look.road[0]);
    for (let i = 0; i < 20; i++) {
      const x = ((((i * 47 - t.travel * 1.3) % 940) + 940) % 940) - 470;
      box(x, -14, 27, 3, white);
      box(x, -11, 4, 12, '#655d80');
    }
    box(-edge, 7, edge * 2, bottom, '#151731');
    box(-edge, 7, edge * 2, 3, g.look.accent);
    box(-edge, 13, edge * 2, 4, g.look.near[0]);
    oval(0, 43, 71, 67, ink);
    oval(0, 43, 67, 63, '#5c5678');
    oval(0, 43, 64, 60, '#292441');
    function needlePoint(value, len) {
      const a = (value / 120 - 1) * Math.PI;
      return [Math.cos(a) * len, 43 + Math.sin(a) * len];
    }
    for (let v = 0; v <= 120; v += 0.5) {
      line(
        ...needlePoint(v, 50),
        ...needlePoint(v, 56),
        v >= low && v <= limit ? mint : '#7c6887',
        2,
      );
    }
    for (let v = 0; v <= 120; v += 10) {
      line(...needlePoint(v, 48), ...needlePoint(v, 54), white);
      if (v % 30 === 0) {
        letters(v, ...needlePoint(v, 41), 1, white);
      }
    }
    if (t.cameraRounds) {
      for (const value of [low, limit]) line(...needlePoint(value, 47), ...needlePoint(value, 61), gold, 2);
    }
    if (t.cameraRounds && state.phase === 'ready') {
      const [x, y] = needlePoint((low + limit) / 2, 64);
      for (let i = 0; i < 10; i++) {
        box(x - 10 + i, y - 12 + i, 21 - 2 * i, 3, ink);
        if (i >= 2 && i <= 8) box(x - 8 + i, y - 12 + i, 17 - 2 * i, 1, gold);
      }
    }
    line(-1, 42, ...needlePoint(t.speed, 51), safe ? mint : red, 3);
    oval(0, 43, 5, 5, gold);
    panel(-30, 49, 60, 18, ink);
    letters(speed + ' KM/H', 0, 54, 1.18, safe ? mint : '#ff9579');
    const finished = t.photos.length === t.shots.length;
    panel(-117, -24, 46, finished ? 31 : 62, white, ink);
    letters('TARGET', -94, -17, 1, ink);
    letters(low + '-' + limit, -94, -3, 1.05, ink);
    if (!finished) {
      panel(-115, 10, 42, 25, safe ? mint : gold);
      const coasting = shot.event === 'coast' && t.countdown <= cameraEvents.coast.seconds + 1e-8;
      const cue = coasting ? 'COAST' : safe ? 'OK' : speed > limit ? 'BRAKE' : 'GAS';
      letters(cue, -94, 18, 1.13, ink);
    }
    box(92, -13, 6, 55, ink);
    panel(71, -37, 47, 46, gold);
    oval(94, -14, 16, 16, ink);
    oval(94, -14, 11, 11, '#53497f');
    oval(94, -14, 7, 7, ink);
    oval(90, -18, 3, 3, white);
    box(107, -33, 6, 4, t.countdown < 0.6 && Math.sin(clock * 30) > 0 ? white : red);
    if (finished) return;
    panel(70, 13, 49, 32, ink);
    letters('FLASH', 94, 17, 1, white);
    letters(
      (Math.ceil(t.countdown * 10 - 1e-8) / 10).toFixed(1),
      94,
      28,
      1.7,
      t.countdown < 0.75 ? red : gold,
    );
    if (t.cameraRounds) {
      const mark = cameraEvents[shot.event]?.seconds;
      const x = 72, span = 45;
      box(x, 47, span, 4, ink);
      box(x, 47, span * t.countdown / shot.seconds, 4, gold);
      if (mark) box(x + span * mark / shot.seconds, 45, 2, 8, white);
    }
  },
};

// Keep the event visible above the dial, even with the two touch pads below it.
function drawCameraCue(g, center, y, t, special, event) {
  const { box, line, panel, letters } = g;
  const { gold, white, ink, mint, red } = g.palette;
  const active = t.countdown <= special.seconds + 1e-8;
  const accent = t.failure ? '#ff957a' : active ? mint : gold;
  const x = center - 112;
  panel(x, y, 224, 32, ink, accent, 1.5);
  if (event === 'dip') {
    // Black-on-yellow downhill warning sign.
    for (let i = -11; i <= 11; i++) box(x + 17 + Math.abs(i) - 11, y + 15 + i, 23 - Math.abs(i) * 2, 1, gold);
    line(x + 10, y + 13, x + 22, y + 19, ink, 2);
    box(x + 18, y + 19, 6, 2, ink);
    box(x + 22, y + 15, 2, 5, ink);
  } else if (event === 'coast') {
    line(x + 9, y + 4, x + 19, y + 9, white);
    box(x + 5, y + 9, 26, 14, red);
    box(x + 5, y + 11, 26, 8, white);
    for (let j = 0; j < 4; j++) box(x + 7 + j * 6, y + 12, 4, 5, ink);
    box(x + 27, y + 20, 3, 2, gold);
    for (const j of [9, 23]) box(x + j, y + 23, 4, 2, white);
  } else {
    box(x + 10, y + 6, 6, 6, '#ffbd83');
    box(x + 9, y + 4, 9, 3, gold);
    box(x + 8, y + 12, 10, 9, gold);
    box(x + 8, y + 17, 10, 2, red);
    for (const j of [9, 15]) box(x + j, y + 21, 3, 5, white);
    box(x + 24, y + 9, 2, 14, white);
    box(x + 18, y + 14, 7, 3, gold);
    panel(x + 20, y + 4, 10, 10, red, white, 1);
  }
  const overshoot = event === 'dip' && Math.round(t.speed + 8 * t.countdown) > t.shots[t.photos.length].high;
  const live = overshoot ? 'TAP BRAKE' : special.live;
  const cue = t.failure || (active ? live : special.cue + ' / LAST ' + special.seconds + 'S');
  letters(special.name, center + 14, y + 4, 1, accent);
  letters(cue, center + 14, y + 15, Math.min(1.5, 30 / cue.length), white);
  if (active) box(x + 2, y + 28, 220 * (1 - t.countdown / special.seconds), 2, accent);
}
