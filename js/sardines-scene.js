'use strict';

// The same 7 x 7 cutaway is visible during the preview and the entire round.
function drawSardines({ g, state: s, t, edge, bottom, sprites }) {
  const { box, panel, oval, letters, line, draw, ctx } = g;
  const { ink, gold, mint, white, red } = g.palette;
  const { look } = g;
  const original = look === Looks.sunset;
  const steel = '#a9a4c5', shadow = '#35334f', coral = '#d7364a';
  const xAt = i => (i % 7 - 3) * 18;
  const yAt = i => (Math.floor(i / 7) - 3) * 18 - 10;
  const bounce = t.bounce >= 0 && t.age < t.bounceUntil;
  const won = !!t.outcome && s.hits > 0;
  const shut = !!t.outcome && !won;
  const lunge = t.seatWon ? Math.max(0, (s.phaseTime - 1.2) / 0.45) : 0;
  const last = s.phase === 'active' && s.remaining <= 3;
  const blink = Math.floor(t.age * 6) % 2;

  ctx.save();
  if (bottom > 200) ctx.scale(1.22, 1.22);
  box(-edge, -bottom, edge * 2, bottom * 2, original ? '#322642' : look.near[1]);
  for (let y = 13; y < bottom; y += 21) {
    for (let x = -edge; x < edge; x += 37) box(x, y, 36, 20, original ? '#645977' : look.middle[0]);
  }
  for (let y = -bottom; y < -73; y += 10) {
    for (let x = -edge; x < edge; x += 19) box(x, y, 18, 9, original ? '#734457' : look.wall);
  }
  // Platform posters above the train, outside the boarding grid.
  for (const side of [-1, 1]) {
    const x = side * 98;
    panel(x - 18, -113, 36, 30, look.near[0], ink);
    box(x - 15, -110, 30, 13, look.sky[0][1]);
    oval(x + 6, -104, 5, 5, look.accent);
    if (look === Looks.night) oval(x + 8, -106, 4, 4, look.sky[0][1]);
    for (let i = -14; i < 14; i += 4) box(x + i, -96 - (i*i % 7), 3, 10, look.near[0]);
    box(x - 13, -90, 26, 2, look.accent);
  }
  box(-edge, -80, edge * 2, 99, ink);
  box(-edge, -77, edge * 2, 87, steel);
  box(-edge, -74, edge * 2, 5, white);
  box(-edge, -15, edge * 2, 18, t.bus ? '#42779e' : coral);
  box(-edge, 19, edge * 2, 7, gold);
  for (let x = -edge; x < edge; x += 5) box(x, 21, 2, 2, '#d88941');
  for (const side of [-1, 1]) {
    for (let a = 103; a < edge + 38; a += 78) {
      const x = a * side;
      panel(x - 32, -64, 65, 43, original ? '#494b76' : look.near[0], ink, 3);
      box(x - 28, -59, 57, 3, original ? '#8786ab' : look.accent);
      for (const k of [-15, 0, 15]) {
        box(x + k, -59, 1, 9, white);
        oval(x + k, -49, 3, 3, white);
        oval(x + k, -49, 2, 2, shadow);
      }
      for (const k of [-19, -4, 10, 20]) {
        oval(x + k, -34 + k % 4, 6, 7, ink);
        oval(x + k, -27, 9, 4, ink);
      }
      box(x - 38, -70, 2, 80, shadow);
      letters(t.bus ? 'SHUTTLE' : 'T T C', x, -10, 1, white, 0, 0.2);
    }
  }
  panel(-67, -77, 134, 134, shadow, ink, 3);
  function outline(x, y, c, dashed = false) {
    const n = dashed ? 3 : 17;
    for (let i = -8; i < 9; i += n + 2) {
      for (const sign of [-8, 8]) {
        box(x + i, y + sign, Math.min(n, 9 - i), 1, c);
        box(x + sign, y + i, 1, Math.min(n, 9 - i), c);
      }
    }
  }
  function cross(x, y, c) {
    line(x - 5, y - 5, x + 4, y + 4, c, 2);
    line(x - 5, y + 4, x + 4, y - 5, c, 2);
  }
  for (let i = 0; i < 49; i++) {
    const x = xAt(i), y = yAt(i), k = t.board[i];
    box(x - 8, y - 8, 17, 17, i >= 35 ? '#867a94' : '#67688a');
    if (i >= 35) box(x - 8, y - 8, 17, 1, '#aea0ad');
    if (k === 'T') {
      box(x - 8, y - 8, 17, 17, '#137560');
      for (let j = -12; j <= 12; j += 6) {
        const l = Math.max(-7, j - 7), r = Math.min(6, j + 6);
        line(x + l, y + j - l, x + r, y + j - r, mint, 2);
      }
      outline(x, y, white);
    } else if (k === '#') {
      box(x - 9, y - 9, 18, 18, steel);
      box(x - 9, y - 7, 18, 6, coral);
      box(x - 9, y + 3, 18, 2, white);
      box(x - 9, y + 6, 18, 3, ink);
    }
  }
  const skin = ['#f9c284', '#c67956', '#ffdbac', '#a76249'];
  const coats = ['#69bed3', '#e77a68', '#a493e4', '#65b595', '#ea85a7'];
  function head(x, y, i, player = false) {
    panel(x - 6, y - 6, 13, 12, skin[i % 4], ink, 1);
    box(x - 5, y - 5, 11, 3, player ? gold : ['#522b42', ink, '#944b44'][i % 3]);
    for (const a of [-3, 2]) box(x + a, y + (bounce ? -1 : 0), 2, 2, ink);
    if (player) {
      box(x - 5, y - 6, 11, 3, gold);
      box(x - 6, y - 4, 14, 2, gold);
      box(x - 3, y - 6, 4, 1, white);
    }
  }
  function rider(x, y, i, player = false) {
    panel(x - 7, y + 1, 15, 8, player ? gold : coats[i % 5], ink, 1);
    head(x, y - 2, i, player);
    if (t.board[i] === 'D') {
      for (const a of [-7, 5]) box(x + a, y - 4, 3, 6, ink);
      if (shut) box(x + 5, y - 9, 3, 5, skin[i % 4]);
    }
  }
  function backpack(x, y, c) {
    panel(x - 4, y - 7, 9, 6, ink, ink, 1);
    panel(x - 7, y - 5, 15, 13, c, ink, 1);
    box(x - 5, y - 4, 11, 2, white);
    panel(x - 5, y, 11, 6, c, ink, 1);
    box(x + 2, y + 1, 1, 2, white);
  }
  for (let i = 0; i < 35; i++) {
    const k = t.board[i], y = yAt(i);
    const x = xAt(i) + (won ? Math.sign(xAt(i)) : 0)
      + Math.sign(xAt(t.player) - xAt(i)) * Math.sin(lunge * Math.PI) * 4;
    if ('GSMHJ'.includes(k) && t.board[i - 1] === k) continue;
    switch (k) {
      case 'R': case 'D': rider(x, y, i); break;
      case 'O':
        oval(x, y + 3, 7, 5, ink);
        oval(x, y + 3, 5, 3, steel);
        box(x - 3, y - 8, 7, 13, ink);
        box(x - 2, y - 8, 5, 12, steel);
        box(x - 1, y - 8, 2, 12, white);
        break;
      case 'G':
        panel(x - 8, y - 7, 35, 16, '#a0445c', ink, 1);
        draw(sprites.goose, x + 9, y + 7, 24, 18);
        break;
      case 'M':
        rider(x + 9, y, i);
        for (const a of [-5, 16]) panel(x + a, y + 1, 8, 8, '#565f99', ink, 1);
        break;
      case 'S':
        panel(x - 8, y - 6, 53, 15, '#507296');
        head(x, y, i);
        for (let j = 10; j < 40; j += 7) box(x + j, y - 3, 2, 9, '#739ab3');
        letters('Z Z', x + 26, y - 4, 1, white);
        break;
      case 'H':
        panel(x - 8, y - 6, 35, 15, '#293d67');
        for (const a of [-1, 16]) box(x + a, y - 6, 3, 14, red);
        letters('99', x + 9, y - 2, 1);
        break;
      case 'J':
        panel(x - 8, y - 1, 53, 10, '#b77b55');
        for (const a of [1, 18, 35]) head(x + a, y - 2, 1);
        break;
      case 'L':
        panel(x - 4, y - 8, 9, 7, steel, ink, 1);
        panel(x - 7, y - 5, 15, 13, '#dc7156');
        for (const a of [-3, 2]) box(x + a, y - 2, 2, 7, '#934253');
        break;
      case 'X':
        if (t.extended && !shut) {
          if (t.station === 'UNION') {
            panel(x - 8, y - 7, 17, 13, '#ed8f98');
            for (const a of [-5, 5]) oval(x + a, y + 6, 2, 2, ink);
            box(x - 6, y - 2, 13, 2, white);
          } else backpack(x, y, '#e96854');
        } else if (t.warning && !shut && !won) {
          outline(x, y, gold, true);
          letters('>!', x, y - 4, 1.2, gold);
        }
        break;
    }
  }
  if (last) {
    const door = t.board.slice(28, 35);
    const colour = blink ? white : gold;
    letters('>', xAt(door.search(/[^#]/) - 1), 3, 1.6, colour, 0, 0.25);
    letters('<', xAt(door.search(/#+$/)), 3, 1.6, colour, 0, 0.25);
  }
  const p = t.player, b = Sardines.bag(t), ghost = Sardines.ghost(t);
  const px = xAt(p), py = yAt(p), bx = xAt(b), by = yAt(b);
  line(px - 2, py - 2, bx - 2, by - 2, ink, 5);
  line(px - 1, py - 1, bx - 1, by - 1, Sardines.covered(t) && blink ? white : gold, 3);
  if (bounce) { ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.8); ctx.translate(-px, -py); }
  rider(px, py, 2, true);
  if (bounce) ctx.restore();
  backpack(bx, by, gold);
  for (const i of [p, b]) outline(xAt(i), yAt(i), t.board[i] === 'T' ? mint : gold);
  if (t.seatWon) {
    for (const side of [-1, 1]) {
      box(px + side * 8 - 1, py + 1, 3, 8, coral);
      const x = px + side * (10 + Math.round(s.phaseTime * 6) % 5);
      box(x - 2, py - 12, 5, 1, white);
      box(x, py - 14, 1, 5, white);
    }
    box(px - 8, py + 8, 17, 2, coral);
  }
  if (!t.outcome && ghost >= 0) {
    const x = xAt(ghost), y = yAt(ghost), ok = Sardines.free(t, ghost);
    outline(x, y, ok ? white : '#ff9b87', true);
    if (!ok) {
      box(x - 4, y - 4, 9, 9, ink);
      letters('X', x, y - 3, 1, '#ff9b87');
    } else {
      const dx = (x - px) / 18, dy = (y - py) / 18;
      const ax = (bx - px) / 18, ay = (by - py) / 18;
      const u = x + ax * 8 - dx * 8, v = y + ay * 8 - dy * 8;
      line(u + ax * 4 - dx * 5, v + ay * 4 - dy * 5, u + ax * 4, v + ay * 4, white, 2);
      line(u + ax * 4, v + ay * 4, x, y, white, 2);
      line(x, y, x + ax * 5, y + ay * 5, white, 2);
      line(x, y, x - dx * 5, y - dy * 5, white, 2);
    }
  }
  if (bounce) cross(xAt(t.bounce), yAt(t.bounce), white);
  if (shut) {
    panel(-64, -1, 128, 19, steel);
    box(-1, 0, 2, 17, ink);
    panel(-29, 1, 58, 14, ink);
    letters('DELAYED', 0, 5, 1, gold);
  }
  ctx.restore();
}
