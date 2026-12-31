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
  const verb = CoffeeRush.action(t), ride = t.ride && !t.result;
  const streetcar = (ride ? KingStreet.seconds - t.ride.time : s.remaining).toFixed(1) + 'S';
  const red = '#ed3945', plum = '#48213e', cherry = '#951f40', cream = '#ffe4ad';
  const pad = intro || !input.touch ? Math.max(34, view.target + 8) : view.padHeight + 6;
  const roomHeight = t.street ? 266 : 182;
  const space = height - pad - (t.street ? 54 : 62);
  const scale = Math.min(width / 442, space / roomHeight);
  const top = 31 + (space - roomHeight * scale) / 2;
  const narrow = top > 84;
  const X = x => 41 + x * 30;
  const Y = y => {
    if (!t.street) return 90 + y * 16.5;
    if (y <= 5) return 90 + y * 12;
    if (y <= 8) return 150 + (y - 5) * 19;
    return 207 + (y - 8) * 49;
  };
  const steady = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pulse = steady ? 0 : Math.round(Math.sin(t.age * 9));
  const car = t.street && KingStreet.stop(t);
  const rail = t.rail;
  const cups = rail && !t.cup ? CoffeeLine.visible(t) : [];
  const target = cups.find(c => c.mark === t.mark);
  const linedUp = target && t.x === target.slot && t.y <= 1;
  function text(str, x, y, max, span, color = white) {
    const size = Math.min(max, span / (str.length * 6));
    letters(str, x, y - 3.5 * size, size, color, 0, size * 0.13);
  }
  // On short landscape screens the floor compresses vertically. Keep the
  // seven pixel rows of each sign legible without widening the sign.
  function signText(str, x, y, max, span, color = white) {
    const size = Math.min(max, span / (str.length * 6));
    if (size * scale >= 1) return text(str, x, y, max, span, color);
    ui.save();
    ui.translate(x, y);
    ui.scale(1, Math.min(1.8, 1 / scale) / size);
    letters(str, 0, -3.5 * size, size, color);
    ui.restore();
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
    if (mark === 'TRIANGLE') {
      for (let i = 0; i < 13; i++) box(x - i / 2, y - 6 + i, i + 1, 1, mint);
    } else if (mark === 'RING') {
      oval(x, y, 7, 7, white);
      oval(x, y, 4, 4, ink);
    } else {
      for (const [i, span] of [1, 2, 2, 3, 8, 7, 6, 5, 4, 5, 5, 6, 6].entries()) {
        box(x - span, y - 6 + i, span * 2, 1, gold);
        if (i > 9) box(x - i + 9, y - 6 + i, 2 * (i - 9), 1, ink);
      }
    }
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
    ui.scale(face * (t.street ? 0.83 : 1), 1);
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
    if (kind === 'toque') {
      panel(-10, -33, 20, 10, cherry, ink, 1.5);
      panel(-11, -29, 22, 6, red, ink, 1);
      box(-8, -27, 16, 1, white);
      oval(0, -35, 4, 4, ink);
      oval(0, -35, 3, 3, white);
    }
    const wave = staff && (t.race ? !paid && CoffeeLine.pot(t, index) === 'LAST SPOT' :
      paid && !t.cup && (ready ? index === Number(t.pickup === 7) :
        brew >= 1 && index !== Number(t.pickup === 7)));
    const hand = wave ? -27 + pulse * 2 : -9 + stride;
    line(4, -13, 10, hand, ink, 5);
    line(5, -12, 11, hand + 1, coat, 3);
    box(11, hand, 4, 4, skin);
    if (hero) {
      box(-6, -15, 14, 3, gold);
      if (t.cup) cup(13, -8);
      if (ride && Math.abs(t.ride.tilt) > t.rules.balance) {
        line(16, -30, 18, -34, white, 1.5);
        line(19, -28, 23, -30, white, 1.5);
      }
      if (t.cup && t.street?.pair) cup(-14, -8);
      else if (t.donut) donut(-10, -10);
      if (t.age - t.spilled < 0.55 || (ride && t.ride.good === false && t.ride.time % 1 < 0.45)) {
        for (let i = 0; i < 3; i++) oval(16 + i * 3, -23 - i % 2 * 4, 1, 1, '#732a19');
      }
      // The hero's pointer would cover the lid while standing at the counter.
      if (!ride && (!t.mark || t.cup || t.y > 1)) {
        for (let j = 0; j < 8; j++) box(j - 8, -44 + j + pulse, 17 - 2 * j, 1, ink);
        for (let j = 0; j < 5; j++) box(j - 5, -43 + j + pulse, 11 - 2 * j, 1, gold);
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
        box(Math.max(0, X(x) - 15), Y(y) - 9, x === -1 || x === 13 ? 26 : 30, t.street ? 12 : 16.5, (x + y) % 2 ? '#edb77e' : '#ffdda2');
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
    if (!t.street) legacyExit();
    panel(1, 49, 48, 60, '#a85c56');
    panel(4, 54, 42, 32, '#6c4655', cream, 2);
    for (const x of [12, 26, 39]) oval(x, 80, 5, 3, '#f4ab48');
    if (CoffeeRush.donutAvailable(t)) {
      donut(24, 66 + pulse);
      text('+100', 25, 96, 1.3, 40, gold);
    } else text('GONE', 25, 96, 1, 40);
  }
  function legacyExit() {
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
  function race() {
    for (const i of [0, 1]) {
      const x = X(CoffeeRush.tills[i]), y = CoffeeLine.row(t, i);
      const rival = t.race.rivals.find(r => r.line === i);
      const left = rival ? Math.max(0, rival.at - t.age) : 0;
      const pot = CoffeeLine.pot(t, i);
      const label = pot + (left ? ' ' + left.toFixed(1) + 'S' : '');
      panel(x - 54, 10, 108, 20, ink, plum, 1);
      signText(label, x, 19, 1.28, 101, pot === 'NEXT POT' ? '#ff9980' : left ? gold : mint);
      if (left) box(x - 50, 26, 100 * left / rival.at, 2, gold);
      if (y) {
        const sign = i ? 1 : -1;
        for (let j = 0; j < 2; j++) person(x, Y(j), 'queue', j + 2, false, sign);
        const tray = x + sign * 39;
        panel(tray - 22, 59, 44, 29, ink, cream, 1);
        text('HOT', tray, 67, 1.3, 35, white);
        for (let j = -1; j <= 1; j++) {
          oval(tray + j * 12, 79, 4, 4, gold);
          if (j === 1 && left) oval(tray + j * 12, 79, 2, 2, ink);
        }
      }
      if (t.line !== i) {
        if (left && t.rules.crowd === 'sparse') panel(x - 17, Y(y) - 12, 34, 21, gold);
        marker(x, Y(y), '');
      }
    }
    panel(180, 27, 82, 27, ink, cream, 1.5);
    lid(194, 40, t.mark);
    text('HOT', 231, 40, 1.7, 45, cream);
  }
  function counter() {
    if (t.cup) return;
    const dir = rail.dir > 0 ? '→' : '←';
    const locked = t.age < rail.locked;
    panel(167, 30, 108, 29, '#573448', ink, 2);
    for (const col of [5, 6, 7]) {
      const x = X(col), selected = t.x === col && t.y <= 1;
      panel(x - 15, 33, 30, 23, selected ? mint : '#795068', ink, 1);
      text(dir, x, 44, 1.7, 20, selected ? ink : white);
      if (!selected) marker(x, Y(1), String(col - 4));
    }
    for (const c of cups) {
      const x = X(steady ? c.slot : c.x);
      panel(x - 10, 36, 20, 21, red, ink, 1.5);
      panel(x - 11, 33, 22, 5, white, ink, 1);
      panel(x - 9, 38, 18, 17, ink, ink, 1);
      lid(x, 46, c.mark);
    }
    const call = rail.lift ? 'LIFTING...' : locked ? 'WAIT!' : target?.end ? 'GRAB ' + (target.slot - 4) :
      linedUp ? 'CATCH!' : dir + ' PICKUP ' + dir;
    panel(174, 11, 94, 18, ink, plum, 1);
    signText(call, 221, 20, 1.4, 86, linedUp ? mint : gold);
    if (CoffeeRush.donutAvailable(t)) marker(X(0), Y(2), '←');
  }
  function regulars() {
    for (const rival of t.race.rivals) {
      const pos = CoffeeLine.regular(t, rival, car);
      if (!pos) continue;
      const x = X(pos.x), y = Y(pos.y);
      const face = pos.carrying ? Math.sign(pos.door - 6) : rival.line ? -1 : 1;
      if (!paid && t.age < rival.at) {
        const dest = X(CoffeeRush.tills[rival.line]), row = Y(CoffeeLine.row(t, rival.line));
        for (let i = 1; i <= 4; i++) {
          oval(x + (dest - x) * i / 5, y + (row - y) * i / 5, 2, 1.5, cherry);
        }
      }
      person(x, y, 'toque', rival.line + 2, !pos.boarding, face);
      if (pos.carrying) cup(x + face * 11, y - 9);
    }
  }
  function pickups() {
    for (const col of CoffeeRush.mats) {
      const x = X(col), own = col === t.pickup;
      const active = own && ready && !t.cup;
      const chris = !t.mark && !own && brew >= 1 && brew < 2;
      panel(x - 21, 47, 42, 17, active ? mint : '#714055', ink, 1.5);
      if (active || chris) cup(x, 55, chris);
      if (active) {
        for (let k = 0; k < 5; k++) line(x - 18 + k * 8, 60, x - 15 + k * 8, 57, ink, 1);
        marker(x, Y(1), '↑');
        balloon(playerName + '!', x, 24 + pulse, white, 1.43);
      } else if (chris) balloon('CHRIS!', x, 24, cream);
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
    if (!(t.age < t.until) || s.remaining <= 2 || car?.unloading || t.mark && !t.cup) return;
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

  const sx = t.street ? Math.min(width / 442, scale * (input.mobile ? 1.65 : 1.5)) : scale;
  ui.save();
  ui.translate(center - 221 * sx, top);
  ui.scale(sx, scale);
  ui.clipRect(0, 0, 442, roomHeight);
  if (ride) drawKingRide(g, t, { text, person, steady });
  else {
    cafe();
    if (car) drawKingStreet(g, t, car, { X, Y, text: signText, steady });
    if (t.race) {
      if (paid) counter();
      else race();
      regulars();
    } else if (paid) pickups();
    else queues();
    if (paid) crowd();
    const stepTime = t.strides ? 0.09 : 0.11;
    const f = t.result || steady ? 0 : Math.max(0, 1 - (t.age - (t.moved ?? -1)) / stepTime);
    const x = X(t.x + ((t.fromX ?? t.x) - t.x) * f);
    const y = Y(t.y + ((t.fromY ?? t.y) - t.y) * f);
    person(x, y, 'you', 0, f > 0, t.direction === 0 ? -1 : 1);
    if (!t.result && t.cup && CoffeeRush.risky(t)) {
      const ax = Math.max(10, Math.min(432, x + [-24, 24, 0, 0][t.heading]));
      const ay = y + [-12, -12, -49, 10][t.heading];
      panel(ax - 9, ay - 8, 18, 16, gold, ink, 1);
      text(['←', '→', '↑', '↓'][t.heading], ax, ay, 1.7, 15, ink);
    }
    paintAside();
  }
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
    const extra = t.bonus ? '+' + t.bonus + ' BONUS / ' : '';
    hint = s.hits ? extra + 'STREAK X' + s.streak : rush ? 'LOST A LIFE' : 'MISSED THE 504';
    if (rush && t.street?.finale) {
      hint += ' / FIVE ' + rush.blockScore + ' / BEST ' + rush.bestFive;
    }
  } else if (ride) {
    title = ['ACCELERATE!', 'TURN!', 'BRAKE!', 'HARD STOP!'][t.ride.checks];
    hint = '←  ' + RushLines.steady + '  →   +' + t.ride.points;
  } else if (t.cup) {
    title = t.street?.pair ? 'DOUBLE ORDER' : 'CATCH THE 504!';
    hint = 'RUN TO THE STREETCAR →';
    if (car) {
      title = CoffeeRush.risky(t) ? 'RELEASE TO TURN' :
        (t.street.pair ? 'X2 / ' : '') + 'HOLD ' + (input.touch ? 'SPRINT' : 'SPACE TO RUN');
      hint = RushLines.board;
      if (car.short) hint = RushLines.short;
      else if (car.warning) hint = car.first ? 'LAST CALL! NEXT 504 BEHIND' :
        'CLOSING SOON / ' + (t.street.side === 3 ? 'USE RIGHT →' : '← USE LEFT');
      else if (car.blocked) {
        const side = car.blocked === KingStreet.doors[0] ? 'RIGHT →' : '← LEFT';
        hint = (car.unloading ? 'LET THEM OFF' : car.closing ? 'LAST CALL!' : 'PACKED!') + ' / ' + side;
      } else if (t.street.event === 'van' && t.y <= KingStreet.shop) hint = RushLines.van;
      else if (!car.open) hint = '↓ HEAD FOR THE SIDEWALK';
      else if (KingStreet.doors.some(col => KingStreet.occupied(t, car, col))) hint = 'WAIT FOR THE TOQUE OR SWITCH';
    }
  } else if (rail) {
    const wait = rail.cups[0].start - t.age;
    title = rail.lift ? 'LIFTING CUP...' : t.age < rail.locked ? 'HANDS FULL!' :
      target?.end ? 'GRAB AT ' + (target.slot - 4) : linedUp ? 'CATCH NOW!' :
      wait > 0 ? rail.choice + ' ' + wait.toFixed(1) + 'S' : 'MATCH YOUR LID';
    hint = verb === 'DONUT' ? action : rail.lift ? 'HOLD STEADY' : t.age < rail.locked ? 'WAIT FOR YOUR NEXT GRAB' :
      linedUp ? action + ' / ' + t.mark : 'MOVE UNDER YOUR ' + t.mark + ' / ' + (input.touch ? 'TAP' : 'SPACE');
  } else if (t.race) {
    title = verb ? CoffeeLine.pot(t, t.line) : 'BEAT THE RED TOQUE';
    const lost = CoffeeLine.pot(t, t.race.batch) === 'NEXT POT';
    hint = verb ? action + ' $2' : t.race.rivals.length > 1 ? 'BEAT A TOQUE TO THE FOOTPRINTS' :
      lost ? 'BATCH FULL / FRESH POT IS FASTER' : 'LAST SPOT IS FASTEST / FRESH POT IS SAFE';
  } else if (paid) {
    title = ready ? 'DOUBLE DOUBLE READY!' : 'BREWING ' + (3 - brew).toFixed(1) + 'S';
    hint = ready ? (verb === 'GRAB' && t.x === t.pickup ? action + ' COFFEE' : 'GRAB THE STRIPED CUP') :
      verb === 'DONUT' ? action : 'WATCH FOR ' + playerName + (CoffeeRush.donutAvailable(t) ? ' / LAST DONUT +100' : '');
  } else if (t.line >= 0) {
    title = verb ? 'YOUR TURN!' : 'IN LINE';
    hint = verb ? action + ' $2' : 'WAIT OR STEP SIDEWAYS TO SWITCH';
  }
  text(rush ? 'RUSH ' + rush.visit : (s.stage + 1) + '/' + s.playlist.length, left + w * 0.105, 9, 1.25, w * 0.2, mint);
  text(rush ? rush.lives + (rush.lives === 1 ? ' LIFE' : ' LIVES') : 'RUSH', left + w * 0.105, 21, 1.25, w * 0.2);
  const tx = left + w * 0.52;
  if (paid && !t.result && !ride) {
    const px = tx - w * 0.26;
    panel(px - 7, 3, 15, 22, cherry, white, 1.5);
    const matching = t.mark && !t.cup;
    if (matching) {
      const wrong = t.age < rail.locked;
      panel(px - 9, 3, 19, 22, ink, wrong ? gold : white, wrong ? 2 + pulse : 1);
      lid(px, 14, t.mark);
    } else cup(px, 20);
    text(matching ? playerName + ' / ' + t.mark : playerName, tx + 6, 7, 1.16, w * 0.44, mint);
    text(title, tx + 6, 19, 1.43, w * 0.48);
  } else text(narrow && cue ? 'PICK A LINE' : title, tx, 14, 1.92, w * 0.58, gold);
  text(streetcar, left + w * 0.91, 14, 1.85, w * 0.17, s.remaining <= 3 ? '#ff977b' : white);
  box(0, 28, width, 2, '#73435a');
  const fraction = ride ? 1 - t.ride.time / KingStreet.seconds : s.remaining / t.duration;
  box(0, 28, width * fraction, 2, mint);
  cornerButtons();
  const mid = narrow ? top + roomHeight * scale + 25 : height - pad - (t.street ? 10 : 15);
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
  if (!intro && !ride && t.age < t.noticeUntil && !t.result) hint = t.notice.replace('{NAME}', playerName);
  if (t.street && t.cup && !t.result && !ride) {
    const fill = t.street.fill;
    cup(width - 53, mid + 6);
    for (let i = 0; i < 3; i++) panel(width - 44 + 13 * i, mid - 6, 12, 12,
      i < fill ? mint : ink, i < fill ? ink : red, 1);
    text(hint, center - 28, mid, 1.58, width - 74, white);
  } else text(hint, center, mid, 1.58, width - 10, white);
  if (input.touch && !intro && !t.result) {
    if (ride) return touchPads([['ArrowLeft', '←'], ['ArrowRight', '→']]);
    if (input.swipes) {
      if (verb) touchPads([['Space', verb]]);
      return;
    }
    const pads = CoffeeRush.directions.map((key, i) => [key, ['←', '→', 'UP', 'DOWN'][i]]);
    pads.push([verb ? 'Space' : null, verb]);
    touchPads(pads);
  }
}
