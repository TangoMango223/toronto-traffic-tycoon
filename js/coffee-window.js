'use strict';

// World layer. The terminal is rendered separately on the higher resolution HUD.
function drawCoffeeWindow({ g, state: s, t, clock, edge, bottom, sideCar }) {
  const { box, oval, line, panel, letters, ctx } = g;
  const { red, white, gold, mint, ink } = g.palette;
  const c = t.card,
    ready = s.phase === 'ready',
    done = t.outcome !== null;
  const progress = ready ? 1 - s.phaseTime / t.preview : 1;
  const wave = Math.sin(clock * 9);
  const { look } = g;
  const wall = look === Looks.sunset && c.variant === 'night' ? '#643659' : look.wall;
  box(-edge, -bottom, edge * 2, bottom * 2, wall);
  for (let y = -bottom; y < 77; y += 10) {
    box(-edge, y, edge * 2, 1, look.brick);
    for (let x = -edge + (y % 20 ? 7 : 0); x < edge; x += 20) {
      box(x, y, 1, 10, look.brick);
    }
  }
  panel(-122, -69, 244, 122, look === Looks.sunset ? '#622a43' : look.brick, ink, 3);
  panel(-117, -64, 234, 110, '#382849', ink, 2);
  box(-116, -60, 232, 12, '#261c38');
  for (const a of [-1, 1]) {
    const x = a * 163;
    panel(x - 32, -51, 64, 87, '#782c4a', ink);
    panel(x - 28, -47, 56, 79, '#ffdfaa', ink, 1);
    letters(a < 0 ? 'SPECIAL' : 'TODAY ONLY', x, -40, 0.88, ink);
    if (a < 0) {
      for (let i = 0; i < 12; i++) {
        const dx = x - 13 + (i % 4) * 9,
          dy = -21 + Math.floor(i / 4) * 8 + Math.round(wave);
        oval(dx, dy, 5, 5, ink);
        oval(dx, dy - 1, 4, 4, '#bc633e');
        box(dx - 2, dy - 3, 3, 1, gold);
      }
      panel(x - 21, -2, 42, 14, red, ink, 1);
      letters('47 HOLES', x, 19, 1, ink);
    } else {
      panel(x - 11, -18, 22, 28, red);
      box(x - 13, -20, 26, 5, white);
      for (let i = 0; i < 3; i++) {
        box(x - 8 + 6 * i, -11 + (i % 2) * 8, 5, 5, '#abf5fd');
        line(x - 6 + i * 6, -21, x - 8 + i * 6 + wave * 2, -31, white, 2);
      }
      letters('HOT ICED', x, 19, 1, ink);
    }
  }
  for (let x = -edge; x < edge; x += 18) {
    const color = Math.floor((x + edge) / 18) % 2 ? white : look.stripe;
    box(x, -bottom, 18, bottom - 64, color);
    box(x, -70, 18, 6, '#ad454434');
    oval(x + 9, -65, 9, 6, color);
    if (look === Looks.lake || c.variant === 'winter') {
      box(x, -60, 6, 4 + ((x + edge) % 7), '#d9faff');
    }
  }
  for (let i = 0; i < 3; i++) {
    const n = (Math.floor(clock * 1.6) + i) % 4;
    for (let j = 0; j <= n; j++) {
      box(50 + i * 24, 31 - 4 * j, 13, 9, '#b47c70');
      box(49 + i * 24, 30 - 4 * j, 15, 2, '#f8dcae');
    }
  }
  if (look === Looks.night && c.server !== 'GREG') {
    panel(58, -58, 46, 15, ink, '#285895', 2);
    letters('OPEN', 81, -54, 1, look.accent);
  } else if (look === Looks.lake) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        box(side * (114 - i), -57, 2, 23 - 2 * i, look.accent);
        box(side * (114 - i), 23 + i, 2, 18 - i, look.accent);
      }
    }
    box(52, -58, 52, 14, '#b0ddf1');
    for (const [x, y] of [
      [67, -49],
      [86, -50],
    ]) {
      oval(x, y, 3, 2, look.near[0]);
      for (let j = -1; j <= 1; j++) {
        oval(x + 3 * j, y - 5 + Math.abs(j), 1, 1, look.near[0]);
      }
    }
  }
  const greg = c.server === 'GREG',
    manager = c.kind === 'upsell' && (t.count >= 2 || done);
  const duck = manager && !done ? Math.max(0, 1 - (t.age - (t.managerTime ?? 0)) * 3) * 19 : 0;
  const dance = t.outcome && c.kind !== 'rim' ? Math.sin(22 * t.wait) * 4 : 0;
  const y = Math.round(duck + dance + wave * 1.3);
  if (greg) {
    drawGreg(g, t, clock, y, manager, ready, s.remaining < 1 && !done);
  } else {
    for (let i = 0; i < 7; i++) {
      oval(96 + i * 2, 27 - i * 3 + wave * i * 0.6, 6, 6, i % 2 ? '#50364a' : '#ba835e');
    }
    panel(61, y - 1, 39, 49, red, ink);
    box(65, y + 2, 31, 3, '#fff6d4');
    if (c.server === 'OWNER') {
      for (let i = 0; i < 14; i++) {
        box(81 - i * 0.23, y + 4 + i, 2 + i * 0.46, 1, ink);
      }
      panel(89, 23, 22, 17, '#794337');
      box(97, 28, 5, 4, gold);
    }
    const point = s.remaining < 1 && !done;
    const arm = ready ? y - 12 + wave * 7 : point ? y + 6 : y + 14 + wave * 2;
    line(67, y + 12, 51, arm, ink, 6);
    oval(54, arm + 2, 5, 4, '#bc805f');
    if (!ready && !done && t.age > 1.5 && !point) {
      oval(59, arm, 5, 5, ink);
      oval(59, arm, 4, 4, white);
      line(59, arm, 60, arm - 3, ink);
    }
    if (point) {
      line(54, arm, 47, arm, white, 2);
    }
  }
  function head(x, cy, size, index, hat) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(cy));
    ctx.scale(size, size);
    for (const a of [-1, 1]) {
      oval(18 * a, -15, 9, 10, ink);
      oval(18 * a, -15, 6, 7, '#de986c');
    }
    oval(0, 0, 30, 23, ink);
    oval(0, -1, 28, 21, '#b79d8b');
    for (const a of [-1, 1]) {
      oval(a * 13, 0, 14, 10, '#392b42');
      const dollars = t.tip >= 200 && t.wait < 0.79 - index * 0.09;
      if (dollars) {
        letters('$', a * 12, -6, 1.8, gold);
      } else {
        oval(a * 12, -1, 5, 6, white);
        const glance = !done && t.age > 1.5 ? -2 : 0;
        oval(a * 12 + glance, done ? 0 : -1, 3, 4, ink);
        box(a * 12 + glance - 1, -3, 2, 2, white);
        if (t.outcome && c.kind === 'rim') {
          box(a * 12, 4, 3, 14, '#52dffa');
        }
      }
    }
    oval(0, 10, 11, 7, white);
    oval(0, 6, 5, 3, ink);
    oval(0, 12, t.outcome ? 5 : 4, t.outcome ? 3 : 1, ink);
    if (hat) {
      panel(-19, -26, 38, 12, hat === 'boss' ? gold : red, ink, 2);
      box(-24, -17, 43, 5, ink);
      box(-23, -17, 41, 3, hat === 'boss' ? gold : red);
      if (hat === 'boss') {
        letters('BOSS', 0, -24, 0.9, ink);
      }
      if (c.server === 'SPEED DEMON' || c.server === 'NIGHT SHIFT') {
        panel(-22, -21, 44, 10, ink);
        box(-18, -19, 36, 5, c.server === 'SPEED DEMON' ? mint : '#846fa6');
        box(-1, -19, 2, 6, ink);
      }
    }
    if (!greg) {
      panel(22, -9, 9, 17, red);
      line(27, 5, 17, 12, ink, 2);
      oval(16, 12, 3, 2, ink);
    }
    ctx.restore();
  }
  if (!greg) {
    head(81, y - 13, 0.96, 0, manager ? 'boss' : 'cap');
  }
  if (c.server === 'MANAGER') {
    if (c.kind === 'tip') {
      head(102, y - 36, 0.45, 0, 'boss');
    }
    panel(84, 14, 22, 25, white);
    for (let i = 0; i < 3; i++) {
      box(89, 20 + i * 5, 12, 2, ink);
    }
  }
  if (c.server === 'TRAINEE') {
    panel(59, 19, 45, 16, white, ink, 1);
    letters('TRAINEE', 81, 23, 0.99, ink);
  }
  if (c.photo && !done) {
    panel(46, 16, 23, 23, white, ink, 1);
    for (let j = 0; j < 2; j++) {
      head(53 + 9 * j, 26 + j * 4, 0.17, j, null);
    }
  }
  if (s.wallet?.cash === 0) {
    panel(65, 17, 35, 18, '#d9aa69');
    letters('IOU', 82, 22, 1.2, ink);
  }
  if (t.tip === 0 && t.outcome) {
    box(46, -58, 69, (0.8 - t.wait) * 112, '#8bb7cdaa');
  }
  box(-edge, 42, edge * 2, 11, ink);
  box(-edge, 43, edge * 2, 5, look === Looks.sunset ? '#fb9161' : look.accent);
  box(-edge, 53, edge * 2, bottom, look === Looks.sunset ? '#744558' : look.brick);
  box(-edge, 64, edge * 2, bottom, look === Looks.sunset ? '#4b4259' : look.road[0]);
  for (let x = -edge; x < edge; x += 29) {
    box(x, 84, 18, 2, '#ffe4ac');
  }
  for (let i = -4; i <= 4; i++) {
    const x = 5 + i * 84 + Math.min(0, progress - 1) * 70 + (done ? (0.8 - t.wait) * 45 : 0);
    sideCar(x, 72, (i + 6) % 6);
    if (i < 0 && Math.sin(clock * 10 + i) > 0) {
      box(x + 29, 69, 13, 4, '#fff3a8');
    }
  }
}

