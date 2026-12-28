'use strict';

function createDashboard(graphics, game, input, cornerButtons, touchPads) {
  const { box, panel, letters } = graphics;
  const { gold, red, mint, white, ink } = graphics.palette;
  const s = game.state;
  const pedals = Drive.controls.filter(([key]) => key === 'ArrowUp' || key === 'ArrowDown');
  const money = Wallet.money;
  let width, height, center, scale, horizon, padHeight;
  function line(text, y, color = white, size = 1.2, span = width - 20, x = center) {
    const k = Math.min(size * scale, span / (text.length * 6));
    letters(text, x, y, k, color, 0, k * 0.14);
  }
  function strip(text, y, color = gold, size = 1.1) {
    const k = Math.min(size * scale, (width - 20) / (6 * text.length));
    const w = k * text.length * 6 + 12;
    panel(center - w / 2, y - 3, w, k * 7 + 7, ink);
    line(text, y, color, size);
  }
  function gauges(t, w, { actionWidth, buttonWidth }) {
    const small = width < 350;
    const span = width - 62;
    panel(7, 6, span, 23, ink);
    for (let i = 0; i < t.maxHearts; i++) {
      const color =
        i < t.hearts
          ? red
          : i === t.hearts && t.shield > 0 && Math.floor(t.shield * 14) % 2
            ? white
            : '#655579';
      const x = 12 + i * 13;
      for (let j = 0; j < 5; j++) {
        box(x + j, 15 + j, 10 - 2 * j, 1.1, color);
      }
      box(x, 12, 4, 3, color);
      box(x + 6, 12, 4, 3, color);
      box(x + 1, 11, 2, 2, color);
      box(x + 7, 11, 2, 2, color);
    }
    const speed = Math.round(s.speed) + (small ? '' : ' KM/H');
    const offset = 13 * (t.maxHearts - 3);
    letters(speed, 55 + offset, 11, 1.17, white, -1, 0.21);
    if (t.deltaTime > 0) {
      letters('-' + t.delta, (small ? 80 : 118) + offset, 11, 1.08, '#ff8a66', -1);
    }
    letters(Math.floor(s.distance) + '/' + t.length + 'M', span * 0.72, 12, small ? 0.8 : 1, white);
    letters(
      s.remaining.toFixed(1) + 'S',
      span + 1,
      11,
      small ? 0.8 : 1.14,
      s.remaining < 4 ? '#ff997f' : gold,
      1,
    );
    box(11, 23, span - 8, 3, '#57496b');
    box(11, 23, ((span - 8) * s.distance) / t.length, 3, mint);
    const balance = money(w.cash);
    const km = w.range > 21 ? 62 : Math.ceil(w.range);
    const combo = t.hearts ? 'X' + Math.min(4, Math.max(1, t.combo)) + ' CLEAN' : 'LIMP 60';
    if (input.mobile && !input.swipes) {
      // Use the gap between steering and pedals so the HUD never hides the car.
      const mid = center - buttonWidth / 2;
      panel(mid - 64, height - 38, 128, 34, ink);
      line(balance + '   ' + km + ' KM GAS', height - 32, mint, 1, 120, mid);
      line(combo + '   RAGE ' + Math.round(t.rage) + '%', height - 18, white, 1, 120, mid);
      return;
    }
    const room = input.swipes ? width - 2 * actionWidth - 14 : width;
    const y = input.touch && !input.swipes ? height - padHeight - 25 : height - 24;
    panel(6, y, room - 12, 19, ink);
    line(balance, y + 5, mint, 1.1, room * 0.23, room * 0.15);
    line(km + ' KM GAS', y + 5, km <= 21 ? gold : white, 1, room * 0.23, room * 0.395);
    line(combo, y + 5, t.hearts ? white : gold, 1, room * 0.21, room * 0.625);
    const x = room * 0.76;
    letters('RAGE', x, y + 6, 0.9, white, -1);
    box(x + 25, y + 6, room * 0.2 - 25, 6, '#514664');
    box(x + 25, y + 6, ((room * 0.2 - 25) * t.rage) / 100, 6, t.rage + Drive.honkRage >= 100 ? red : gold);
  }
  function signs(t, w) {
    const road = t.road,
      g = t.gate;
    const distance = g ? g.at - s.distance : Infinity;
    const y = width < 350 ? 54 : 49;
    const row = road.rows.find((r) => !r.done);
    const ahead = row ? row.at - s.distance : Infinity;
    const merge = row?.items.find((o) => !o.yielded && o.role === 'MERGE');
    const warning = merge && ahead <= merge.signal && ahead > merge.end;
    const canHonk = !s.horn && t.rage + Drive.honkRage < 100;
    // Use the top message line for a warning during the final countdown.
    const incident = row?.incident && ahead < distance && ahead <= 29 &&
      (row.incident === 'EXIT' ? merge : row.items.some(o => !o.yielded));
    const signWidth = Math.min(width - 8, 435);
    const final = g?.final && distance <= t.exitWarning;
    const cue = incident && {
      EXIT: canHonk ? 'LATE EXIT! BRAKE OR HONK' : 'LATE EXIT! BRAKE',
      JAM: 'PHANTOM JAM! BRAKE OR DODGE',
      MATTRESS: 'LOOSE MATTRESS! DODGE',
      WORK: 'ROADWORK / MERGE ' + (row.gap < t.lane ? '←' : row.gap > t.lane ? '→' : 'OK'),
    }[row.incident];
    if (final && cue) {
      strip(cue, 33, gold, 1.15);
    } else if (t.glare && (t.alert || cue || warning) && t.hearts) {
      strip('HIGH BEAMS! CHANGE LANES', 33, white);
    } else if (t.alert && !t.changed && road.change - s.distance < 39 && t.hearts) {
      strip(road.warning, 33, white);
    } else if (s.toastTime > 0) {
      strip(s.toast.text, 33, s.toast.positive ? mint : '#ff9679', 1.15);
    } else {
      strip(!t.hearts ? 'HAZARDS ON / MAX 60 KM/H' : road.report, 33, white, 1);
    }
    if (final || (!g?.final && distance < 55 && !incident)) {
      const span = signWidth / g.signs.length;
      const numbersOnly = g.signs.length >= 8 && span < 40;
      const countdown = g.final ? Math.ceil(distance) + ' M' : distance > 35 ? '800 M' : distance > 16 ? '400 M' : 'EXIT ONLY!';
      strip('FIND ' + road.target.join(' ') + ' / ' + countdown, y, white, 1.16);
      g.signs.forEach(([name, route], i) => {
        const x = center + span * (i - (g.signs.length - 1) * 0.5);
        const selected = Math.round(s.position) === g.lanes[i];
        const destination = g.final && g.lanes[i] === g.lane;
        panel(
          x - span / 2 + 1,
          y + 14,
          span - 2,
          33,
          destination ? '#008259' : '#00664f',
          selected ? gold : destination ? mint : white,
          selected || destination ? 2 : 1,
        );
        // On a crowded gantry the banner already gives the full destination.
        line(route, y + (numbersOnly ? 23 : 18), white, 1.4, span - 7, x);
        if (!numbersOnly && span < 46 && name.includes(' ')) {
          const [first, ...rest] = name.split(' ');
          line(first, y + 28, white, 0.85, span - 6, x);
          line(rest.join(' '), y + 35, white, 0.85, span - 6, x);
        } else if (!numbersOnly) {
          line(name, y + 32, white, 1.02, span - 6, x);
        }
        for (let j = 0; j < 5; j++) {
          box(x - 5 + j, y + 43 + j, 10 - 2 * j, 1.25, selected ? gold : white);
        }
      });
    } else if (t.tollResult) {
      if (t.tollResult === 'paid') {
        strip('407 PAID ' + money(w.tollPaid) + ' / SAVED 12 MIN', y, mint);
        strip(t.expressResult, y + 18, gold, 1.5);
      } else {
        strip(t.tollResult === 'locked' ? '407 LOCKED / STAYED ON 401' : '401 / FREE ROUTE', y);
      }
    } else if (cue) {
      strip(cue, y, gold, 1.15);
    } else if (t.alert) {
      const event = t.alert;
      const left = Highway.bounds(road, s.distance).left;
      const message = {
        COSTCO: canHonk ? 'COSTCO VANS / DODGE OR HONK' : 'COSTCO VANS / DODGE!',
        AMBULANCE: 'AMBULANCE! CLEAR LANE ' + (event.lane - left + 1),
        EXPAND: t.changed ? 'ONE MORE LANE / INSTANT GRIDLOCK' : 'ONTARIO ADDS A LANE / TRAFFIC SOLVED!',
        BUILD: t.changed ? 'CONES ONLY / NO WORKERS IN SIGHT' : 'CONSTRUCTION / RIGHT LANE ENDS',
      };
      strip(message[event.kind], y, event.kind === 'AMBULANCE' ? white : gold, 1.23);
    } else if (t.drive.ramp && !row && t.hearts && !t.stop) {
      strip('407 RIGHT / ' + money(w.toll), y, w.cash < w.toll ? white : mint);
    } else if (warning && t.lane === merge.lane) {
      strip(canHonk ? (input.touch ? 'DODGE OR HONK' : 'DODGE OR PRESS SPACE') : 'CUT-IN! DODGE', y, gold, 1.3);
    } else if (t.glare) {
      strip('HIGH BEAMS! CHANGE LANES', y, white, 1.2);
    } else if (t.draft) {
      strip('DRAFT BOOST! DODGE THE GRAVEL!', y, mint);
    } else if (s.distance < 46) {
      strip(input.swipes ? 'SWIPE TO STEER / TAP TO HONK' : input.touch ? 'TAP ← → TO STEER' : '← → STEER   SPACE HONKS', y, white);
    } else {
      strip(t.landmark + ' / ' + t.message, y, gold, 1);
    }
    if (t.glare) rearview();
    if (ahead <= 54) {
      // A lane strip remains visible when tall vehicles hide the following row.
      const span = row.lanes.length >= 8
        ? signWidth / row.lanes.length
        : Math.min(35, (width - 20) / row.lanes.length);
      const cy = horizon - 13;
      row.lanes.forEach((lane, i) => {
        const x = center + (i - (row.lanes.length - 1) / 2) * span;
        // Show the current lane until the blinker reveals the cut-in.
        const blocked = row.items.some((o) => {
          const target = o === merge && ahead > o.signal ? o.from : o.lane;
          return !o.yielded && target === lane;
        });
        const incoming = warning && lane === merge.lane;
        const arrow = incoming && (lane > merge.from ? '> X' : 'X <');
        panel(x - span / 2, cy, span, 11, blocked ? '#782e46' : '#155a52', ink, 1);
        const color = incoming ? gold : blocked ? '#ffaf84' : mint;
        if (row.ambulanceLane === lane) {
          box(x - 7, cy + 2, 7, 7, red);
          box(x, cy + 2, 7, 7, '#3687ff');
          letters('+', x, cy + 2, 1, white);
        } else {
          letters(arrow || (blocked ? 'X' : '-'), x, cy + 2, 1, color);
        }
        if (Math.round(s.position) === lane) {
          box(x - span * 0.38, cy + 10, span * 0.76, 2, gold);
        }
      });
    }
  }
  function rearview() {
    // Confine the steady glare to the glass and keep the road fully visible.
    const x = center, y = horizon - 52;
    panel(x - 78, y, 156, 35, '#536988', ink, 3);
    box(x - 74, y + 4, 148, 13, '#283650');
    box(x - 32, y + 5, 64, 23, ink);
    box(x - 26, y + 7, 52, 8, '#59879e');
    box(x - 1, y + 7, 2, 8, ink);
    for (let i = 0; i < 3; i++) box(x - 13, y + 18 + 3 * i, 26, 1, '#8297b1');
    for (const side of [-1, 1]) {
      const lamp = x + 24 * side;
      box(x + 32 * side - 5, y + 10, 10, 4, ink);
      graphics.oval(lamp, y + 21, 39, 10, '#81caff54');
      graphics.oval(lamp, y + 21, 25, 8, '#b6edff98');
      box(lamp - 45, y + 20, 90, 2, '#d0fbffae');
      box(lamp - 2, y + 10, 4, 21, '#ebfbff99');
      box(lamp - 8, y + 18, 16, 6, white);
    }
    box(x - 11, y + 34, 22, 3, ink);
  }
  function detour(d, w) {
    const ramp = !d.game;
    const left = ramp ? d.time : 6 - Math.max(0, d.time);
    const span = width - 62;
    panel(6, 6, span, 24, '#073582', white, 1);
    line(ramp ? '407 ETR  ' + money(w.toll) : '407 / ' + d.game,
      12, white, 1.25, span - 54, 6 + (span - 48) / 2);
    line(left.toFixed(1) + 'S', 12, gold, 1.2, 40, span - 18);
    box(8, 25, (span - 4) * left / (ramp ? 2 : 6), 3, mint);
    const steer = [['ArrowLeft', '<'], ['ArrowRight', '>']];
    let pads = steer;
    let cue, detail;
    if (ramp) {
      const locked = w.cash < w.toll;
      const positioned = Math.abs(s.position - d.right) < 0.5;
      cue = locked ? 'INSUFFICIENT FUNDS' : positioned
        ? input.touch ? 'TAP TAKE 407' : 'SPACE TO TAKE 407' : 'STEER TO FAR RIGHT →';
      detail = locked ? 'STAY ON 401 / FREE' : 'SAVE 12 MIN / WAIT FOR FREE 401';
      if (!locked) pads.push(['Space', 'TAKE 407']);
    } else if (d.mode === 0) {
      cue = 'FOLLOW THE GREEN LANE';
      detail = d.hits + '/3 GATES / NEED 2';
    } else if (d.mode === 1) {
      const [low, high] = Express.band(d);
      const speed = Math.round(s.speed);
      cue = low + '-' + high + ' KM/H / ' + speed + ' NOW';
      const instruction = speed < low ? '↑ GAS' : speed > high ? '↓ BRAKE' : 'COAST';
      detail = instruction + ' / ' + Math.min(3, d.held).toFixed(1) + ' OF 3S';
      if (d.time > 2 && d.time < 3) detail = 'SLOWER ZONE AHEAD';
      pads = [['ArrowDown', 'BRAKE'], ['ArrowUp', 'GAS']];
    } else if (d.mode === 2) {
      cue = 'TAKE EXIT ' + d.signs[d.exit];
      detail = 'MATCH THE NUMBER AT THE SPLIT';
    } else {
      cue = Express.flash(d) ? (input.touch ? 'HONK NOW!' : 'SPACE NOW!') : 'HONK WHEN SIGNS FLASH';
      detail = d.hits + '/3 HONKS / NEED 2';
      pads = [['Space', 'HONK']];
    }
    strip(cue, 39, gold, 1.5);
    strip(detail, 58, white, 1.15);
    if (input.touch && (ramp || d.time >= 0)) touchPads(pads);
  }
  function card(title, lines, fraction, color = gold) {
    const span = Math.min(width - 12, 355);
    const h = 54 + lines.length * 18,
      y = (height - h) / 2;
    box(0, 0, width, height, '#160e288f');
    panel(center - span / 2, y, span, h, ink, s.task.stop ? graphics.look.accent : color, 2);
    line(title, y + 12, color, 2.05, span - 16);
    lines.forEach((item, i) => {
      const [text, c] = Array.isArray(item) ? item : [item, white];
      line(text, y + 40 + i * 18, c, 1.15, span - 16);
    });
    box(center - span / 2 + 7, y + h - 9, (span - 14) * fraction, 3, color);
  }
  function pit(t, w) {
    const p = t.stop,
      k = p.kind;
    const meter = p.time / p.duration;
    if (k === 'claim') {
      const pay = Wallet.claimTerms(s, false);
      const claim = Wallet.claimTerms(s, true);
      const balance = option => money(option.cash) + ' CASH / ' + money(option.credit) + ' DEBT';
      card(
        'REPAIRS ' + money(t.repairs),
        [
          '← PAY BY DEFAULT / ' + balance(pay),
          ['→ CLAIM / ' + balance(claim), mint],
          'NEXT RANDOM DAY PREMIUM',
          ['PAY ' + money(pay.premium) + ' / CLAIM ' + money(claim.premium), gold],
        ],
        meter,
      );
      return [
        ['ArrowLeft', 'PAY'],
        ['ArrowRight', 'CLAIM'],
      ];
    }
    if (k === 'gas') {
      const prices = PitStop.prices(w);
      const outOfBudget = prices.every(({ cost }) => w.cash < cost);
      const skip = p.confirmSkip ? 'CONFIRM' : 'SKIP';
      const instruction = input.touch
        ? p.confirmSkip ? 'CONFIRM TO SKIP' : 'TAP SKIP TWICE'
        : p.confirmSkip ? 'SPACE AGAIN TO SKIP' : 'SPACE TWICE TO SKIP';
      const options = outOfBudget ? [['NEED ' + money(prices[0].cost) + ' FOR GAS', '#ffad8c']] : prices.map(({ rate, cost, delay }, i) => {
        const prefix = i ? 'FAST >' : w.owned.includes('costco') ? '< COSTCO ' + w.city : '< QUEUE';
        return w.cash < cost
          ? [prefix + ' / INSUFFICIENT FUNDS', '#9185a1']
          : [prefix + ' ' + rate + ' / ' + money(cost) + ' / ' + delay + ' MIN', i ? mint : gold];
      });
      card(
        w.hike ? 'GAS / MIDNIGHT HIKE!' : 'GAS OR GAMBLE?',
        [
          '12 L / ' + money(w.cash) + ' CASH / ' + Math.ceil(w.range) + ' KM LEFT',
          ...options,
          [instruction + ' / AUTO-SKIP IN ' + Math.ceil(p.time) + 'S', '#ffad8c'],
        ],
        meter,
      );
      if (outOfBudget) return [['Space', skip]];
      return [
        ['ArrowLeft', 'QUEUE'],
        ['Space', skip],
        [w.cash >= prices[1].cost ? 'ArrowRight' : null, 'FAST'],
      ];
    }
    if (k === 'verdict') {
      card(
        p.ok ? 'NAILED IT!' : 'PUMP WINS!',
        [p.ok ? '+150 PTS' : w.lines.at(-1)],
        meter,
        p.ok ? mint : gold,
      );
      return [];
    }
    if (k === 'grade') {
      card('PICK REGULAR!', input.touch ? [] : ['← REGULAR         PREMIUM →'], meter);
      return [
        ['ArrowLeft', 'REGULAR'],
        ['ArrowRight', 'PREMIUM'],
      ];
    }
    if (k === 'hose' || k === 'wipe') {
      card(
        k === 'hose' ? 'STRETCH THE HOSE!' : 'SQUEEGEE!',
        [
          [(p.count % 2 ? 'TAP →' : 'TAP ←') + '   ' + p.count + '/4', mint],
        ],
        meter,
      );
      return [
        ['ArrowLeft', '<'],
        ['ArrowRight', '>'],
      ];
    }
    if (k === 'wash') {
      card('NO CAR WASH!', [(input.touch ? 'NO THANKS ' : 'SPACE ') + p.count + '/3'], meter);
      return [['Space', 'NO THANKS']];
    }
    if (k === 'stop') {
      const dollars = PitStop.pumpCents(p.time);
      card(
        input.touch ? 'STOP AT $20.00!' : 'SPACE AT $20.00!',
        [[money(dollars), dollars === 2000 ? mint : gold]],
        meter,
      );
      return [['Space', 'STOP']];
    }
    return [];
  }
  return function render(view) {
    ({ width, height, center, horizon, padHeight } = view);
    scale = Math.min(1.16, width / 265);
    const t = s.task,
      w = s.wallet;
    if (s.flash > 0) {
      box(0, 0, width, height, '#ff3c3138');
    }
    if (s.phase === 'ready') {
      card(
        s.driveLabel ? s.driveLabel + '  401 EXPRESS'
          : t.drive.daily ? 'DRIVE ' + t.drive.number + ' OF ' + t.drive.count : Drive.command,
        [
          [input.swipes ? 'SWIPE TO STEER / TAP ROAD TO HONK' : input.touch ? '← → STEER' : '← → STEER   ↑ GAS   ↓ BRAKE', mint],
          t.length + ' M IN ' + s.remaining + ' S / KEEP 1 HEART',
        ],
        s.phaseTime / game.readySeconds,
      );
      strip(t.drive.number === 2 ? 'RECALCULATING... BACK ON THE 401'
        : t.drive.daily ? t.road.report : graphics.look.arrival || t.radio, 33, white, 1);
    } else if (s.phase === 'result') {
      const res = s.results.at(-1);
      card(
        res.passed ? Drive.win : t.hearts ? Drive.lose : "YOU'RE TAKING THE GO TRAIN.",
        [
          res.hits +
            '/' +
            res.total +
            ' CLEAN / ' +
            res.impacts +
            ' HITS / +' +
            res.points +
            ' BONUS',
          w.dry
            ? w.pushes === 4
              ? 'PUSHED THE CAR. +15 MIN'
              : 'CAA ON HOLD. +25 MIN'
            : t.wrong + ' WRONG EXITS / ' + money(w.cash) + ' LEFT',
          ...(graphics.look.clean ? [[res.passed && !res.impacts && !t.wrong ? graphics.look.clean : graphics.look.delay, graphics.look.accent]] : []),
        ],
        s.phaseTime / game.resultSeconds,
        res.passed ? mint : '#ff9776',
      );
    } else if (t.detour) {
      detour(t.detour, w);
    } else if (t.stop && t.stop.kind !== 'coast') {
      const pads = pit(t, w);
      if (input.touch && pads.length) {
        touchPads(pads);
      }
    } else {
      gauges(t, w, view);
      signs(t, w);
      if (input.touch && !t.stop) {
        touchPads(input.swipes ? pedals : Drive.controls);
      }
    }
    cornerButtons();
  };
}
