'use strict';

function drawUnionHud(g, game, input, view, cornerButtons, touchPads) {
  const { panel, letters, box } = g;
  const { gold, white, ink, mint } = g.palette;
  const { center, width, height } = view;
  const s = game.state, t = s.task, ready = s.phase === 'ready';
  const unit = Math.min(width / 243, height / 270);
  const scale = unit * Union.zoom(s.remaining);
  const middle = Math.round(height * 0.52);
  const { x, y, top, pitch } = unionLayout(Math.ceil(height / unit / 2) + 14);
  const X = col => center + scale * x(col);
  const Y = row => middle + scale * y(row);
  const late = s.remaining <= 5, coral = '#ff9277';
  const platform = Union.platforms[t.target], verb = Union.action(t);
  function text(str, a, b, max, span, color = white) {
    const size = Math.min(max, span / (str.length * 6));
    letters(str, a, b - 3.5 * size, size, color, 0, size * 0.13);
  }
  const roof = middle + scale * (top - 54);
  const left = Math.max(4, center - 215), right = Math.min(width - 50, center + 215);
  const w = right - left, h = Math.min(38, roof - 6);
  panel(left, 3, w, h, '#15172b', g.look.accent, 1);
  const board = left + w * 0.34;
  const title = t.departure + ' ' + t.signs[t.target];
  const alert = t.announced ? 'PLATFORM ' + platform + (!t.result && t.age - t.flip < 1.6 ? '. RUN!' : '') :
    'BOARDING SOON';
  text(title, board, h * 0.3 + 2, 1.42, w * 0.62, white);
  text(alert, board, h * 0.7 + 2, 1.55, w * 0.62, t.announced ? mint : gold);
  box(left + w * 0.68, 6, 1, h - 7, '#555374');
  const clock = left + w * 0.84;
  text(s.remaining.toFixed(1) + 'S', clock, h * 0.32 + 2, late ? 2.15 : 1.67, w * 0.29, late ? coral : gold);
  text(t.paid ? 'PAID' : 'NOT TAPPED', clock, h * 0.73 + 2, 1.15, w * 0.29, t.paid ? mint : coral);
  box(left + 1, h + 2, (w - 2) * s.remaining / Union.duration, 2, late ? coral : mint);
  cornerButtons();

  if (roof > 75) {
    const b = (roof + h) / 2;
    panel(center - 94, b - 14, 188, 26, ink, gold, 1);
    text('UNION  /  YORK CONCOURSE', center, b - 1, 1.2, 176, gold);
  }
  for (let i = 0; i < 4; i++) {
    const a = X(1 + 3 * i), open = t.announced && i === t.target;
    const color = open ? mint : ink;
    panel(a - 27 * scale, roof, 54 * scale, 23 * scale, color, open ? white : '#79627a', 1);
    text('PL ' + Union.platforms[i], a, roof + 6.5 * scale, 1.25 * scale, 49 * scale, open ? ink : gold);
    text(t.announced ? t.signs[i] : 'STAND BY', a, roof + 16.5 * scale,
      1.05 * scale, 51 * scale, open ? ink : white);
  }
  if (t.y !== 7 || t.x > 2) text('FOOD', X(1.45), Y(7) + scale, scale, 30 * scale);
  if (t.y !== 7 || t.x < 8 || t.x > 9) {
    text('PRESTO', X(8.65), Y(7), 0.95 * scale, 40 * scale, g.look === Looks.night ? white : ink);
  }
  if (ready || t.moved === undefined) {
    panel(X(5) - 14 * scale, Y(7) - 32 * scale, 28 * scale, 12 * scale, ink);
    text('YOU', X(5), Y(7) - 26 * scale, scale, 24 * scale, gold);
  }
  if (t.gate && !t.paid && !t.climb && !t.result && t.y > 1) {
    panel(X(6) - 16 * scale, Y(1) - 17 * scale, 32 * scale, 10 * scale, ink);
    text('GATE', X(6), Y(1) - 12 * scale, scale, 28 * scale, mint);
  }
  const floor = Y(7) + (pitch / 2 + 3) * scale;
  const padTop = ready ? height - 32 : input.touch ? height - Math.min(34, height * 0.092) - 4 : height;
  const mid = (floor + padTop) / 2;
  const span = Math.min(width - 8, 404);
  const space = input.touch ? '' : 'SPACE ';
  const [food, price, wait, effect] = Union.menu[t.food];
  const message = t.age < t.messageUntil ? t.message : '';
  let headline = t.announced ? 'UP AT PLATFORM ' + platform : 'FOOD LEFT / PRESTO RIGHT';
  let hint = t.announced ? 'DODGE THE CROWD. HOLD TO RUN.' : 'HOLD TO RUN. WATCH THE BOARD.';
  let color = gold, meter = false;
  if (ready) {
    headline = (s.stage + 1) + '/5  UNION SPRINT';
    hint = 'CATCH THE TRAIN. YELLOW HAT IS YOU.';
  } else if (t.inspection) {
    headline = 'PROOF OF PAYMENT! ' + t.inspection.toFixed(1) + 'S';
    hint = message || 'SEARCH POCKETS WITH DIRECTIONS!';
    color = coral;
  } else if (t.result) {
    headline = t.outcome;
    color = t.result === 'caught' ? mint : coral;
    hint = t.result === 'caught' ? t.margin.toFixed(2) + 'S LEFT  +' + t.bonus + ' SEAT PTS' :
      t.result === 'wrong' ? '+25 MIN' : 'YOU COULD HAVE WORKED FROM HOME.';
    if (t.proof) hint += ' / ' + t.proof;
  } else if (t.climb) {
    const c = t.climb;
    headline = c.squeeze ? 'HE LIVES HERE NOW.' : 'STAIRS   ' + c.steps + '/4';
    hint = c.squeeze ? space + 'SQUEEZE!' : message.startsWith('TRIPPED') ? message :
      c.last === undefined ? 'ALTERNATE LEFT AND RIGHT!' :
        c.last ? '< LEFT NEXT' : 'RIGHT NEXT >';
  } else if (t.detour) {
    headline = 'WRONG TRAIN! +25 MIN';
    hint = verb ? 'MOVE AWAY OR ' + space + verb : 'MOVE AWAY FROM ' + t.signs[t.wrong];
    color = coral;
  } else if (t.order?.pending) {
    const extra = { 'HASH BROWN': 'WAITING ON YOUR HASH BROWN', '87': 'ORDER 87! YOU HAVE 78.' };
    headline = t.order.tip ? 'RACCOON WANTS A TIP!' :
      (extra[t.complication] || food) + ' ' + Math.max(0, t.order.ready - t.age).toFixed(1) + 'S';
    hint = t.order.tip ? space + 'SKIP TIP OR WALK AWAY' : 'WAIT OR WALK AWAY';
  } else if (verb === 'ORDER') {
    headline = food + ' $' + price + ' / ' + wait + 'S';
    hint = space + 'ORDER / ' + effect;
  } else if (verb === 'RELOAD') {
    headline = 'LOW BALANCE';
    hint = space + 'RELOAD $20 OR KEEP MOVING';
  } else if (verb === 'TAP') {
    meter = t.gate && Union.reader(t) === 'STAIRS';
    headline = t.issue === 'DOUBLE' ? 'DOUBLE TAP! $6.50' : 'PRESTO $3.25';
    if (message && t.issue !== 'DOUBLE') headline = message;
    hint = space + (meter ? 'TAP IN CENTRE' : 'TAP OR KEEP MOVING');
  }
  if (message && !verb && !t.result && !t.climb && !t.detour && !t.order?.pending && !t.reload) {
    headline = message;
    color = mint;
  }
  if (t.age < t.boost && !t.climb && !t.result) {
    headline += ' / BOOST ' + (t.boost - t.age).toFixed(1) + 'S';
  }
  const gap = Math.min(11, (padTop - floor) / 5);
  const high = Math.min(1.65, gap / 6);
  panel(center - span / 2, mid - gap * 2, span, gap * 4, ink, '#675477', 1);
  text(headline, center, mid - gap * 0.86, high, span - 10, color);
  const half = meter ? span / 2 : span;
  text(hint, center - (span - half) / 2, mid + gap * 0.87, Math.min(1.22, high), half - 8);
  if (meter) {
    const b = mid + gap * 0.87;
    box(center, b - 1, half - 8, 2, white);
    box(center + (half - 8) * 0.3, b - 4, (half - 8) * 0.4, 8, mint);
    panel(center + (half - 8) * Union.card(t) - 3, b - 6, 7, 12, gold, ink, 1);
  }
  if (!ready && input.touch && (!t.result || t.inspection)) {
    const pads = Union.directions.map((key, i) => [key, ['<', '>', 'UP', 'DOWN'][i]]);
    // Keep the four direction pads stationary when walking past a reader.
    pads.push([verb ? 'Space' : null, t.detour ? 'BOARD' : verb]);
    touchPads(pads);
  }
}
