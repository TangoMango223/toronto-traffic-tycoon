'use strict';

function createScene(graphics, sprites, state, { alignTraffic = false } = {}) {
  const { ctx, box, line, oval, letters, draw } = graphics;
  const { ink, gold, mint } = graphics.palette;
  const { round, floor } = Math;
  const { cars, cone, cup, drawSign } = sprites;
  let width, height, center, horizon, wide, laneWidth, depth, sky, curve, time;
  const streets = createStreets(graphics, sprites, state);
  let viewport, route, camera, look;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const boundsAt = (d) => (route ? Highway.bounds(route, d) : { left: -1, right: 1 });
  const edgeAt = (d, side, extra) => {
    const limits = boundsAt(d);
    return (side < 0 ? limits.left : limits.right) + side * extra;
  };
  function resize(view) {
    viewport = view;
    ({ width, height, center, horizon, wide, laneWidth, depth } = view);
    look = graphics.look;
    sky = sprites.makeSky(view, look);
  }
  function render(seconds) {
    if (look !== graphics.look) resize(viewport);
    time = seconds;
    const detour = state.event === Drive && state.task?.detour;
    route = detour?.game ? Express.road : state.event === Drive ? state.task?.road : null;
    const limits = boundsAt(state.distance);
    const lanes = route ? Math.max(route.width, route.end.right - route.end.left + 1) : 3;
    laneWidth = Math.min(viewport.laneWidth, width / (lanes + 0.35));
    camera = route ? (limits.left + limits.right) * 0.5 : state.position * 0.57;
    if (route) {
      const mix = Math.min(1, Math.max(0, (state.distance - route.change + 12) / 24));
      camera =
        ((1 - mix) * (route.start.left + route.start.right) +
          mix * (route.end.left + route.end.right)) /
        2;
    }
    curve = Math.sin(state.distance * 0.016) * Math.min(laneWidth * 0.28, 24);
    if (detour?.game) curve = Math.max(0, -detour.time) * laneWidth * 0.85;
    graphics.beginScene();
    if (state.event?.draw) {
      streets.render(viewport, sky, time);
      return;
    }
    road();
    if (state.mode === 'title' || state.mode === 'help') {
      titleTraffic();
      vehicle(center, height * 0.753, laneWidth * 0.92, 0, Math.sin(time * 2) > 0.82);
    } else {
      if (detour) Express.draw(graphics, state, project, laneWidth);
      else objectsOnRoad();
      const player = project(0, state.position);
      drawPlayer(player);
      if (state.threeGameFocus && state.phase === 'ready' && route) {
        // Anchor the arrows to the car, including on roads with an even lane count.
        for (const side of [-1, 1]) {
          if (side < limits.left || side > limits.right) continue;
          const x = player.x + side * laneWidth * 0.74;
          graphics.arrow(x, player.y - laneWidth * 0.27, side, Math.min(1.4, laneWidth / 53));
        }
      }
    }
  }
  // Project distance and lane position into screen coordinates.
  function project(z, l = 0) {
    const s = 32 / (32 + z);
    return {
      x: center + laneWidth * (l - camera) * s + curve * (1 - s) ** 2,
      y: horizon + depth * s,
      s,
    };
  }
  function road() {
    const detour = route && state.task.detour;
    const extra = detour?.travel;
    const finish = route && !detour && state.task.gate?.final &&
      state.distance >= state.task.length - state.task.exitWarning ? state.task.gate : null;
    const travel = state.mode === 'title' ? time * 21 : state.distance + (extra || 0);
    ctx.drawImage(sky, round(-40 + curve * 0.68 - state.position * 5), 0);
    if (look === Looks.lake) {
      const drift = reduced.matches ? 0 : time;
      for (let j = 0; j < width * 0.7; j++) {
        const x = (j * 149.23 + drift * 6) % width;
        const y = (j * 53.81 + drift * (10 + j % 8)) % horizon;
        box(x, y, j % 5 ? 1 : 2, 1, '#ffffffdc');
      }
    }
    for (let j = 0; j < 5; j++) {
      const x = ((width * 0.12 + time * 4 + j * 7) % (width + 55)) - 14,
        y = round(horizon * 0.59 + Math.abs(j - 2) * 2);
      const flap = Math.sin(time * 5 + j) > 0 ? 1 : -1;
      line(x, y, x + 2, y + flap, ink);
      line(x + 2, y + flap, x + 4, y, ink);
    }
    for (let y = horizon + 1; y <= height; y++) {
      const s = (y - horizon) / depth,
        z = 32 / s - 32,
        d = travel + z,
        b = laneWidth * s,
        m = center - camera * b + curve * (1 - s) ** 2;
      const stripe = floor(d / 6) % 2 === 0;
      box(0, y, width, 1, look.shoulder[stripe ? 0 : 1]);
      if (y < horizon + depth * 0.35) {
        const q = 1 - (y - horizon) / (depth * 0.35);
        for (const edge of [0, width]) {
          const a = (width * 0.53 + Math.sin(y * 2) * 4) * q;
          box(edge - a, y, 2 * a, 1, look.verge[y % 7 === 0 ? 1 : 0]);
        }
      }
      const { left, right } = boundsAt(d);
      box(m + b * (left - 0.75), y, b * (right - left + 1.5), 1, look.road[stripe ? 0 : 1]);
      if (finish && d > route.rows.at(-2).at && d <= finish.at + 1) {
        box(m + (finish.lane - 0.46) * b, y, b * 0.92, 1, d >= finish.at - 1 ? mint : '#107057');
      }
      if (detour) {
        const lane = detour.game ? detour.lanes[detour.index] : detour.right;
        if (!detour.game || (detour.mode === 0 && lane !== undefined)) {
          box(m + (lane - 0.45) * b, y, b * 0.9, 1, detour.game ? '#23898a' : '#125dad');
        }
      }
      if (d % 13 < 6.5) {
        for (let lane = left; lane < right; lane++) {
          box(m + (lane + 0.475) * b, y, b * 0.05, 1, '#fff1d9');
        }
      }
      if (route?.hov && d >= route.change) {
        box(m + (left + 0.42) * b, y, b * 0.03, 1, mint);
      }
      for (const side of [-1, 1]) {
        const edge = m + edgeAt(d, side, 0.72) * b;
        if (look === Looks.lake) {
          const bank = edge + side * b * 0.1;
          box(side < 0 ? 0 : bank, y, side < 0 ? bank : width - bank, 1, d % 7 < 1 ? '#bbd5e8' : '#eaf8ff');
        }
        const u = edge - b * 0.065;
        box(u, y, b * 0.13, 1, stripe ? '#fff1cc' : detour?.game ? '#208cff' : '#ed5750');
        box(
          m + edgeAt(d, side, 0.53) * b,
          y,
          Math.max(1, b * 0.03),
          1,
          side < 0 ? '#ffcb51' : '#fff0cd',
        );

        for (const t of [0.24, 0.76, 1.24]) {
          box(m + side * b * t, y, b * 0.08, 1, '#211a3526');
        }
      }
      if (y % 3 === 0) {
        box(m + Math.sin(floor(d * 3) * 69) * 1.55 * b, y, b * 0.064, 1, '#9481984d');
      }
    }
    for (const side of [-1, 1]) {
      for (let y = horizon + 1; y <= height; y++) {
        const s = (y - horizon) / depth,
          d = 32 / s - 32 + travel,
          a = laneWidth * s;
        const edge = center + (edgeAt(d, side, 0.84) - camera) * a + curve * (1 - s) ** 2;
        if (edge < -20 || edge > width + 20) {
          break;
        }
        if (d % 7 < 1.45) {
          box(edge - a * 0.029, y - a * 0.28, a * 0.058, a * 0.28, '#28203d');
        }
        const prev = (laneWidth / depth) * (edgeAt(d, side, 0.84) - camera);
        for (const [t, h, c] of [
          [0.35, 0.16, '#241f40'],
          [0.34, 0.115, look.rail[0]],
          [0.34, 0.03, look.rail[1]],
          [0.27, 0.02, '#604868'],
        ]) {
          box(edge - Math.abs(prev), y - a * t, Math.abs(prev) * 2 + 1, Math.max(1, a * h), c);
        }
      }
      for (let i = 13; i >= 0; i--) {
        const z = i * 22 + 21 - (travel % 22);
        const { x, y, s } = project(z, edgeAt(travel + z, side, 0.96)),
          b = laneWidth * s;
        if (x < -b * 0.6 || x > width + b * 0.6) {
          continue;
        }
        if ((state.mode === 'title' || state.mode === 'help') && z < 24) {
          continue;
        }
        const top = y - b * 1.54,
          arm = x - side * b * 0.31;
        box(x - b * 0.017, top, b * 0.035, b * 1.55, ink);
        box(x, top, b * 0.009, b * 1.54, look === Looks.sunset ? '#be8095' : look.rail[0]);
        line(x, top, arm, top - b * 0.12, ink, Math.max(1, b * 0.03));
        box(arm - b * 0.1, top - b * 0.13, b * 0.2, b * 0.06, ink);
        box(arm - b * 0.09, top - b * 0.08, b * 0.17, b * 0.026, '#fff6b0');
      }
    }
    if (state.mode === 'title' || (!route && state.event === Drive && state.distance > 235)) {
      const title = state.mode === 'title';
      // At 78 canvas pixels each 1.4-unit dot on the 109-unit sign gets a full pixel.
      const minWidth = Math.min(width * 0.32, 78 / (title ? viewport.uiScale : 1));
      const signWidth = Math.max(minWidth, Math.min(width * 0.224, height * (title ? 0.29 : 0.34))),
        x = wide && title ? width - signWidth / 2 - 7 : wide ? width * 0.839 : width * 0.81,
        bottom = horizon + height * (title && width / height > 0.85 ? 0.075 : 0.014);
      for (const side of [-1, 1]) {
        box(
          x + side * signWidth * 0.34,
          bottom - signWidth * 0.29,
          signWidth * 0.042,
          signWidth * 0.52,
          ink,
        );
        box(
          x + side * signWidth * 0.34,
          bottom - signWidth * 0.29,
          signWidth * 0.016,
          signWidth * 0.52,
          '#bb99a4',
        );
      }
      drawSign(title ? '401' : '407', x, bottom, signWidth);
    }
  }
  function shadow(x, y, w) {
    oval(x, y, w * 0.54, w * 0.065, '#151329bb');
  }
  function vehicle(x, y, w, id, brake = false) {
    // On the highway grid, rounding top and height separately can move the
    // tyres two rows in one frame. Anchor traffic at the shadow instead.
    // Sprite zero is the player, whose steering uses a rotated transform.
    const car = cars[id];
    const anchored = alignTraffic && route && id !== 0;
    if (anchored) y = round(y);
    shadow(x, y, w);
    draw(car, x, y, w, anchored ? round(w * car.height / car.width) : undefined);
    if (brake) {
      for (const side of [-1, 1]) {
        const a = x + side * w * 0.29,
          b = y - w * 0.21;
        box(a - w * 0.09, b - w * 0.038, w * 0.18, w * 0.075, '#ff292e');
        box(a - w * 0.07, b - w * 0.035, w * 0.14, w * 0.037, '#fff2ac');
        box(a - w * 0.1, b - w * 0.067, w * 0.2, w * 0.13, '#ff493d45');
      }
    }
  }
  function titleTraffic() {
    for (let i = 15; i >= 0; i--) {
      if (i <= 6) {
        for (const side of [-1, 1]) {
          const z = i * 14 + (side === 1 ? 0 : -3);
          const { x, y, s } = project(z, side * 1.61);
          shadow(x, y, laneWidth * s * 0.28);
          draw(cone, x, y, laneWidth * s * 0.285);
        }
      }
      for (let l = -1; l <= 1; l++) {
        const z =
          (i - 1) * 14 + (l === 0 ? 48 : l === -1 ? 7 : 13) + Math.sin(time * 0.75 + i + l * 3) * 2;
        const { x, y, s } = project(z, l);
        if (i > 0) {
          vehicle(
            x,
            y,
            laneWidth * s * 0.75,
            [l < 0 ? 1 : l === 1 ? 2 : 3, 3, 5, 6, 4, 2, 1][(i - 1) % 7],
            Math.sin(time * 2 + i + l) > 0,
          );
        }
      }
    }
  }
  function objectsOnRoad() {
    const list = [];
    if (route) {
      if (!route.opening) {
        for (let i = 0; i < 5; i++) {
          const z = route.change - state.distance - 4 * i;
          if (z > 0 && z < 80) {
            const p = project(z, route.start.right - 0.34 + i * 0.19);
            draw(cone, p.x, p.y, laneWidth * p.s * 0.28);
          }
        }
      }
      for (const g of route.gates) {
        const z = g.at - state.distance;
        if (z < 0 || z > (g.final ? state.task.exitWarning : 54)) continue;
        if (g.final) {
          for (let ahead = z; ahead >= 0 && ahead + state.distance > route.rows.at(-2).at; ahead -= 12) {
            const p = project(ahead, g.lane);
            const b = laneWidth * p.s;
            for (const side of [-1, 1]) {
              line(p.x, p.y, p.x + side * b * 0.28, p.y + b * 0.16, mint, Math.max(1, b * 0.06));
            }
          }
        }
        for (let i = 0; i <= 12; i++) {
          const p = project(z + i, g.lane);
          const b = laneWidth * p.s;
          for (const side of [-1, 1]) {
            box(p.x + side * (0.39 + i * 0.01) * b, p.y, Math.max(1, b * 0.05), 2, gold);
          }
        }
      }
    }
    for (const item of state.traffic) {
      const d = item.at - state.distance,
        car = item.type === 'truck' || item.type === 'car';
      if (route && state.task.glare && d > 54) continue;
      // The ambulance catches up from behind and recedes after passing.
      const ambulance = item.role === 'AMBULANCE';
      const z = ambulance ? -d * (d > 0 ? 0.5 : 1.7) : route ? d : d * (car ? 0.71 : 1);
      if ((item.yielded && state.distance - item.yieldAt > 10) || (route && d < 0 && !ambulance)) {
        continue;
      }
      if (z > 205 || z < -14 || (item.done && item.type === 'coffee')) {
        continue;
      }
      if (item.yielded) {
        const yieldProgress = (state.distance - item.yieldAt) / 10;
        const initial = Highway.laneOf(item, item.at - item.yieldAt);
        const lane = initial + ((item.from ?? item.lane - 1) - initial) * yieldProgress;
        list.push({ ...item, lane, z: z + yieldProgress * 85, role: null });
      } else {
        const lane = route ? Highway.laneOf(item, z) : item.lane;
        list.push({ ...item, lane, z, destination: item.lane });
      }
    }
    // Draw distant objects first so nearby vehicles cover them.
    list.sort((a, b) => b.z - a.z);
    for (const item of list) {
      const { x, y, s } = project(item.z, item.lane),
        b = laneWidth * s,
        w = b * 0.72;
      switch (item.type) {
        case 'car':
        case 'truck': {
          const dropped = item.loose && item.z < 24;
          if (dropped) {
            const p = project(item.z + (24 - item.z) * 1.8, item.lane);
            vehicle(p.x, p.y, laneWidth * p.s * 0.72, item.id, false);
            shadow(x, y, w * 0.54);
          } else {
            vehicle(x, y, w, item.id,
              item.z < (item.role === 'STUDENT' ? 45 : 16) ||
              (item.jam && item.z < 32 - Math.abs(item.lane) * 5) || state.task?.check > 0);
          }
          if (item.role === 'AMBULANCE') {
            box(x - 0.48 * w, y - 0.88 * w, 0.96 * w, 0.81 * w, ink);
            box(x - 0.44 * w, y - 0.84 * w, 0.88 * w, 0.72 * w, '#fff9eb');
            box(x - 0.44 * w, y - 0.31 * w, 0.88 * w, 0.09 * w, '#ff672e');
            for (const side of [-1, 1]) {
              const edge = x + side * 0.35 * w;
              box(edge - 0.05 * w, y - 0.75 * w, 0.1 * w, 0.28 * w, '#355071');
              box(edge - 0.05 * w, y - 0.21 * w, 0.1 * w, 0.08 * w, '#c01c3d');
            }
            box(x - 0.31 * w, y - 0.94 * w, 0.31 * w, 0.12 * w, '#ff4444');
            box(x, y - 0.94 * w, 0.31 * w, 0.12 * w, '#449dff');
            box(x - 0.08 * w, y - 0.76 * w, 0.16 * w, 0.4 * w, '#db293c');
            box(x - 0.22 * w, y - 0.57 * w, 0.44 * w, 0.15 * w, '#db293c');
          }
          if (item.costco) {
            for (const side of [-1, 1]) {
              const l = x + side * w * 0.18;
              box(l - 0.17 * w, y - 0.94 * w, 0.34 * w, 0.25 * w, '#cf8649');
              box(l - 0.04 * w, y - 0.94 * w, 0.08 * w, 0.25 * w, '#ffe1a7');
              box(l - 0.17 * w, y - 0.74 * w, 0.34 * w, 0.04 * w, ink);
            }
          }
          if (item.role === 'MATTRESS') {
            const lift = dropped ? 0.16 + Math.abs(Math.sin(item.z * 0.32)) * item.z / 48 : 0.76;
            box(x - 0.47 * w, y - lift * w, 0.94 * w, 0.15 * w, '#fff6d4');
            if (!dropped) for (const side of [-1, 1]) {
              box(x + side * w * 0.23, y - 0.77 * w, w * 0.05, w * 0.2, ink);
            }
          }
          if (item.role === 'DELIVERY' && Math.sin(time * 16) > 0) {
            for (const side of [-1, 1]) {
              box(x + side * w * 0.31 - w * 0.07, y - 0.24 * w, 0.14 * w, 0.08 * w, gold);
            }
          }
          if (item.role === 'MERGE' && item.z <= item.signal && item.z > item.start) {
            box(
              x + Math.sign(item.destination - item.from) * 0.3 * w - w * 0.08,
              y - 0.28 * w,
              0.16 * w,
              0.13 * w,
              gold,
            );
          }
          break;
        }
        case 'cone':
          if (item.merge && item.z < 50) {
            const dir = item.merge;
            for (let i = 1; i <= 4; i++) {
              const p = project(item.z + i * 2, item.lane - dir * i * 0.12);
              draw(cone, p.x, p.y, laneWidth * p.s * 0.26);
            }
            box(x - b * 0.32, y - b * 0.67, b * 0.64, b * 0.38, ink);
            const light = reduced.matches || Math.sin(time * 10) > 0 ? gold : '#f58931';
            for (const offset of [-0.14, 0.1]) {
              for (const side of [-1, 1]) {
                line(x + b * dir * (offset + 0.1), y - b * 0.48,
                  x + b * dir * (offset - 0.05), y - b * (0.48 + side * 0.12), light, b * 0.055);
              }
            }
          }
          for (const a of [-0.21, 0.21]) {
            shadow(x + b * a, y, b * 0.3);
            draw(cone, x + b * a, y, b * 0.31);
          }
          break;
        case 'tire': {
          const spin = reduced.matches ? 0 : time * 9;
          const r = w * 0.29;
          const cy = y - r * (1 + 0.55 * Math.abs(Math.sin(spin * 0.6)));
          shadow(x, y, r * 1.3);
          oval(x - r * 0.32, cy, r, r, ink);
          oval(x, cy, r, r, '#3e384c');
          oval(x, cy, r * 0.83, r * 0.83, ink);
          oval(x, cy, r * 0.56, r * 0.56, '#dad3c4');
          for (let i = 0; i < 5; i++) {
            const a = spin + i * Math.PI * 0.4;
            oval(x + Math.cos(a) * r * 0.36, cy + Math.sin(a) * r * 0.36, r * 0.13, r * 0.13, ink);
          }
          oval(x, cy, r * 0.14, r * 0.14, gold);
          break;
        }
        case 'hole':
          oval(x, y, w * 0.56, w * 0.18, '#b98270');
          oval(x, y - 1, w * 0.51, w * 0.165, ink);
          oval(x, y + 1, w * 0.35, w * 0.08, '#735269');
          line(x - w * 0.5, y, x - w * 0.63, y - w * 0.07, ink);
          line(x + w * 0.36, y, x + w * 0.57, y + w * 0.12, ink);
          break;
        case 'coffee': {
          shadow(x, y, w * 0.36);
          const a = y - w * (0.12 + 0.05 * Math.sin(time * 7));
          draw(cup, x, a, w * 0.38);
          for (let j = 0; j < 3; j++) {
            const u = x + Math.sin(j * 5 + time * 4) * w * 0.27,
              v = a - w * 0.43 + j * w * 0.12;
            box(u - 1, v, 3, 1, gold);
            box(u, v - 1, 1, 3, gold);
          }
          break;
        }
        case 'exit':
        case 'toll': {
          const col = item.type === 'toll' ? gold : mint;
          box(x - b * 0.45, y - b * 0.19, b * 0.9, b * 0.28, '#0a282f');
          for (let j = 0; j < 2; j++) {
            for (let k = 0; k < 8; k++) {
              const a = k * b * 0.03;
              box(x - a, y - b * 0.18 + j * b * 0.115 + a * 0.28, b * 0.065, b * 0.052, col);
              box(x + a, y - b * 0.18 + j * b * 0.115 + a * 0.28, b * 0.065, b * 0.052, col);
            }
          }
          if (item.z > 1) {
            letters(
              item.type === 'toll' ? '407' : 'EXIT',
              x,
              y - b * 0.38,
              Math.max(0.8, b * 0.024),
              col,
            );
          }
          break;
        }
      }
    }
  }
  function drawPlayer({ x, y }) {
    const w = laneWidth * 0.76;
    if (state.speed > 102 || state.braking) {
      for (let i = 0; i < 8; i++) {
        const k = (time * 3 + i * 0.29) % 1;
        oval(
          x + (i % 2 ? 1 : -1) * w * (0.36 + k * 0.16),
          y + w * 0.21 * k,
          w * 0.09 * k,
          w * 0.06 * k,
          state.braking ? '#d9bcdc99' : '#ffcc4b9c',
        );
      }
    }
    ctx.save();
    ctx.translate(round(x), round(y + Math.sin(time * 21) * 0.45));
    ctx.rotate(state.steeringVelocity * 0.018 + Math.sin(40 * time) * state.shake * 0.22);
    vehicle(0, 0, w, 0, state.braking);
    if (route) {
      if (state.task.hearts < state.task.maxHearts) {
        line(-0.4 * w, -0.4 * w, -0.48 * w, -0.23 * w, ink, 3);
      }
      if (state.task.hearts < state.task.maxHearts - 1) {
        line(-0.37 * w, -0.1 * w, 0.35 * w, 0.03 * w, '#ddd3bb', 3);
      }
      if ((!state.task.hearts || state.wallet.dry) && Math.sin(time * 18) > 0) {
        for (const side of [-1, 1]) {
          box(side * w * 0.3 - 0.09 * w, -0.27 * w, 0.18 * w, 0.11 * w, gold);
        }
      }
    }
    ctx.restore();
    if (state.horn > 0) {
      for (const side of [-1, 1]) {
        for (let i = -1; i <= 1; i++) {
          line(
            x + side * w * 0.55,
            y - w * (0.37 + i * 0.1),
            x + side * w * 0.73,
            y - w * (0.37 + i * 0.17),
            gold,
            2,
          );
        }
      }
    }
  }

  return { resize, render };
}
