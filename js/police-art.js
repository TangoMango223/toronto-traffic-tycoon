'use strict';

function drawPoliceRoad({ g, t, edge, bottom, sky, sideCar }) {
  const { box, line, draw, letters } = g;
  const { ink, gold, mint, white } = g.palette;
  const p = t.police;
  draw(sky, 0, 5, edge * 2, bottom + 5);
  box(-edge, 0, edge * 2, bottom, '#393454');
  box(-edge, -6, edge * 2, 8, ink);
  box(-edge, -5, edge * 2, 3, '#9393ac');
  for (let x = -edge - (p.distance * 2.7) % 44; x < edge; x += 44) {
    box(x, 2, 2, 6, '#1d1937');
    box(x, 52, 26, 3, white);
  }
  if (p.phase === 'brake' || p.phase === 'parked') {
    // The front axle is fixed on screen. The shoulder moves in metres.
    const axle = -50;
    const position = distance => axle + (distance - p.distance) * 2.7;
    const [left, right] = Police.bay.map(position);
    box(left, 8, right - left, 36, '#27665e');
    for (let i = 0; i < 5; i++) line(left + i * 7, 42, left + i * 7 + 9, 30, mint, 3);
    for (const x of [left, right]) box(x - 1, 7, 2, 38, white);
    box(left, 43, right - left, 2, white);
    sideCar(axle - 19, 16, 0);
    const stop = Police.projected(p);
    const marker = position(stop);
    const colour = Police.inside(stop) ? mint : gold;
    line(axle, 34, marker, 34, ink, 2);
    for (let i = 0; i < 6; i++) box(marker - i, 34 - i, i * 2 + 1, 1, colour);
    box(marker - 1, 22, 2, 7, colour);
    letters('STOP', (left + right) / 2, 14, 1, white);
  } else {
    sideCar(-58, 25, 0);
    sideCar(55, 25, 3);
  }
}

