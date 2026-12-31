'use strict';

// Art in the same 442-unit scene as the counter. Positions come from the
// walkable grid, including the van footprint and both boarding zones.
function drawKingStreet(g, t, car, { X, Y, text, steady }) {
  const { box, panel, line, oval, ui } = g;
  const { mint, ink, white, gold } = g.palette;
  const red = '#df3148', teal = '#124455', glass = '#38829c';
  const sill = Y(KingStreet.shop), curb = Y(KingStreet.curb) + 4;
  const roof = curb + 9;
  box(0, sill, 442, 266 - sill, '#6d6580');
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 12; i++)
      box(i * 38, sill + row * 19, 37, 18, row ? '#b2aec2' : '#cbc4cd');
  }
  box(0, curb, 442, 6, '#ffcb62');
  for (let x = 1; x < 442; x += 4) box(x, curb + 2, 2, 2, '#dd833e');
  for (const y of [roof + 9, roof + 33]) {
    box(0, y, 442, 5, ink);
    box(0, y + 1, 442, 2, '#d2cbd7');
  }
  // Window walls and lamps. The narrow door leaves flank three clear tiles.
  for (const edge of [0, 358]) {
    panel(edge, sill - 23, 84, 24, '#a33e45');
    for (const x of [edge + 5, edge + 43]) {
      panel(x, sill - 21, 36, 17, glass, teal, 2);
      line(x + 7, sill - 9, x + 18, sill - 19, '#96daf2', 2);
      line(x + 13, sill - 9, x + 24, sill - 19, '#96daf2');
    }
    const lamp = edge ? edge + 9 : edge + 75;
    oval(lamp, sill - 9, 8, 8, '#ffbe5566');
    oval(lamp, sill - 10, 4, 5, white);
    panel(lamp - 6, sill - 17, 12, 6, gold, ink, 1);
  }
  panel(176, sill - 14, 90, 16, '#b26240');
  for (const y of [sill - 9, sill - 5]) box(178, y, 86, 1, '#703541');
  for (let x = 184; x < 264; x += 9) {
    const y = sill - 16 - (x % 5);
    oval(x, y, 7, 6, '#204442');
    oval(x, y, 5, 4, '#599643');
    oval(x - 1, y - 2, 3, 2, '#b9d850');
    if (x % 2) oval(x + 1, y + 1, 2, 2, '#ff7c66');
  }
  for (const col of KingStreet.doors) {
    const x = X(col);
    box(x - 33, sill - 2, 66, 8, '#ffdb8377');
    panel(x - 32, sill - 10, 64, 14, '#7d253f', ink, 1);
    panel(x - 30, sill - 9, 60, 12, '#802336', '#ffcf6a', 1);
    box(x - 5, sill - 5, 10, 5, white);
    box(x + 5, sill - 4, 3, 3, white);
    for (const k of [-3, 0, 3]) box(x + k, sill - 8, 1, 2, white);
    for (const sign of [-1, 1]) {
      ui.save();
      ui.translate(x + sign * 46, sill);
      ui.scale(-sign, 1);
      for (let i = 0; i < 13; i++) {
        const y = Math.floor(i / 3);
        box(i, -25 - y, 1, 26 + y * 2, ink);
        if (i > 0 && i < 12) box(i, -23 - y, 1, 22 + y * 2, teal);
        if (i > 2 && i < 10) box(i, -21 - y, 1, 15 + y * 2, glass);
      }
      line(3, -12, 8, -19, '#aee4f6', 1.5);
      panel(9, -13, 4, 10, gold, ink, 1);
      ui.restore();
    }
  }
  box(18, sill + 7, 3, 29, ink);
  panel(5, sill + 4, 29, 14, white, ink, 1.5);
  text('TTC', 19, sill + 11, 1.2, 23, red);
  panel(418, sill + 16, 18, 21, '#474160');
  box(422, sill + 20, 10, 4, ink);
  for (const x of [422, 426, 430]) box(x, sill + 26, 2, 8, '#787593');
  if (t.street.event === 'van') {
    const x = X(KingStreet.vanAt(t)), y = Y(KingStreet.shop + 1);
    panel(x - 44, y - 24, 65, 24, white);
    panel(x + 19, y - 18, 24, 18, '#ffa12d');
    box(x + 24, y - 16, 13, 7, teal);
    text('DELIVERY', x - 12, y - 12, 1.1, 54, red);
    for (const wheel of [x - 27, x + 26]) oval(wheel, y, 5, 5, ink);
  }
  // Keep the car inside the stage during approach and departure. In reduced
  // motion the car simply appears when stopped.
  if (t.result && !t.boarded) return;
  if (Math.abs(car.offset) >= 1 || (steady && car.offset !== 0)) {
    // Give players choosing a catch position a look ahead at both stops.
    panel(170, roof + 7, 102, 22, ink, teal, 2);
    text(car.short ? 'SHORT TURN' : '504 KING', 221, roof + 18, 1.45, 94, gold);
    for (const col of KingStreet.doors) {
      const x = X(col), blocked = car.blocked === col;
      const label = blocked ? car.full ? 'FULL' : '↑ RIDERS' :
        t.street.side === col && car.cutoff < car.leaves ? 'CLOSES 1ST' : '↓ BOARD';
      panel(x - 37, roof + 9, 74, 18, ink, teal, 1);
      text(label, x, roof + 18, 1.25, 69, blocked ? '#ff9980' : mint);
    }
    return;
  }
  ui.save();
  ui.translate(Math.round(442 * car.offset), roof);
  panel(2, 0, 438, 45, red, ink, 2);
  box(6, 6, 430, 30, white);
  box(6, 8, 430, 24, ink);
  for (const x of [9, 47, 359, 397]) {
    box(x, 10, 35, 19, '#415172');
    line(x + 7, 25, x + 20, 12, '#9dcedc', 2);
  }
  for (const x of [81, 350]) for (let i = 0; i < 4; i++) {
    box(x + i * 3, 1, 3, 43, ink);
    box(x + i * 3, 2, 1, 40, '#786985');
  }
  text(car.short ? 'SHORT TURN' : '504 KING', 221, 19, 1.4, 82, gold);
  for (const col of KingStreet.doors) {
    const x = X(col), blocked = car.blocked === col;
    panel(x - 38, 6, 76, 39, '#443654', ink, 2);
    for (const y of [32, 37, 42]) box(x - 36, y, 72, 2, '#aaa6b9');
    if (!car.open || (blocked && car.closing)) {
      for (const dx of [-35, 1]) panel(x + dx, 7, 34, 36, '#344260', gold, 1.5);
    } else {
      for (const dx of [-32, 30]) box(x + dx, 10, 2, 32, gold);
      if (blocked && car.full) {
        for (const dx of [-20, 0, 20]) {
          oval(x + dx, 20, 8, 9, ink);
          box(x + dx - 8, 28, 16, 12, ink);
        }
      }
    }
    if (!car.open) continue;
    const busy = KingStreet.occupied(t, car, col);
    const until = Math.min(car.leaves, col === t.street.side ? car.cutoff : Infinity);
    const label = busy ? 'WAIT' : !blocked ? '↓' : car.unloading ? '↑ ↑' : car.full ? 'FULL' : 'X';
    panel(x - 17, -5, 34, 15, blocked ? '#ff8a83' : busy ? gold : mint, ink, 1.5);
    text(label, x, 2, 1.45, 30, ink);
    if (!blocked) text(Math.max(0, until - t.age).toFixed(1) + 'S', x, 22, 1.4, 56, white);
  }
  ui.restore();
  if (car.warning) {
    const x = car.first ? 221 : X(t.street.side);
    panel(x - 41, roof + 7, 82, 18, gold);
    text('LAST CALL!', x, roof + 16, 1.2, 76, ink);
  }
  if (car.unloading && car.open) {
    const x = car.blocked === 3 ? 42 : 400;
    panel(x - 38, roof + 10, 76, 17, white, ink, 1);
    text(RushLines.riders, x, roof + 18, 1.1, 72, ink);
  }
}

