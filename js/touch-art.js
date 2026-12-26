'use strict';

// Render small pixel sprites once. The bezel and lettering adapt to each target.
function createTouchArt(g) {
  const { box, panel, letters, draw, offscreen } = g;
  const { ink, white, mint, gold } = g.palette;
  const steel = '#9da7c9', rubber = '#383650', shade = '#5f5c83';
  function pedal(gas) {
    return offscreen(18, 18, () => {
      const x = gas ? 5 : 1, y = gas ? 1 : 4;
      const w = gas ? 9 : 16, h = gas ? 16 : 11;
      box(8, 0, 4, 8, ink);
      box(9, 0, 2, 7, steel);
      panel(x, y + 1, w, h, shade, ink, 1);
      panel(x, y, w, h, steel, ink, 1);
      box(x + 2, y + 1, w - 4, 1, white);
      box(x + 1, y + 2, 1, h - 4, white);
      box(x + 2, y + 2, w - 4, h - 4, rubber);
      if (gas) {
        for (const dx of [3, 5]) box(x + dx, y + 3, 1, h - 6, steel);
      } else {
        for (const dy of [3, 5, 7]) box(x + 3, y + dy, w - 6, 1, steel);
      }
    });
  }
  const cup = offscreen(18, 18, () => {
    panel(4, 3, 10, 14, white, ink, 1);
    panel(3, 5, 12, 8, '#ee394a', ink, 1);
    panel(2, 2, 14, 4, steel, ink, 1);
    box(4, 1, 10, 2, ink);
    box(5, 1, 8, 1, white);
    box(7, 8, 4, 2, white);
    box(8, 7, 2, 4, white);
  });
  const donut = offscreen(18, 18, () => {
    g.oval(9, 10, 8, 7, ink);
    g.oval(9, 10, 7, 6, '#cb712e');
    g.oval(9, 8, 7, 6, ink);
    g.oval(9, 8, 6, 5, '#ff8fb2');
    g.oval(9, 8, 2, 2, ink);
    box(4, 7, 2, 1, white);
    box(10, 4, 2, 1, gold);
    box(12, 9, 1, 2, white);
    box(6, 11, 2, 1, mint);
  });
  const icons = { GAS: pedal(true), BRAKE: pedal(false), ORDER: cup, GRAB: cup, DONUT: donut };

  function pad(caption, x, y, w, h, down) {
    const icon = icons[caption], brake = caption === 'BRAKE', gas = caption === 'GAS';
    const face = brake ? '#ff7165' : gas ? mint : gold;
    const rim = brake ? '#ba2847' : gas ? '#128977' : '#e28729';
    const left = x - w / 2 + 2, width = w - 4, depth = down ? 1 : 4;
    const top = y + 4 - depth, mid = top + (h - 4) / 2;
    panel(left, top, width, h - 4 + depth, rim, ink, 2);
    panel(left, top, width, h - 4, down ? white : face, ink, 2);
    box(left + 4, top + 2, width - 8, 1.5, down ? face : '#ffffff9c');
    box(left + 4, y + h - 3, width - 8, 1, '#00000055');
    const side = icon ? Math.min(h - 11, width * 0.30) : 0;
    const size = Math.min((width - side - 13) / (caption.length * 6), caption.length === 1 ? 2.6 : 1.5);
    if (icon) draw(icon, left + 5 + side / 2, mid + side / 2, side);
    letters(caption, x + side / 2, mid - 3.5 * size, size, ink);
  }

  function corner(id, x, y, size) {
    const u = size / 24;
    panel(x, y, size, size, shade, ink, 1.5 * u);
    panel(x + 2 * u, y + 2 * u, 20 * u, 18 * u, '#292642', '#77749e', u);
    const dot = (a, b, w, h, color = white) => box(x + a * u, y + b * u, w * u, h * u, color);
    if (id === 'pause') {
      for (const col of [7, 13]) {
        dot(col, 6, 4, 11, gold);
        dot(col, 6, 4, 8);
      }
    } else if (id === 'full') {
      for (const a of [5, 17]) for (const b of [5, 16]) {
        dot(a, b === 5 ? b : b - 3, 2, 5);
        dot(a === 5 ? a : a - 3, b, 5, 2);
      }
    } else if (id === 'settings') {
      for (let i = 0; i < 3; i++) {
        dot(5, 6 + i * 5, 14, 2);
        dot([8, 14, 10][i], 5 + i * 5, 4, 4, gold);
      }
    } else letters('?', x + 12 * u, y + 5 * u, 1.8 * u, white, 0, u * 0.55);
  }
  return { pad, corner };
}
