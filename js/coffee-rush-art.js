'use strict';

// The café uses one tile map at every window size. Draw labels on the same
// layer as the sprites so the feet, pickup spots and touch cues stay aligned.
function drawRushHud(g, game, input, view, cornerButtons, touchPads) {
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
  const scale = Math.min(width / 442, (height - pad - 62) / 182);
  const top = 31 + (height - pad - 62 - 182 * scale) / 2;
  const narrow = top > 84;
  const X = x => 41 + x * 30, Y = y => 90 + y * 16.5;
  const pulse = Math.round(Math.sin(t.age * 9));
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
    const wave = staff && paid && !t.cup &&
      (ready ? index === Number(t.pickup === 7) : brew >= 1 && index !== Number(t.pickup === 7));
    const hand = wave ? -27 + pulse * 2 : -9 + stride;
    line(4, -13, 10, hand, ink, 5);
    line(5, -12, 11, hand + 1, coat, 3);
    box(11, hand, 4, 4, skin);
    if (hero) {
      box(-6, -15, 14, 3, gold);
      if (t.cup) cup(13, -8);
      if (t.donut) donut(-10, -10);
      for (let j = 0; j < 7; j++) {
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
    if (t.cup) {
      text('→', 400 + pulse, 122, 2.6, 25, mint);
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
      text(n ? q.cue : 'NEXT!', x, 19, 1.16, 94, n ? white : mint);
      for (let j = 0; j < q.seconds; j++)
        box(x - 45 + j * 90 / q.seconds, 26, 90 / q.seconds - 2, 2, j < left ? gold : '#715164');
      if (t.line !== i) marker(x, Y(n), '');
      for (let j = 0; j < n; j++) {
        const y = Y(j);
        const order = q.drinks[q.drinks.length - n + j];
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
      const active = own && ready && !t.cup;
      panel(x - 21, 47, 42, 17, active ? mint : '#714055', ink, 1.5);
      if (active || (!own && brew >= 1 && brew < 2)) cup(x, 55, !own);
      if (active) {
        for (let k = 0; k < 5; k++) line(x - 18 + k * 8, 60, x - 15 + k * 8, 57, ink, 1);
        marker(x, Y(1), '↑');
        balloon(playerName + '!', x, 24 + pulse, white, 1.43);
      } else if (!own && brew >= 1 && brew < 2) balloon('CHRIS!', x, 24, cream);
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
        const id = ['case', 'chris', 'bike', 'donut', 'rival', 'batch', 'commuter'].indexOf(p.kind);
        person(x, y, p.kind, id, true, ['bike', 'donut', 'commuter'].includes(p.kind) ? -1 : 1);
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
    if (!(t.age < t.until) || s.remaining <= 2) return;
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
  if (paid) { pickups(); crowd(); }
  else queues();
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
  if (intro && input.swipes) hint = 'SWIPE TO STEP / HOLD TO WALK / TAP ORDER AND GRAB';
  else if (intro) hint = 'MOVE WITH ARROWS / ' + (input.touch ? 'TAP' : 'SPACE') + ' TO ORDER AND GRAB / CATCH THE 504';
  else if (t.result) {
    title = t.result;
    hint = t.cup && s.hits ? (t.donut ? '+100 DONUT! / ' : '') + 'STREAK X' + s.streak : rush ? 'LOST A LIFE' : 'MISSED THE 504';
  } else if (t.cup) {
    title = 'GET OUT!';
    hint = t.x === 12 ? (t.y === 0 ? '↓ STEP INTO THE DOORS' : '↑ STEP INTO THE DOORS') : 'RUN TO THE STREETCAR →';
  } else if (paid) {
    title = ready ? 'DOUBLE DOUBLE READY!' : 'BREWING ' + (3 - brew).toFixed(1) + 'S';
    hint = ready ? (verb === 'GRAB' && t.x === t.pickup ? action + ' COFFEE' : 'GRAB THE STRIPED CUP') :
      verb === 'DONUT' ? action : 'WATCH FOR ' + playerName + (CoffeeRush.donutAvailable(t) ? ' / LAST DONUT +100' : '');
  } else if (t.line >= 0) {
    title = verb ? 'YOUR TURN!' : 'IN LINE';
    hint = verb ? action + ' $2' : 'WAIT OR STEP SIDEWAYS TO SWITCH';
  }
  text(rush ? 'RUSH ' + rush.visit : '3/3', left + w * 0.105, 9, 1.25, w * 0.2, mint);
  text(rush ? rush.lives + (rush.lives === 1 ? ' LIFE' : ' LIVES') : 'RUSH', left + w * 0.105, 21, 1.25, w * 0.2);
  const tx = left + w * 0.52;
  if (paid && !t.result) {
    const px = tx - w * 0.26;
    panel(px - 7, 3, 15, 22, cherry, white, 1.5);
    cup(px, 20);
    text(playerName, tx + 6, 7, 1.16, w * 0.44, mint);
    text(title, tx + 6, 19, 1.43, w * 0.48);
  } else text(title, tx, 14, 1.92, w * 0.58, gold);
  text(streetcar, left + w * 0.91, 14, 1.85, w * 0.17, s.remaining <= 3 ? '#ff977b' : white);
  box(0, 28, width, 2, '#73435a');
  box(0, 28, width * s.remaining / t.duration, 2, mint);
  cornerButtons();
  const mid = narrow ? top + 182 * scale + 25 : height - pad - 15;
  if (narrow) {
    text('COFFEE RUSH', center, top - 48, 2.4, width - 22, gold);
    text('GET YOUR COFFEE ONTO THE 504', center, top - 24, 1.28, width - 16);
    if (intro) {
      hint = 'MOVE TO THE FOOTPRINTS';
      text(input.touch ? 'TAP ORDER OR GRAB' : 'SPACE TO ORDER OR GRAB', center, mid + 20, 1.28, width - 16, mint);
    }
  }
  if (!input.touch && !intro) {
    text('STREAK X' + s.streak + '   /   ' + s.score + ' PTS   /   ' + Wallet.money(s.wallet.cash),
      center, height - 21, 1.18, width - 16, mint);
  }
  if (!intro && t.age < t.noticeUntil && !t.result) hint = t.notice;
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
