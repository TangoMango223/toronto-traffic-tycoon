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
function policeProp(g, prop, x, y) {
  const { box, panel, line, ui } = g;
  const { ink, white, red, gold, mint } = g.palette;
  ui.save();
  ui.translate(x, y);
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
      panel(-7, -10, 14, 18, red, ink, 1);
      box(-11, -3, 6, 7, red);
      box(-7, 6, 14, 4, white);
      box(-2, -6, 3, 8, gold);
      box(-5, -3, 9, 2, gold);
      break;
    case 'ketchup':
      panel(-8, -11, 16, 22, red, ink, 1);
      for (const dy of [-10, 8]) box(-7, dy, 14, 2, white);
      box(-5, -4, 10, 8, white);
      box(-3, -2, 6, 5, red);
      box(-1, -4, 3, 2, mint);
      break;
    case 'fob':
      panel(-5, -13, 10, 10, ink, white, 2);
      panel(-9, -7, 18, 19, '#6495ee', ink, 2);
      box(-5, -4, 10, 3, white);
      panel(-3, 2, 6, 6, gold, ink, 1);
      break;
    case 'transfer':
      box(-10, -12, 20, 24, white);
      box(-10, -12, 20, 5, red);
      box(-7, -5, 14, 2, ink);
      for (const dx of [-7, -2, 3]) box(dx, -1, 3, 3, ink);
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
    default: {
      const colour = { licence: '#94dfff', insurance: '#ffaaba', money: gold, costco: white }[prop];
      panel(-14, -9, 28, 18, colour, ink, 1);
      box(-13, -8, 26, 3, prop === 'costco' ? red : '#606493');
      box(-10, -2, 7, 7, ink);
      box(-8, -1, 3, 3, white);
      for (const dy of [-2, 1, 4]) box(0, dy, 10, 1, ink);
    }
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

function drawPoliceHud(g, view, game, region, touch) {
  const { box, panel, letters, ui } = g;
  const { ink, white, gold, mint, red } = g.palette;
  const { width, height, center } = view;
  const { task, hits } = game.state;
  const p = task.police;
  const u = Math.min(width / 245, (height - 30) / 236, 1.55);
  const top = 30 + (height - 30 - 236 * u) / 2;
  const w = Math.min(p.phase === 'glove' ? 440 : 332, width / u - 12);
  const half = w / 2;
  const road = ['mirror', 'brake', 'parked'].includes(p.phase);
  const timed = ['glove', 'brake', 'question'].includes(p.phase);
  const purple = '#38345c';
  const peach = '#ffad87';
  const text = (s, x, y, scale = 1.3, colour = white, space = w - 12) =>
    letters(s, x, y, Math.min(scale, space / (s.length * 6)), colour);
  function control(id, label, x, y, width, height, key, held = false) {
    const button = region('police-' + id, label, center + (x - width / 2) * u, top + y * u, width * u, height * u,
      () => game.press(key), held ? key : null);
    if (held) return;
    const hint = p.phase === 'glove'
      ? 'Find ' + p.request.map(item => item.label).join(' and ') + '. ' + p.found.length + ' of 2 found.'
      : p.question.ask + ' ' + p.smiles + ' of 3 smiles.';
    if (button.ariaDescription !== hint) button.ariaDescription = hint;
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
      policeProp(g, id, left + 19, y + 17);
      text(label, left + slot / 2 + 6, y + 12, 1.34, found ? mint : gold, slot - 60);
      if (found) tick(left + slot - 16, y + 16);
    });
  }
  function speech(line, y, smiling = false) {
    policePortrait(g, -half + 29, y + 30, p.prop, smiling);
    panel(-half + 60, y, w - 60, 60, white);
    const maxChars = Math.floor((w - 74) / 7.5);
    const lines = [''];
    for (const word of line.split(' ')) {
      if (lines.at(-1).length + word.length + 1 > maxChars) lines.push('');
      lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
    }
    lines.forEach((s, i) => text(s, 30, y + 26 + (i - (lines.length - 1) / 2) * 14, 1.25, ink, w - 72));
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
    panel(-half, 0, w, 233, '#282341', ink);
    text((touch ? 'TAP BOTH' : 'FIND BOTH') + '   ' + p.found.length + '/2', 0, 5, 1.4, gold);
    request(20);
    const cell = (w - 12) / 3;
    p.items.forEach(({ id, label }, i) => {
      const x = (i % 3 - 1) * cell, y = 58 + Math.floor(i / 3) * 63;
      const found = p.found.includes(id);
      const cursor = !touch && i === p.cursor;
      panel(x - cell / 2 + 2, y, cell - 4, 59, found ? '#165450' : purple,
        cursor ? gold : found ? mint : ink, cursor ? 3 : 2);
      policeProp(g, id, x, y + 21);
      if (found) tick(x + cell / 2 - 16, y + 14);
      text(label, x, y + 41, 1.32, found ? mint : white, cell - 10);
      control('item' + i, found ? label + ' found' : label, x, y, cell - 4, 59, 'item' + i);
    });
    text(touch ? 'TAP AN ITEM' : 'ARROWS TO MOVE / SPACE TO PICK', 0, 184, 1.12, mint);
    const joke = p.joke || PoliceDialogue.search;
    const cut = joke.length > 31 ? joke.lastIndexOf(' ', 31) : joke.length;
    text(joke.slice(0, cut), 0, 199, 1.14, peach);
    text(joke.slice(cut).trim(), 0, 213, 1.14, peach);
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
        text('NEXT / FIND BOTH', 0, 155, 1.2, gold);
        request(173);
      } else text('NEXT / TALK YOUR WAY OUT', 0, 172, 1.2);
    }
  }
  ui.restore();
}