// Hand-drawn prop silhouettes double as clues during the conversation.
function policeProp(g, prop, x, y, size = 1, tilt = 0) {
  const { box, panel, line, ui } = g;
  const { ink, white, red, gold, mint } = g.palette;
  ui.save();
  ui.translate(x, y);
  if (tilt) ui.rotate(tilt);
  if (size !== 1) ui.scale(size, size);
  switch (prop) {
    case 'coffee':
      for (const dx of [-6, 4]) {
        panel(dx - 5, -6, 10, 16, red, ink, 1);
        box(dx - 6, -7, 12, 3, white);
        box(dx - 4, 0, 8, 3, white);
        line(dx, -10, dx + 2, -13, white);
      }
      break;
    case 'book':
      panel(-12, -7, 24, 17, red, ink, 1);
      box(-10, -8, 20, 15, white);
      box(-1, -8, 2, 16, '#ce8352');
      for (const dx of [-8, 3]) for (const dy of [-5, -2, 1]) box(dx, dy, 6, 1, ink);
      break;
    case 'map':
      panel(-12, -8, 24, 18, mint, ink, 1);
      for (const dx of [-5, 4]) box(dx, -8, 2, 18, white);
      line(-9, 5, 0, -4, red, 2);
      line(0, -4, 8, 2, red, 2);
      box(6, 0, 5, 5, red);
      break;
    case 'form':
      panel(-9, -11, 18, 23, '#cd8855', ink, 1);
      box(-6, -8, 12, 17, white);
      box(-4, -11, 8, 5, '#8c96bd');
      for (const dy of [-4, 0, 4]) box(-4, dy, 8, 1, ink);
      break;
    case 'receipt':
    case 'oldReceipt':
      box(-7, -12, 14, 24, white);
      for (let i = 0; i < 6; i++) box(-5, i * 3 - 10, i % 2 ? 7 : 10, 1, ink);
      for (let i = 0; i < 5; i++) box(-5 + i * 2, 8, 1, 3, ink);
      if (prop === 'receipt') box(-7, 12, 20, 3, white);
      break;
    case 'mitten':
      panel(-7, -11, 16, 20, ink, ink);
      panel(-6, -10, 14, 18, red, red);
      panel(-12, -4, 6, 11, red, ink, 1);
      box(-8, 1, 5, 6, red);
      box(-7, 6, 16, 6, '#ac3039');
      box(-7, 7, 16, 3, white);
      box(0, -7, 2, 10, white);
      box(-4, -3, 10, 2, white);
      box(-2, -5, 6, 6, white);
      break;
    case 'ketchup':
      box(-4, -13, 8, 4, white);
      box(-4, -9, 8, 5, red);
      panel(-8, -6, 16, 19, '#b72637', ink, 1);
      box(-7, -4, 12, 14, red);
      box(-6, -1, 12, 9, white);
      g.oval(0, 4, 3, 2, red);
      box(-2, 1, 5, 2, '#167452');
      box(-5, -6, 2, 4, '#ffa079');
      break;
    case 'fob':
      panel(-5, -13, 10, 10, ink, white, 2);
      panel(-10, -7, 20, 20, '#3960b9', ink, 1);
      panel(-9, -6, 18, 16, '#678fff', '#9fc9ff', 1);
      line(-5, 1, 0, -3, white, 2);
      line(0, -3, 5, 1, white, 2);
      box(-4, 2, 10, 5, white);
      box(0, 4, 2, 3, ink);
      break;
    case 'transfer':
      box(-10, -12, 20, 24, white);
      box(-10, -12, 20, 11, '#c42638');
      g.letters('TTC', 0, -10, 1, white);
      box(-7, 1, 14, 2, ink);
      for (let i = -10; i < 10; i += 4) box(i, 5, 2, 1, ink);
      box(-10, 8, 20, 4, red);
      break;
    case 'keys':
      panel(-7, -13, 14, 10, ink, white, 2);
      for (const dx of [-9, 2]) {
        const metal = dx < 0 ? gold : white;
        panel(dx, -7, 9, 9, metal, ink, 1);
        box(dx + 3, -5, 3, 2, ink);
        box(dx + 2, 1, 3, 11, metal);
        box(dx + 5, 6, 3, 2, metal);
        box(dx + 5, 10, 2, 2, metal);
      }
      break;
    case 'stub':
      panel(-13, -8, 26, 16, white, ink, 1);
      box(-12, -7, 12, 14, '#166b51');
      g.letters('P', -6, -4, 1.2, white);
      for (const dx of [2, 5, 7, 10]) box(dx, -5, 1, 10, ink);
      break;
    case 'licence':
      panel(-14, -9, 28, 18, '#94dfff', ink, 1);
      box(-13, -8, 26, 3, '#4676bf');
      box(-11, -4, 10, 11, white);
      box(-8, -3, 4, 5, ink);
      box(-10, 3, 8, 3, ink);
      for (const dy of [-3, 0, 3]) box(1, dy, 10, 1, ink);
      break;
    case 'insurance':
      panel(-14, -9, 28, 18, '#ffaaba', ink, 1);
      g.trap(-6, -5, 5, 5, 7, '#a12359');
      g.trap(-6, 2, 5, 0, 5, '#a12359');
      box(-9, -1, 7, 2, white);
      box(-6, -3, 2, 6, white);
      for (const dy of [-4, 0, 4]) box(2, dy, 9, 2, '#a12359');
      break;
    case 'money':
      panel(-15, -8, 30, 16, gold, ink, 1);
      panel(-13, -6, 26, 12, '#f1a735', '#964823', 1);
      g.oval(0, 0, 6, 6, '#fff09d');
      g.letters('$', 0, -4, 1.2, ink);
      for (const dx of [-10, 8]) box(dx, -1, 3, 3, '#964823');
      break;
    case 'costco':
      panel(-14, -9, 28, 18, white, ink, 1);
      box(-12, -6, 24, 4, red);
      box(-12, -1, 24, 2, '#3960b9');
      for (let i = -10; i <= 10; i += 2) box(i, 3, 1, 4, ink);
      break;
  }
  ui.restore();
}

