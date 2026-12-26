'use strict';

// Cache the bitmap art. Only the skyline depends on the viewport size.
function createSprites(graphics) {
  const { box, line, oval, trap, offscreen, letters } = graphics;
  const { ink, white, gold, red } = graphics.palette;
  const { floor, round } = Math;
  const { randomSource } = Course;
  function makeSky({ width, center, horizon, wide }, look = graphics.look) {
    const night = look === Looks.night, lake = look === Looks.lake;
    const rand = randomSource(6601),
      r = (n) => floor(rand() * n),
      w = width + 80,
      h = horizon + 3,
      mid = center + 40;
    return offscreen(w, h, (pen) => {
      const grad = pen.createLinearGradient(0, 0, 0, h);
      for (const [p, c] of look.sky) {
        grad.addColorStop(p, c);
      }
      box(0, 0, w, h, grad);
      if (night || lake) {
        const x = round(mid + width * (wide ? 0.325 : 0.20));
        const y = round(h * (wide ? 0.40 : 0.61));
        const radius = round(h * (night ? 0.12 : 0.16));
        if (night) {
          for (let i = 0; i < w / 3; i++) {
            const a = r(w), b = r(h * 0.67);
            box(a, b, 1, 1, '#d4faff');
            if (i % 18 === 0) {
              box(a - 1, b, 3, 1, look.accent);
              box(a, b - 1, 1, 3, look.accent);
            }
          }
          // Cut the crescent out of the lit disk, leaving the gradient and stars intact.
          pen.save();
          pen.beginPath();
          pen.rect(0, 0, w, h);
          pen.arc(x + radius * 0.46, y - radius * 0.3, radius - 1, 0, Math.PI * 2);
          pen.clip('evenodd');
          oval(x, y, radius, radius, '#fff9c9');
          pen.restore();
        } else {
          for (let i = 0; i < w / 14; i++) {
            const a = r(w), b = r(h * 0.6);
            box(a, b, 18 + r(55), 1 + r(4), '#ecfbff88');
            box(a - 8, b + 5, 10 + r(30), 1, '#ecfbff88');
          }
          oval(x, y, radius, radius, '#fffdf1');
        }
      } else {
        for (let i = 0; i < w / 6; i++) {
          const x = r(w),
            y = r(h * 0.44);
          box(x, y, 1, 1, '#ffecd399');
          if (i % 17 === 0) {
            box(x - 1, y, 3, 1, '#ffe6cd');
            box(x, y - 1, 1, 3, '#ffe6cd');
          }
        }
        const sun = round(mid + width * 0.105),
          sy = round(h * 0.83),
          radius = round(h * 0.227);
        const glow = pen.createRadialGradient(sun, sy, 1, sun, sy, radius * 2.6);
        glow.addColorStop(0, '#fffda3');
        glow.addColorStop(0.4, '#ffca5c99');
        glow.addColorStop(1, '#ff895700');
        box(0, 0, w, h, glow);
        for (let j = -radius; j <= radius; j++) {
          const b = round(Math.sqrt(radius * radius - j * j));
          if (j < -3 || j % 5 !== 0) {
            box(sun - b, sy + j, b * 2, 1, j < 0 ? '#fffab1' : '#ffeb89');
          }
        }
        for (let i = 0; i < w / 14; i++) {
          const x = r(w),
            y = r(h * 0.68) + h * 0.12,
            l = r(54) + 12;
          if (Math.abs(x - sun) < radius && y > sy - radius) {
            continue;
          }
          const color = y < h * 0.45 ? '#dd85af' : '#ffaf87';
          for (let k = 0; k < 7; k++) {
            const a = r(l),
              b = r(6);
            box(x + a, y - b, l - a + 6, b + 1, color);
          }
          box(x - 8, y + 1, l + 19, 1, y < h * 0.45 ? '#ffadad' : '#ffda93');
          box(x + l * 0.6, y + 4, l * 0.9, 1, '#ffbaa299');
        }
      }
      function building(x, b, wid, face, shade, light, far) {
        const side = Math.max(2, round(wid * 0.3)),
          sx = x + wid - side;
        box(x, b, wid, h - b, face);
        box(sx, b, side, h - b, shade);
        box(x, b, wid, lake ? 2 : 1, lake ? '#f5ffff' : light);
        if (rand() < 0.6) {
          box(x + 3, b - 3, wid - 6, 3, face);
          if (lake) box(x + 3, b - 4, wid - 6, 1, '#f5ffff');
        }
        if (rand() < 0.4) {
          box(x + 4, b - 7, 1, 7, face);
          box(x + 4, b - 8, 1, 1, '#ff8870');
        }
        const glass = rand() < 0.45;
        for (let j = b + 3; j < h; j += far ? 4 : 3) {
          if (glass) {
            box(x + 1, j, wid - side - 2, 1, light);
          }
          for (let a = x + 2; a < x + wid - 1; a += 3) {
            if (rand() < 0.4) {
              box(a, j, far ? 1 : 2, 1, rand() < 0.4 ? look.windows : light);
            }
          }
        }
      }
      for (let x = 0; x < w; ) {
        const size = r(12) + 6;
        building(x, h - 8 - r(h * 0.24), size, ...look.far, true);
        x += size + r(4);
      }
      for (let x = 0; x < w; ) {
        const size = r(16) + 8;
        const tall = Math.min(1, Math.abs(mid - x) / (width * 0.33));
        building(x, h - 10 - r(h * 0.39 * tall), size, ...look.middle, true);
        x += size + r(6);
      }
      // CN Tower, with the SkyPod and a striped radio mast
      const tower = round(mid - width * (wide ? 0.355 : 0.36)),
        t = round(h * (wide ? 0.22 : 0.26)),
        pod = t + round(h * 0.29);
      const [face, shade, rim] = look.near;
      box(tower, t, 1, 42, face);
      box(tower, t - 1, 1, 2, '#ffede1');
      for (let a = 0; a < 5; a++) {
        box(tower - 1, t + 5 + a * 4, 3, 2, a % 2 ? '#cf5365' : '#ffe2b5');
      }
      box(tower - 1, t + 21, 3, 17, face);
      box(tower - 2, t + 25, 5, 3, face);
      trap(tower, pod, 2, 8, h - pod, face);
      trap(tower + 1, pod, 0, 3, h - pod, look.middle[0]);
      line(tower + 2, pod, tower + 8, h, look.middle[2]);
      trap(tower, pod - 4, 5, 10, 5, face);
      trap(tower, pod, 10, 4, 7, shade);
      box(tower - 10, pod, 21, 1, night ? '#db82ff' : lake ? '#ffffff' : '#ffcc80');
      box(tower - 8, pod + 3, 17, 1, rim);
      for (let j = -6; j <= 6; j += 3) {
        box(tower + j, pod - 2, 1, 1, look.windows);
      }
      for (let x = 0; x < w; ) {
        const size = r(18) + 9,
          d = Math.abs(x - mid) / width;
        let height = 6 + r(h * (d < 0.12 ? 0.07 : d < 0.31 ? 0.23 : 0.45));
        if (Math.abs(x - tower) < 30) {
          height *= 0.67;
        }
        building(x, h - round(height), size, ...look.near, false);
        x += size + r(10);
      }
      const dome = tower + 29;
      oval(dome, h, 26, 13, lake ? '#ffffff' : night ? look.accent : '#ffbc89');
      oval(dome - 1, h, 26, 11, face);
      for (let i = -2; i <= 2; i++) {
        line(dome + i * 4, h - 10, dome + i * 10, h, rim);
      }
      for (let x = 0; x < w; x += 3) {
        const a = r(7) + 1;
        oval(x, h - 2, 6, a + 1, lake ? '#f5ffff' : night ? '#296e88' : '#513567');
        oval(x, h, 6, a, lake ? '#8bb3d0' : night ? '#142843' : '#272344');
      }
    });
  }
  // Rear-view sprites share the same axle line in world space.
  function carSprite(paint, light, dark, style) {
    const truck = style === 'truck',
      van = style === 'van',
      player = style === 'player',
      taxi = style === 'taxi';
    const height = truck ? 67 : van ? 46 : 38;
    return offscreen(72, height, (context) => {
      context.translate(0, height - 38);
      for (const x of [6, 55]) {
        box(x, 25, 11, 13, '#100f23');
        box(x + 1, 34, 9, 2, '#29213a');
      }
      box(6, 20, 60, 15, ink);
      box(4, 16, 64, 15, ink);
      trap(35, 1, 19, 30, 15, ink);
      trap(35, 2, 18, 28, 13, light);
      trap(35, 3, 18, 27, 12, paint);
      trap(35, 4, 17, 25, 11, ink);
      trap(35, 5, 16, 23, 9, '#584270');
      trap(35, 5, 16, 20, 5, '#ab6491');
      for (let k = 0; k < 3; k++) {
        line(22 + k * 3, 6, 17 + k * 3, 12, '#ec939a', 2);
      }
      for (const a of [21, 42]) {
        box(a, 10, 9, 4, '#312442');
        box(a + 2, 9, 5, 2, '#312442');
      }
      box(27, 13, 17, 1, '#ed5156');
      for (const a of [0, 64]) {
        box(a, 12, 8, 4, ink);
        box(a + 1, 12, 6, 2, paint);
      }
      box(6, 16, 60, 14, paint);
      box(7, 15, 58, 2, light);
      box(5, 19, 62, 7, dark);
      box(8, 27, 56, 4, dark);
      box(6, 27, 60, 2, light);
      box(8, 28, 56, 2, paint);
      if (van || truck) {
        box(6, truck ? -28 : -6, 60, truck ? 54 : 32, ink);
        box(8, truck ? -26 : -4, 56, truck ? 50 : 28, paint);
        if (van) {
          box(11, -1, 50, 16, ink);
          box(12, 0, 48, 12, '#534777');
          box(12, 0, 48, 4, '#a47ca2');
          box(35, -3, 2, 25, dark);
        } else {
          for (let j = -24; j < 17; j += 4) {
            box(10, j, 52, 1, dark);
          }
          box(35, -25, 2, 44, ink);
          for (const x of [24, 46]) {
            box(x, -24, 2, 37, dark);
            box(x - 1, 6, 4, 3, ink);
          }
          for (let x = 11; x < 60; x += 7) {
            box(x, 14, 7, 3, x % 2 ? red : white);
          }
        }
      }
      if (player) {
        box(11, 16, 50, 4, '#99203c');
        box(12, 17, 48, 2, paint);
        box(10, 15, 4, 4, ink);
        box(58, 15, 4, 4, ink);
        box(4, 13, 64, 4, ink);
        box(5, 13, 62, 2, light);
        box(6, 14, 60, 1, paint);
        box(5, 20, 62, 6, ink);
        box(6, 30, 60, 2, '#a22238');
        box(19, 32, 34, 2, '#51314e');
      }
      for (const a of [7, 49]) {
        const n = van ? 7 : 16;
        const l = van && a === 49 ? 58 : a;
        box(l, 20, n, 6, ink);
        box(l + 1, 21, n - 2, 4, '#f42849');
        box(l + 1, 21, n - 2, 2, '#ffad6a');
        if (!van) {
          box(l + 6, 21, 1, 4, dark);
          box(l + 12, 21, 1, 4, dark);
        }
        box(l + 1, 21, 4, 1, '#fff4cd');
      }
      box(26, 23, 20, 8, ink);
      box(27, 24, 18, 6, '#ffe4bc');
      if (player) {
        letters('L8', 36, 24.7, 0.72, '#342953');
        box(32, 20, 8, 1, '#ffcbae');
        for (const a of [10, 55]) {
          box(a, 32, 7, 3, '#c6949a');
          box(a + 1, 33, 5, 2, ink);
          box(a, 29, 6, 1, red);
        }
      } else {
        box(30, 26, 12, 2, '#674969');
      }
      if (taxi) {
        box(26, -0, 20, 4, ink);
        box(28, 0, 16, 2, gold);
      }
    });
  }
  const cars = [
    carSprite('#ff4131', '#ff9961', '#a41c42', 'player'),
    carSprite('#ffc333', '#fff090', '#bf563e', 'taxi'),
    carSprite('#44b5cc', '#9aede2', '#226092', 'van'),
    carSprite('#d8d5ec', '#fffbe3', '#887992', 'sedan'),
    carSprite('#faf1db', '#fffddb', '#bbb0b6', 'truck'),
    carSprite('#9972e1', '#deafff', '#5d3e88', 'sedan'),
    carSprite('#f87348', '#ffbd58', '#a6314e', 'van'),
  ];
  const cone = offscreen(24, 31, () => {
    box(0, 26, 24, 5, ink);
    box(1, 26, 22, 3, '#ff642c');
    trap(11, 0, 2, 10, 26, ink);
    trap(11, 2, 1, 9, 24, '#ff5b22');
    trap(11, 8, 3, 4, 4, white);
    trap(11, 17, 6, 7, 5, white);
    line(10, 3, 4, 24, '#ffba64');
  });
  const goose = offscreen(44, 42, () => {
    box(14, 34, 3, 7, '#e66324');
    box(14, 39, 7, 2, '#ff9231');
    box(24, 34, 3, 7, '#ff9231');
    box(24, 39, 6, 2, '#ff9231');
    oval(18, 27, 16, 9, ink);
    oval(18, 27, 14, 8, white);
    oval(16, 25, 14, 7, '#a47156');
    oval(14, 24, 10, 5, '#75494b');
    box(27, 6, 7, 23, ink);
    oval(31, 6, 6, 6, ink);
    box(29, 7, 6, 4, white);
    box(32, 3, 2, 2, white);
    box(36, 6, 8, 3, ink);
    line(26, 2, 31, 4, '#e74239', 2);
  });
  const cup = offscreen(26, 34, () => {
    trap(12, 5, 11, 7, 29, ink);
    trap(12, 6, 9, 5, 26, '#ff493c');
    box(2, 1, 21, 6, ink);
    box(0, 4, 25, 5, ink);
    box(4, 2, 17, 4, white);
    box(1, 5, 23, 2, white);
    box(5, 11, 15, 2, '#ff9753');
    oval(12, 20, 6, 6, white);
    letters('+', 12, 17, 1, red);
  });

  // Draw glyphs at their final scale so shrinking a cached bitmap never drops strokes.
  function drawSign(name, x, bottom, width) {
    const scale = width / 109;
    graphics.ctx.save();
    graphics.ctx.translate(x - width / 2, bottom - 51 * scale);
    graphics.ctx.scale(scale, scale);
    box(0, 0, 109, 51, ink);
    box(2, 2, 105, 46, '#127669');
    box(3, 3, 103, 44, white);
    box(5, 5, 99, 40, '#11715f');
    box(10, 11, 28, 20, white);
    trap(23, 30, 13, 1, 7, white);
    for (let j = 0; j < 5; j++) {
      box(10 + j * 6, 9, 4, 2, white);
    }
    box(11, 14, 26, 2, '#212340');
    letters(name, 24, 19, 1.4, ink);
    letters('EAST', 62, 10, 1.4, white);
    letters(name === '407' ? '$179' : 'TORONTO', 72, 22, 1.4, white);
    for (const a of [54, 87]) {
      box(a, 33, 2, 8, white);
      line(a - 4, 36, a, 40, white, 2);
      line(a, 40, a + 4, 36, white, 2);
    }
    graphics.ctx.restore();
  }

  return { makeSky, cars, cone, goose, cup, drawSign };
}
