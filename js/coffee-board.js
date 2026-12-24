'use strict';

function drawCoffeeBoard(g, s) {
  const { ui, box, oval, panel, line, letters } = g;
  const { white, ink, mint, gold, red } = g.palette;
  const t = s.task,
    c = t.card,
    p = CoffeeShop.progress(t),
    kind = c.kind;
  const paper = '#ffedc4',
    plum = '#433058',
    blue = '#79d6e8',
    coffee = '#a45230';
  const txt = (str, x, y, size = 1.18, color = ink, w = 146) => {
    const k = Math.min(size, w / (6 * String(str).length));
    letters(str, x, y, k, color, 0, 0.13 * k);
  };
  const money = Wallet.money;
  const arrow = (key, x, y, active = false, r = 10) => {
    panel(x - r, y - r, 2 * r, 2 * r, active ? mint : gold, ink, 1);
    ui.save();
    ui.translate(x, y);
    ui.rotate([-0.5, 0, 0.5, 1][CoffeeDeck.directions.indexOf(key)] * Math.PI);
    for (let i = 0; i < 6; i++) {
      box(-i, -6 + i, i * 2 + 1, 1.2, ink);
    }
    box(-2, 0, 5, 6, ink);
    ui.restore();
  };
  function cup(x, y, size = 1, label = 'HOT') {
    ui.save();
    ui.translate(x, y);
    ui.scale(size, size);
    panel(-10, -23, 20, 24, label === 'ICED' ? blue : label === 'DECAF' ? plum : red, ink, 1.5);
    panel(-12, -25, 24, 5, white, ink, 1);
    box(-8, -14, 16, 7, white);
    if (label === 'ICED' || c.food === 'HOT ICED COFFEE') {
      for (let i = 0; i < 3; i++) {
        box(-7 + i * 5, -19 + (i % 2) * 7, 4, 4, '#c3f8ff');
      }
    }
    if (label !== 'ICED') {
      for (let i = 0; i < 2; i++) {
        line(-4 + i * 7, -27, -5 + i * 7 + Math.sin(t.age * 8 + i) * 2, -32, coffee);
      }
    }
    ui.restore();
  }
  function donut(x, y, r) {
    oval(x, y, r, r, coffee);
    oval(x, y - 1, r - 1, r - 2, '#f6928d');
    oval(x, y, r * 0.34, r * 0.34, paper);
    for (let i = 0; i < 6; i++) {
      box(x + Math.cos(i) * r * 0.64, y + Math.sin(i) * r * 0.6, 2, 1, gold);
    }
  }
  function snack(x, y) {
    if (c.food.includes('HOLES')) {
      for (let i = 0; i < (c.food.startsWith('47') ? 47 : 10); i++) {
        oval(
          x + ((i % 9) - 4) * 5 + Math.sin(i) * 2,
          y - 10 - Math.floor(i / 9) * 3,
          3,
          3,
          i % 2 ? coffee : '#e09b55',
        );
      }
      panel(x - 25, y - 11, 50, 12, red);
      txt(c.food.split(' ')[0], x, y - 9, 1, white);
    } else if (/BAGEL|MUFFIN|BREAKFAST|HASH/.test(c.food)) {
      donut(x, y - 13, 13);
    } else {
      cup(x, y, 1.1, c.food === 'ICED COFFEE' ? 'ICED' : 'HOT');
    }
  }
  function meter(value, goal, radius, y = 8) {
    const x = (n) => -64 + Math.max(0, Math.min(1, n)) * 128;
    panel(-67, y, 134, 15, plum);
    const a = x(goal - radius),
      b = x(goal + radius);
    box(a, y + 2, b - a, 11, mint);
    for (let j = a; j < b - 4; j += 5) {
      line(j, y + 12, j + 4, y + 2, '#258779');
    }
    box(x(goal) - 1, y - 2, 2, 19, ink);
    const u = x(value);
    panel(u - 3, y - 4, 6, 23, gold, ink, 1);
    for (let i = 0; i < 5; i++) {
      box(u - 5 + i, y - 10 + i, 10 - i * 2, 1, ink);
    }
  }
  function paw(x, y) {
    oval(x, y, 10, 8, ink);
    for (let i = -1; i <= 1; i++) {
      oval(x + i * 6, y - 6, 4, 5, plum);
    }
    oval(x, y + 1, 5, 4, '#de9476');
  }
  function icon(index, x, y) {
    if (kind === 'heist') {
      oval(x - 9, y - 9, 5, 5, ink);
      oval(x + 9, y - 9, 5, 5, ink);
      oval(x, y, 14, 12, '#bd8766');
      oval(x, y - 1, 13, 6, ink);
      box(x - 7, y - 3, 3, 4, white);
      box(x + 5, y - 3, 3, 4, white);
    } else {
      cup(x, y + 11, 0.93);
    }
    if (t.watch > 1.6 || t.outcome !== null) {
      if (index === c.index) {
        if (kind === 'heist') {
          panel(x - 10, y + 5, 20, 13, coffee);
          box(x + 3, y + 9, 6, 4, gold);
        } else {
          txt('*', x, y - 8, 1.2, white);
        }
        txt(kind === 'heist' ? 'WALLET' : 'STAR', x, y - 26, 1.03, ink);
        if (kind === 'swap') {
          for (let j = 0; j < 5; j++) {
            line(
              x + Math.sin(j * 1.257) * 6,
              y - Math.cos(j * 1.257) * 6,
              x + Math.sin((j + 2) * 1.257) * 6,
              y - Math.cos((j + 2) * 1.257) * 6,
              gold,
              1.6,
            );
          }
        }
      } else if (kind === 'heist') {
        if (index === (c.index + 1) % 3) {
          cup(x, y + 17, 0.55);
        } else {
          donut(x, y + 10, 6);
        }
      }
    }
  }
  const loc = (i) => (i - 1) * 49;
  const controls = CoffeeDeck.directions;
  const [left, , right] = controls;
  panel(-79, -48, 158, 96, ink, ink);
  panel(-76, -45, 152, 90, paper, t.outcome === null ? white : t.outcome ? mint : red, 2);
  if (s.phase === 'result') {
    // Use the order slip for the result so the employee stays in view.
    const outcome = t.perfect ? 'PERFECT!' : t.outcome ? 'SERVED!' : s.rush ? 'LIFE LOST!' : 'OOPS!';
    txt(outcome, 0, -23, 2);
    txt('+' + (t.points + s.results.at(-1).points) + ' PTS', 0, 3, 1.6, coffee);
    if (c.prize === 'GRAND PRIZE' && t.outcome) {
      box(-9, 27, 18, 7, red);
      box(-5, 24, 9, 4, red);
      for (const dx of [-6, 4]) box(dx, 32, 4, 4, ink);
    }
    return;
  }
  if (s.phase === 'ready') {
    txt(c.special ? 'SPECIAL EVENT' : c.variant || 'ORDER SLIP', 0, -36, 1.24, coffee);
    snack(0, 10);
    txt(c.kind === 'match' ? 'SURPRISE DRINK' : c.food, 0, 14, 1.12);
    txt(
      c.server === 'GREG'
        ? c.speech
        : c.kind === 'tip' && c.custom
          ? 'MAX ' + money(c.max)
          : 'COFFEE / $2.00',
      0,
      29,
      1.08,
      coffee,
    );
    return;
  }
  const u = CoffeeShop.marker(t),
    goal = CoffeeShop.target(t);
  switch (kind) {
    case 'order':
      txt(c.food, 0, -35);
      c.keys.forEach((key, i) => {
        const x = (i - (c.keys.length - 1) / 2) * 27;
        if (t.age > c.fade && i >= t.count && t.outcome === null) {
          panel(x - 12, -11, 24, 24, plum);
          txt('?', x, -5, 1.7, white);
        } else {
          arrow(key, x, 1, i < t.count, 12);
        }
      });
      if (t.count < c.keys.length) {
        box((t.count - (c.keys.length - 1) / 2) * 27 - 10, 16, 20, 3, ink);
      }
      txt(t.count + ' / ' + c.keys.length + '  ORDERED', 0, 28, 1.1);
      break;
    case 'tip':
      if (c.custom) {
        txt('MAX ' + money(c.max), 0, -36);
        txt(money(Math.round(u * c.max)), 0, -23, 1.92);
        meter(u, goal, c.radius);
      } else {
        txt('COFFEE  $2.00', 0, -39, 1);
        c.tips.slice(0, 3).forEach((n, i) => {
          const x = loc(i);
          txt(n + '%', x, -25, 1.56, ink, 43);
          txt(money(n * 2), x, -10, 1.18, coffee, 44);
          arrow(controls[i], x, 11, c.answer === controls[i] && t.outcome !== null);
        });
        if (c.tips.length === 4) {
          arrow(controls[3], -33, 33, false, 8);
          txt('NO TIP', 9, 29, 1.23);
        } else {
          txt('HE IS WATCHING.', 0, 30, 1.02);
        }
      }
      break;
    case 'match':
    case 'coins': {
      const coins = kind === 'coins';
      txt(coins ? 'MAKE ' + money(c.total) : 'SLIP / ' + c.food, 0, -38, 1.22);
      for (let i = 0; i < 3; i++) {
        const x = loc(i);
        if (coins) {
          oval(x, -10, 13, 13, ink);
          oval(x, -10, 12, 12, c.coins[i] === 100 ? gold : '#c2bcc7');
          if (c.coins[i] === 200) {
            oval(x, -10, 8, 8, gold);
          }
          txt(money(c.coins[i]), x, 5, 1.19);
        } else {
          cup(x, 1, 0.8, c.drinks[i]);
          txt(c.drinks[i], x, 5, 1.12);
        }
        arrow(controls[i], x, 27, t.coins.includes(i) || i === t.chosen);
      }
      break;
    }
    case 'upsell': {
      const i = Math.min(2, t.count);
      txt(['ADD 12 BAGELS?', 'A SIDE OF RENT?', 'ASK THE MANAGER?'][i], 0, -36);
      txt(i === 2 ? 'NO!' : 'NO', -22, -9, 2);
      arrow(c.keys[i], 22, -2, false, 15);
      txt(t.count + ' / 3 DECLINED', 0, 25);
      break;
    }
    case 'pay': {
      const x = Math.sin(55 * t.age) * t.count;
      panel(x - 55, -35, 110, 69, plum);
      txt('$2.00', x, -27, 1.73, white);
      for (let i = 0; i < 5; i++) {
        panel(x - 47 + i * 19, -7, 17, 17, i < t.count ? mint : '#8e7d92');
      }
      txt('TAP ' + t.count + '/5', x, 16, 1.3, gold);
      break;
    }
    case 'stir':
      oval(0, -7, 29, 22, ink);
      oval(0, -7, 26, 19, coffee);
      line(0, -7, t.last === right ? 22 : -22, -35, white, 4);
      for (let j = 0; j < 6; j++) {
        box(-44 + j * 15, 21, 12, 9, j < t.count ? '#008267' : plum);
      }
      arrow(left, -49, -4, t.last === right);
      arrow(right, 49, -4, t.last === left);
      break;
    case 'catch': {
      const x = t.tray * 60,
        second = t.caught > 0;
      const flight = second ? (p - 0.46) / 0.54 : p / 0.46;
      const landing = c.landings[Number(second)] * 60;
      txt(second ? '2/2' : '1/2', -56, -38, 1.05);
      oval(landing, 24, 10, 3, '#a37564');
      box(landing - 1, 18, 2, 8, ink);
      panel(x - c.half * 60, 27, c.half * 120, 7, mint, ink, 1);
      box(x - 1, 26, 2, 7, ink);
      cup(
        landing * (2 * flight - 1),
        -10 + flight * 36 - Math.sin(flight * Math.PI) * c.arc * 38,
        c.size / 23,
      );
      break;
    }
    case 'reverse': {
      const signal = CoffeeShop.reverseSignal(t);
      panel(-52, -40, 104, 20, signal === 'BACK!' ? mint : signal === 'STOP!' ? red : gold);
      txt(
        signal === 'BRAKE!' ? 'BRAKE! LET GO' : signal === 'BACK!' ? 'BACK! HOLD' : 'STOP! WAIT',
        0,
        -36,
        1.38,
      );

      const distance = Math.min(1, t.travel / c.distance);
      for (let i = 0; i < 2; i++) {
        const x = i ? 48 - p * 55 : -4 - distance * 44;
        panel(x - 18, -9, 36, 16, i ? blue : red);
        panel(x - 11, -17, 21, 11, plum);
        for (const a of [-10, 10]) {
          oval(x + a, 7, 4, 4, ink);
        }
      }
      txt(c.vehicle + ' ' + Math.floor(distance * c.distance) + '/' + c.distance + ' M', 0, 18);
      box(-61, 31, 122, 5, ink);
      box(-60, 32, 120 * distance, 3, '#008267');
      break;
    }
    case 'swap':
    case 'heist': {
      const elapsed = c.observe - t.watch;
      for (let i = 0; i < 3; i++) {
        let pos = i,
          y = 0;
        c.swaps.forEach(([a, b], j) => {
          const f = Math.max(0, Math.min(1, (elapsed - 0.8 - j * 0.8) / 0.8));
          if (pos === a || pos === b) {
            const dir = pos === a ? 1 : -1;
            y += Math.sin(f * Math.PI) * dir * 14;
            pos += dir * (b - a) * f;
          }
        });
        icon(i, loc(pos), y - 3);
        if (!t.watch) {
          arrow(controls[i], loc(i), 29, t.chosen === i);
        }
      }
      if (t.watch) {
        txt('WATCH!', 0, 31, 1.1);
      }
      break;
    }
    case 'donut':
      txt(t.watch ? 'WAIT...' : 'OPEN!', 0, -37, 1.55);
      for (let i = 0; i < 3; i++) {
        panel(loc(i) - 18, -17, 36, 29, plum);
        if (i === c.index && !t.watch) {
          donut(loc(i), -3, 10);
          paw(loc(i), -36 + 30 * p);
        } else {
          box(loc(i) - 16, -15, 32, 14, '#c5815e');
        }
        arrow(controls[i], loc(i), 26);
      }
      break;
    case 'office':
    case 'balance':
      ui.save();
      ui.translate(0, -7);
      ui.rotate(t.tilt * 0.41);
      if (c.food.includes('HOLES')) {
        snack(0, 1);
      } else {
        for (const x of [-33, -11, 11, 33]) {
          cup(x, 1, 0.73);
        }
      }
      if (c.variant) {
        panel(c.wind * 49, -15, 15, 16, plum);
        box(c.wind * 49 - 2, -14, 4, 14, gold);
      }
      panel(-60, 1, 120, 6, ink);
      ui.restore();
      meter(0.5 + t.tilt * 0.5, 0.5, 0.18, 12);
      txt(Math.round(100 * (1 - t.outside / Math.max(0.01, t.age))) + '% / NEED 80%', 0, 31, 1);
      break;
    case 'dodge': {
      const strip = Math.min(t.strip, c.gaps.length - 1),
        d = Math.min(1, p * c.gaps.length - strip);
      for (let i = 0; i < 3; i++) {
        const x = loc(i);
        panel(x - 22, -39, 44, 79, i !== c.gaps[strip] ? '#ce6359' : plum, ink, 1);
        if (i !== c.gaps[strip]) {
          txt('!', x, -33, 2, white);
          for (let j = 0; j < d * 64; j += 3) {
            const dx = x + Math.sin(j * 0.21) * 5;
            box(dx - 10, j - 36, 20, 4, white);
            box(dx - 7, j - 35, 13, 1, ink);
          }
        }
      }
      cup(loc(t.lane), 35, 0.86);
      break;
    }
    case 'mobile':
      txt('READY IN ' + c.town, 0, -36);
      txt(t.poor ? 'LOCKED' : 'BUY', -35, -13, 1.24, t.poor ? '#766e78' : ink);
      txt('WAIT', 35, -13);
      txt('$2.00', -35, 0);
      txt('3 MIN', 35, 0);
      arrow(left, -35, 23);
      arrow(right, 35, 23);
      break;
    case 'machine':
      txt('FILL ' + Math.min(100, Math.floor(t.fill * 100)) + '%', 0, -36);
      panel(-63, -21, 126, 14, ink);
      box(-61, -19, 122 * Math.min(1, t.fill), 10, blue);
      txt('HEAT / VENT AT STRIPE', 0, 3, 1);
      panel(-63, 17, 126, 15, ink);
      box(-61, 19, 122 * Math.min(1, t.pressure), 11, t.pressure > 0.78 ? red : gold);
      for (let j = 0; j < 3; j++) {
        box(34 + j * 9, 16, 3, 17, white);
      }
      break;
    case 'brace':
      txt(p < 0.43 ? 'GRAB NOW!' : p < 0.72 ? 'HOLD!' : 'CLEAR!', 0, -36, 1.35);
      oval(10, 9, 20, 7, ink);
      box(-9, 1, 36, 2, red);
      panel(-64 + p * 128, -13, 17, 17, plum);
      oval(-55 + p * 128, 3, 5, 5, ink);
      meter(p, 0.575, 0.145, 21);
      break;
    default: {
      const x = (f) => -64 + 128 * Math.min(0.97, Math.max(0.03, f));
      if (kind === 'sugar') {
        txt('SUGAR ' + Math.round(u * 100) + '%', 0, -33, 1.4);
      } else if (kind === 'pass' || kind === 'wallet') {
        const wallet = kind === 'wallet';
        const position = Math.max(-52, x(u));
        if (wallet) {
          panel(position - 12, -24, 24, 15, coffee);
        } else {
          cup(position, -6, 0.82);
        }
        paw(
          wallet
            ? x(goal + c.radius) + Math.max(0, goal + c.radius - Math.max(u, goal - c.radius)) * 98
            : x(goal),
          -15,
        );
        txt(
          wallet ? (u < goal - c.radius ? 'WAIT FOR PAW' : 'LET GO!') : 'MATCH THE HAND',
          0,
          -38,
          1.04,
        );
      } else if (kind === 'lid') {
        cup(x(goal), -6, 0.78);
        panel(x(u) - 10, -27, 20, 5, white, ink, 1);
      } else if (kind === 'goose') {
        const v = x(u);
        box(v - 4, -25, 9, 19, white);
        oval(v, -25, 8, 8, white);
        box(v + 4, -24, 9, 5, '#e89937');
        box(v + 2, -28, 2, 2, ink);
        panel(v - 8, -34, 13, 4, ink, ink, 1);
        box(v - 9, -30, 5, 10, red);
        line(v - 7, -21, v + 3, -18, ink);
        box(x(goal) - 2, -38, 4, 31, plum);
      } else if (kind === 'brake') {
        const v = x(p) - 9;
        panel(v - 13, -23, 25, 13, red);
        panel(v - 8, -29, 17, 8, plum);
        oval(v - 7, -10, 4, 4, ink);
        oval(v + 8, -10, 4, 4, ink);
        line(x(p), -6, x(u), -6, coffee, 2);
      } else {
        txt('ROLL TO WIN!', 0, -32, 1.5);
      }
      meter(u, goal, c.radius, 9);
      txt(
        kind === 'brake'
          ? 'PROJECTED STOP'
          : kind === 'wallet' || kind === 'pass' || kind === 'sugar'
            ? 'RELEASE IN STRIPES'
            : 'SPACE IN STRIPES',
        0,
        30,
        1.04,
      );
      break;
    }
  }
  if (t.outcome === false) {
    const f = 1 - t.wait / 0.8;
    if (['spill', 'disaster', 'wrong'].includes(c.miss) || kind === 'machine') {
      for (let i = 0; i < 9; i++) {
        oval(30 + Math.sin(i * 7) * 24 * f, 12 + Math.cos(i * 4) * 16 * f, 10 * f, 7 * f, coffee);
      }
    } else {
      for (let i = 0; i < 66 * f; i += 3) {
        const dx = 53 + Math.sin(i * 0.14) * 6;
        box(dx - 10, i - 34, 20, 4, white);
        box(dx - 7, i - 33, 14, 1, ink);
      }
    }
  }
}