// One oversized coat. Two accomplices keep poking through the lapels.
// Draw at native pixel sizes so the eyes and ears stay crisp at phone scale.
function drawGreg(g, t, clock, bob, boss, ready, point) {
  const { box, oval, line, letters, panel, ctx } = g;
  const { gold, white, red, ink } = g.palette;
  const coat = '#d99648',
    shadow = '#955032',
    fur = '#baa497',
    mask = '#372b42';
  const sway = Math.round(Math.sin(clock * 3) * 2);
  const lift = Math.round(Math.max(-2, bob * 0.65));
  const done = t.outcome !== null;
  function face(x, y, index) {
    const big = index === 0;
    const r = big ? 21 : 13,
      h = big ? 15 : 10,
      eye = big ? 8 : 5;
    ctx.save();
    ctx.translate(x, y);
    for (const d of [-1, 1]) {
      const ear = d * (r - 5);
      oval(ear, -h + 1, big ? 6 : 5, big ? 8 : 5, ink);
      oval(ear, -h + 1, big ? 4 : 3, big ? 6 : 3, '#ef9774');
    }
    oval(0, 0, r, h, ink);
    oval(0, -1, r - 2, h - 2, fur);
    const blink = !done && (clock + index * 0.93) % 3.3 < 0.092;
    for (const d of [-1, 1]) {
      const a = d * eye;
      oval(a, 0, big ? 10 : 6, big ? 7 : 5, mask);
      line(a, 1, d * (r - 2), big ? 5 : 3, mask, big ? 3 : 2);
      line(a - d * 3, big ? -7 : -5, a + d * 3, big ? -9 : -6, white, big ? 2 : 1);
      if (t.tip >= 200 && t.wait < 0.79 - index * 0.11) {
        letters('$', a, -4, 1, gold);
      } else if (blink || (index === 1 && !done && !ready && Math.sin(clock * 4) > 0.45)) {
        box(a - 3, 0, 6, 1, white);
      } else {
        const glance = done ? 0 : index === 0 ? sway : index === 1 ? -1 : 1;
        oval(a, 0, big ? 5 : 3, big ? 5 : 3, white);
        oval(a + glance, 0, big ? 3 : 2, big ? 3 : 2, ink);
        box(a + glance - 1, -2, 2, 2, white);
        if (t.outcome && t.card.kind === 'rim') {
          box(a, 3, 2, 6, '#8ae7fa');
        }
      }
    }
    oval(0, big ? 7 : 5, big ? 8 : 5, big ? 5 : 3, white);
    oval(0, big ? 5 : 4, big ? 4 : 2, big ? 2 : 1, ink);
    if (!index && t.outcome) {
      oval(0, 9, 3, 2, ink);
    } else {
      box(-2, big ? 9 : 6, 5, 1, ink);
    }
    if (big) {
      panel(-14, -20, 28, 10, boss ? gold : red, ink, 1);
      box(-20, -13, 35, 4, ink);
      box(-19, -13, 32, 2, boss ? gold : '#ff7850');
      if (boss) {
        letters('BOSS', 0, -20, 1, ink);
      } else {
        box(-3, -18, 6, 4, white);
      }
      panel(17, -5, 7, 13, red, ink, 1);
      line(20, 6, 11, 11, ink, 2);
      oval(10, 11, 3, 2, ink);
    }
    ctx.restore();
  }
  const neck = -12 + lift - (boss ? 5 : 0);
  for (let i = 0; i < 6; i++) {
    oval(103 + i * 2, 39 - i * 3 + sway, 5, 6, i % 2 ? mask : fur);
  }
  panel(56, neck, 51, 68, coat, ink, 2);
  panel(63, neck - 7, 37, 27, shadow, ink, 2);
  for (const side of [-1, 1]) {
    const end = 81 + side * 23;
    line(end, neck, 81, 23, ink, 4);
    line(end, neck + 2, 81, 24, '#f8c675', 3);
  }
  face(81 + sway, neck - 13, 0);
  face(65 - sway, 1 + lift, 1);
  face(96 + sway, 6 + lift, 2);
  const high = ready ? Math.round(-10 + Math.sin(clock * 12) * 5) : point ? 5 : 18;
  line(61, 17, 51, high, ink, 7);
  line(61, 18, 51, high, coat, 4);
  oval(52, high, 5, 5, ink);
  oval(53, high, 3, 3, mask);
  if (point) {
    box(46, high - 1, 6, 2, white);
  }
  oval(105, 24 + lift, 6, 5, ink);
  box(102, 21 + lift, 6, 2, fur);
  line(81, 21, 81, 42, shadow, 2);
  panel(66, 21, 32, 14, white, ink, 1);
  letters('GREG', 82, 24, 1, ink);
  oval(86, 39, 2, 2, ink);
}
