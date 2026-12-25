'use strict';

const SpeedTrap = {
  name: 'SPEED CAMERA HELL',
  command: 'BEAT THE FLASH!',
  tip: 'STAY IN GREEN FOR 3 FLASHES',
  duration: 12,
  goal: 3,
  total: 4,
  win: 'VERY PHOTOGENIC!',
  lose: 'EXPENSIVE SELFIES!',
  controls: [
    ['ArrowDown', 'BRAKE'],
    ['ArrowUp', 'GAS'],
  ],
  init({ task: t }, random) {
    t.limits = [40, 80, 50, 90].map((limit) => limit + (random() < 0.5 ? 0 : 10));
    Object.assign(t, { speed: 72, photos: [], countdown: 3, travel: 0 });
  },
  hint() {
    return 'DOWN TO BRAKE / UP FOR GAS';
  },
  update(state, dt, actions) {
    const t = state.task;
    const direction = Number(actions.down('ArrowUp')) - Number(actions.down('ArrowDown'));
    t.speed = Math.min(120, Math.max(0, t.speed + (direction ? direction * 53 : 1.8) * dt));
    t.travel += dt * t.speed;
    t.countdown -= dt;
    if (t.countdown > 1e-8) {
      return false;
    }
    state.flash = 0.18;
    const limit = t.limits[t.photos.length];
    const speed = Math.round(t.speed);
    const band = (limit - 20) + '-' + limit;
    let outcome;
    t.countdown = 3;
    if (speed > limit) {
      outcome = '$65 FINE';
      actions.miss(speed + ' KM/H! PAY $65', 65, 0);
    } else if (speed < limit - 20) {
      outcome = 'TOO SLOW';
      actions.miss('A BIKE PASSED YOU!', 0, 0);
    } else {
      outcome = 'CLEAR';
      actions.hit(speed + ' KM/H! NO TICKET!');
    }
    t.photos.push({ speed, band, outcome });
    return t.photos.length === this.total;
  },
  draw({ g, t, edge, bottom, sky, clock }) {
    const { box, oval, line, draw, panel, letters } = g;
    const { white, gold, ink, red, mint } = g.palette;
    const limit = t.limits[Math.min(this.total - 1, t.photos.length)],
      speed = Math.round(t.speed);
    const safe = speed <= limit && speed >= limit - 20;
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
        v >= limit - 20 && v <= limit ? mint : '#7c6887',
        2,
      );
    }
    for (let v = 0; v <= 120; v += 10) {
      line(...needlePoint(v, 48), ...needlePoint(v, 54), white);
      if (v % 30 === 0) {
        letters(v, ...needlePoint(v, 41), 1, white);
      }
    }
    line(-1, 42, ...needlePoint(t.speed, 51), safe ? mint : red, 3);
    oval(0, 43, 5, 5, gold);
    panel(-30, 49, 60, 18, ink);
    letters(speed + ' KM/H', 0, 54, 1.18, safe ? mint : '#ff9579');
    const finished = t.photos.length === this.total;
    panel(-117, -24, 46, finished ? 31 : 62, white, ink);
    letters('TARGET', -94, -17, 1, ink);
    letters(limit - 20 + '-' + limit, -94, -3, 1.05, ink);
    if (!finished) {
      panel(-115, 10, 42, 25, safe ? mint : gold);
      letters(safe ? 'OK' : speed > limit ? 'BRAKE' : 'GAS', -94, 18, 1.13, ink);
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
      (Math.ceil(t.countdown * 10) / 10).toFixed(1),
      94,
      28,
      1.7,
      t.countdown < 0.75 ? red : gold,
    );
  },
};
