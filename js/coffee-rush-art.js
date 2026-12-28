'use strict';

// The café uses one tile map at every window size. Draw labels on the same
// layer as the sprites so the feet, pickup spots and touch cues stay aligned.
function drawRushHud(g, game, input, view, cornerButtons, touchPads, cue) {
  const { box, oval, panel, line, letters, ui, look } = g;
  const { ink, gold, mint, white } = g.palette;
  const { center, width, height } = view;
  const s = game.state, t = s.task, rush = s.rush;
  const intro = s.phase === 'ready', paid = t.ordered !== null;
  const brew = CoffeeRush.brew(t), ready = CoffeeRush.ready(t);
  const playerName = game.playerName.toUpperCase();
  const verb = CoffeeRush.action(t), streetcar = s.remaining.toFixed(1) + 'S';
  const red = '#ed3945', plum = '#48213e', cherry = '#951f40', cream = '#ffe4ad';
  const pad = intro || !input.touch ? Math.max(34, view.target + 8) : view.padHeight + 6;
  const roomHeight = t.seatRow ? 210 : 182;
  const scale = Math.min(width / 442, (height - pad - 62) / roomHeight);
  const top = 31 + (height - pad - 62 - roomHeight * scale) / 2;
  const narrow = top > 84;
  const X = x => 41 + x * 30, Y = y => 90 + y * 16.5;
  const steady = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pulse = steady ? 0 : Math.round(Math.sin(t.age * 9));
  const seat = CoffeeRush.seatOpen(t);
  const unloading = t.riderRow && ready && brew < 4.8;
  const decoy = CoffeeRush.decoy(t);
  function text(str, x, y, max, span, color = white) {
    const size = Math.min(max, span / (str.length * 6));
    letters(str, x, y - 3.5 * size, size, color, 0, size * 0.13);
  }
  function balloon(str, x, y, color, size = 1.15) {
    const w = str.length * 6 * size + 10;
    const mid = Math.max(w / 2 + 2, Math.min(440 - w / 2, x));
    panel(mid - w / 2, y - 8, w, 16, color, ink, 1.5);
    for (let j = 0; j < 5; j++) box(x - 4 + j, y + 6 + j, 6 - j, 1, color);
    text(str, mid, y, size, w - 8, ink);
  }
  function cup(x, y, iced = false) {
    panel(x - 5, y - 12, 10, 13, iced ? '#af684c' : red, ink, 1.5);
    box(x - 3, y - 9, 1, 7, '#ffab78');
    panel(x - 6, y - 13, 12, 4, white, ink, 1);
    if (iced) line(x, y - 13, x + 3, y - 18, red, 2);
    else { box(x, y - 8, 1, 5, white); box(x - 2, y - 7, 5, 2, white); }
  }
  function donut(x, y) {
    oval(x, y, 8, 6, ink);
    oval(x, y, 7, 5, '#d56b39');
    oval(x, y - 1, 7, 4, '#ff84ad');
    oval(x, y - 1, 2, 1, plum);
    for (const k of [-5, 0, 4]) box(x + k, y - (k ? 2 : 4), 2, 1, gold);
  }
  function lid(x, y, mark) {
    if (mark === 'RING') {
      oval(x, y, 7, 7, white);
      oval(x, y, 4, 4, ink);
    } else {
      for (const [i, span] of [1, 2, 2, 3, 8, 7, 6, 5, 4, 5, 5, 6, 6].entries()) {
        box(x - span, y - 6 + i, span * 2, 1, gold);
        if (i > 9) box(x - i + 9, y - 6 + i, 2 * (i - 9), 1, ink);
      }
    }
  }
  function briefcase(x, y) {
    panel(x - 3, y - 12, 7, 5, '#82432a', ink, 1);
    panel(x - 8, y - 9, 16, 10, '#b46132', ink, 1);
    box(x - 7, y - 6, 14, 2, '#773819');
    box(x - 1, y - 6, 3, 3, gold);
  }
  function goose(x, y, direction, running, paper = false) {
    ui.save();
    ui.translate(x, y);
    ui.scale(direction, 1);
    const stride = running && !steady ? Math.round(3 * Math.sin(24 * t.age)) : 0;
    for (const side of [-1, 1]) box(side * (4 + stride), -3, 5, 3, '#ff9741');
    oval(0, -8, 12, 6, ink);
    oval(0, -8, 11, 5, cream);
    oval(-4, -10, 8, 4, '#94694d');
    box(-13, -12, 8, 2, '#634435');
    box(6, -20, 6, 13, ink);
    oval(10, -20, 6, 5, ink);
    box(6, -19, 6, 3, white);
    box(12, -22, 2, 2, white);
    box(15, -20, 6, 3, '#ff9741');
    if (paper) {
      panel(2, -14, 17, 13, white, ink, 1);
      for (const k of [6, 13]) for (const j of [5, 8, 11]) box(k - 2, -j, 5, 1, plum);
      box(3, -4, 15, 2, red);
    } else if (running) briefcase(-6, -2);
    if (t.result && !s.hits) line(0, -9, -10, -19, '#94694d', 4);
    ui.restore();
  }
  function platform() {
    box(0, 182, 442, 28, '#211c38');
    box(0, 182, 442, 2, '#745369');
    const won = t.seatWon;
    const label = won ? (t.donut ? RushLines.bothBonus : RushLines.seatBonus) :
      seat ? 'SEAT ' + Math.max(0, t.rules.seat - t.age).toFixed(1) + 'S' : RushLines.taken;
    panel(304, 186, 136, 21, won ? gold : seat ? mint : '#594565', ink, 1);
    text(label, 372, 196, 1.55, 130, won || seat ? ink : white);
    if (t.result && s.hits) {
      text(won ? (t.donut ? RushLines.both : RushLines.won) : RushLines.lost, 152, 196, 1.4, 292, white);
    } else if (seat) {
      const run = Math.max(0, (t.age - 5) / (t.rules.seat - 5));
      box(1, 184, t.age < 5 ? 48 : 300, 26, '#a984a3');
      if (t.age < 5) {
        if (t.age >= 2) goose(23, 209, 1, false);
        briefcase(34, 206);
        text(RushLines.race, 174, 196, 1.5, 234, gold);
      } else {
        for (let x = 10; x < 300; x += 14) box(x, 205, 8, 2, '#9c7281');
        goose(24 + (steady ? 0 : 254 * run), 209, 1, true);
      }
    } else text(RushLines.standing, 152, 196, 1.4, 285, white);
    if (!seat || won) {
      goose(417, 81, -1, false, won);
      if (!won) briefcase(396, 80);
    }
  }
  function exits() {
    const x = X(CoffeeRush.gate);
    for (const row of [0, 2]) {
      const y = Y(row);
      panel(x - 15, y - 8, 30, 9, red, ink, 1);
      for (let j = -11; j < 14; j += 8) line(x + j, y - 2, x + j + 3, y - 6, white, 2);
      for (const side of [-13, 11]) box(x + side, y - 10, 3, 12, ink);
    }
    for (const row of CoffeeRush.openings) {
      const y = Y(row);
      const ticket = seat && t.seatRow === row;
      const incoming = unloading && t.riderRow === row;
      panel(x - 16, y - 10, 33, 15, incoming ? cherry : ticket ? gold : mint, ink, 1);
      if (ticket) for (const edge of [-12, 12]) box(x + edge, y - 8, 2, 11, ink);
      text(incoming ? '←←' : '→', x, y - 3, 1.52, 25, incoming ? white : ink);
    }
    if (unloading) balloon(RushLines.riders, 332, 17, cream, 1.1);
  }
  // Small articulated commuters. The coat, pointer and moving feet identify the player.
  function person(x, y, kind, index, moving = false, face = 1) {
    const hero = kind === 'you', staff = kind === 'staff';
    const coat = hero ? '#ffb51f' : staff ? red : kind === 'chris' ? '#4c4775' :
      ['#2a998b', '#c5425b', '#7060ac', '#4383bd', '#c36137'][index % 5];
    const skin = ['#f4a374', '#c47250', '#ffbf88', '#975136'][index % 4];
    const hair = ['#492136', '#351e34', '#853f37'][index % 3];
    const stride = moving ? Math.round(Math.sin(t.age * 22) * 3) : 0;
    oval(x, y, 11, 3, '#7234445c');
    ui.save();
    ui.translate(x, y - Math.abs(stride) / 2);
    ui.scale(face, 1);
    if (hero) {
      oval(0, -21, 12, 12, white);
      panel(-11, -17, 22, 18, white, white);
      panel(-14, -14, 9, 13, white, white);
    }
    for (const a of [-1, 1]) {
      const k = a * (4 + stride);
      box(k - 2, -7, 5, 7, ink);
      box(k - 3, -2, 7, 3, ink);
      box(k - 2, -1, 5, 1, white);
    }
    panel(-8, -16, 16, 13, coat, ink, 1.5);
    box(-6, -7, 12, 2, '#57204266');
    if (hero || moving) {
      panel(-12, -15, 7, 12, '#315290', ink, 1.5);
      box(-10, -12, 3, 2, '#73bcdf');
    }
    panel(-9, -30, 18, 17, hair, ink, 1.5);
    box(-4, -24, 12, 9, skin);
    box(7, -21, 3, 4, skin);
    box(5, -22, 2, 3, ink);
    box(5, -17, 3, 1, plum);
    box(-5, -20, 2, 3, skin);
    if (hero || index % 3 === 0) {
      for (const [u,v] of [[-7,-25],[-4,-29],[1,-29],[5,-27]]) {
        oval(u,v,4,4,ink);
        oval(u,v,3,3,hair);
        box(u-1,v-2,2,1,'#99534a');
      }
    }
    if (staff || kind === 'bike' || index % 3 === 1 && !hero) {
      panel(-10, -32, 20, 9, staff ? red : coat, ink, 1.5);
      box(-7, -30, 11, 1, '#ffffff99');
      box(-10, -26, staff ? 23 : 20, 3, ink);
      box(-8, -26, staff ? 21 : 17, 1, staff ? red : cream);
    }
    const wave = staff && (t.switched && !paid && t.lines[index].seconds === 3 ||
      paid && !t.cup && (ready ? decoy || index === Number(t.pickup === 7) :
        !t.mark && brew >= 1 && index !== Number(t.pickup === 7)));
    const hand = wave ? -27 + pulse * 2 : -9 + stride;
    line(4, -13, 10, hand, ink, 5);
    line(5, -12, 11, hand + 1, coat, 3);
    box(11, hand, 4, 4, skin);
    if (hero) {
      box(-6, -15, 14, 3, gold);
      if (t.cup) cup(13, -8);
      if (t.donut) donut(-10, -10);
      // The hero's pointer would cover the lid while standing at the counter.
      if (!t.mark || t.cup || t.y > 0) for (let j = 0; j < 7; j++) {
        box(j - 7, -43 + j + pulse, 15 - 2 * j, 1, ink);
        if (j < 5) box(j - 4, -42 + j + pulse, 9 - 2 * j, 1, white);
      }
    }
    ui.restore();
  }
  function cafe() {
    // A striped valance, lit skyline, coffee urns and the long red counter.
    box(0, 0, 442, 182, plum);
    for (let i = 0; i < 5; i++) box(0, i * 13, 442, 14, look.sky[Math.floor(i * look.sky.length / 5)][1]);
    for (let i = 0; i < 34; i++) {
      const h = 10 + i * 19 % 22;
      box(13 * i, 56 - h, 12, h, look.middle[i % 3]);
      for (let j = 0; j < 3; j++) box(13 * i + 2 + j * 3, 58 - h, 1, 3, look.windows);
    }
    line(45, 10, 43, 53, plum, 2);
    line(45, 24, 48, 53, plum, 2);
    oval(46, 24, 6, 2, plum);
    box(41, 23, 10, 1, cream);
    for (let i = 0; i < 7; i++) box(i * 72, 0, 4, 60, plum);
    for (let i = 0; i < 26; i++) {
      const c = i % 2 ? white : look.stripe;
      box(i * 17, 0, 17, 9, c);
      oval(i * 17 + 8, 8, 8, 4, c);
      box(i * 17, 7, 17, 2, '#71233644');
    }
    for (let y = 0; y < 6; y++) {
      for (let x = -1; x <= 13; x++)
        box(Math.max(0, X(x) - 15), Y(y) - 9, x === -1 || x === 13 ? 26 : 30, 16.5, (x + y) % 2 ? '#edb77e' : '#ffdda2');
    }
    box(0, 53, 442, 28, cherry);
    for (let i = 0; i < 13; i++) box(i * 34 + 1, 57, 32, 20, '#c22b43');
    for (const x of [74, 91, 352, 369]) {
      panel(x - 7, 32, 15, 25, '#907687');
      box(x - 4, 35, 4, 14, white);
      box(x - 5, 36, 12, 2, plum);
      box(x, 43, 4, 6, ink);
      box(x, 43, 4, 2, red);
    }
    for (const i of [0, 1]) {
      const x = X(CoffeeRush.tills[i]);
      person(x, 59, 'staff', i, false, i ? -1 : 1);
      panel(x - 11, 45, 22, 14, '#3f5160');
      box(x - 7, 48, 14, 4, mint);
    }
    box(0, 53, 442, 9, plum);
    box(0, 54, 442, 5, white);
    box(0, 58, 442, 2, '#ed9d64');
    box(0, 78, 442, 5, '#57243e88');
    // Streetcar and open doors on the right.
    panel(389, 25, 53, 117, ink, plum);
    panel(393, 34, 48, 84, red, ink, 2);
    box(395, 58, 44, 31, white);
    for (const x of [396, 418]) {
      panel(x, 50, 20, 29, '#5e6385', ink, 1.5);
      line(x + 2, 63, x + 11, 52, '#a6d7e0', 2);
      box(x + 4, 97, 10, 4, gold);
    }
    panel(397, 37, 39, 12, ink);
    text('504', 416, 43, 1, 30, gold);
    panel(385, 14, 56, 19, mint);
    text('EXIT →', 413, 23, 1.23, 50, ink);
    box(390, 102, 52, 39, '#4c4058');
    for (let i = 0; i < 3; i++) box(390, 107 + i * 13, 52, 2, '#ac98a2');
    const gap = Math.min(20, s.remaining * 10);
    for (const a of [-1, 1]) panel(414 + a * (gap + 4) - 5, 50, 10, 89, red, ink, 1);
    if (t.cup) text('→', 400 + pulse, 122, 2.6, 25, mint);
    if (t.cup && !t.seatRow) {
      // Someone already took the window seat.
      oval(428, 74, 8, 4, white);
      box(424, 60, 4, 14, ink);
      oval(425, 59, 5, 4, ink);
      box(421, 60, 4, 2, white);
      box(416, 58, 6, 2, ink);
      box(423, 57, 1, 1, white);
    }
    panel(1, 49, 48, 60, '#a85c56');
    panel(4, 54, 42, 32, '#6c4655', cream, 2);
    for (const x of [12, 26, 39]) oval(x, 80, 5, 3, '#f4ab48');
    if (CoffeeRush.donutAvailable(t)) {
      donut(24, 66 + pulse);
      text('+100', 25, 96, 1.3, 40, gold);
    } else text('GONE', 25, 96, 1, 40);
  }
  function marker(x, y, symbol) {
    panel(x - 14, y - 10, 28, 16, mint, '#206556', 1);
    if (symbol) text(symbol, x, y - 2, 1.35, 24, ink);
    else for (const a of [-4, 4]) {
      oval(x + a, y - 4, 2, 3, ink);
      box(x + a - 1, y, 3, 2, ink);
    }
  }
  function queues() {
    for (const [i, q] of t.lines.entries()) {
      const x = X(CoffeeRush.tills[i]), n = CoffeeRush.waiting(t, i);
      const left = Math.max(0, q.seconds - t.age);
      const side = i ? 1 : -1;
      panel(x - 51, 12, 102, 18, ink, plum, 1);
      const hint = t.rules.hint;
      const fast = q.seconds < t.lines[1 - i].seconds;
      let label = q.cue;
      if (hint === 'explicit') label = (fast ? 'FAST ' : 'SLOW ') + left.toFixed(1) + 'S';
      else if (hint === 'minimal' && !t.switched) label = i ? 'RIGHT' : 'LEFT';
      else if (t.switched && hint !== 'minimal') label += ' ' + left.toFixed(1) + 'S';
      const highlight = !n || (fast && (hint === 'explicit' || hint === 'subtle'));
      text(n ? label : 'NEXT!', x, 19, 1.16, 94, highlight ? mint : white);
      if (t.switched && n && q.seconds === 6) {
        const phone = x - side * 31;
        panel(phone - 7, 43, 15, 21, ink, white, 1);
        box(phone - 5, 46, 11, 13, mint);
        for (const edge of [-1, 1]) box(phone + edge * (10 + pulse), 49, 2, 8, gold);
      }
      if (hint !== 'minimal') {
        for (let j = 0; j < q.seconds; j++)
          box(x - 45 + j * 90 / q.seconds, 26, 90 / q.seconds - 2, 2, j < left ? gold : '#715164');
      }
      if (cue) {
        // Both queues are valid. Follow the real grid to each open tile.
        const row = Y(t.y) - 5;
        g.arrow(X(t.x) + side * 40, row, side, 1.1);
        for (let dx = 58; dx <= 90; dx += 8) box(X(t.x) + side * dx - 2, row - 2, 4, 4, ink);
        for (let y = row - 8; y > Y(n) + 9; y -= 8) box(x - 2, y - 2, 4, 4, ink);
      }
      if (t.line !== i) marker(x, Y(n), '');
      for (let j = 0; j < n; j++) {
        const y = Y(j);
        const order = t.switched && q.seconds === 6 && !j ? '12' : q.drinks[q.drinks.length - n + j];
        person(x, y, 'queue', i * 3 + j + 1, false, side);
        const bx = x + side * 31;
        panel(bx - 15, y - 25, 30, 15, white, ink, 1);
        if (order === '12') {
          text('X12', bx, y - 18, 1.12, 26, cherry);
          const h = 5 + Math.floor((1 + Math.sin(t.age * 4)) * 7);
          box(x + 10, y - 10, 8, h, white);
          for (let a = 1; a < h; a += 3) box(x + 11, y - 10 + a, 5, 1, plum);
        } else text(order, bx, y - 18, 1.13, 26, ink);
      }
      if (n === 3 && q.seconds === 2) {
        const a = x - side * 15;
        box(a, 65, 2, 47, plum);
        for (const b of [65, 110]) box(a + (side < 0 ? -4 : 0), b, 6, 2, plum);
      }
    }
  }
  function pickups() {
    for (const col of CoffeeRush.mats) {
      const x = X(col), own = col === t.pickup;
      const active = (own || decoy) && ready && !t.cup;
      const chris = !t.mark && !own && brew >= 1 && brew < 2;
      panel(x - 21, 47, 42, 17, active ? mint : '#714055', ink, 1.5);
      if (active || chris) cup(x, 55, chris);
      if (active) {
        for (let k = 0; k < 5; k++) line(x - 18 + k * 8, 60, x - 15 + k * 8, 57, ink, 1);
        marker(x, Y(1), '↑');
        balloon(playerName + '!', x, 24 + pulse, white, 1.43);
      } else if (chris) balloon('CHRIS!', x, 24, cream);
      if (t.mark && !t.cup && brew >= 1 && (own || !ready || decoy)) {
        const mark = own ? t.mark : t.mark === 'STAR' ? 'RING' : 'STAR';
        panel(x - 10, 35, 20, 19, ink, white, 1);
        lid(x, 44, mark);
      }
    }
    if (!ready && CoffeeRush.donutAvailable(t)) marker(X(0), Y(2), '←');
  }
  const people = CoffeeRush.crowd(t);
  function crowd() {
    people.sort((a, b) => a.y - b.y);
    for (const p of people) {
      const x = X(p.x), y = Y(p.y);
      if (p.kind === 'bag') {
        panel(x - 4, y - 21, 10, 15, '#775b7d');
        panel(x - 8, y - 15, 18, 16, '#735194');
        box(x - 4, y - 13, 2, 10, '#bc8cbb');
      } else {
        const id = ['case', 'chris', 'bike', 'donut', 'rival', 'batch', 'commuter', 'rider', 'twin'].indexOf(p.kind);
        person(x, y, p.kind, id, true, ['bike', 'donut', 'commuter', 'rider'].includes(p.kind) ? -1 : 1);
        if (p.kind === 'twin' && brew >= 4) cup(x + 13, y - 7);
        if (p.kind === 'chris') {
          if (brew < 1) {
            panel(x - 10, y - 53, 20, 21, white, ink, 1);
            cup(x, y - 34, true);
          } else if (brew >= 2) cup(x + 13, y - 7, true);
        }
        if (p.kind === 'bike' && brew < 0.5) text('←', x, y - 40, 1.7, 19, ink);
        if (p.kind === 'rival' && !t.donut) donut(x + 12, y - 7);
        if (p.kind === 'donut' && !t.donut) donut(x, y - 39);
        if (p.kind === 'batch') cup(x + 13, y - 7);
      }
    }
  }
  function paintAside() {
    if (!(t.age < t.until) || s.remaining <= 2 || unloading || t.switched && !paid || t.mark && !t.cup) return;
    const speaker = people.find(p => p.kind === (t.speaker === 'bag' ? 'case' : t.speaker));
    const waiting = t.speaker === 'line' && t.line >= 0;
    if (!speaker && !waiting) return;
    const x = waiting ? X(t.x) + (t.line ? -60 : 60) : X(speaker.x);
    const y = waiting ? Y(t.y) - 9 : Y(speaker.y) + 15;
    const span = t.aside.length * 6 + 12;
    if (x - span / 2 < 3 || x + span / 2 > 438 || y < 80 || y > 174 ||
        (Math.abs(X(t.x) - x) < span / 2 + 15 && y > Y(t.y) - 50 && y < Y(t.y) + 12) ||
        (y < 146 && (x + span / 2 > 385 || x - span / 2 < 52))) return;
    balloon(t.aside, x, y, cream, 1);
    if (waiting) {
      const side = t.line ? 1 : -1;
      line(x + side * (span / 2 - 4), y, X(t.x) - side * 16, y - 8, cream, 2);
    }
  }

  ui.save();
  ui.translate(center - 221 * scale, top);
  ui.scale(scale, scale);
  cafe();
  if (paid) {
    pickups();
    if (t.rope) exits();
    crowd();
  }
  else queues();
  if (t.seatRow) platform();
  const f = t.result ? 0 : Math.max(0, 1 - (t.age - (t.moved ?? -1)) / 0.11);
  const x = X(t.x + ((t.fromX ?? t.x) - t.x) * f);
  const y = Y(t.y + ((t.fromY ?? t.y) - t.y) * f);
  if (t.result && s.hits) line(x - 9, y - 9, 415, 105, '#315290', 3);
  person(x, y, 'you', 0, f > 0, t.direction === 0 ? -1 : 1);
  paintAside();
  ui.restore();

  const w = Math.min(width - 56, 435), left = (width - 50 - w) / 2;
  const action = verb ? (input.touch ? 'TAP ' : 'SPACE ') + verb : '';
  let title = 'PICK A LINE', hint = 'MOVE TO THE FOOTPRINTS';
  if (cue) {
    title = cue.action;
    hint = cue.goal;
  } else if (intro && input.swipes) hint = 'SWIPE TO STEP / HOLD TO WALK / TAP ORDER AND GRAB';
  else if (intro) hint = 'MOVE WITH ARROWS / ' + (input.touch ? 'TAP' : 'SPACE') + ' TO ORDER AND GRAB / CATCH THE 504';
  else if (t.result) {
    title = t.result;
    const extra = t.donut && !t.seatWon ? '+100 DONUT! / ' : '';
    hint = t.cup && s.hits ? extra + 'STREAK X' + s.streak : rush ? 'LOST A LIFE' : 'MISSED THE 504';
  } else if (t.cup) {
    title = 'GET OUT!';
    hint = t.x === 12 ? (t.y === 0 ? '↓ STEP INTO THE DOORS' : '↑ STEP INTO THE DOORS') : 'RUN TO THE STREETCAR →';
    if (t.x < 12) {
      const route = seat ? t.seatRow : unloading ? 4 - t.riderRow : 0;
      if (seat && t.ticket) hint = RushLines.ticket;
      else if (route) {
        hint = (route === 1 ? RushLines.top : RushLines.bottom) + (seat ? ' / +200 →' : ' →');
      } else if (t.seatRow) hint = RushLines.board;
    }
  } else if (paid) {
    title = ready ? 'DOUBLE DOUBLE READY!' : 'BREWING ' + (3 - brew).toFixed(1) + 'S';
    hint = ready ? (verb === 'GRAB' && t.x === t.pickup ? action + ' COFFEE' : 'GRAB THE STRIPED CUP') :
      verb === 'DONUT' ? action : 'WATCH FOR ' + playerName + (CoffeeRush.donutAvailable(t) ? ' / LAST DONUT +100' : '');
    if (t.mark && verb !== 'DONUT') {
      if (ready) title = RushLines.double;
      hint = (verb === 'GRAB' && ready ? action : RushLines.match) + ' / ' + t.mark;
    }
  } else if (t.switched && t.age < 6 && !verb) {
    title = RushLines.office;
    hint = RushLines.switch;
  } else if (t.line >= 0) {
    title = verb ? 'YOUR TURN!' : 'IN LINE';
    hint = verb ? action + ' $2' : 'WAIT OR STEP SIDEWAYS TO SWITCH';
  }
  text(rush ? 'RUSH ' + rush.visit : (s.stage + 1) + '/' + s.playlist.length, left + w * 0.105, 9, 1.25, w * 0.2, mint);
  text(rush ? rush.lives + (rush.lives === 1 ? ' LIFE' : ' LIVES') : 'RUSH', left + w * 0.105, 21, 1.25, w * 0.2);
  const tx = left + w * 0.52;
  if (paid && !t.result) {
    const px = tx - w * 0.26;
    panel(px - 7, 3, 15, 22, cherry, white, 1.5);
    const matching = t.mark && !t.cup;
    if (matching) {
      const wrong = t.notice === RushLines.wrong && t.age < t.noticeUntil;
      panel(px - 9, 3, 19, 22, ink, wrong ? gold : white, wrong ? 2 + pulse : 1);
      lid(px, 14, t.mark);
    } else cup(px, 20);
    text(matching ? playerName + ' / ' + t.mark : playerName, tx + 6, 7, 1.16, w * 0.44, mint);
    text(title, tx + 6, 19, 1.43, w * 0.48);
  } else text(narrow && cue ? 'PICK A LINE' : title, tx, 14, 1.92, w * 0.58, gold);
  text(streetcar, left + w * 0.91, 14, 1.85, w * 0.17, s.remaining <= 3 ? '#ff977b' : white);
  box(0, 28, width, 2, '#73435a');
  box(0, 28, width * s.remaining / t.duration, 2, mint);
  cornerButtons();
  const mid = narrow ? top + roomHeight * scale + 25 : height - pad - 15;
  if (narrow) {
    text('COFFEE RUSH', center, top - 48, 2.4, width - 22, gold);
    text(cue ? cue.action : 'GET YOUR COFFEE ONTO THE 504', center, top - 24, cue ? 1.6 : 1.28, width - 16);
    if (intro && !cue) {
      hint = 'MOVE TO THE FOOTPRINTS';
      text(input.touch ? 'TAP ORDER OR GRAB' : 'SPACE TO ORDER OR GRAB', center, mid + 20, 1.28, width - 16, mint);
    }
  }
  if (!input.touch && !intro) {
    text('STREAK X' + s.streak + '   /   ' + s.score + ' PTS   /   ' + Wallet.money(s.wallet.cash),
      center, height - 21, 1.18, width - 16, mint);
  }
  if (!intro && t.age < t.noticeUntil && !t.result) hint = t.notice.replace('{NAME}', playerName);
  text(hint, center, mid, 1.58, width - 10, white);
  if (input.touch && !intro && !t.result) {
    if (input.swipes) {
      if (verb) touchPads([['Space', verb]]);
      return;
    }
    const pads = CoffeeRush.directions.map((key, i) => [key, ['←', '→', 'UP', 'DOWN'][i]]);
    pads.push([verb ? 'Space' : null, verb]);
    touchPads(pads);
  }
}
