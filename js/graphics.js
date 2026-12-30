'use strict';

function createGraphics(world, display) {
  const ctx = world.getContext('2d'),
    ui = display.getContext('2d');
  const zoom = 3;
  let width, height;
  let pen = ctx;
  const ink = '#19152e',
    white = '#fff4dc',
    gold = '#ffdc47',
    red = '#ff4939',
    mint = '#6af2bd';
  const round = Math.round,
    floor = Math.floor,
    clamp = (a, b, c) => Math.min(c, Math.max(b, a));

  // Fractional scene scales put even integer coordinates between pixels.
  // Read the canvas transform once per change, not once per glyph dot.
  function pixelLayer(context, canvas) {
    let sx, sy, tx, ty, axisAligned, dirty = true;
    function sync() {
      dirty = false;
      const { a, b, c, d, e, f } = context.getTransform();
      axisAligned = Math.abs(b) < 1e-6 && Math.abs(c) < 1e-6;
      if (axisAligned) {
        [sx, sy, tx, ty] = [a, d, e, f];
      } else if (Math.abs(a) < 1e-6 && Math.abs(d) < 1e-6) {
        // A quarter-turn swaps the axes of the coffee arrows.
        [sx, sy, tx, ty] = [b, c, f, e];
      } else {
        // Keep free rotation for steering and tilting the coffee tray.
        sx = canvas.width / width;
        sy = canvas.height / height;
        tx = ty = 0;
      }
    }
    return {
      begin() {
        context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        dirty = true;
      },
      save() { context.save(); },
      restore() { context.restore(); dirty = true; },
      translate(x, y) { context.translate(x, y); dirty = true; },
      scale(x, y) { context.scale(x, y); dirty = true; },
      clipRect(x, y, w, h) {
        context.beginPath();
        context.rect(x, y, w, h);
        context.clip();
      },
      rotate(angle) { context.rotate(angle); dirty = true; },
      drawImage(sprite, x, y, w = sprite.width, h = sprite.height) {
        if (dirty) sync();
        if (!axisAligned || sx <= 0 || sy <= 0) {
          // Preserve steering rotation and any reflections.
          context.drawImage(sprite, round(x), round(y), round(w), round(h));
          return;
        }
        // Snap once in backing pixels. Fractional bounds can blend sprite
        // edges even with image smoothing off. Keep size stable in motion.
        context.save();
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.drawImage(sprite, round(x * sx + tx), round(y * sy + ty), round(w * sx), round(h * sy));
        context.restore();
      },
      fill(x, y, w, h) {
        if (dirty) sync();
        // Snap both edges in canvas pixels, then map back for fillRect.
        const left = round(x * sx + tx), top = round(y * sy + ty);
        context.fillRect(
          (left - tx) / sx,
          (top - ty) / sy,
          (round((x + w) * sx + tx) - left) / sx,
          (round((y + h) * sy + ty) - top) / sy,
        );
      },
    };
  }
  const scene = pixelLayer(ctx, world), hud = pixelLayer(ui, display);
  function box(x, y, w, h, c) {
    pen.fillStyle = c;
    if (pen === ctx) scene.fill(x, y, w, h);
    else if (pen === ui) hud.fill(x, y, w, h);
    else pen.fillRect(round(x), round(y), round(x + w) - round(x), round(y + h) - round(y));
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
    const layer = pen === ctx ? scene : pen === ui ? hud : pen;
    layer.drawImage(sprite, x - w / 2, y - h, w, h);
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
    '←': [0, 4, 8, 31, 8, 4, 0],
    '→': [0, 4, 2, 31, 2, 4, 0],
    '↑': [4, 14, 21, 4, 4, 4, 4],
    '↓': [4, 4, 4, 4, 21, 14, 4],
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
  // A static, outlined direction marker remains visible over light and dark art.
  function arrow(x, y, direction, scale = 1) {
    for (const pad of [2, 0]) {
      for (let j = -7 - pad; j <= 7 + pad; j++) {
        const start = Math.abs(j) <= 2 + pad ? -12 - pad : 1 - pad;
        const end = 9 + pad - Math.abs(j);
        const left = direction > 0 ? start : -end;
        box(x + left * scale, y + j * scale, (end - start + 1) * scale, scale, pad ? ink : gold);
      }
    }
  }
  function label(s, x, y, size, c = white, align = 0) {
    letters(s, x, y + size * 0.95, size, ink, align, size * 0.12);
    letters(s, x, y, size, c, align, size * 0.12);
  }

  function resize(title = false, dpr = 1, field = null) {
    const pixelsWide = field ? field.clientWidth : innerWidth;
    const pixelsHigh = field ? field.clientHeight : innerHeight;
    const ratio = pixelsWide / pixelsHigh;
    const maxHeight = ratio < 0.85 ? Math.max(370, 246 / ratio) : 346;
    height = round(clamp(480 / ratio, 270, maxHeight));
    width = round(height * ratio);
    const wide = ratio > 1.12;
    // Convert finger-sized CSS targets to the game's logical coordinates.
    const target = field ? Math.ceil(48 * height / pixelsHigh) : 0;
    // Draw the title directly on the device grid, capped at a 4K pixel budget.
    // Rounds retain their original scene and HUD resolutions.
    if (title) {
      // Limit the moving skyline's fill cost on high density phones.
      const budget = field ? 1920 * 1080 : 3840 * 2160;
      const scale = Math.min(dpr, Math.sqrt(budget / (pixelsWide * pixelsHigh)));
      world.width = display.width = round(pixelsWide * scale);
      world.height = display.height = round(pixelsHigh * scale);
    } else {
      world.width = width;
      world.height = height;
      display.width = width * zoom;
      display.height = height * zoom;
    }
    ctx.imageSmoothingEnabled = ui.imageSmoothingEnabled = false;
    return {
      width,
      height,
      uiScale: display.width / width,
      target,
      padHeight: field ? Math.max(36, target) : Math.min(height * 0.092, 34),
      pedalWidth: Math.min(104, width * 0.2),
      buttonWidth: Math.min(76, (width - 154) / 5),
      actionWidth: Math.min(92, width * 0.21),
      center: round(width / 2),
      wide,
      horizon: round(height * (wide ? 0.462 : 0.437)),
      laneWidth: Math.min(height * 0.34, width * 0.27),
      depth: height * 0.293,
    };
  }
  function beginScene() {
    pen = ctx;
    scene.begin();
  }
  function beginInterface() {
    pen = ui;
    hud.begin();
    ui.clearRect(0, 0, width, height);
  }
  return {
    resize,
    beginScene,
    beginInterface,
    ctx: scene,
    ui: hud,
    box,
    line,
    oval,
    trap,
    draw,
    offscreen,
    panel,
    label,
    arrow,
    letters,
    palette: { ink, white, gold, red, mint },
  };
}
