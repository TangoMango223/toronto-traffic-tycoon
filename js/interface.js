'use strict';

function createInterface(graphics, game, input, menus, looks) {
  const { box, letters, panel } = graphics;
  const { ink, white, gold, red, mint } = graphics.palette;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const { state } = game;
  const controls = document.getElementById('controls');
  const buttons = {};
  const standalone = matchMedia('(display-mode: standalone)');
  function canFullscreen() {
    return !!document.fullscreenEnabled && typeof document.documentElement.requestFullscreen === 'function' &&
      !navigator.standalone && !standalone.matches;
  }
  let hover = '',
    frame = 0;
  const reports = createReports(game, looks);
  const touchArt = input.mobile && createTouchArt(graphics);
  const dashboard = createDashboard(graphics, game, input, cornerButtons, touchPads);
  let width, height, center, wide, viewport, lastTitle, stackRecords, target;
  function resize(view) {
    viewport = view;
    lastTitle = null;
    ({ width, height, center, wide, target } = view);
    stackRecords = width < 390;
  }
  function render() {
    // The road moves behind a static title. Repaint the large overlay only on changes.
    const title = state.mode === 'title';
    if (title && lastTitle?.look === graphics.look && lastTitle.hover === hover &&
        lastTitle.fullscreen === canFullscreen()) return;
    lastTitle = title ? { look: graphics.look, hover, fullscreen: canFullscreen() } : null;
    graphics.beginInterface();
    frame++;
    if (title) {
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
    const u = Math.min(height / 306, width / (wide ? 392 : 325)),
      y = Math.max(stackRecords ? 64 : 38, target + 14, height * (wide ? 0.05 : 0.097));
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
          const b = [1.04, 0.51, 0.96, 0][pass] * sx;
          for (let j = 0; j < 9; j++) {
            const row = TitleGlyphs[ch][j],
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
      controls.append(el);
      buttons[id] = el;
      el.onpointerenter = () => (hover = id);
      el.onpointerleave = () => (hover = '');
      if (key) {
        input.bindPad(el, key, game.press, game.release);
      } else {
        el.onclick = () => {
          // Let a modal remember its trigger so Back and Escape restore focus.
          action();
          if (document.activeElement === el) el.blur();
        };
      }
    }
    // Reused buttons can change captions between frames, e.g. COPY CARD to COPIED!
    if (el.textContent !== name) {
      el.textContent = name;
      el.setAttribute('aria-label', name);
      el.title = name;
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
    // Match the two side-by-side title buttons to the longer caption.
    const length = id === 'modes' ? 'REPLAY CODES'.length : name.length;
    const cells = length * 6 + (primary ? 10 : 0);
    let size = Math.min((w - 12) / cells, h * 0.061);
    if (state.mode === 'title') {
      // Keep the bitmap strokes uniform when a whole-pixel size fits.
      const snapped = Math.round(size * viewport.uiScale) / viewport.uiScale;
      if (snapped * cells <= w - 6 && snapped >= size * 0.85) size = snapped;
    }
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
      state.mode === 'title' && size * viewport.uiScale < 2.5 ? 0 : size * 0.28,
    );
    region(id, name, x - w / 2, y, w, h, act);
  }
  function lookButton() {
    const look = graphics.look;
    const hot = hover === 'look';
    const x = 9, y = 6, w = width < 320 ? 64 : 121, h = 25;
    panel(x, y + 2, w, h, ink);
    panel(x, y, w, h, hot ? '#484062' : '#29213f', hot ? white : look.accent, 1);

    // A tiny version of the active skyline, with its own CN Tower.
    const left = x + 3, top = y + 3;
    const night = look === Looks.night;
    const snow = look === Looks.lake;
    const sky = look.sky;
    for (let i = 0; i < sky.length; i++) {
      box(left, top + i * 4, 28, i === 4 ? 3 : 4, sky[i][1]);
    }
    graphics.oval(left + 19, top + 7, 5, 5, night ? '#fff9c9' : '#fff4ae');
    if (night) {
      graphics.oval(left + 21, top + 6, 4, 4, sky[1][1]);
    } else if (!snow) {
      for (const row of [8, 10]) box(left + 14, top + row, 11, 1, sky[3][1]);
    }
    if (night || snow) {
      for (const [a, b] of [[2, 4], [6, 8], [12, 2], [25, 5], [13, 10]]) {
        box(left + a, top + b, 1, 1, white);
      }
    }
    const skyline = [7, 4, 3, 6, 4, 3, 8];
    skyline.forEach((height, i) => {
      const roof = top + 19 - height;
      box(left + i * 4, roof, 4, height, look.near[i % 2]);
      if (snow) box(left + i * 4, roof, 4, 1, white);
      box(left + i * 4 + 1, roof + 2, 1, 1, look.accent);
    });
    box(left + 9, top + 3, 1, 14, ink);
    box(left + 7, top + 8, 5, 2, ink);
    box(left + 8, top + 10, 3, 1, ink);
    box(left + 9, top + 2, 1, 1, red);
    letters('LOOK', x + 35, y + (width < 320 ? 9 : 4), 0.93, look.accent, -1, 0.12);
    if (width >= 320) {
      letters(look.name, x + 35, y + 13, 1, white, -1, 0.17);
      for (let i = 0; i < 4; i++) {
        box(x + w - 11 + i, y + 11 + i, 7 - 2 * i, 1, look.accent);
      }
    }
    region('look', 'LOOK (T)', x, y, w, Math.max(h, target), looks.open);
    const caption = 'LOOK ' + look.name;
    if (buttons.look.title !== caption) {
      buttons.look.id = 'lookButton';
      buttons.look.title = caption;
      buttons.look.setAttribute('aria-label', caption + ' (T)');
    }
  }
  function mobileCorners() {
    const size = Math.max(target, 26);
    let right = width - 6;
    function icon(id, label, action) {
      right -= size;
      touchArt.corner(id, right, 5, size);
      region(id, label, right, 5, size, size, action);
      right -= 5;
    }
    if (state.mode !== 'title') return icon('pause', 'Pause drive', game.pause);
    lookButton();
    icon('help', 'How to play', () => game.changeMode('help'));
    icon('settings', 'SETTINGS', () => menus.openSettings(buttons.daily));
    if (canFullscreen()) icon('full', 'Toggle fullscreen', () => toggleGameFullscreen(true));
  }
  function cornerButtons() {
    if (input.mobile) return mobileCorners();
    const y = state.mode === 'title' ? 10 : 8,
      b = 17,
      a = width - b - 9;
    if (state.mode === 'title') lookButton();
    for (let i = 0; i < 2; i++) {
      const x = a - i * 21,
        id = i ? (state.mode === 'title' ? 'help' : 'pause') : 'full';
      if (id === 'full' && !canFullscreen()) {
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
        region(id, 'Toggle fullscreen', x, y, b, b, () => toggleGameFullscreen(false));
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
  function featuredGame(id, name, x, y, u, stacked, play) {
    const train = id === 'union';
    const accent = train ? mint : '#ffad62';
    const w = (stacked ? 108 : 74) * u, h = (stacked ? 36 : 61) * u;
    const left = x - w / 2;
    panel(left, y + 2, w, h, ink);
    panel(left, y, w, h, hover === id ? '#484062' : '#241f3e', accent, 1.5 * u);

    const cx = stacked ? left + 20 * u : x;
    const cy = y + (stacked ? 18 : 17) * u;
    gameIcon(id, accent, cx, cy, u);
    const size = Math.max(1.45 * u, Math.floor(1.8 * u * viewport.uiScale) / viewport.uiScale);
    const mid = y + (stacked ? 18 : 44) * u;
    name.split(' ').forEach((word, i) => {
      letters(word, stacked ? x + 15 * u : x, mid + (i * 9 - 8) * size, size, i ? accent : white);
    });
    region(id, name, left, y, w, h, play);
  }
  function gameIcon(id, accent, cx, cy, u) {
    const colors = { a: accent, w: white, k: ink, g: gold, b: '#76b4ef',
      s: '#565781', o: '#ed742c', r: '#e5354b' };
    const rows = GameIcons[id];
    const pixel = (id === 'union' ? 2 : 1.5) * u;
    rows.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        const color = colors[line[i]];
        if (color) box(cx + (i - line.length / 2) * pixel, cy + (j - rows.length / 2) * pixel, pixel, pixel, color);
      }
    });
  }
  // Keep native dialog buttons for focus and keyboard navigation. Paint both layouts once.
  for (const card of menus.gameCards) {
    const accent = card.color;
    card.button.style.borderColor = accent;
    card.button.append(gameCard(card, accent, false), gameCard(card, accent, true));
  }
  function gameCard({ id, name, goal, key }, accent, stacked) {
    const u = 4;
    const w = stacked ? 232 : 138;
    const h = stacked ? 42 : 72;
    return graphics.offscreen(w * u, h * u, () => {
      gameIcon(id, accent, (stacked ? 23 : w / 2) * u, (stacked ? 21 : 19) * u, u);
      if (!input.touch) {
        const keyX = (stacked ? w - 16 : 15) * u;
        const keyY = (stacked ? 13 : 8) * u;
        panel(keyX - 8 * u, keyY, 16 * u, 16 * u, accent, ink, u);
        letters(key, keyX, keyY + 3.5 * u, 1.3 * u, ink);
      }
      const textX = (w / 2 + (stacked ? 7 : 0)) * u;
      const textY = (stacked ? 9 : 37) * u;
      letters(name, textX, textY, Math.min(1.8, 21 / name.length) * u, white);
      letters(goal, textX, textY + 18 * u, 1.08 * u, accent);
    });
  }
  function drawTitle() {
    logo();
    const focused = game.threeGameFocus;
    const stacked = width < height;
    const u = stacked ? Math.min(width / 248, height / 400, 1.32)
      : Math.min(width / 394, height / 270, 1.32);
    const primary = Math.max(31 * u, target);
    const secondary = Math.max(25 * u, target);
    const row = height - (stacked && !focused ? 51 : 10) * u - secondary;
    actionButton('daily', 'DAILY COMMUTE', center, row - primary - 5 * u, 224 * u, primary, game.start, true);
    actionButton('modes', 'GAME MODES', center - 58 * u, row, 108 * u, secondary, menus.openModes);
    actionButton('codes', focused ? 'CHEAT CODES' : 'REPLAY CODES', center + 58 * u, row, 108 * u, secondary, menus.openCode);
    if (focused) {
      buttons.daily.setAttribute('aria-description', 'Play all ' + game.lineup.daily.length + ' games in order');
      cornerButtons();
      if (!input.mobile) actionButton('settings', 'SETTINGS', width - 92, 8, 72, 21, () => menus.openSettings(buttons.daily));
      return;
    }
    const offset = (stacked ? 58 : 157) * u;
    const top = stacked ? height - 46 * u : row - primary - 5 * u;
    featuredGame('union', Union.name, center - offset, top, u, stacked, () => game.practice(Union));
    featuredGame('rush', 'COFFEE RUSH', center + offset, top, u, stacked, game.coffeeRush);
    cornerButtons();
    actionButton('records', 'RECORDS', width - (stackRecords ? 82 : 222), stackRecords ? 34 : 8, 62, 21, reports.openRecords);
    const compact = width < 320;
    actionButton('settings', 'SETTINGS', width - (compact ? 134 : 150), 8, compact ? 58 : 72, 21,
      () => menus.openSettings(buttons.daily));
    actionButton('garage', 'GARAGE', width - (compact ? 76 : 80), 8, compact ? 49 : 58, 21, reports.openGarage);
  }
  function banner(text, y, maxSize, color = white) {
    const size = Math.min(maxSize, (width - 24) / (6 * text.length));
    const w = (6 * text.length + 5) * size;
    panel(center - w / 2, y - 3, w, size * 7 + 7, ink, ink, 1);
    letters(text, center, y, size, color, 0, size * 0.2);
  }
  function touchPads(pads = state.event.controls) {
    const split = input.mobile && state.event === SpeedTrap;
    const right = input.swipes && !split;
    const steering = input.mobile && !input.swipes && state.event === Drive;
    const maxWidth = split ? viewport.pedalWidth : right ? viewport.actionWidth
      : steering ? viewport.buttonWidth : pads.length === 1 ? 135 : 70;
    const w = Math.min((width - (input.mobile ? 20 : 10)) / pads.length, maxWidth);
    const h = viewport.padHeight, y = height - h - 4;
    pads.forEach(([key, caption], i) => {
      if (!key) return;
      const x = split ? (i ? width - 10 - w / 2 : 10 + w / 2)
        : steering && i < 2 ? 10 + (i + 0.5) * w
        : right || steering ? width - 10 - (pads.length - i - 0.5) * w
        : center + (i - (pads.length - 1) / 2) * w;
      if (touchArt) touchArt.pad(caption, x, y, w, h, input.down(key));
      else {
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
      }
      region(state.event.name + key + caption, caption, x - w / 2, y, w, h, null, key);
    });
  }
  function cameraResults(photos) {
    const w = Math.min(83, (width - 10) / SpeedTrap.total);
    const y = height - 53;
    photos.forEach(({ speed, band, outcome }, i) => {
      const x = center + (i - (photos.length - 1) / 2) * w;
      const color = outcome === 'CLEAR' ? mint : '#ff957a';
      panel(x - w / 2 + 2, y, w - 4, 46, ink, color, 1.5);
      letters(speed + ' KM/H', x, y + 6, 1, white);
      letters(band, x, y + 19, 1, gold);
      letters(outcome, x, y + 32, Math.min(1, (w - 10) / (6 * outcome.length)), color);
    });
  }
  function cameraTally(rounds) {
    return rounds.map((hits, i) => 'R' + (i + 1) + ' ' + hits + '/4').join('   ');
  }

  function cameraHud(t, offset) {
    const goal = t.cameraRounds.length * 3, total = t.shots.length;
    const n = t.photos.length;
    const shot = t.shots[n];
    const special = cameraEvents[shot.event];
    const photo = t.photos.at(-1);
    if (special) {
      drawCameraCue(graphics, center, offset - 3, t, special, shot.event);
    } else {
      banner(input.touch ? 'MATCH THE TARGET' : SpeedTrap.hint(), offset, 1.35, white);
    }
    if (photo) {
      const caption = photo.outcome === 'TOO SLOW' ? state.toast.text : photo.outcome;
      banner('LAST ' + photo.speed + ' KM/H / ' + photo.band + ' / ' + caption,
        offset + 37, 1.08, photo.outcome === 'CLEAR' ? mint : '#ff957a');
    }
    const need = goal - state.hits, left = total - n;
    const status = need <= 0 ? 'PASSED' : need > left ? 'GOAL MISSED' : 'NEED ' + need + ' OF ' + left + ' LEFT';
    if (input.mobile) {
      const tally = state.hits + '/' + total + ' CLEAR    ' + Wallet.money(state.wallet.cash);
      const size = Math.min(1.25, (width - 2 * viewport.pedalWidth - 28) / (6 * Math.max(tally.length, status.length)));
      letters(tally, center, height - 33, size, white);
      letters(status, center, height - 18, size, need > left ? '#ff957a' : mint);
      touchPads();
      return;
    }
    const footer = input.touch ? height - viewport.padHeight - 24 : height - 28;
    const scale = Math.min(1.15, (width - 26) / 234);
    panel(6, footer, width - 12, 19, ink);
    letters(state.hits + '/' + total + ' CLEAR', 12, footer + 6, scale, white, -1);
    letters(status, center, footer + 6, scale, need > left ? '#ff957a' : mint);
    letters(Wallet.money(state.wallet.cash), width - 12, footer + 6, scale, gold, 1);
    if (input.touch) touchPads();
  }

  function hud(cue) {
    if (state.phase === 'active' && state.task.police) {
      drawPoliceHud(graphics, viewport, game, region, input.touch);
      if (input.mobile && state.task.police.phase === 'brake') touchPads([SpeedTrap.controls[0]]);
      cornerButtons();
      return;
    }
    if (state.event === GasRun) {
      cornerButtons();
      const cue = input.touch ? 'TAP STOP AT $20.00' : 'SPACE AT $20.00';
      banner(cue, height * 0.12, 1.8, gold);
      if (state.phase === 'active' && input.touch) {
        touchPads([['Space', 'STOP']]);
      }
      return;
    }
    if (state.phase === 'push') {
      const progress = state.wallet.pushes;
      const y = height * 0.4;
      box(0, 0, width, height, '#150e2bd9');
      cornerButtons();
      banner('OUT OF GAS!', y - 27, 2.4, gold);
      const prompt = (input.touch ? 'TAP PUSH ' : 'MASH SPACE ') + progress + '/4';
      banner(progress === 4 ? 'SAVED 10 MIN!' : prompt, y, 1.6, mint);
      box(center - 90, y + 24, (180 * state.phaseTime) / game.pushSeconds, 3, gold);
      if (input.touch && progress < 4) {
        touchPads([['Space', 'PUSH']]);
      }
      return;
    }
    if (state.phase === 'recall' || state.event === Parking) {
      return ParkingArt.hud(graphics, game, input, viewport, cornerButtons, touchPads, actionButton);
    }
    if (state.event === CoffeeRush) {
      return drawRushHud(graphics, game, input, viewport, cornerButtons, touchPads, cue);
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
    const camera = state.task.cameraRounds;
    const fraction = phase === 'active'
      ? state.remaining / (camera ? state.task.duration : event.duration)
      : state.phaseTime / (phase === 'ready' ? game.readySeconds : state.task.resultSeconds ?? game.resultSeconds);
    if (state.flash > 0) {
      box(0, 0, width, height, event === SpeedTrap ? '#fffbe54a' : '#ff3c3138');
    }
    panel(7, 7, width - 61, 19, ink);
    const index = camera && Math.min(state.task.photos.length, state.task.shots.length - 1);
    const info = camera
      ? (width >= 345 ? ['BLOOR', 'DUFFERIN', 'DVP'][Math.floor(index / 4)] + ' / ' : '') +
        'ROUND ' + (1 + Math.floor(index / 4)) + '/' + camera.length + '  PHOTO ' + (1 + index % 4) + '/4'
      : round + '/' + count + ' ' + event.name;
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
    if (phase === 'result') {
      const result = state.results.at(-1);
      const accent = result.passed ? mint : '#ff9064';
      banner(result.passed ? event.win : event.lose, offset, 2, accent);
      const outcome = result.passed ? ' PASS  +' + result.points + ' PTS' : ' MISS';
      banner(result.hits + '/' + result.total + outcome, offset + 21, 1.2);
      if (camera) banner(cameraTally(camera), offset + 39, 1.1, white);
      if (event === SpeedTrap) cameraResults(state.task.photos.slice(-4));
      return;
    }
    if (camera) return cameraHud(state.task, offset);
    if (phase === 'ready') {
      banner(event.command, offset, 2, gold);
    }
    if (!input.touch) {
      banner(event.hint(), phase === 'ready' ? offset + 23 : offset, 1.45, white);
    }
    if (phase === 'ready') {
      if (input.touch) touchPads();
      return;
    }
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
      Wallet.money(state.wallet.cash) + '  ' + Math.ceil(state.remaining) + 'S',
      width - 13,
      footer + 5,
      scale,
      white,
      1,
    );
    if (input.touch) {
      touchPads();
    }
    const photo = event === SpeedTrap && state.task.photos.at(-1);
    if (photo) {
      const caption = photo.outcome === 'TOO SLOW' ? state.toast.text : photo.outcome;
      banner(
        'LAST PHOTO  ' + photo.speed + ' KM/H  /  ' + photo.band + '  /  ' + caption,
        offset + 24, 1.2, photo.outcome === 'CLEAR' ? mint : '#ff957a',
      );
    } else if (state.toastTime > 0) {
      banner(
        state.toast.text,
        Math.min(height * 0.8, footer - 14),
        1.15,
        state.toast.positive ? mint : '#ff957a',
      );
    }
  }
  function firstMove(cue) {
    const span = Math.min(332, width - 2 * Math.max(target + 20, 52));
    const top = width < 390 ? Math.max(target + 14, 39) : 12;
    const w = width < 390 ? width - 18 : span;
    panel(center - w / 2, top, w, 74, ink, graphics.look.accent, 2);
    function fit(text, y, max, color) {
      const size = Math.min(max, (w - 18) / (6 * text.length));
      letters(text, center, top + y - size * 3.5, size, color, 0, size * 0.14);
    }
    fit(cue.title, 14, 1.34, mint);
    fit(cue.action, 36, 2.35, gold);
    fit(cue.goal, 59, 1.55, white);
  }
  function instructionBar(cue) {
    // Keep the coffee hold and camera pads available during the countdown.
    const pads = input.touch && (game.lineup.byEvent.get(state.event)?.earlyPads ||
      (state.event === CoffeeShop && CoffeeShop.canHoldEarly(state.task.card.kind)));
    const h = Math.max(26, target);
    const y = height - h - 5 - (pads && (!input.mobile || width < 420) ? viewport.padHeight + 3 : 0);
    const timed = game.instructionTime > 0;
    const extra = (timed ? 76 : 0) + (input.touch ? 0 : 52);
    const left = center - (extra + 105) / 2;
    panel(left, y, extra + 105, h, ink);
    if (timed) {
      letters('AUTO ' + Math.ceil(state.phaseTime) + 'S', left + 38, y + h / 2 - 5, 1.32, mint);
      box(left + 5, y + h - 5, 66 * state.phaseTime / game.readySeconds, 2, mint);
    }
    const x = left + (timed ? 76 : 0);
    actionButton('startNow', 'START NOW', x + 52.5, y, 105, h, game.startNow, true);
    if (cue) {
      const description = [cue.title, cue.action, cue.goal].join('. ');
      if (buttons.startNow.ariaDescription !== description) buttons.startNow.ariaDescription = description;
    }
    if (!input.touch) letters('ENTER', x + 131, y + 9, 1.22, white);
  }
  function overlay() {
    if (state.mode === 'play') {
      const card = game.threeGameFocus && state.phase === 'ready' && game.lineup.byEvent.get(state.event);
      const cue = card ? card.ready(state, input) : null;
      if (cue && !card.inlineCue) {
        firstMove(cue);
        if (input.touch && card.earlyPads) touchPads();
        cornerButtons();
      } else hud(cue);
      if (state.phase === 'ready') instructionBar(cue);
      return;
    }
    box(0, 0, width, height, '#18112c99');
    const shortRun = state.playlist?.length === 1;
    if (state.mode === 'help' && game.threeGameFocus) {
      const cards = game.lineup.cards;
      const w = Math.min(360, width - 16), left = center - w / 2;
      const back = Math.max(28, target);
      const step = Math.min(48, (height - back - 68) / cards.length);
      const h = 50 + step * cards.length + back, y = (height - h) / 2;
      panel(left, y, w, h, ink, graphics.look.accent, 2);
      letters('HOW TO PLAY', center, y + 11, 2.1, gold);
      const descriptions = [];
      cards.forEach(({ id, event, color, help }, i) => {
        const mid = y + 34 + (i + 0.5) * step;
        box(left + 6, mid - step / 2, w - 12, step - 3, '#302748');
        gameIcon(id, color, left + 32, mid - 2, Math.min(1, step / 37));
        letters(event.name, left + 59, mid - 15, 1.4, color, -1);
        const hint = help(input);
        descriptions.push(event.name + '. ' + hint);
        letters(hint, left + 59, mid + 1, Math.min(1.5, (w - 69) / (6 * hint.length)), white, -1);
      });
      actionButton('back', 'BACK', center, y + h - back - 9, 120, back, () => game.changeMode('title'), true);
      const description = descriptions.join('. ');
      if (buttons.back.ariaDescription !== description) buttons.back.ariaDescription = description;
      return;
    }
    if (input.mobile && state.mode === 'pause') {
      const size = Math.max(31, target), top = (height - 3 * size - 12) / 2 + 12;
      panel(center - 128, top - 36, 256, 3 * size + 58, '#29213f', graphics.look.accent, 2);
      letters('PAUSED', center, top - 27, 2.2, gold);
      actionButton('resume', 'RESUME', center, top, 232, size, game.pause, true);
      actionButton('restart', 'RESTART', center - 60, top + size + 6, 112, size, game.retry);
      actionButton('home', 'TITLE', center + 60, top + size + 6, 112, size, () => game.changeMode('title'));
      const bottom = top + 2 * (size + 6);
      const full = canFullscreen();
      actionButton('pauseSettings', 'SETTINGS', full ? center - 60 : center, bottom, full ? 112 : 232, size,
        () => menus.openSettings(buttons.resume));
      if (full) {
        actionButton('full', 'FULLSCREEN', center + 60, bottom, 112, size, () => toggleGameFullscreen(true));
      }
      return;
    }
    const primaryH = Math.max(26, target), secondaryH = Math.max(23, target);
    const extraHeight = primaryH + secondaryH - 49;
    const w = Math.min(300, width - 14),
      h = state.mode === 'pause' ? 154
        : state.mode === 'help' ? Math.max(168, target + 138)
        : state.event === GasRun ? 140 : Math.min(height - 8, (shortRun ? 206 : 248) + extraHeight),
      x = center - w / 2,
      y = (height - h) / 2;
    panel(x - 2, y - 2, w + 4, h + 4, ink);
    panel(x, y, w, h, '#29213f', graphics.look.accent, 1.5);
    function row(s, dy, c = white, size = 1.09) {
      letters(s, center, y + dy, Math.min(size, (w - 14) / (6 * s.length)), c);
    }
    const home = () => game.changeMode('title');
    if (state.mode === 'pause') {
      row('PAUSED', 14, gold, 2.4);
      actionButton('resume', 'RESUME', center, y + 42, 136, 28, game.pause, true);
      actionButton('restart', 'RESTART', center - 54, y + 80, 96, 25, game.retry);
      actionButton('home', 'TITLE', center + 54, y + 80, 96, 25, home);
      actionButton('pauseSettings', 'SETTINGS', center, y + 114, 204, 25, () => menus.openSettings(buttons.resume));
    } else if (state.mode === 'help') {
      row('HOW TO PLAY', 14, gold, 2.2);
      row('5 STOPS. BEAT THE CLOCK.', 44, mint, 1.3);
      row(input.touch ? 'TAP THE BUTTONS' : 'MOVE  ← ↑ ↓ →  OR WASD', 65, white, 1.2);
      row(input.touch ? 'PAUSE  TOP RIGHT' : 'ACT  SPACE     PAUSE  P / ESC', 82, white, 1.2);
      actionButton('begin', 'DAILY', center - 51, y + 105, 100, 28, game.start, true);
      actionButton('back', 'BACK', center + 59, y + 105, 86, 28, home);
      row('UNOFFICIAL HOBBY GAME', 148, white, 1);
    } else if (state.event === GasRun) {
      const { passed, cents } = state.results[0];
      row('GAS RUN / ' + state.difficulty.label.toUpperCase(), 14, gold, 2);
      row(Wallet.money(cents), 38, passed ? mint : '#ff9c77', 2.4);
      const feedback = cents < 2000 ? 'TOO EARLY!' : cents === 3000 ? 'TIME UP!' : 'TOO LATE!';
      row(passed ? 'PUMP HERO! +150 PTS' : feedback + ' AIM FOR $20.00', 69);
      actionButton('again', 'REPLAY', center - 54, y + 96, 102, 28, game.retry, true);
      actionButton('home', 'TITLE', center + 54, y + 96, 102, 28, home);
    } else {
      const solo = state.event === CoffeeShop && shortRun;
      row(state.day + '  /  ' + state.score + ' PTS', 12, gold, 1.7);
      const pb = state.personalBest;
      row(reports.replayLabel(), pb ? 28 : 32, graphics.look.accent);
      if (pb) {
        const label = pb.improved ? 'NEW PERSONAL BEST!' : 'PERSONAL BEST ' + pb.best + ' PTS';
        row(label + (pb.sessionOnly ? ' / SESSION ONLY' : ''), 40, mint, 1.15);
      }
      const actions = y + h - 67 - extraHeight;
      const more = actions + primaryH + 7;
      // Fit the three results, camera tally and two totals above both rows of buttons.
      const compactDaily = input.mobile && state.focusDaily && actions - y < 158;
      const step = compactDaily ? Math.floor((actions - y - 48) / 6) : 15;
      const first = shortRun ? 62 : compactDaily ? 48 : 56;
      if (state.rush) {
        const record = 'RECORD ' + state.rush.record + (state.rush.sessionOnly ? ' / SESSION ONLY' : '');
        row('BEST STREAK ' + state.wallet.best + ' / ' + record, 55, mint, 1.34);
        row(state.rush.wins + '/' + state.results.length + ' STREETCARS CAUGHT', 75);
      } else if (solo) {
        const passed = state.results[0].passed;
        const outcome = state.task.perfect ? 'PERFECT POUR!' : passed ? 'CAFFEINATED!' : 'DECAF DISASTER!';
        row(outcome, 55, passed ? mint : '#ff9c77', 1.5);
        row(state.task.receipt, 75);
      } else {
        state.results.forEach((result, i) => {
          const at = y + first + i * step;
          letters(result.name, x + 14, at, 1.1, white, -1);
          const tally = result.impacts === undefined
            ? result.hits + '/' + result.total
            : result.impacts + (result.impacts === 1 ? ' HIT' : ' HITS');
          letters(tally + (result.passed ? ' PASS' : ' MISS'), x + w - 14, at,
            1.1, result.passed ? mint : '#ff9c77', 1);
        });
      }
      const cameras = state.results.find(result => result.cameraRounds);
      if (cameras) {
        const bonus = cameras.policePoints ? ' / POLICE +' + cameras.policePoints : '';
        row(cameraTally(cameras.cameraRounds) + bonus, compactDaily ? first + 3 * step : shortRun ? 78 : 108, gold);
      }
      const scoreY = compactDaily ? first + 4 * step : actions - y - (input.mobile ? 32 : 43);
      row(reports.scoreLine(), scoreY, mint);
      const totals = 'COFFEE ' + state.coffee + '%   ETA ' + game.eta() + ' MIN   ';
      row(totals + Wallet.money(state.wallet.net), scoreY + (input.mobile ? step : 20), gold);
      if (state.focusDaily) {
        actionButton('again', 'REPLAY', center, actions, 204, primaryH, game.retry, true);
      } else if (game.canContinueDrive()) {
        actionButton('again', 'REPLAY', center - 54, actions, 102, primaryH, game.retry, true);
        actionButton('new', 'NEXT DRIVE', center + 54, actions, 102, primaryH, game.nextDrive);
      } else {
        actionButton('again', 'REPLAY', center - 54, actions, 102, primaryH, game.retry, true);
        actionButton(
          'new',
          state.rush || solo || state.practice ? 'NEW RUN' : 'RANDOM DAY',
          center + 54,
          actions,
          102,
          primaryH,
          state.rush
            ? game.coffeeRush
            : solo
              ? game.coffeeRun
              : state.practice
                ? () => game.practice(state.practice)
                : game.randomDay,
        );
      }
      actionButton(
        'copy',
        state.cardCopied ? 'COPIED!' : 'COPY CARD',
        center - 76,
        more,
        72,
        secondaryH,
        reports.copyCard,
      );
      actionButton('statement', 'RECEIPT', center, more, 74, secondaryH, reports.openReceipt);
      actionButton('home', 'TITLE', center + 76, more, 72, secondaryH, home);
    }
  }
  return { resize, render };
}