// Reuse the café sprites inside the car. Straps, riders and the pointer
// respond to the same impulse. The gauge remains readable without motion.
function drawKingRide(g, t, { text, person, steady }) {
  const { ui, panel, box, line, oval, look } = g;
  const { ink, gold, white, mint } = g.palette;
  const r = t.ride;
  const beat = r.time - r.checks;
  const swing = steady ? 0 : t.street.jolts[r.checks] * Math.min(1, beat * 5, (1 - beat) * 1.8);
  box(0, 0, 442, 266, '#766582');
  box(0, 9, 442, 14, '#e63648');
  for (let i = 0; i < 5; i++) {
    const x = i * 88 + 4;
    box(x + 12, 2, 55, 5, white);
    panel(x, 39, 82, 85, '#ed9581', ink, 3);
    for (let j = 0; j < 5; j++) {
      box(x + 4, 43 + j * 15, 74, 15, look.sky[Math.floor(j * look.sky.length / 5)][1]);
    }
    for (let k = 0; k < 6; k++) {
      const h = 12 + (k * 17 + i * 7) % 36, left = x + 4 + k * 12;
      box(left, 120 - h, 13, h, look.middle[(i + k) % 3]);
      for (let a = 5; a < h; a += 7) box(left + 4, 120 - a, 3, 3, look.windows);
    }
    if (i === 3) {
      box(x + 37, 47, 2, 73, ink);
      oval(x + 38, 65, 8, 3, ink);
      line(x + 38, 67, x + 34, 118, ink, 3);
    }
    panel(x, 131, 83, 42, '#da3147');
    box(x + 3, 155, 77, 6, '#ff6961');
  }
  box(0, 174, 442, 49, '#9395b7');
  for (const y of [183, 199, 218]) box(0, y, 442, 2, '#656480');
  for (const x of [16, 422]) panel(x, 9, 7, 176, gold);
  panel(10, 15, 422, 7, gold);
  for (const x of [44, 84, 124, 163, 280, 319, 359, 399]) {
    const u = x + swing * 14;
    line(x, 18, u, 37, ink, 4);
    for (const d of [-1, 1]) line(u, 36, u + d * 8, 49, ink, 3);
    box(u - 8, 49, 19, 3, ink);
  }
  panel(173, 7, 96, 29, ink, '#bfb3b3', 2);
  text('504 KING', 221, 21, 1.7, 86, gold);
  const cast = [48, 91, 137, 305, 352, 399, 221];
  cast.forEach((x, i) => {
    const hero = i === 6;
    ui.save();
    ui.translate(x, hero ? 205 : 187);
    ui.rotate(steady ? 0 : hero ? r.tilt * 0.32 : swing * 0.23);
    const size = hero ? 3.2 : 2.05;
    ui.scale(size, size);
    person(0, 0, hero ? 'you' : 'rider', i, false, hero || i % 2 ? 1 : -1);
    ui.restore();
  });
  // Mint stripes span exactly the graded area. Each pip is one second.
  panel(17, 226, 408, 27, '#ed3945', white, 2);
  box(68, 228, 306, 23, '#ed8a36');
  const radius = 200 * t.rules.balance;
  box(221 - radius, 228, radius * 2, 23, mint);
  for (let x = 223 - radius; x < 213 + radius; x += 9) line(x, 248, x + 6, 229, '#219b85', 2);
  for (let i = 0; i < 4; i++) {
    const color = i < r.checks ? r.results[i] ? mint : '#ff887c' : ink;
    panel(43 + i * 90, 257, 86, 7, color, ink, 1);
    if (i === r.checks) box(44 + i * 90, 258, 84 * (r.time - i), 5, gold);
  }
  for (let i = 0; i < 14; i++) {
    const x = 221 + 200 * r.tilt;
    box(x - 14 + i, 214 + 2 * i, 29 - 2 * i, 2, ink);
    if (i < 10 && i > 0) box(x - 10 + i, 214 + 2 * i, 21 - 2 * i, 2, white);
  }
  if (r.checks && r.time - r.checks < 0.45) {
    panel(180, 39, 82, 22, ink);
    text(r.good ? '+50' : 'SPILL!', 221, 50, 2, 74, r.good ? mint : '#ff9484');
  }
}
