'use strict';

function createGraphics(world, display) {
  const ctx = world.getContext('2d'),
    ui = display.getContext('2d');
  const zoom = 3;
  let pen = ctx;
  const ink = '#19152e',
    white = '#fff4dc',
    gold = '#ffdc47',
    red = '#ff4939',
    mint = '#6af2bd';
  const round = Math.round,
    floor = Math.floor,
    clamp = (a, b, c) => Math.min(c, Math.max(b, a));
  function box(x, y, w, h, c) {
    pen.fillStyle = c;
    if (pen === ui) {
      pen.fillRect(
        round(x * zoom) / zoom,
        round(y * zoom) / zoom,
        (round((x + w) * zoom) - round(x * zoom)) / zoom,
        (round((y + h) * zoom) - round(y * zoom)) / zoom,
      );
      return;
    }
    pen.fillRect(round(x), round(y), round(x + w) - round(x), round(y + h) - round(y));
  }
  function line(x, y, u, v, c, w = 1) {
    const steps = Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))) || 1;
    for (let i = 0; i <= steps; i++) {
      box(x + ((u - x) * i) / steps, y + ((v - y) * i) / steps, w, w, c);
    }
  }
  function oval(x, y, rx, ry, c) {
    for (let i = -floor(ry); i <= floor(ry); i++) {
      const d = round(rx * Math.sqrt(1 - (i / (ry + 0.3)) ** 2));
      box(x - d, y + i, d * 2 + 1, 1, c);
    }
  }
  function trap(x, y, t, b, h, c) {
    for (let i = 0; i < h; i++) {
      const a = round(t + ((b - t) * i) / h);
      box(x - a, y + i, 2 * a + 1, 1, c);
    }
  }
  function offscreen(w, h, paint) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const old = pen;
    pen = cv.getContext('2d');
    paint(pen);
    pen = old;
    return cv;
  }
  function draw(sprite, x, y, w, h = (w * sprite.height) / sprite.width) {
    pen.drawImage(sprite, round(x - w / 2), round(y - h), round(w), round(h));
  }
  // Five by seven bitmap lettering. Each row is stored as five bits.
  const glyphs = {
    A: [14, 17, 17, 31, 17, 17, 17],
    B: [30, 17, 17, 30, 17, 17, 30],
    C: [15, 16, 16, 16, 16, 16, 15],
    D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31],
    F: [31, 16, 16, 30, 16, 16, 16],
    G: [15, 16, 16, 23, 17, 17, 15],
    H: [17, 17, 17, 31, 17, 17, 17],
    I: [31, 4, 4, 4, 4, 4, 31],
    J: [7, 2, 2, 2, 2, 18, 12],
    K: [17, 18, 20, 24, 20, 18, 17],
    L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17],
    N: [17, 25, 25, 21, 19, 19, 17],
    O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4],
    W: [17, 17, 17, 21, 21, 21, 10],
    X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4],
    Z: [31, 1, 2, 4, 8, 16, 31],
    0: [14, 17, 19, 21, 25, 17, 14],
    1: [4, 12, 4, 4, 4, 4, 14],
    2: [14, 17, 1, 6, 8, 16, 31],
    3: [30, 1, 1, 14, 1, 1, 30],
    4: [2, 6, 10, 18, 31, 2, 2],
    5: [31, 16, 16, 30, 1, 1, 30],
    6: [14, 16, 16, 30, 17, 17, 14],
    7: [31, 1, 2, 4, 8, 8, 8],
    8: [14, 17, 17, 14, 17, 17, 14],
    9: [14, 17, 17, 15, 1, 1, 14],
    '!': [4, 4, 4, 4, 4, 0, 4],
    '?': [14, 17, 1, 2, 4, 0, 4],
    '.': [0, 0, 0, 0, 0, 6, 6],
    '-': [0, 0, 0, 31, 0, 0, 0],
    '+': [0, 4, 4, 31, 4, 4, 0],
    ':': [0, 6, 6, 0, 6, 6, 0],
    '/': [1, 1, 2, 4, 8, 16, 16],
    "'": [4, 4, 8],
    $: [4, 15, 20, 14, 5, 30, 4],
    '%': [17, 21, 2, 4, 8, 21, 17],
    '#': [10, 31, 10, 10, 10, 31, 10],
    '<': [2, 4, 8, 16, 8, 4, 2],
    '>': [8, 4, 2, 1, 2, 4, 8],
    ',': [0, 0, 0, 0, 0, 4, 8],
  };
  function letters(s, x, y, size, c = white, align = 0, weight = 0) {
    s = String(s).toUpperCase();
    const w = (s.length * 6 - 1) * size + weight;
    x -= (w * (align + 1)) / 2;
    for (const a of s) {
      (glyphs[a] || []).forEach((bits, j) => {
        for (let i = 0; i < 5; i++) {
          if (bits & (16 >> i)) {
            box(x + i * size, y + j * size, size + weight, size, c);
          }
        }
      });
      x += 6 * size;
    }
  }
  function panel(x, y, w, h, fill, border = ink, t = 2) {
    box(x + t, y, w - 2 * t, h, border);
    box(x, y + t, w, h - 2 * t, border);
    box(x + t, y + t, w - 2 * t, h - 2 * t, fill);
  }
  function label(s, x, y, size, c = white, align = 0) {
    letters(s, x, y + size * 0.95, size, ink, align, size * 0.12);
    letters(s, x, y, size, c, align, size * 0.12);
  }

  function resize() {
    const ratio = innerWidth / innerHeight;
    const maxHeight = ratio < 0.85 ? Math.max(370, 246 / ratio) : 346;
    const height = round(clamp(480 / ratio, 270, maxHeight));
    const width = round(height * ratio);
    const wide = ratio > 1.12;
    world.width = width;
    world.height = height;
    // The HUD uses finer pixels than the road so small labels stay legible.
    display.width = width * zoom;
    display.height = height * zoom;
    ctx.imageSmoothingEnabled = ui.imageSmoothingEnabled = false;
    return {
      width,
      height,
      center: round(width / 2),
      wide,
      horizon: round(height * (wide ? 0.462 : 0.437)),
      laneWidth: Math.min(height * 0.34, width * 0.27),
      depth: height * 0.293,
    };
  }
  function beginScene() {
    pen = ctx;
  }
  function beginInterface() {
    pen = ui;
    ui.setTransform(zoom, 0, 0, zoom, 0, 0);
    ui.clearRect(0, 0, display.width / zoom, display.height / zoom);
  }
  return {
    resize,
    beginScene,
    beginInterface,
    ctx,
    ui,
    box,
    line,
    oval,
    trap,
    draw,
    offscreen,
    panel,
    label,
    letters,
    palette: { ink, white, gold, red, mint },
  };
}