function policePortrait(g, x, y, prop, smile) {
  const { box, panel, ui } = g;
  const { ink, white, gold } = g.palette;
  const skin = ['book', 'map'].includes(prop) ? '#c78159' : '#ffbc87';
  ui.save();
  ui.translate(x, y);
  panel(-28, -29, 56, 58, '#49426c', ink);
  panel(-21, 11, 42, 18, '#26355c', ink, 2);
  box(-12, 15, 5, 6, gold);
  box(-14, 0, 28, 6, skin);
  panel(-13, -16, 26, 32, skin, ink, 2);
  for (const dx of [-7, 4]) {
    box(dx, -1, 3, 4, ink);
    box(dx, -1, 1, 1, white);
    box(dx - 1, -5, 5, 2, ink);
    if (smile) box(dx - 1, 5, 5, 2, '#e07964');
  }
  box(-3, 9, 6, 2, ink);
  if (smile) for (const dx of [-5, 3]) box(dx, 7, 2, 3, ink);
  panel(-17, -24, 34, 13, '#334879', ink, 2);
  box(-15, -13, 30, 5, ink);
  box(-13, -14, 26, 2, gold);
  box(-3, -21, 6, 6, gold);
  box(-1, -19, 2, 2, white);
  policeProp(g, prop, 15, 14);
  ui.restore();
}

// Pointer capture keeps a drag attached to the original item. Use the
// button's live bounds to convert CSS pixels to dashboard coordinates.
function gloveDrag(button, x, y, width, index, press) {
  if (!button.onpointermove) {
    const point = e => {
      const rect = button.getBoundingClientRect();
      const unit = width / rect.width;
      const dx = x + (e.clientX - rect.left) * unit - width / 2;
      const dy = y + (e.clientY - rect.top) * unit;
      const drop = dy < 151 || Math.abs(dx) < width * 0.36 ? '' : dx < 0 ? 'Left' : 'Right';
      return { x: dx, y: dy, drop };
    };
    button.onpointermove = e => {
      if (button.hasPointerCapture(e.pointerId)) button.drag = point(e);
    };
    button.addEventListener('pointerup', e => {
      const { drop } = point(e);
      if (index !== null) press('lift' + index + drop);
      else if (drop) press('Arrow' + drop);
    });
    button.addEventListener('lostpointercapture', () => { button.drag = null; });
    if (index !== null) button.onclick = e => { if (!e.detail) press('lift' + index); };
  }
  return button.drag;
}

function gloveDashboard(g, half, span) {
  const { box, panel, trap, line } = g;
  const { ink, gold, white } = g.palette;
  const trim = '#77758e', vinyl = '#383951', cavity = '#161325';
  // Dashboard
  box(-span / 2, -3, span, 243, '#1d1e32');
  box(-span / 2, 9, span, 109, vinyl);
  box(-span / 2, 19, span, 14, '#242336');
  box(-span / 2, 21, span, 5, trim);
  box(-span / 2, 21, span, 2, '#bfc0d3');
  box(-span / 2, 118, span, 44, '#2a2b43');
  for (const side of [-1, 1]) {
    const x = side * (half + 43);
    panel(x - 32, 37, 64, 54, ink, trim, 3);
    for (let i = 0; i < 6; i++) {
      box(x - 27, 42 + i * 8, 54, 4, '#45465d');
      box(x - 27, 42 + i * 8, 54, 1, '#87889e');
    }
    panel(x - 10, 58, 20, 8, '#c3bfd3', ink, 1);
    box(x - 6, 60, 12, 2, white);
    line(x - 30, 102, x + 30, 102, ink, 2);
    for (let i = -28; i <= 28; i += 8) box(x + i, 106, 4, 1, trim);
  }
  // Cavity and lamp
  trap(0, 38, half, half - 18, 116, ink);
  trap(0, 41, half - 4, half - 22, 110, trim);
  trap(0, 45, half - 8, half - 26, 104, '#272538');
  trap(0, 49, half - 12, half - 38, 96, cavity);
  trap(0, 52, half - 16, half - 42, 88, '#352539');
  trap(0, 53, 34, half - 47, 74, '#4b3241');
  trap(0, 53, 23, half * 0.5, 66, '#653e3d');
  box(-half + 12, 46, half * 2 - 24, 6, ink);
  panel(-31, 46, 62, 10, '#ee984c', ink, 1);
  box(-25, 49, 50, 4, gold);
  box(-18, 50, 36, 2, white);
  // Door
  trap(0, 143, half - 24, half + 2, 85, ink);
  trap(0, 146, half - 27, half - 4, 77, trim);
  trap(0, 149, half - 31, half - 9, 70, '#414359');
  trap(0, 153, half - 36, half - 18, 60, '#29283e');
  for (const side of [-1, 1]) {
    const x = side * (half - 25);
    line(x - 3, 94, x - 2 + 17 * side, 193, ink, 7);
    line(x - 1, 94, x + 17 * side, 193, '#88869d', 3);
    panel(x - 5, 92, 12, 12, '#b4b3ca', ink, 2);
    box(x - 1, 97, 5, 2, vinyl);
    panel(side * half * 0.57 - 19, 141, 38, 10, '#7a788e', ink, 2);
  }
  panel(-38, 216, 76, 15, ink, '#a4a1b6');
  box(-30, 218, 60, 4, trim);
  box(-24, 218, 48, 2, '#e5deca');
}

