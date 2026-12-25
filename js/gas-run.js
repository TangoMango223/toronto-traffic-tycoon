'use strict';

// A single fill using the commute's pump meter, without a station purchase.
const GasRun = {
  name: 'GAS RUN',
  standalone: true,
  duration: 3,
  init({ task }) {
    task.stopped = false;
  },
  press({ task }, key) {
    if (key === 'Space') task.stopped = true;
  },
  ownsClock: true,
  update(s, dt) {
    if (!s.task.stopped) s.remaining = Math.max(0, s.remaining - dt);
    return s.task.stopped || s.remaining === 0;
  },
  finish(s) {
    const cents = PitStop.pumpCents(s.remaining);
    const passed = cents === 2000;
    s.score = passed ? 150 : 0;
    return { name: this.name, cents, passed, points: s.score };
  },
  draw({ g, state, sky, edge, bottom, sideCar }) {
    const { box, draw, panel, letters, line, oval } = g;
    const { gold, ink, white, mint, red } = g.palette;
    const cents = PitStop.pumpCents(state.remaining);
    const color = cents === 2000 ? mint : cents > 2000 ? '#ff9372' : gold;
    draw(sky, 0, 12, edge * 2, bottom + 12);
    box(-edge, 10, edge * 2, bottom, g.look.road[0]);
    box(-edge, 10, edge * 2, 3, g.look.rail[0]);
    for (let x = -edge; x < edge; x += 50) box(x, 19, 24, 2, white);
    for (const side of [-1, 1]) {
      line(side * 74, 34, side * 161, bottom, '#ffffff50', 3);
      box(side * 109 - 4, -bottom, 8, bottom + 36, ink);
      box(side * 109 - 2, -bottom, 3, bottom + 34, '#8779a1');
      panel(side * 109 - 6, 15, 12, 23, gold);
    }
    // Canopy, strip lighting and concrete island.
    box(-edge, -82, edge * 2, 20, ink);
    box(-edge, -80, edge * 2, 8, red);
    box(-edge, -72, edge * 2, 3, gold);
    for (let x = -edge; x < edge; x += 62) box(x, -66, 32, 2, white);
    oval(0, 69, 93, 9, '#19152e88');
    panel(-77, 56, 154, 15, '#867995');
    box(-74, 58, 148, 5, '#e8dcca');
    sideCar(-94, 32, 0);
    sideCar(95, 29, 2);
    // Rubber hose from the pump to the red car's fuel door.
    const hose = [[-47,-33],[-63,-33],[-68,-25],[-68,43],[-74,51],[-90,51],[-98,43],[-98,33]];
    for (let i = 1; i < hose.length; i++) line(...hose[i-1], ...hose[i], ink, 5);
    panel(-102, 26, 14, 10, gold);
    panel(-53, -54, 106, 116, red);
    box(-50, -51, 100, 4, '#ff9872');
    box(-50, 52, 100, 8, '#b32444');
    panel(-45, -42, 90, 73, white);
    panel(-40, -37, 80, 47, '#28213f');
    letters('GAS RUN', 0, -31, 1, white);
    letters(Wallet.money(cents), 0, -16, 2, color);
    // Green segments mark the same window as the dollar display.
    box(-36, 15, 72, 9, ink);
    for (let i = 0; i < 30; i++) {
      const target = PitStop.pumpCents(3 - i / 10) === 2000;
      box(-34 + i * 2.3, 17, 1.7, 5, target ? mint : i < cents / 100 ? color : '#544967');
    }
    box(-35 + (3 - state.remaining) * 23, 13, 2, 13, ink);
    letters('REGULAR  87', 0, 38, 1, white);
  },
};
