'use strict';

// Draw each cutaway inside the same 240 x 140 safe area. Scenery extends to the edges.
function createStreets(g, sprites, state) {
  const { box, oval, line, panel, ctx } = g;
  const { white, ink } = g.palette;
  const paint = ['#ff4938', '#ffc23a', '#37bec5', '#eee2df', '#ab81e1', '#74c975'];
  function car(x, y, id, direction) {
    ctx.save();
    ctx.translate(x, y);
    if (direction === 1) {
      ctx.rotate(Math.PI);
    }
    box(-12, -13, 24, 30, ink);
    panel(-11, -18, 22, 35, paint[id], ink, 1);
    box(-8, -16, 16, 2, '#fff1b599');
    box(-13, -7, 26, 3, ink);
    box(-9, -10, 18, 21, ink);
    box(-8, -9, 16, 5, '#7876a6');
    line(-4, -9, -7, -6, '#c4e1fa');
    line(1, -9, -2, -6, '#c4e1fa');
    box(-7, -4, 14, 10, paint[id]);
    box(-7, -4, 14, 2, '#ffe4b066');
    box(-7, 7, 14, 3, '#664775');
    for (const a of [-9, 5]) {
      box(a, -17, 4, 3, white);
      box(a, 13, 4, 3, '#a7264e');
      box(a, 13, 4, 1, '#ff8461');
    }
    if (!id) {
      box(-11, 11, 22, 3, ink);
      box(-9, 11, 18, 1, '#ff9770');
    }
    ctx.restore();
  }
  function sideCar(x, y, id) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    oval(0, 13, 35, 4, '#21182eb0');
    panel(-32, -6, 65, 18, paint[id]);
    panel(-22, -19, 40, 17, paint[id]);
    box(-19, -16, 33, 11, ink);
    box(-18, -15, 12, 9, '#716090');
    box(-3, -15, 16, 9, '#b2819e');
    for (const a of [0, 4]) {
      line(a, -8, a + 5, -14, '#fad0b4', 2);
    }
    box(-30, -4, 60, 3, paint[id]);
    box(-30, -4, 60, 1, '#ffe9bb99');
    box(25, -3, 6, 5, white);
    box(-31, -3, 5, 5, redLight);
    box(-6, -1, 6, 2, ink);
    box(-10, 7, 20, 2, ink);
    for (const a of [-19, 19]) {
      oval(a, 10, 8, 8, ink);
      oval(a, 10, 4, 4, '#b2abc5');
      oval(a, 10, 2, 2, '#4e4165');
    }
    ctx.restore();
  }
  const redLight = '#cd2240';
  function render(view, sky, clock) {
    const scale = Math.min(view.width / 243, view.height / 270);
    const edge = Math.ceil(view.width / scale / 2) + 2,
      bottom = Math.ceil(view.height / scale / 2) + 14;
    ctx.save();
    ctx.translate(view.center, Math.round(view.height * 0.52));
    ctx.scale(scale, scale);
    if (state.shake > 0) {
      ctx.translate(Math.round(Math.sin(clock * 90) * state.shake * 12), 0);
    }
    state.event.draw({ g, state, t: state.task, clock, sky, sprites, edge, bottom, car, sideCar });
    ctx.restore();
  }
  return { render };
}
