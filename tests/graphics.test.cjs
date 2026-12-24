const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const createGraphics = require('node:vm').runInNewContext(
  readFileSync(join(__dirname, '../js/graphics.js'), 'utf8') + '\ncreateGraphics',
  { innerWidth: 1280, innerHeight: 800 },
);

// Record where the rectangle edges actually land on the canvas.
function canvas() {
  const edges = [], stack = [];
  let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const context = {
    drawImage() {},
    clearRect() {},
    setTransform(a, b, c, d, e, f) { m = { a, b, c, d, e, f }; },
    getTransform() { return { ...m }; },
    save() { stack.push({ ...m }); },
    restore() { m = stack.pop(); },
    translate(x, y) {
      m.e += m.a * x + m.c * y;
      m.f += m.b * x + m.d * y;
    },
    scale(x, y) {
      m.a *= x; m.b *= x; m.c *= y; m.d *= y;
    },
    rotate(angle) {
      const { a, b, c, d } = m;
      const cos = Math.cos(angle), sin = Math.sin(angle);
      m.a = a * cos + c * sin;
      m.b = b * cos + d * sin;
      m.c = c * cos - a * sin;
      m.d = d * cos - b * sin;
    },
    fillRect(x, y, w, h) {
      const point = (u, v) => [m.a * u + m.c * v + m.e, m.b * u + m.d * v + m.f];
      const rect = [...point(x, y), ...point(x + w, y + h)];
      for (const n of rect) assert.ok(Math.abs(n - Math.round(n)) < 1e-8, 'fractional edge at ' + n);
      edges.push(rect.map(Math.round));
    },
  };
  return { getContext: () => context, edges };
}

test('cutaway pixels share edges after scaling, nested movement and restore', () => {
  const world = canvas();
  const g = createGraphics(world, canvas());
  const { center, height } = g.resize();
  g.beginScene();
  g.ctx.translate(center, Math.round(height * 0.52));
  g.ctx.scale(height / 270, height / 270);
  g.box(-5, 0, 1, 1, 'red');
  g.ctx.save();
  g.ctx.translate(0.7, 0.8);
  g.ctx.scale(1.22, 0.8);
  g.box(0, 0, 2, 2, 'blue');
  g.ctx.restore();
  g.box(-4, 0, 1, 1, 'red');
  assert.deepEqual(world.edges, [
    [234, 156, 236, 157],
    [241, 157, 243, 159],
    [236, 156, 237, 157],
  ]);
});

test('coffee board and rotated arrows snap to the finer HUD grid', () => {
  const display = canvas();
  const g = createGraphics(canvas(), display);
  g.resize();
  g.beginInterface();
  g.ui.scale(10 / 9, 10 / 9);
  g.ui.translate(4, 5);
  g.box(0, 0, 1, 1, 'gold');
  g.ui.rotate(Math.PI / 2);
  g.box(0, 0, 1, 1, 'gold');
  assert.deepEqual(display.edges, [[13, 17, 17, 20], [13, 17, 10, 20]]);
});

test('title layers match device pixels and restore the gameplay grid on launch', () => {
  const world = canvas(), display = canvas();
  const g = createGraphics(world, display);
  const game = g.resize();
  for (const dpr of [1, 1.25, 2]) {
    const view = g.resize(true, dpr);
    assert.deepEqual([view.width, view.height], [game.width, game.height]);
    g.beginScene();
    g.box(0, 0, view.width, view.height, 'blue');
    g.beginInterface();
    g.box(0, 0, view.width, view.height, 'gold');
    for (const layer of [world, display]) {
      assert.deepEqual(layer.edges.at(-1), [0, 0, 1280 * dpr, 800 * dpr]);
      assert.equal(layer.getContext().imageSmoothingEnabled, false);
    }
  }
  g.resize(true, 4);
  assert.ok(world.width * world.height <= 3840 * 2160 + world.width);
  g.resize();
  assert.deepEqual([world.width, world.height], [game.width, game.height]);
  assert.deepEqual([display.width, display.height], [game.width * 3, game.height * 3]);
});
