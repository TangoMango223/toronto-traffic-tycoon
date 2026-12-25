'use strict';

// A detour runs inside the 401 coast, with its own clock and travel distance.
// The parent drive's distance, finish bonus, hearts and stop count stay frozen.
const Express = (() => {
  const bounds = { left: -1, right: 1 };
  const road = { width: 3, start: bounds, end: bounds, change: Infinity };
  const names = ['GREEN WAVE', 'CRUISE CONTROL', 'LAST EXIT TO MARKHAM', 'THE ENTIRE HIGHWAY IS YOURS'];
  const times = [1.65, 3.55, 5.45];

  function neutral(s, actions) {
    actions.reset();
    Object.assign(s.task, { tap: 0, repeat: 0, axis: 0 });
    Object.assign(s, { horn: 0, steeringVelocity: 0, braking: false, toastTime: 0 });
  }
  function offer(s, actions) {
    neutral(s, actions);
    s.task.detour = { travel: 0, time: 2, right: s.task.road.end.right };
  }
  function enter(s, actions) {
    const t = s.task, d = t.detour;
    Wallet.payToll(s);
    Wallet.note(s, 'EXPRESS', -12);
    t.tollResult = 'paid';
    neutral(s, actions);
    const random = Course.randomSource(t.drive.bonusSeed);
    const roll = t.drive.mode;
    const mode = roll < 0.35 ? 0 : roll < 0.65 ? 1 : roll < 0.90 ? 2 : 3;
    const side = random() < 0.5 ? -1 : 1;
    const gentle = t.drive.number === 1;
    const lanes = gentle ? [side, 0, -side] : [side, -side, 0];
    const exit = random() < 0.5 ? 0 : 2;
    const signs = ['91', '92', '93'];
    Object.assign(d, {
      game: names[mode], mode, gentle, lanes, exit, signs,
      time: -1.2, hits: 0, index: 0, held: 0,
    });
    s.position = 1;
    t.lane = 0;
    s.speed = 90;
  }
  function band(d) {
    const target = d.time < 3 ? 110 : 75;
    const margin = d.gentle ? 14 : 9;
    return [target - margin, target + margin];
  }
  function flash(d) {
    return d.index < 3 && Math.abs(d.time - times[d.index]) < (d.gentle ? 0.54 : 0.35);
  }
  function press(s, key, actions) {
    const t = s.task, d = t.detour;
    if (d.game && d.time < 0) return;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      t.tap = key === 'ArrowLeft' ? -1 : 1;
    }
    if (key !== 'Space') return;
    if (!d.game) {
      if (s.wallet.cash >= s.wallet.toll && Math.abs(s.position - d.right) < 0.5) enter(s, actions);
    } else if (d.mode === 3 && !s.horn) {
      s.horn = 0.58;
      if (flash(d)) {
        d.hits++;
        d.index++;
      }
    }
  }
  function finish(s, actions, won) {
    const t = s.task, d = t.detour;
    if (d.game) {
      t.expressResult = won ? '+150 PTS' : d.mode === 2 ? 'WELCOME TO PICKERING' : 'MISSED';
      if (won) s.score += 150;
      Wallet.note(s, '407 / ' + d.game + ' / ' + t.expressResult);
      s.position = t.lane = 0;
    } else {
      const locked = s.wallet.cash < s.wallet.toll;
      t.tollResult = locked ? 'locked' : 'free';
      Wallet.note(s, locked ? '407 LOCKED. INSUFFICIENT FUNDS.' : 'TOOK THE FREE ROUTE');
    }
    neutral(s, actions);
    t.detour = null;
    s.braking = true;
  }
  function update(s, dt, actions, steer) {
    const t = s.task, d = t.detour;
    s.horn = Math.max(0, s.horn - dt);
    d.travel += s.speed * dt / 3.6;
    if (!d.game) {
      steer(s, dt, actions.down);
      d.time -= dt;
      if (d.time <= 0) finish(s, actions, false);
      return;
    }
    d.time += dt;
    if (d.time < 0) {
      s.position = -d.time / 1.2;
      return;
    }
    if (d.time < dt) s.position = 0;
    const elapsed = Math.min(dt, d.time);
    if (d.mode === 0 || d.mode === 2) steer(s, dt, actions.down);
    if (d.mode === 0 && d.index < 3 && d.time >= times[d.index]) {
      if (Math.abs(s.position - d.lanes[d.index]) < 0.5) d.hits++;
      d.index++;
    } else if (d.mode === 1) {
      const axis = Number(actions.down('ArrowUp')) - Number(actions.down('ArrowDown'));
      s.braking = axis < 0;
      s.speed = Math.min(145, Math.max(45, s.speed + 50 * axis * elapsed));
      const [low, high] = band(d);
      if (Math.round(s.speed) >= low && Math.round(s.speed) <= high) d.held += elapsed;
    } else if (d.mode === 3 && d.index < 3 && d.time > times[d.index] && !flash(d)) {
      d.index++;
    }
    if (d.time >= 6) {
      const won = d.mode === 1 ? d.held >= 3
        : d.mode === 2 ? Math.abs(s.position - (d.exit - 1)) < 0.5 : d.hits >= 2;
      finish(s, actions, won);
    }
  }
  // Project the approaching gantries onto the same road as the car.
  function draw(g, s, project, laneWidth) {
    const { box, line, letters, oval } = g;
    const { white, mint, ink, gold } = g.palette;
    const d = s.task.detour;
    const ramp = !d.game;
    const lit = d.mode === 3 && flash(d);
    const next = times[d.index] ?? 7;
    const z = ramp ? 6 + d.time * 14 : d.mode === 0 ? (next - d.time) * 20
      : d.mode === 2 ? 8 + (6 - d.time) * 6 : 14 + (45 - d.travel % 45);
    const { x, y, s: scale } = project(z, ramp ? d.right : 0);
    const b = laneWidth * scale;
    const half = ramp ? 0.47 : 1.56;
    const top = y - b * 1.07;
    for (const side of [-1, 1]) {
      const pole = x + side * b * half;
      box(pole - b * 0.04, top, b * 0.08, y - top, ink);
      box(pole - b * 0.024, top, b * 0.03, y - top, '#a8cae9');
    }
    box(x - b * half, top, b * 2 * half, b * 0.08, '#9fb6da');
    const lanes = ramp ? [0] : [-1, 0, 1];
    for (const lane of lanes) {
      const cx = x + lane * b;
      const active = ramp ? Math.abs(s.position - d.right) < 0.5
        : d.mode === 0 ? lane === d.lanes[d.index] : lit;
      const color = active ? (lit ? gold : mint) : white;
      const face = active ? ink : '#0940a0';
      box(cx - b * 0.46, top - b * 0.14, b * 0.92, b * 0.43, ink);
      box(cx - b * 0.44, top - b * 0.12, b * 0.88, b * 0.39, color);
      box(cx - b * 0.42, top - b * 0.1, b * 0.84, b * 0.35, face);
      const text = d.mode === 2 ? d.signs[lane + 1] : lit ? '!' : active ? '↓' : '407';
      letters(text, cx, top - b * 0.045, b * 0.035, color);
      if (active || ramp) {
        for (const offset of [0, 0.16]) {
          for (const side of [-1, 1]) {
            line(cx, y - offset * b, cx + side * b * 0.3, y - (offset + 0.1) * b, color, b * 0.06);
          }
        }
      }
    }
    if (d.mode === 3) {
      const angle = d.time * 6;
      const p = project(10, ((d.time * 1.25) % 4) - 2);
      const r = laneWidth * 0.1;
      const cy = p.y - r * (1 + Math.abs(Math.sin(angle)));
      oval(p.x, p.y, r, r * 0.3, ink);
      for (let i = 0; i < 10; i++) {
        const a = angle + i * Math.PI / 5;
        line(p.x + Math.cos(a) * r, cy + Math.sin(a) * r,
          p.x + Math.cos(a + 2.2) * r, cy + Math.sin(a + 2.2) * r, i % 2 ? gold : '#9a5230', 1.4);
      }
    }
  }
  return { road, offer, press, update, band, flash, draw };
})();