function drawGloveBox(g, p, { w, span, touch, control, text, press }) {
  const { box, panel, oval } = g;
  const { white, mint, gold, ink } = g.palette;
  const half = w / 2;
  gloveDashboard(g, half, span);
  const cell = (w - 66) / 3;
  const scale = Math.min(1, cell / 95);
  const steady = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let drag;
  p.stacks.forEach((stack, i) => {
    if (!stack.length) return;
    const x = (i - 1) * cell;
    const pulling = p.pull && i === p.cursor;
    const progress = pulling && !steady ? p.pull.progress : 0;
    for (let j = stack.length - 1; j >= 0; j--) {
      const depth = j ? j - progress : 0;
      const dx = (depth <= 1 ? depth * 27 : 27 - (depth - 1) * 50) * scale;
      const y = 117 - depth * 19 + [1, -4, 2][i];
      const tilt = [-0.14, 0.14, -0.09][i] * (j === 1 ? -1.2 : 1);
      if (j === 0 && progress) continue;
      oval(x + dx, y + 19 * scale, 32 * scale, 5, '#130e2288');
      policeProp(g, stack[j].id, x + dx, y, scale * (2.24 - depth * 0.22), tilt);
    }
    if (p.inHand || (p.pull && !pulling)) return;
    if ((!touch || p.pull) && i === p.cursor) {
      for (let k = 0; k < 7; k++) box(x - 6 + k, 63 + k, 13 - 2 * k, 1, gold);
      box(x - 24, 143, 48, 3, gold);
    }
    const button = control('reach' + i, 'Pull ' + stack[0].label, x, 61, cell, 88, 'grab' + i, true);
    const pointer = gloveDrag(button, x, 61, cell, i, press);
    if (pulling && p.pull.key) drag = pointer;
  });

  const hand = p.inHand;
  const size = Math.min(114, (w - 76) / 3);
  const target = half - 31 - size / 2;
  const gap = w - 2 * size - 70;
  if (hand) {
    const item = control('hand', hand.label, 0, 153, gap, 58, 'hand', true);
    item.tabIndex = -1;
    item.ariaHidden = 'true';
    drag = gloveDrag(item, 0, 153, gap, null, press);
  }
  const wanted = hand && p.request.some(item => item.id === hand.id);
  const drop = drag?.drop || p.pull?.drop;
  for (const side of [-1, 1]) {
    const give = side === 1;
    const x = side * target;
    const direction = give ? 'Right' : 'Left';
    const active = drop ? drop === direction : hand && wanted === give;
    const fill = give ? mint : '#ffad87';
    panel(x - size / 2, 155, size, 56, active ? white : fill, active ? gold : ink, 3);
    box(x - size / 2 + 4, 202, size - 8, 5, '#19152e55');
    if (give) {
      text(touch ? 'GIVE' : 'GIVE →', x, 164, 2, ink, size - 9);
      text('TO OFFICER', x, 185, 1.45, ink, size - 9);
    } else {
      box(x - 9, 170, 18, 12, ink);
      box(x - 11, 166, 22, 3, ink);
      box(x - 4, 163, 8, 3, ink);
      for (const d of [-5, 0, 5]) box(x + d - 1, 172, 2, 8, active ? white : fill);
      text(touch ? 'THROW OUT' : '← THROW OUT', x, 187, 1.5, ink, size - 9);
    }
    if (hand) {
      const key = 'Arrow' + direction;
      const label = give ? 'GIVE ' + hand.label + ' TO OFFICER' : 'THROW OUT ' + hand.label;
      const hint = wanted ? 'Requested. Give to officer.' : 'Extra item. Throw out.';
      const button = control(direction, label, x, 155, size, 56, key, true, hint);
      button.onclick ??= e => { if (!e.detail) press(key); };
    }
  }
  if (drag || hand || p.pull) {
    const t = p.pull?.progress ?? 1;
    const side = drop === 'Left' ? -1 : drop === 'Right' ? 1 : 0;
    const item = hand || p.stacks[p.cursor][0];
    // Keep the destination readable while the item settles above it.
    const x = drag ? Math.max(-half, Math.min(half, drag.x))
      : drop ? side * target : (p.cursor - 1) * cell * (1 - t);
    const y = drop ? 136 : drag ? Math.min(165, Math.max(60, drag.y - 25)) : 116 + 50 * t;
    if (hand || !steady) {
      oval(x, y + 23, 35 * scale, 5, '#15102599');
      policeProp(g, item.id, x, y, 2.15 * scale);
    }
    if (hand || drag) text(item.label, 0, 197, 1.5, white, gap);
    else {
      box(-gap / 2, 201, gap, 6, ink);
      box(-gap / 2, 201, gap * t, 6, mint);
    }
  } else {
    text('DRAG ITEM', 0, 163, 1.7, white, gap);
    text(touch ? 'OR TAP IT' : '← →  SPACE', 0, 183, 1.4, gold, gap);
    if (p.joke) {
      panel(-half + 5, 211, w - 10, 20, ink);
      text(p.joke, 0, 216, 1.28, gold, w - 18);
    }
  }
}

