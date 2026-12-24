'use strict';

function createInterface(graphics, game, input, codeForm, looks) {
  const { box, letters, panel } = graphics;
  const { ink, white, gold, red, mint } = graphics.palette;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const { state } = game;
  const { openCode } = codeForm;
  const controls = document.getElementById('controls');
  const buttons = {};
  let hover = '',
    frame = 0;
  const dashboard = createDashboard(graphics, game, input, cornerButtons, touchPads);
  let width, height, center, wide, viewport;
  function resize(view) {
    viewport = view;
    ({ width, height, center, wide } = view);
  }
  function render() {
    graphics.beginInterface();
    frame++;
    if (state.mode === 'title') {
      drawTitle();
    } else {
      overlay();
    }
    // Keep a real button above each active canvas control for keyboard and touch.
    for (const id in buttons) {
      if (buttons[id].used !== frame) {
        buttons[id].remove();
        delete buttons[id];
        if (hover === id) {
          hover = '';
        }
      }
    }
  }
  function logo() {
    // A hand-cut, forward slanted marquee with separate extrusion and highlight passes.
    const glyph = {
      O: [126, 255, 231, 231, 231, 231, 231, 255, 126],
      T: [255, 255, 60, 60, 60, 60, 60, 60, 60],
      A: [60, 126, 231, 231, 255, 255, 231, 231, 231],
      R: [254, 255, 231, 231, 254, 252, 238, 231, 231],
      F: [255, 255, 224, 224, 254, 254, 224, 224, 224],
      I: [255, 255, 60, 60, 60, 60, 60, 255, 255],
      C: [126, 255, 231, 224, 224, 224, 231, 255, 126],
      N: [195, 227, 243, 251, 255, 223, 207, 199, 195],
      Y: [231, 231, 231, 126, 60, 60, 60, 60, 60],
    };
    const u = Math.min(height / 270, width / (wide ? 392 : 325)),
      y = Math.max(32, height * (wide ? 0.05 : 0.097));
    function word(str, top, sx, sy, first) {
      const left = center - ((str.length * 9 - 1) * sx) / 2;
      for (let pass = 0; pass < 4; pass++) {
        for (let k = 0; k < str.length; k++) {
          const ch = str[k];
          if (ch === ' ') {
            continue;
          }
          const colors = first
            ? ['#fffef2', '#fff6d3', '#ffe3a1']
            : k < 7
              ? ['#fff985', '#ffdd32', '#ff9b19']
              : ['#ff9163', '#ff4a2c', '#e61e35'];
          const b = [1.04, 0.51, 0.78, 0][pass] * sx;
          for (let j = 0; j < 9; j++) {
            const row = glyph[ch][j],
              c = [ink, '#722144', ink, colors[j < 1 ? 0 : j < 5 ? 1 : 2]][pass];
            for (let i = 0; i < 8; i++) {
              if (!(row & (128 >> i))) {
                continue;
              }
              const xx = left + (k * 9 + i) * sx + (4 - j) * sy * 0.24,
                yy = top + j * sy;
              box(
                xx - b,
                yy - b + [1.5, 1.5, 0, 0][pass] * sy,
                sx + 2 * b + 0.3,
                sy + 2 * b + 0.2,
                c,
              );
            }
          }
        }
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const w = (36 - 7 * i) * u,
          a = center + (side * 90 + 3 - i * 2) * u;
        box(
          side < 0 ? a - w : a,
          y + (2 + i * 2.35) * 3 * u,
          w,
          3.6 * u,
          ['#fff3c6', '#ffcb35', '#ff6641'][i],
        );
      }
    }
    word('TORONTO', y, 2.65 * u, 3 * u, true);
    word('TRAFFIC TYCOON', y + 34 * u, 2.30 * u, 3.56 * u, false);
  }
  function region(id, name, x, y, w, h, action, key) {
    let el = buttons[id];
    if (!el) {
      el = document.createElement('button');
      el.textContent = name;
      el.setAttribute('aria-label', name);
      el.title = name;
      controls.append(el);
      buttons[id] = el;
      el.onpointerenter = () => (hover = id);
      el.onpointerleave = () => (hover = '');
      if (key) {
        input.bindPad(el, key, game.press, game.release);
      } else {
        el.onclick = () => {
          el.blur();
          action();
        };
      }
    }
    el.used = frame;
    const pos = [x, y, w, h, width, height].join();
    if (el.pos !== pos) {
      el.pos = pos;
      el.style.cssText =
        'left:' +
        (100 * x) / width +
        '%;top:' +
        (100 * y) / height +
        '%;width:' +
        (100 * w) / width +
        '%;height:' +
        (100 * h) / height +
        '%';
    }
  }
  function actionButton(id, name, x, y, w, h, act, primary = false) {
    const hot = hover === id;
    panel(x - w / 2, y + 2, w, h, ink);
    panel(
      x - w / 2,
      y,
      w,
      h,
      primary ? (hot ? '#ffed7d' : '#ffcf32') : hot ? '#484062' : '#312a4d',
    );
    box(x - w / 2 + 2, y + 2, w - 4, 1.5, primary ? '#fff79a' : '#665783');
    box(x - w / 2 + 2, y + h - 5, w - 4, 3, primary ? '#f48b23' : '#27203f');
    const size = Math.min((w - 12) / (name.length * 6 + (primary ? 10 : 0)), h * 0.061);
    if (primary) {
      for (let j = 0; j < 6; j++) {
        box(
          x - (name.length * 3 + 6 - j) * size,
          y + h * 0.46 + (j - 5) * size * 0.78,
          size * 1.1,
          (11 - 2 * j) * size * 0.78,
          ink,
        );
      }
    }
    letters(
      name,
      x + (primary ? 5 * size : 0),
      y + h * 0.466 - size * 3.5,
      size,
      primary ? ink : white,
      0,
      size * 0.28,
    );
    region(id, name, x - w / 2, y, w, h, act);
  }
  function cornerButtons() {
    const y = 8,
      b = 17,
      a = width - b - 9;
    if (state.mode === 'title') {
      const compact = width < 280;
      const codeWidth = compact ? 60 : 73;
      panel(9, y, codeWidth, b, hover === 'seed' ? '#564576' : '#251f43dd', ink, 1);
      box(14, y + 4, 9, 9, white);
      for (const [i, j] of [
        [0, 0],
        [4, 0],
        [2, 2],
        [0, 4],
        [4, 4],
      ]) {
        box(15.3 + i * 1.25, y + 5.3 + j * 1.25, 1.35, 1.35, ink);
      }
      letters((compact ? '' : 'CODE ') + String(looks.today).padStart(6, '0'), 28, y + 5, compact ? 1 : 0.755, white, -1);
      region('seed', 'Set commute code', 9, y, codeWidth, b, openCode);
      const left = 13 + codeWidth, span = Math.min(113, width - left - (compact ? 99 : 113));
      const look = graphics.look;
      const tileHeight = span < 98 ? 24 : b;
      panel(left, y, span, tileHeight, hover === 'look' ? '#484062' : ink, look.accent, 1);
      const caption = 'LOOK ' + look.name;
      const size = Math.min(1, (span - 7) / (caption.length * 6));
      if (tileHeight > b) {
        letters('LOOK', left + span / 2, y + 3, 0.9, white);
        letters(look.name, left + span / 2, y + 13, 0.95, look.accent);
      } else {
        letters(caption, left + span / 2, y + (b - 7 * size) / 2, size, look.accent, 0, size * 0.12);
      }
      region('look', 'LOOK (T)', left, y, span, tileHeight, looks.open);
      if (buttons.look.title !== caption) {
        buttons.look.id = 'lookButton';
        buttons.look.title = caption;
        buttons.look.setAttribute('aria-label', caption + ' (T)');
      }
    }
    for (let i = 0; i < 2; i++) {
      const x = a - i * 21,
        id = i ? (state.mode === 'title' ? 'help' : 'pause') : 'full';
      if (id === 'full' && !document.fullscreenEnabled) {
        continue;
      }
      panel(x, y, b, b, hover === id ? '#564576' : '#251f43e6', ink, 1);
      if (!i) {
        for (const j of [-1, 1]) {
          for (const k of [-1, 1]) {
            box(x + 8.5 + j * 4 - (j > 0 ? 2 : 0), y + 8.5 + k * 4 - 0.7, 3, 1.4, white);
            box(x + 8.5 + j * 4 - 0.7, y + 8.5 + k * 4 - (k > 0 ? 2 : 0), 1.4, 3, white);
          }
        }
        region(id, 'Toggle fullscreen', x, y, b, b, () =>
          document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen(),
        );
      } else if (id === 'help') {
        letters('?', x + 8.5, y + 4, 1.25, white, 0, 0.35);
        region(id, 'How to play', x, y, b, b, () => game.changeMode('help'));
      } else {
        box(x + 5, y + 4.5, 2.5, 8, white);
        box(x + 9.5, y + 4.5, 2.5, 8, white);
        region(id, 'Pause drive', x, y, b, b, game.pause);
      }
    }
  }
  function featuredCodes(top, height) {
    const span = Math.min(width - 12, 470);
    const left = center - span / 2;
    const stacked = height > 19;
    const heading = stacked ? 0 : 64;
    const w = (span - heading) / Course.featured.length;
    panel(left, top, span, height, '#17152bf2', ink, 1);
    if (heading) letters('PLAY CODE', left + 7, top + height / 2 - 3.5, 1, mint, -1);
    Course.featured.forEach(({ code, label, title }, i) => {
      const id = 'code-' + code;
      const x = left + heading + i * w;
      const mid = top + height / 2;
      if (hover === id) box(x + 1, top + 1, w - 2, height - 2, '#413960');
      if (heading || i) box(x, top + 4, 1, height - 8, '#685980');
      if (stacked) {
        letters(label, x + w / 2, mid - 10, Math.min(1.05, (w - 4) / (label.length * 6)), white);
        letters(code, x + w / 2, mid + 1, Math.min(1.28, (w - 4) / 36), gold, 0, 0.16);
      } else {
        letters(label, x + 5, mid - 3.2, Math.min(0.89, (w - 45) / (label.length * 6)), white, -1);
        letters(code, x + w - 5, mid - 3.5, 1, gold, 1, 0.13);
      }
      region(id, 'Play code ' + code + ' - ' + title, x, top, w, height, () => game.start(code));
    });
  }
  function drawTitle() {
    logo();
    cornerButtons();
    const u = Math.min(width / 304, clamp(height / 270, 1, 1.32));
    const strip = width < 452 ? 32 : 19;
    const y = Math.min(height * 0.786, height - strip - 11 - 52 * u);
    actionButton('daily', 'DAILY COMMUTE', center - 64 * u, y, 160 * u, 26 * u, game.start, true);
    actionButton('random', 'RANDOM DAY', center + 84 * u, y, 120 * u, 26 * u, game.randomDay);
    actionButton(
      'coffee',
      'COFFEE RUN',
      center - 10 * u,
      y + 32 * u,
      96 * u,
      20 * u,
      game.coffeeRun,
    );
    actionButton(
      'rush',
      'COFFEE RUSH',
      center + 95 * u,
      y + 32 * u,
      98 * u,
      20 * u,
      game.coffeeRush,
    );
    actionButton(
      'practice',
      '401 ONLY',
      center - 104 * u,
      y + 32 * u,
      80 * u,
      20 * u,
      game.practice,
    );
    featuredCodes(y + 52 * u + 7, strip);
    const garageWidth = width < 280 ? 44 : 58;
    actionButton('garage', 'GARAGE', width - 51 - garageWidth / 2, 8, garageWidth, 17, () => account(true));
  }
  function banner(text, y, maxSize, color = white) {
    const size = Math.min(maxSize, (width - 24) / (6 * text.length));
    const w = (6 * text.length + 5) * size;
    panel(center - w / 2, y - 3, w, size * 7 + 7, ink, ink, 1);
    letters(text, center, y, size, color, 0, size * 0.2);
  }
  function touchPads(pads = state.event.controls) {
    const w = Math.min((width - 10) / pads.length, pads.length === 1 ? 135 : 70);
    const h = Math.min(height * 0.092, 34),
      y = height - h - 4;
    pads.forEach(([key, caption], i) => {
      if (!key) return;
      const x = center + (i - (pads.length - 1) / 2) * w;
      panel(
        x - w / 2 + 1,
        y,
        w - 2,
        h,
        input.down(key) ? white : key === 'Space' ? mint : gold,
        ink,
        1.5,
      );
      const size = Math.min((w - 9) / (caption.length * 6), caption.length === 1 ? 2 : 1.4);
      letters(caption, x, y + h / 2 - size * 3.5, size, ink, 0, size * 0.2);
      region(state.event.name + key + caption, caption, x - w / 2, y, w, h, null, key);
    });
  }
  function hud() {
    if (state.phase === 'push') {
      const progress = state.wallet.pushes;
      const y = height * 0.4;
      box(0, 0, width, height, '#150e2bd9');
      cornerButtons();
      banner('OUT OF GAS!', y - 27, 2.4, gold);
      banner(input.touch ? 'TAP PUSH 4 TIMES!' : 'MASH SPACE 4 TIMES!', y, 1.6);
      banner(
        progress === 4 ? 'SAVED 10 MIN!' : progress + '/4   CAA ON HOLD...',
        y + 22,
        1.2,
        mint,
      );
      box(center - 90, y + 40, (180 * state.phaseTime) / game.pushSeconds, 3, gold);
      if (input.touch) {
        touchPads([['Space', 'PUSH']]);
      }
      return;
    }
    if (state.phase === 'recall' || state.event === Parking) {
      return ParkingArt.hud(graphics, game, input, viewport, cornerButtons, touchPads);
    }
    if (state.event === CoffeeShop) {
      return drawCoffeeHud(graphics, game, input, viewport, cornerButtons, touchPads);
    }
    if (state.event === Drive) {
      return dashboard(viewport);
    }
    if (state.event === Union) {
      return drawUnionHud(graphics, game, input, viewport, cornerButtons, touchPads);
    }
    if (state.event === Sardines) {
      return drawSardinesHud(graphics, game, input, viewport, cornerButtons, touchPads);
    }
    const { event, phase } = state;
    const scale = clamp(width / 360, 0.8, 1.12);
    const count = state.playlist.length;
    const round = state.stage + 1;
    const fraction = state.remaining / event.duration;
    if (state.flash > 0) {
      box(0, 0, width, height, event === SpeedTrap ? '#fffbe54a' : '#ff3c3138');
    }
    panel(7, 7, width - 61, 19, ink);
    const info = round + '/' + count + ' ' + event.name;
    letters(info, 12, 13, Math.min(1 * scale, (width - 135) / (info.length * 6)), white, -1);
    const low = state.wallet.range <= 12 && !state.wallet.dry;
    letters(
      low ? 'GAS ' + Math.ceil(state.wallet.range) + ' KM' : state.score + ' PTS',
      width - 60,
      13,
      0.98 * scale,
      low ? '#ff9976' : gold,
      1,
    );
    box(9, 23, (width - 65) * fraction, 2.5, fraction > 0.25 ? mint : red);
    cornerButtons();
    const offset = Math.max(
      height * 0.13,
      height * 0.52 - Math.min(width / 243, height / 270) * 110,
    );
    const cue = event.command;
    const small = width < 320;
    banner(cue, offset, small ? 1.95 : 2.22, gold);
    const hint = event.hint(state, input.touch);
    banner(hint, offset + 21, small ? 1 : 1.04);
    const footer = input.touch ? height - Math.min(height * 0.092, 34) - 21 : height - 26;
    const line = 'COFFEE ' + state.coffee + '%';
    panel(6, footer, width - 12, 17, ink);
    letters(line, 13, footer + 5, scale, white, -1);
    letters(
      'GOAL ' + state.hits + '/' + event.goal,
      center,
      footer + 5,
      scale,
      state.hits >= event.goal ? mint : gold,
    );
    letters(
      '$' + Math.floor(state.wallet.cash) + '  ' + Math.ceil(state.remaining) + 'S',
      width - 13,
      footer + 5,
      scale,
      white,
      1,
    );
    if (input.touch) {
      touchPads();
    }
    if (phase === 'active') {
      if (state.toastTime > 0) {
        banner(
          state.toast.text,
          Math.min(height * 0.8, footer - 14),
          1.15,
          state.toast.positive ? mint : '#ff957a',
        );
      }
      return;
    }
    const ready = phase === 'ready';
    const result = state.results.at(-1);
    const headline = ready ? event.command : result.passed ? event.win : event.lose;
    const detail = ready
      ? event.tip
      : result.hits + ' / ' + result.total + ' CLEARED   +' + result.points + ' BONUS';
    const w = Math.min(width - 10, 330),
      y = height / 2 - 36;
    const accent = ready ? gold : result.passed ? mint : '#ff9064';
    box(0, 0, width, height, '#140d299e');
    panel(center - w / 2, y, w, 75, ink, accent, 2);
    letters(
      ready
        ? 'ROUND ' + round + ' / ' + count + '   ' + event.name
        : result.passed
          ? 'PASSED!'
          : 'OUCH!',
      center,
      y + 9,
      1.05,
      accent,
    );
    const size = Math.min(2.45, (w - 20) / (headline.length * 6));
    letters(headline, center, y + 32 - size * 3.5, size, white, 0, size * 0.25);
    letters(detail, center, y + 51, Math.min(1.18, (w - 18) / (detail.length * 6)), accent);
    box(
      center - w / 2 + 7,
      y + 66,
      ((w - 14) * state.phaseTime) / (ready ? game.readySeconds : game.resultSeconds),
      3,
      accent,
    );
  }
  function account(garage) {
    const dialog = document.getElementById('account');
    dialog.replaceChildren();
    function add(tag, text) {
      const el = document.createElement(tag);
      el.textContent = text;
      dialog.append(el);
      return el;
    }
    add('h2', garage ? 'GARAGE' : 'BANK STATEMENT').id = 'accountTitle';
    if (garage) {
      const profile = Wallet.profile;
      add(
        'p',
        'Savings ' +
          Wallet.money(profile.bank) +
          (profile.sessionOnly ? ' / this session only' : ''),
      );
      add(
        'p',
        'Finish a full day to save your profit. Upgrades and insurance apply to Random Day. Daily drivers get the same stock car.',
      );
      add('p', 'Next Random Day premium ' + Wallet.money(profile.premium));
      for (const [id, [cost, name, detail]] of Object.entries(Wallet.shop)) {
        const owned = profile.owned.includes(id);
        const btn = add('button', name + ' / ' + (owned ? 'OWNED' : Wallet.money(cost)));
        btn.disabled = owned || profile.bank < cost;
        btn.onclick = () => {
          Wallet.buy(id);
          account(true);
        };
        add('small', detail + (!owned && btn.disabled ? ' Insufficient funds.' : ''));
      }
    } else {
      for (const entry of state.wallet.lines) {
        add('p', entry);
      }
    }
    add('button', 'BACK').onclick = () => dialog.close();
    if (!dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  }
  function passes() {
    return state.results.filter((r) => r.passed).length;
  }
  function receipt() {
    return [
      'TORONTO TRAFFIC TYCOON - ' + state.day,
      'CODE ' + state.seed + ' / ' + looks.label + ' / ' + state.score + ' PTS',
      ...state.results.map(
        (r) => r.name + ' ' + r.hits + '/' + r.total + (r.passed ? ' PASS' : ' MISS'),
      ),
      'TIME ' + state.elapsed.toFixed(1) + ' S / ETA ' + game.eta() + ' MIN',
      'COFFEE ' + state.coffee + '%',
      ...state.wallet.lines,
    ].join('\n');
  }
  async function copyCard() {
    try {
      await navigator.clipboard.writeText(receipt());
      state.cardCopied = true;
    } catch {
      window.prompt('Copy your disaster card', receipt());
    }
  }
  function overlay() {
    if (state.mode === 'play') {
      hud();
      return;
    }
    box(0, 0, width, height, '#18112c99');
    const w = Math.min(300, width - 14),
      h = state.mode === 'pause' ? 154 : 242,
      x = center - w / 2,
      y = (height - h) / 2;
    panel(x - 2, y - 2, w + 4, h + 4, ink);
    panel(x, y, w, h, '#29213f', graphics.look.accent, 1.5);
    function row(s, dy, c = white, size = 1.09) {
      letters(s, center, y + dy, Math.min(size, (w - 14) / (6 * s.length)), c);
    }
    const home = () => game.changeMode('title');
    if (state.mode === 'pause') {
      row('PIT STOP', 16, gold, 2.6);
      row('P OR ESC TO RESUME', 45);
      actionButton('resume', 'RESUME', center, y + 64, 136, 28, game.pause, true);
      actionButton('restart', 'RESTART', center - 54, y + 108, 92, 22, game.retry);
      actionButton('home', 'TITLE', center + 54, y + 108, 92, 22, home);
    } else if (state.mode === 'help') {
      row('HOW TO PLAY', 15, gold, 2.2);
      row('DAILY - SAME DAY, SAME FIVE STOPS', 43, mint);
      row('RANDOM - FIVE STOPS SHUFFLED', 59, mint);
      row('C / QUICK COFFEE    H / COFFEE RUSH', 75, mint);
      row('401 - PRACTICE A RANDOM ROAD', 98);
      row(input.touch ? 'USE THE PADS BELOW EACH SCENE' : 'ARROWS OR WASD AND SPACE TO PLAY', 115);
      row(input.touch ? 'TAP PAUSE TO TAKE A BREAK' : 'P PAUSES. C STARTS A COFFEE RUN.', 132);
      row('MISSES ADD TO YOUR BILL AND ETA.', 153, gold);
      row('T / PICK A LOOK ON THE TITLE SCREEN', 170, graphics.look.accent);
      actionButton('begin', 'DAILY', center - 51, y + 194, 100, 28, game.start, true);
      actionButton('back', 'BACK', center + 59, y + 194, 86, 28, home);
      row('UNOFFICIAL HOBBY GAME - MADE FOR FUN', 228, white, 1);
    } else {
      const solo = state.event === CoffeeShop && state.playlist.length === 1;
      row(state.day + '  /  CODE ' + state.seed, 6, mint, 1);
      row(looks.label, 17, graphics.look.accent, 1);
      row(
        state.rush
          ? 'SHIFT OVER!'
          : solo
            ? state.task.perfect
              ? 'PERFECT POUR!'
              : passes()
                ? 'CAFFEINATED!'
                : 'DECAF DISASTER!'
            : 'DISASTER CARD',
        29,
        gold,
        2,
      );
      row(state.score + ' PTS   /   ' + passes() + ' OF ' + state.results.length + ' PASSED', 54);
      if (state.rush) {
        row('BEST STREAK ' + state.wallet.best + ' / RECORD ' + state.rush.record, 78, mint, 1.24);
        row(state.task.card.shift, 96);
        row(state.task.punch, 117, gold);
      } else {
        state.results.forEach((result, i) => {
          const at = y + 74 + i * 13;
          letters(result.name, x + 14, at, 1, white, -1);
          letters(
            (result.impacts === undefined ? '' : result.impacts + ' HIT / ') +
              result.hits +
              '/' +
              result.total +
              ' ' +
              (result.passed ? 'PASS' : 'MISS'),
            x + w - 14,
            at,
            1,
            result.passed ? mint : '#ff9c77',
            1,
          );
        });
      }
      if (solo && !state.rush) {
        row(state.task.punch, 98, white);
        row(state.task.receipt, 117, mint);
      }
      row(
        'COFFEE ' +
          state.coffee +
          '%   ETA ' +
          game.eta() +
          ' MIN   ' +
          Wallet.money(state.wallet.net),
        146,
        gold,
      );
      actionButton('again', 'REPLAY', center - 54, y + 165, 102, 26, game.retry, true);
      actionButton(
        'new',
        solo || state.practice ? 'NEW RUN' : 'RANDOM DAY',
        center + 54,
        y + 165,
        102,
        26,
        state.rush
          ? game.coffeeRush
          : solo
            ? game.coffeeRun
            : state.practice
              ? game.practice
              : game.randomDay,
      );
      actionButton(
        'copy',
        state.cardCopied ? 'COPIED!' : 'COPY CARD',
        center - 76,
        y + 201,
        72,
        23,
        copyCard,
      );
      actionButton('statement', 'RECEIPT', center, y + 201, 74, 23, () => account(false));
      actionButton('home', 'TITLE', center + 76, y + 201, 72, 23, home);
    }
  }
  return { resize, render };
}
