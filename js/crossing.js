'use strict';

const Crossing = {
  name: 'HIGH PARK',
  command: 'GUARD THE GEESE!',
  tip: 'HOLD FOR GEESE - RELEASE FOR CARS',
  duration: 14,
  goal: 6,
  total: 8,
  win: 'THE FLOCK ELECTS YOU!',
  lose: 'THE GEESE WANT A WORD.',
  controls: [['Space', 'STOP']],
  init({ task: t }, random) {
    const waves = [];
    for (let i = 0; i < 4; i++) {
      const goose = random() < 0.5;
      waves.push(goose, !goose);
    }
    t.waves = waves.map((goose, i) => ({ goose, duration: 1.77 - 0.06 * i + random() * 0.12 }));
    Object.assign(t, { index: 0, progress: 0, held: false });
  },
  hint(state, touch) {
    return (touch ? 'HOLD STOP' : 'HOLD SPACE') + ' FOR GEESE - RELEASE FOR CARS';
  },
  update({ task: t }, dt, { down, hit, miss }) {
    t.held = down('Space');
    const wave = t.waves[t.index];
    t.progress += dt / wave.duration;
    if (t.progress < 1) {
      return false;
    }
    if (wave.goose === t.held) {
      hit(wave.goose ? 'HONK OF APPROVAL!' : 'GRIDLOCK AVERTED!');
    } else if (wave.goose) {
      miss('THE FLOCK FILED A CLAIM!', 15);
    } else {
      miss('YOU ARE THE TRAFFIC!', 0);
    }
    t.progress = 0;
    return ++t.index === this.total;
  },
  draw({ g, t, edge, bottom, sideCar, sprites, clock }) {
    const { box, panel, oval, draw, letters } = g;
    const { ink, white, red, mint, gold } = g.palette;
    const wave = t.waves[Math.min(t.index, 7)];
    box(-edge, -bottom, edge * 2, bottom * 2, g.look.lawn[0]);
    for (let i = -edge; i < edge; i += 13) {
      box(i, -bottom, 6, bottom * 2, g.look.lawn[1]);
      if (i % 2) {
        box(i, 58, 2, 3, gold);
      }
    }
    for (const side of [-1, 1]) {
      for (let x = 108; x < edge + 45; x += 38) {
        box(x * side - 3, -70, 6, 40, ink);
        oval(x * side, -62, 22, 22, ink);
        oval(x * side, -63, 21, 19, g.look.trees[0]);
        oval(x * side - 4, -70, 16, 13, g.look.trees[1]);
      }
      box(-edge, side * 36 - 6, edge * 2, 12, g.look.path);
      for (let i = -edge; i < edge; i += 18) {
        box(i, side * 36 - 6, 1, 12, '#8c798a');
      }
    }
    box(-edge, -32, edge * 2, 64, ink);
    box(-edge, -30, edge * 2, 60, g.look.road[0]);
    for (let i = -edge; i < edge; i += 16) {
      box(i, 0, 9, 2, gold);
    }
    for (let i = -28; i < 30; i += 8) {
      box(-20, i, 40, 5, '#eeceb1');
    }
    for (const x of [-30, 30]) {
      box(x, -30, 3, 60, white);
    }
    const p = t.progress,
      stop = t.held;
    const carX = stop || wave.goose ? Math.min(-66, -149 + p * 160) : -149 + p * 300;
    sideCar(carX, 1, t.index % 5);
    sideCar(carX - 84, 1, (t.index + 2) % 5);
    if (wave.goose) {
      for (let i = 0; i < 3; i++) {
        const y = (stop ? -36 + p * 93 : -37) + Math.sin(clock * 10 + i) * 2;
        draw(sprites.goose, 14 * i - 14, y - (i % 2) * 8, i === 1 ? 22 : 15);
      }
    }
    panel(70, -47, 42, 40, ink);
    oval(90, -34, 8, 8, stop ? red : '#703248');
    oval(90, -17, 7, 7, stop ? '#224b54' : mint);
    const cue = wave.goose ? 'GEESE - HOLD!' : 'CARS - RELEASE!';
    panel(-66, -68, 132, 22, wave.goose ? '#ff8451' : mint);
    letters(cue, 0, -62, 1.32, ink, 0, 0.23);
    panel(-58, 39, 116, 26, ink);
    letters(stop ? 'STOPPED' : 'MOVING', 0, 43, 1.1, stop ? '#ff936d' : mint);
    box(-52, 55, 104, 5, '#564563');
    box(-52, 55, 104 * (1 - p), 5, gold);
  },
};