function drawPoliceHud(g, view, game, region, touch) {
  const { box, panel, letters, ui } = g;
  const { ink, white, gold, mint, red } = g.palette;
  const { width, height, center } = view;
  const { task, hits } = game.state;
  const p = task.police;
  const u = Math.min(width / 245, (height - 30) / 236, 1.55);
  const top = 30 + (height - 30 - 236 * u) / 2;
  const wide = ['glove', 'question', 'reaction', 'parked'].includes(p.phase);
  const w = Math.min(wide ? 440 : 332, width / u - 12);
  const half = w / 2;
  const road = ['mirror', 'brake', 'parked'].includes(p.phase);
  const timed = ['glove', 'brake', 'question'].includes(p.phase);
  const purple = '#38345c';
  const peach = '#ffad87';
  const text = (s, x, y, scale = 1.3, colour = white, space = w - 12) =>
    letters(s, x, y, Math.min(scale, space / (s.length * 6)), colour);
  function control(id, label, x, y, width, height, key, held = false, hint) {
    const button = region('police-' + id, label, center + (x - width / 2) * u, top + y * u, width * u, height * u,
      () => game.press(key), held ? key : null);
    if (p.phase === 'brake') return;
    hint ??= p.phase === 'glove'
      ? 'Find ' + p.request.map(item => item.label).join(' and ') + '. ' + p.found.length + ' of 2 found.'
      : p.question.ask + ' ' + p.smiles + ' of 3 smiles.';
    if (button.ariaDescription !== hint) button.ariaDescription = hint;
    return button;
  }
  function tick(x, y) {
    g.line(x - 5, y, x - 1, y + 4, mint, 3);
    g.line(x - 1, y + 4, x + 6, y - 5, mint, 3);
  }
  function request(y) {
    const slot = half - 6;
    p.request.forEach(({ id, label }, i) => {
      const left = (i - 1) * slot + 2;
      const found = p.found.includes(id);
      panel(left, y, slot - 4, 34, found ? '#165450' : ink, found ? mint : gold, 2);
      policeProp(g, id, left + 23, y + 17, 1.12);
      text(label, left + slot / 2 + 6, y + 11, 1.75, found ? mint : gold, slot - 60);
      if (found) tick(left + slot - 16, y + 16);
    });
  }
  function speech(line, y, smiling = false) {
    policePortrait(g, -half + 29, y + 30, p.prop, smiling);
    panel(-half + 60, y, w - 60, 60, white);
    const size = w > 380 ? 1.55 : 1.25;
    const maxChars = Math.floor((w - 74) / (6 * size));
    const lines = [''];
    for (const word of line.split(' ')) {
      if (lines.at(-1).length + word.length + 1 > maxChars) lines.push('');
      lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
    }
    lines.forEach((s, i) => text(s, 30, y + 26 + (i - (lines.length - 1) / 2) * 15, size, ink, w - 72));
  }
  if (!road) box(0, 0, width, height, '#17132ac4');
  panel(7, 7, width - 61, 19, ink);
  letters('POLICE  /  +' + p.points + ' PTS', 12, 13, 1, gold, -1);
  if (timed) {
    letters((Math.ceil(p.time * 10) / 10).toFixed(1) + 'S', width - 60, 13, 1, white, 1);
    box(9, 23, (width - 65) * p.time / p.duration, 3, p.time <= 1 ? red : mint);
  }
  ui.save();
  ui.translate(center, top);
  ui.scale(u, u);
  if (p.phase === 'mirror') {
    const last = task.photos.at(-1);
    panel(-half, 4, w, 19, ink);
    text('LAST ' + last.speed + ' KM/H / ' + last.band + ' / ' + last.outcome, 0, 9, 1.1);
    // Rearview mirror, approaching cruiser and alternating roof lights.
    box(-7, 23, 14, 16, ink);
    panel(-109, 30, 218, 87, '#a2b2d5', ink, 5);
    panel(-103, 36, 206, 75, '#665d90');
    for (let i = -5; i < 5; i++) box(i * 19, 50 + Math.abs(i * 3) % 13, 16, 24, purple);
    box(-100, 70, 200, 38, '#292841');
    for (const d of [-1, 1]) g.line(d * 42, 70, d * 85, 106, gold, 3);
    const steady = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const flash = Math.floor(p.time * 2) % 2;
    const zoom = steady ? 1 : Math.min(1, 1.25 - p.time * 0.19);
    ui.save();
    ui.translate(0, 77);
    ui.scale(zoom, zoom);
    panel(-38, -22, 76, 35, white);
    box(-32, -18, 64, 19, '#3e4671');
    box(-22, -29, 44, 7, ink);
    box(-20, -28, 19, 5, steady || flash ? red : '#822e54');
    box(1, -28, 19, 5, steady || !flash ? '#65baff' : '#294888');
    panel(-48, -2, 96, 30, white);
    box(-45, 5, 90, 16, ink);
    for (const dx of [-41, 28]) box(dx, 8, 13, 8, gold);
    text('POLICE', 0, 8, 1.35);
    ui.restore();
    panel(-half, 125, w, hits === 12 ? 105 : 91, ink, gold);
    text('PULL OVER', 0, 133, 2.1, gold);
    text('STOP IN THE STRIPES', 0, 157, 1.5);
    text('HOLD BRAKE WHEN THE MARKER LINES UP', 0, 178, 1.15, mint);
    if (hits === 12) {
      text(PoliceDialogue.perfect[0], 0, 197, 1.1, peach);
      text(PoliceDialogue.perfect[1], 0, 211, 1.1, peach);
    } else text('GET READY', 0, 197, 1, peach);
  } else if (p.phase === 'brake') {
    const stop = Police.projected(p);
    const ready = Police.inside(stop);
    panel(-half, 5, w, 45, ink, ready ? mint : gold);
    text(ready ? 'HOLD BRAKE NOW' : stop < Police.bay[0] ? 'WAIT FOR THE STRIPES' : 'BRAKE!', 0, 12, 1.65, ready ? mint : gold);
    text('STOP IN THE STRIPES', 0, 33, 1.2);
    panel(-39, 161, 78, 22, ink);
    text(Math.round(p.speed * 3.6) + ' KM/H', 0, 167, 1.45, white);
    if (!view.target) {
      panel(-59, 190, 118, 35, ready ? mint : gold);
      text(touch ? 'BRAKE' : '↓ BRAKE', 0, 201, 1.8, ink);
      control('brake', 'BRAKE', 0, 190, 118, 35, 'ArrowDown', true);
    }
  } else if (p.phase === 'glove') {
    drawGloveBox(g, p, { w, span: width / u, touch, control, text, press: game.press });
    request(2);
  } else if (p.phase === 'question' || p.phase === 'reaction') {
    const q = p.question;
    text('QUESTION ' + (p.index + 1) + '/3     SMILES ' + p.smiles + '/3', 0, 3, 1.28, gold);
    const asking = p.phase === 'question';
    speech(asking ? q.ask : p.reply, 20, !asking && p.gain > 0);
    if (asking) {
      q.choices.forEach(({ text: label }, i) => {
        const id = 'answer' + p.index + '-' + i;
        if (view.target > 34 * u) {
          const col = Math.min(width / (2 * u) - 10, 270);
          const x = (i % 2 ? 1 : -1) * (col + 4) / 2;
          const y = 88 + Math.floor(i / 2) * 72;
          panel(x - col / 2, y, col, 66, purple, ink, 2);
          text(label, x, y + 28, 1.5, white, col - 12);
          control(id, label, x, y, col, 66, Police.directions[i]);
          return;
        }
        const y = 86 + i * 38;
        panel(-half, y, w, 34, purple, ink, 2);
        panel(-half + 4, y + 4, 26, 26, gold);
        text('↑→↓←'[i], -half + 17, y + 10, 1.8, ink);
        text(label, 15, y + 12, 1.32, white, w - 40);
        control(id, label, 0, y, w, 34, Police.directions[i]);
      });
    } else {
      panel(-73, 109, 146, 36, ink);
      text('+' + p.gain + (p.gain === 1 ? ' SMILE' : ' SMILES'), 0, 120, 2, p.gain ? mint : peach);
    }
  } else {
    const intro = p.phase === 'intro', done = p.phase === 'verdict';
    const earned = p.awards.at(-1);
    panel(-half, 8, w, 213, '#27233f', ink);
    text(intro ? 'TALK YOUR WAY OUT' : done ? 'ROADSIDE REPORT' : p.phase === 'parked' ? 'PULL OVER' : 'GLOVE BOX', 0, 22, 1.8, gold);
    speech(intro ? p.opener : p.reply, 49, intro || !!earned);
    if (intro) {
      text('EARN 3 SMILES IN 3 QUESTIONS', 0, 133, 1.35, mint);
      text(touch ? 'TAP A REPLY' : 'PRESS THE ARROW BESIDE YOUR REPLY', 0, 158, 1.12);
      text('TRY AN HONEST ANSWER OR A JOKE', 0, 184, 1.08, gold);
    } else if (done) {
      text('STOP +' + p.awards[0] + '   ITEMS +' + p.awards[1] + '   TALK +' + p.awards[2], 0, 127, 1.2);
      text('FINISH +50', 0, 150, 1.25, gold);
      text('+' + p.points + ' PTS', 0, 178, 2.2, mint);
    } else {
      text('+' + earned + ' PTS', 0, 126, 2, earned ? mint : peach);
      if (p.phase === 'parked') {
        text('GIVE BOTH TO THE OFFICER', 0, 155, 1.45, gold);
        request(173);
      } else text('NEXT / TALK YOUR WAY OUT', 0, 172, 1.2);
    }
  }
  ui.restore();
}
