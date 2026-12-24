'use strict';

// World and high-resolution signage share the same floor plan.
function unionLayout(bottom) {
  const extra = Math.min(8, Math.floor((bottom - 149) / 9));
  const pitch = 13 + extra;
  const top = -46 - 4 * extra;
  return { x: col => (col - 5.5) * 19, y: row => top + pitch * row, pitch, top };
}

function drawUnion({ g, t, state: s, edge, bottom }) {
  const { box, panel, line, oval, look } = g;
  const { ink, white, gold, mint, red } = g.palette;
  const { x, y, pitch, top } = unionLayout(bottom);
  const zoom = Union.zoom(s.remaining);
  g.ctx.scale(zoom, zoom);
  const night = look === Looks.night, snow = look === Looks.lake;
  const floor = night ? ['#444472', '#3d3b68'] : snow ? ['#9dbacf', '#abc6d7'] : ['#b4827a', '#c39082'];
  const sill = top - 10, base = y(7) + pitch / 2;
  const last = t.announced && s.remaining <= 5;
  const tick = Math.floor((t.reportTime ?? t.age) * (last ? 13 : 8));
  const green = '#137368', brass = '#ea9b4b', shade = '#281d4277';
  box(-edge, -bottom, edge * 2, 2 * bottom, look.near[1]);

  // Ribbed glass roof, ironwork and the limestone piers of the train shed.
  for (let i = -Math.ceil(edge / 40); i <= Math.ceil(edge / 40); i++) {
    const a = i * 40;
    box(a - 18, -bottom, 37, bottom + sill, look.sky[1][1]);
    for (let b = sill - 5; b > -bottom; b -= 19) {
      box(a - 17, b - 17, 35, 2, look.middle[0]);
      line(a - 17, b, a + 16, b - 17, look.near[1], 2);
      line(a + 16, b, a - 17, b - 17, look.near[1], 2);
    }
    box(a - 1, -bottom, 2, bottom + sill, look.near[1]);
    box(a - 15, sill - 49, 30, 2, look.windows);
  }
  box(-edge, sill - 42, edge * 2, 43, ink);
  box(-edge, sill - 39, edge * 2, 36, green);
  box(-edge, sill - 16, edge * 2, 5, '#76c852');
  box(-edge, sill - 7, edge * 2, 3, white);
  for (let a = -edge; a < edge; a += 18) {
    panel(a, sill - 33, 16, 12, look.near[1], ink, 1);
    box(a + 1, sill - 32, 14, 2, look.windows);
  }
  for (let row = 0; row < 8; row++) {
    for (let col = -Math.ceil(edge / 19); col < edge / 19 + 12; col++) {
      const a = x(col) - 9.5, b = y(row) - pitch / 2;
      box(a, b, 19, pitch, floor[(col + row) & 1]);
      box(a, b, 19, 1, '#fff4dc28');
      box(a, b, 1, pitch, shade);
      if (snow && (row + col) % 3 === 0) {
        oval(a + 8, b + 6, 5, 2, '#dae8ed');
        box(a + 6, b + 4, 2, 3, '#758aa0');
        box(a + 10, b + 7, 2, 3, '#758aa0');
      }
    }
  }
  box(-edge, base, edge * 2, bottom - base, look.near[0]);
  box(-edge, base, edge * 2, 3, brass);
  for (let i = -edge; i < edge; i += 16) box(i, base + 5, 14, bottom, '#00000025');
  for (const side of [-1, 1]) {
    for (let i = 123; i < edge + 30; i += 63) {
      const a = side * i;
      for (const b of [sill, base - 31]) {
        oval(a, b + 30, 11, 4, shade);
        panel(a - 8, b - 16, 17, 47, look.path);
        box(a - 5, b - 14, 4, 42, '#fff4dc66');
        for (const h of [-14, 22]) panel(a - 10, b + h, 21, 7, brass, ink, 1);
        panel(a - 6, b, 13, 10, look.windows);
      }
    }
  }

  function raccoon(a, b) {
    for (const h of [-5, 2]) box(a + h, b - 5, 4, 4, ink);
    panel(a - 6, b - 3, 13, 8, '#a4a1af', ink, 1);
    box(a - 5, b, 11, 3, ink);
    for (const h of [-3, 2]) box(a + h, b, 2, 1, white);
    box(a - 1, b + 3, 3, 2, ink);
  }
  function person(a, b, kind, i, moving, prop) {
    const me = kind === 'me', greg = kind === 'greg';
    const walk = moving && (tick + i) % 2;
    const coat = me ? gold : greg ? '#c58a47' : kind === 'tour' ? '#c698ff' :
      kind === 'fan' ? '#489cee' : kind === 'coffee' ? red : ['#4cbdb1', '#ec637b', '#7b85cb', '#eea464'][i % 4];
    const skin = ['#ffbf89', '#b16a44', '#f9cf9f', '#905042'][i % 4];
    oval(a, b + 5, 7, 2, shade);
    if (me) {
      oval(a, b + 5, 8, 2, gold);
      oval(a, b + 5, 5, 1, ink);
    }
    if (prop === 'bag') {
      panel(a - 3, b - 7, 7, 6, '#d9c6bc', ink, 1);
      panel(a - 6, b - 4, 13, 10, '#e04b42', ink, 1);
      for (const h of [-3, 2]) box(a + h, b - 3, 1, 8, '#ffbf74');
      return;
    }
    for (const h of [-4, 1]) box(a + h, b + 3, 3, walk && h < 0 ? 2 : 4, ink);
    if (walk) b--;
    panel(a - 6, b - 3, 13, 8, coat, ink, 1);
    box(a - 4, b + 2, 9, 2, '#140e333d');
    if (greg) {
      raccoon(a, b - 7);
      panel(a + 2, b - 2, 8, 7, '#ffdd95', ink, 1);
      box(a + 5, b - 1, 3, 1, ink);
      box(a + 6, b, 1, 2, ink);
      box(a + 6, b + 3, 1, 1, ink);
      return;
    }
    panel(a - 5, b - 10, 11, 10, skin, ink, 1);
    box(a - 4, b - 9, 9, 3, i % 3 ? '#4c2a39' : '#773e32');
    for (const h of [-3, 2]) box(a + h, b - 5, 2, 2, ink);
    if (me || kind === 'tour' || kind === 'fan') {
      panel(a - 6, b - 12, 13, 6, coat, ink, 1);
      box(a - 5, b - 9, 13, 2, coat);
      box(a - 3, b - 11, 4, 1, white);
    }
    if (me) {
      panel(a - 4, b - 1, 9, 6, '#fc6643', ink, 1);
      box(a - 2, b + 1, 5, 1, white);
      if (t.lidless) box(a + 6, b - (walk ? 3 : 1), 3, 5, white);
    } else if (kind === 'coffee') {
      box(a - 7, b + 3, 15, 2, ink);
      for (let k = -7; k < 7; k += 4) {
        box(a + k, b - 1, 3, 4, white);
        box(a + k, b - 2, 3, 1, '#783639');
      }
    } else if (kind === 'phone') panel(a + 1, b - 3, 5, 7, mint, ink, 1);
    else if (kind === 'busker' && !prop) {
      line(a - 3, b + 3, a + 7, b - 2, ink, 2);
      oval(a - 3, b + 2, 4, 3, brass);
      oval(a - 2, b + 2, 1, 1, ink);
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = x(1 + i * 3), open = t.announced && i === t.target;
    const glow = open && t.result !== 'missed';
    const light = glow ? mint : '#cab9ac';
    if (glow) box(a - 18, sill - 43, 37, 55, '#6af2bd6e');
    panel(a - 14, sill - 29, 29, 31, ink, light, 2);
    const gap = t.result === 'missed' ? 0 : !open ? 2 :
      t.photo ? 3 : last ? 5 + Math.ceil(s.remaining) : 10;
    for (const side of [-1, 1]) {
      box(a + (side < 0 ? -12 : gap), sill - 24, 13 - gap, 24, '#a1b8af');
      box(a + side * gap, sill - 24, 1, 24, white);
    }
    for (let k = 0; k < 5; k++) {
      box(a - 10, sill - 7 + k * 3, 21, 3, ink);
      box(a - 9, sill - 7 + k * 3, 19, 1, light);
    }
    if (open && t.philosopher) person(a, sill - 12, 'phone', 1);
    if (t.signs[i] === 'GREG' && t.announced) raccoon(a, sill - 14);
    if (glow) {
      const b = sill + 9 + tick % 2;
      box(a - 9, b - 3, 19, pitch, '#146a60');
      line(a - 5, b + 4, a, b - 1, mint, 2);
      line(a, b - 1, a + 5, b + 4, mint, 2);
      box(a, b, 2, 8, mint);
    }
    if (open && t.climb) {
      person(a - 4, sill + 2 - t.climb.steps * 4, 'me', 0, !t.result);
      if (t.photo) {
        const tug = Math.round(Math.sin(s.phaseTime * 6) * 2);
        panel(a + 4, sill - 12 + tug, 9, 9, red, ink, 1);
        line(a, sill - 12, a + 6, sill - 10 + tug, gold);
      }
    }
  }
  // Kiosk awning and two readers are walk-up floor markers.
  const b = y(7);
  panel(-114, b - 10, 57, 17, '#773548', ink, 1);
  for (let i = 0; i < 11; i++) box(-113 + i * 5, b - 9, 5, i % 2 ? 4 : 5, i % 2 ? white : red);
  raccoon(-104, b);
  for (const [a, h] of [[x(7), b], [x(6), y(1)]]) {
    panel(a - 8, h - 7, 17, 14, green, ink, 1);
    panel(a - 5, h - 5, 11, 10, mint, ink, 1);
    box(a - 3, h - 3, 7, 2, green);
    box(a - 3, h, 4, 1, green);
  }
  const moving = t.announced && !t.result;
  // Sample either side of the step to signal movement while keeping each
  // sprite nearest its actual occupied tile. Never tween across a lane wrap.
  const passengers = Union.crowd(t);
  const poses = passengers.map(p => ({ ...p }));
  if (moving) {
    for (const shift of [-0.04, 0.04, -0.08, 0.08, -0.12, 0.12]) {
      Union.crowd(t, t.left + shift).forEach((p, i) => {
        const dx = p.x - passengers[i].x, dy = p.y - passengers[i].y;
        if (Math.abs(dx) + Math.abs(dy) !== 1) return;
        poses[i].x += dx * 0.15;
        poses[i].y += dy * 0.15;
      });
    }
  }
  poses.forEach(({ x: col, y: row, kind, prop }, i) => {
    const walk = moving && !['greg', 'busker', 'phone'].includes(kind);
    const a = x(col), b = y(row);
    person(a, b, kind, i, walk, prop);
    if (kind === 'fan' && (col < 1 || col > 10)) box(a - 8, b - 14, 17, 2, white);
  });
  if (!t.climb) {
    const u = t.moved === undefined ? 0 : Math.max(0, 1 - (t.age - t.moved) / 0.09);
    const a = x(t.x) + (u ? (t.fromX - t.x) * 19 * u : 0);
    const h = y(t.y) + (u ? (t.fromY - t.y) * pitch * u : 0);
    person(a, h, 'me', 0, u > 0);
    for (let k = 0; k < 5; k++) box(a - 4 + k, h - 20 + k, 9 - 2 * k, 1, gold);
  }
}
