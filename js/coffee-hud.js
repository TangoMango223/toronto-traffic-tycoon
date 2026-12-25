'use strict';

// Match the active instruction to the timing and target used for scoring.
function coffeePrompt(t, touch) {
  const c = t.card;
  if (t.outcome !== null) return [t.punch, t.receipt];
  if (c.observe && !t.watch) {
    return [{ donut: 'PICK THE DONUT', swap: 'PICK ITS CUP', heist: 'PICK ITS RACCOON' }[c.kind]];
  }
  switch (c.kind) {
    case 'reverse': {
      const signal = CoffeeShop.reverseSignal(t);
      if (signal === 'BRAKE!') return ['LET GO!'];
      if (signal === 'STOP!') return ['WAIT'];
      return [touch ? 'HOLD BACK' : c.hint, CoffeeShop.progress(t) < c.stopAt ? 'LET GO ON BRAKE' : ''];
    }
    case 'pass':
    case 'sugar':
    case 'wallet':
      if (t.holding) {
        const distance = Math.abs(CoffeeShop.marker(t) - CoffeeShop.target(t));
        return [distance <= c.radius ? 'LET GO!' : 'RELEASE IN STRIPES'];
      }
      return [touch ? 'PRESS AND HOLD' : c.hint, 'RELEASE IN STRIPES'];
    case 'brace':
      return [t.holding ? 'KEEP HOLDING' : touch ? 'HOLD BRACE' : c.hint];
    case 'machine':
      if (t.pressure >= 0.78) return ['RELEASE TO VENT'];
      return [touch ? 'HOLD FILL' : c.hint, 'RELEASE AT STRIPES'];
    case 'mobile':
      if (t.poor) return [touch ? 'TAP WAIT' : '→ WAIT'];
      break;
    case 'pay':
      return [touch ? 'TAP X5' : c.hint];
  }
  const hint = touch ? c.hint.replace('SPACE', c.controls[0][1]) : c.hint;
  return [hint];
}

function drawCoffeeHud(g, game, input, view, cornerButtons, touchPads) {
  const { letters, panel, box, ui } = g,
    { gold, ink, mint, white, red } = g.palette;
  const { width, height, center } = view;
  const s = game.state,
    t = s.task,
    c = t.card;
  const scale = Math.min(width / 243, height / 270);
  const middle = Math.round(height * 0.52);
  const ready = s.phase === 'ready',
    done = t.outcome !== null;
  function text(str, y, max, color = white, x = center, span = width - 16) {
    const size = Math.min(max, span / (str.length * 6));
    letters(str, x, y, size, color, 0, size * 0.17);
  }
  function banner(str, y, size, color = white) {
    const k = Math.min(size, (width - 18) / (str.length * 6));
    const w = k * str.length * 6 + 12;
    panel(center - w / 2, y - 3, w, k * 7 + 7, ink);
    text(str, y, k, color);
  }
  if (s.phase !== 'result') {
    const status = s.rush
      ? 'RUSH ' + s.rush.visit + ' / ' + s.rush.lives + (s.rush.lives === 1 ? ' LIFE' : ' LIVES') + ' / X' + s.streak
      : (s.wallet.solo ? 'QUICK COFFEE' : 'COFFEE RUN') + ' / ' + Wallet.money(s.wallet.cash);
    panel(6, 6, width - 60, 21, ink);
    text(status, 11, 1.14, white, 8 + (width - 111) / 2, width - 117);
    const left = ready
      ? s.phaseTime / t.preview
      : done
        ? t.wait / 0.8
        : t.watch
          ? 1
          : 1 - CoffeeShop.progress(t);
    text(
      ready
        ? 'READY'
        : done
          ? t.outcome
            ? 'WIN'
            : 'MISS'
          : t.watch
            ? 'WATCH'
            : s.remaining.toFixed(1) + 'S',
      11,
      1.14,
      gold,
      width - 79,
      42,
    );
    box(9, 22, (width - 66) * Math.max(0, left), 2.6, left < 0.22 ? red : mint);
  }
  const top = Math.max(33, middle - 108 * scale);
  const [title, sub] = coffeePrompt(t, input.touch);
  banner(title, top, 2.1, done && !t.outcome ? '#ff9c86' : gold);
  if (sub) banner(sub, top + 20, 1.17, white);
  ui.save();
  ui.translate(center, middle);
  ui.scale(scale, scale);
  ui.translate(-35, -6);
  drawCoffeeBoard(g, s);
  ui.restore();
  if (s.phase === 'result') {
    cornerButtons();
    return;
  }
  const bottom = input.touch ? height - Math.min(height * 0.092, 34) - 25 : height - 25;
  if (!ready) {
    panel(6, bottom, width - 12, 20, ink);
    const x = 19,
      y = bottom + 5;
    panel(x - 6, y - 1, 12, 12, white, white, 1);
    box(x - 5, y, 10, 10, ink);
    if (s.coffee > 0) {
      const fill = Math.ceil(s.coffee / 10);
      box(x - 5, y + 10 - fill, 10, fill, '#db8750');
      if (s.coffee <= 50) {
        box(x - 6, y - 1, 12, 2, '#9f5034');
      }
      if (s.coffee > 75) {
        for (let i = -1; i < 2; i++) {
          box(x + 3 * i, y - 4 + Math.sin(t.age * 8 + i), 1, 3, white);
        }
      }
    } else {
      letters('X', x, y + 1, 1, red);
    }
    const info = s.coffee ? s.coffee + '%' : '0% ZZZ';
    letters(info, 30, y + 1, 1.1, white, -1);
    const right = s.rush ? Wallet.money(s.wallet.cash) : s.score + ' PTS';
    letters(right, width - 13, y + 1, 1, gold, 1);
    text(c.server, y + 1, 1.12, mint, center, width - 150);
  }
  // A premature Last Donut grab counts as a miss. Shuffles ignore early picks.
  const canAct = ready ? CoffeeShop.canHoldEarly(c.kind) : !t.watch || c.kind === 'donut';
  if (input.touch && !done && canAct) touchPads(c.controls);
  if (ready && s.rush) {
    banner(c.shift, middle + 53 * scale, 1.06, mint);
  }
  cornerButtons();
}
