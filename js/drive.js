'use strict';

const Drive = (() => {
  const honkRage = 39;
  const bosses = ['BLINKER TAX', 'BLINDING LIGHTS', 'CANADIAN STANDOFF'];
  const impacts = {
    cone: [0.2, 0.25, 15, 16],
    tire: [0.35, 0.45, 35, 16],
    hole: [0.35, 0.45, 35, 16],
    car: [0.45, 0.6, 75, 20],
    truck: [0.6, 0.8, 75, 20],
  };
  const jokes = {
    cone: ['THAT CONE HAD SENIORITY.', 'YOU HIT THE SITE SUPERVISOR.', 'THAT WAS A UNION CONE.'],
    tire: ['FREE WINTER TIRE!', 'WHO LOST A WHEEL?', 'SPARE PARTS FROM OSHAWA.'],
    hole: [
      "FRONT WHEEL'S IN ETOBICOKE.",
      'REXDALE CLAIMS A HUBCAP.',
      'THAT HOLE HAS A POSTAL CODE.',
    ],
    car: ["CONGRATS. YOU'RE THE DELAY.", 'VAUGHAN IS JUDGING YOU.', 'INSURANCE JUST TYPED...'],
    truck: ['NOW SHIPPING TO BRAMPTON.', 'FREE DELIVERY TO MISSISSAUGA.', 'YOU ARE THE CARGO NOW.'],
    near: ['SOMEONE LET YOU MERGE?!', 'PURE KENNEDY ROAD.', 'MIRRORS ARE OPTIONAL.'],
    streak: [
      'THE 401 IS MOVING. CALL THE NEWS.',
      'NORTH YORK APPLAUDS.',
      'EVEN THE GPS IS SHOCKED.',
    ],
    coffee: ['DOUBLE-DOUBLE. SINGLE LID.', 'CUPHOLDER? THAT IS YOUR LAP.'],
    toll: ['YOUR BILL BEAT YOU HOME.', 'FASTER THAN YOUR PAYCHEQUE!'],
    skip: ['KEPT YOUR CASH. LOST TUESDAY.', 'THE FREE ROUTE COSTS THURSDAY.'],
    gps: ['RECALCULATING... GIVING UP.', 'GPS HAS LEFT THE CHAT.'],

    radio: [
      '401 SLOW. DVP STUCK.',
      'GARDINER ON BREAK.',
      'QEW CRAWLING. 400 TOO.',
      '427? FLY INSTEAD.',
      '404 AND HWY 7 JAMMED.',
    ],
    message: [
      'COLLISION AT YONGE. IT IS YOU.',
      'SLOW DOWN. MOVE OVER.',
      'DRIVE SAFE. TEXT LATER.',
      'HOV 2+ NO MANNEQUINS.',
    ],
    landmark: ['YORKDALE', 'HUMBER RIVER', 'DON VALLEY', 'TORONTO ZOO', 'WONDERLAND', 'PEARSON'],
  };
  function quip(t, kind) {
    const pool = jokes[kind];
    return pool[t.indices[kind]++ % pool.length];
  }
  function say(s, text, positive = true, priority = 1) {
    if (s.toastTime > 0 && s.task.priority >= priority) {
      return;
    }
    s.task.priority = priority;
    s.toast = { text, positive };
    s.toastTime = 1.08;
  }
  function init(s, random) {
    const drive = s.playlist[s.stage].drive ?? { number: 1, count: 1 };
    const road = Highway.build(random);
    Object.assign(s, {
      speed: 88,
      braking: false,
      steeringVelocity: 0,
      horn: 0,
      bump: 0,
      traffic: road.traffic,
    });
    const t = s.task;
    Object.assign(t, {
      road,
      drive,
      length: Drive.metres,
      hearts: 3,
      shield: 0,
      rage: 0,
      check: 0,
      repairs: 0,
      lane: 0,
      repeat: 0,
      axis: 0,
      combo: 0,

      delta: 0,
      deltaTime: 0,
      near: 0,
      wrong: 0,
      indices: {},
      draft: 0,
    });
    for (const [kind, pool] of Object.entries(jokes)) {
      t.indices[kind] = Math.floor(random() * pool.length);
    }
    t.radio = quip(t, 'radio');
    t.message = quip(t, 'message');
    t.landmark = quip(t, 'landmark');
    t.gate = road.gates[0];
    // An independent draw leaves traffic, destinations and the toll game intact.
    const draw = Course.randomSource(s.playlist[s.stage].seed ^ 0x401e17);
    t.finalDrive = s.previousDrives?.length === 2;
    const offerBoss = draw() < 0.7 || t.finalDrive;
    t.exitBoss = offerBoss ? bosses[Math.floor(draw() * bosses.length)] : null;
  }
  function collide(s, item, actions) {
    const t = s.task;
    t.combo = 0;
    if (t.shield > 0 || !t.hearts) {
      return;
    }
    const [loss, recovery, fee, spill] = impacts[item.type];
    t.hearts--;
    t.shield = 0.55;
    t.repairs += fee * 100;
    const before = s.speed;
    s.speed = Math.min(t.hearts ? Infinity : 60, before * (1 - loss));
    s.bump = recovery;
    s.flash = 0.18;
    t.delta = Math.round(before - s.speed);
    t.deltaTime = 1.12;
    const line = t.hearts ? quip(t, item.type) : "YOU'RE TAKING THE GO TRAIN.";
    actions.miss(line, fee, spill, 'REPAIR / ' + item.type.toUpperCase());
    say(s, line, false, t.hearts ? 5 : 6);
    if (!t.hearts) {
      // Give the hazards time to flash without making a lost run play out in full.
      s.remaining = Math.min(s.remaining, 3);
      Wallet.post(s, 'PRESTO / GO TRAIN', -330);
      if (!s.wallet.owned.includes('presto')) {
        Wallet.note(s, 'PRESTO RELOAD LINE', 3);
      }
    }
  }
  function approachExit(s, actions) {
    const t = s.task;
    if (!t.exitBoss || !t.passed || t.tollResult === 'paid') return;
    actions.reset();
    Object.assign(s, { horn: 0, braking: false, steeringVelocity: 0, toastTime: 0 });
    Object.assign(t, { tap: 0, axis: 0, repeat: 0 });
    t.exitRun = {
      kind: t.exitBoss, right: t.road.end.right, time: 6, travel: 0,
      signal: 0, pointer: 0, retry: 0, open: false, cleared: 0,
    };
  }
  function exitPress(s, key) {
    const t = s.task, e = t.exitRun;
    if (e.won !== undefined) return;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      t.tap = key === 'ArrowLeft' ? -1 : 1;
    } else if (!e.open && e.kind === 'CANADIAN STANDOFF' && key === 'Space') {
      s.horn = 0.4;
      if (e.time <= 5) e.open = true;
    } else if (!e.open && e.kind === 'BLINDING LIGHTS' && key === 'ArrowDown' && !e.retry) {
      if (Math.abs(e.pointer - 0.5) <= 0.17) e.open = true;
      else e.retry = 0.32;
    }
  }
  function updateExit(s, dt, actions) {
    const t = s.task, e = t.exitRun;
    e.travel += dt * 23;
    if (e.won !== undefined) {
      if (e.open) e.cleared += dt;
      s.horn = Math.max(0, s.horn - dt);
      return PitStop.update(s, dt);
    }
    steer(s, dt, actions.down);
    e.time = Math.max(0, e.time - dt);
    e.retry = Math.max(0, e.retry - dt);
    s.horn = Math.max(0, s.horn - dt);
    e.pointer = Math.abs(1 - ((6 - e.time) % 2));
    if (!e.open && e.kind === 'BLINKER TAX') {
      e.signal = actions.down('Space') ? Math.min(1, e.signal + dt / 1.2) : 0;
      e.open = e.signal >= 1;
    }
    if (e.open) e.cleared += dt;
    const aligned = Math.abs(s.position - e.right) < 0.5;
    if (e.time > 0 && !(aligned && e.open && e.cleared >= 0.4)) return false;

    e.won = aligned && e.open;
    const [name, number] = t.road.target;
    const label = e.kind + ' / EXIT ' + number + ' ' + name;
    if (e.won) {
      s.score += 100;
      Wallet.note(s, label + ' / +100 PTS');
    } else {
      t.wrong++;
      Wallet.note(s, label + ' / MISSED', 3);
    }
    actions.reset();
    if (e.won) s.position = t.lane = e.right;
    s.steeringVelocity = 0;
    s.braking = true;
    return false;
  }
  function press(s, key, actions) {
    const t = s.task;
    if (t.detour) return Express.press(s, key, actions);
    if (t.exitRun && t.stop.kind === 'coast') return exitPress(s, key);
    if (t.stop) {
      return PitStop.press(s, key);
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      t.tap = key === 'ArrowLeft' ? -1 : 1;
      return;
    }
    if (key !== 'Space' || s.horn > 0) {
      return;
    }
    s.horn = 0.58;
    t.rage += honkRage;
    if (t.rage >= 100) {
      t.check = 1.25;
      t.rage = 0;
      s.speed *= 0.65;
      say(s, 'EVERYONE BRAKE CHECKS YOU!', false, 3);
      return;
    }
    const car = s.traffic.find(
      (o) => !o.done && o.at - s.distance <= 54 && ['90 KM/H', 'MERGE'].includes(o.role),
    );
    if (car) {
      const row = t.road.rows.find(r => r.at === car.at);
      if (row?.incident === 'EXIT') row.cleared = true;
      car.yielded = true;
      car.yieldAt = s.distance;
      car.done = true;
      say(
        s,
        car.role === 'MERGE' ? 'BLINKER FOUND. MERGE CANCELLED!' : 'CAMPER MOVES! MARK THE DATE.',
        true,
        2,
      );
    } else {
      say(s, 'HONK IF YOU ALSO LIVE HERE.');
    }
  }
  function steer(s, dt, down) {
    const t = s.task,
      road = t.road;
    const { left, right } = Highway.bounds(t.detour?.game ? Express.road : road, s.distance);
    const axis = t.tap || Number(down('ArrowRight')) - Number(down('ArrowLeft'));
    t.repeat -= dt;
    if (axis && (t.tap || axis !== t.axis || t.repeat <= 0)) {
      t.lane += axis;
      t.repeat = axis !== t.axis ? 0.32 : 0.245;
    }
    t.axis = axis;
    t.tap = 0;
    t.lane = Math.max(left, Math.min(right, t.lane));
    const step = Math.max(-4.85 * dt, Math.min(4.85 * dt, t.lane - s.position));
    s.position += step;
    s.steeringVelocity = step / dt;
  }
  function resolveRow(s, row, actions) {
    const t = s.task;
    row.done = true;
    const live = row.items.filter((o) => !o.yielded);
    for (const item of row.items) {
      item.done = true;
    }
    const crash = live.find((o) => Math.abs(o.lane - s.position) < 0.54);
    if (crash) {
      return collide(s, crash, actions);
    }
    t.combo++;

    actions.hit();
    s.score += 25 * (Math.min(4, t.combo) - 1);
    const near = live.filter(o => Math.abs(o.lane - s.position) < 1.12).length === 2;
    if (near) {
      t.near++;
      s.score += 50 * Math.min(4, t.combo);
      say(s, quip(t, 'near'), true, 2);
    } else if (t.combo % 3 === 0) {
      say(s, quip(t, 'streak'));
    }
  }
  function exit(s) {
    const t = s.task,
      g = t.gate;
    if (!g) {
      return;
    }
    if (g.at - s.distance > 5) {
      g.late = Math.abs(s.position - g.lane) > 0.5;
    }
    if (g.at > s.distance) {
      return;
    }
    if (Math.abs(s.position - g.lane) > 0.5) {
      Wallet.note(s, t.wrong++ ? 'ETOBICOKE, UNEXPECTEDLY' : 'SCENIC TOUR OF SCARBOROUGH', 3);
      say(s, quip(t, 'gps') + ' +3 MIN', false, 3);
    } else if (g.late) {
      t.near++;
      Wallet.note(s, 'GORE POINT. BOLD.', 1);
      say(s, 'GORE POINT. BOLD. +1 MIN', false, 3);
    } else {
      s.score += 100;
      Wallet.post(s, 'CARPOOL TO ' + t.road.target[0], 500);
      say(s, 'PASSENGER STILL IN CAR! +$5', true, 2);
    }
    g.done = true;
    t.gate = t.road.gates.find((o) => !o.done);
  }
  function pickup(s, item) {
    item.done = true;
    if (Math.abs(s.position - item.lane) >= 0.5) return;
    s.score += 125;
    s.coffee = Math.min(100, s.coffee + 18);
    say(s, quip(s.task, 'coffee'), true, 3);
  }
  function update(s, dt, actions) {
    const t = s.task;
    if (t.detour) {
      if (dt > 0) Express.update(s, dt, actions, steer);
      if (!t.detour) approachExit(s, actions);
      return false;
    }
    if (t.exitRun && t.stop.kind === 'coast') {
      return dt > 0 && updateExit(s, dt, actions);
    }
    if (t.stop) return PitStop.update(s, dt);
    s.remaining = Math.max(0, s.remaining - dt);
    for (const name of ['shield', 'deltaTime', 'check']) {
      t[name] = Math.max(0, t[name] - dt);
    }
    t.rage = Math.max(0, t.rage - 9 * dt);
    s.horn = Math.max(0, s.horn - dt);
    s.bump = Math.max(0, s.bump - dt);
    if (dt <= 0) {
      return false;
    }
    steer(s, dt, actions.down);
    s.braking = actions.down('ArrowDown') || t.check > 0;
    const ahead = s.traffic.find(
      (o) =>
        !o.done &&
        o.type === 'truck' &&
        o.at - s.distance < 33 &&
        Math.abs(o.lane - s.position) < 0.5,
    );
    t.draft = ahead ? t.draft + dt : 0;
    if (ahead && !ahead.debris && ahead.at - s.distance < 10 && t.draft > 0.42) {
      ahead.debris = true;
      s.speed *= 0.8;
      say(s, 'GRAVEL FACIAL! -20%', false, 3);
    }
    const hov = t.road.hov && s.distance >= t.road.change && s.position === t.road.end.left;
    const target = s.braking
      ? 38
      : !t.hearts
        ? 60
        : actions.down('ArrowUp')
          ? 138
          : ahead
            ? 128
            : hov
              ? 112
              : 88;
    s.speed += Math.max(-94 * dt, Math.min(target - s.speed, (s.bump > 0 ? 12 : 44) * dt));
    const travel = Math.min(t.length - s.distance, (s.speed * dt) / 3.6);
    s.distance += travel;
    const total = t.length * t.drive.count;
    Wallet.burn(s, (travel * 12) / total);
    if (!t.changed && s.distance >= t.road.change) {
      t.changed = true;
      if (s.position > t.road.end.right + 0.5) {
        Wallet.note(s, 'CONSTRUCTION MERGE', 2);
        say(s, 'LANE VANISHED. +2 MIN', false, 3);
      } else {
        say(s, t.road.opening ? 'THE COLLECTOR GIVETH.' : 'CONSTRUCTION TAKETH AWAY.');
      }
    }
    for (const row of t.road.rows) {
      if (!row.done && (row.incident === 'JAM' || row.incident === 'EXIT') &&
          row.at - s.distance <= 29 && s.braking && !row.cleared) {
        row.braked = (row.braked || 0) + dt;
        if (row.braked >= 0.25) {
          row.cleared = true;
          for (const item of row.items) {
            // Only the swerving car clears an exit. Other obstacles stay put.
            if (row.incident === 'EXIT' && item.role !== 'MERGE') continue;
            Object.assign(item, { yielded: true, done: true, yieldAt: s.distance });
          }
          say(s, 'NICE BRAKES. WHO TAUGHT YOU?', true, 3);
        }
      }
      if (!row.done && row.at <= s.distance) {
        resolveRow(s, row, actions);
      }
    }
    exit(s);
    for (const item of s.traffic) {
      if (!item.done && item.at <= s.distance && item.type === 'coffee') pickup(s, item);
    }
    if (s.distance >= t.length || !s.remaining) {
      PitStop.start(s);
      if (t.passed && t.drive.ramp) Express.offer(s, actions);
      else approachExit(s, actions);
    }
    return false;
  }
  return {
    name: '401 EXPRESS',
    command: 'DODGE TRAFFIC!',
    get tip() { return this.metres + ' M IN ' + this.duration + ' S / KEEP 1 HEART'; },
    metres: Highway.metres,
    duration: 33,
    win: 'YOU BEAT THE 401!',
    lose: 'TIME UP. STILL ON THE 401.',
    controls: [
      ['ArrowLeft', '<'],
      ['ArrowRight', '>'],
      ['Space', 'HONK'],
      ['ArrowDown', 'BRAKE'],
      ['ArrowUp', 'GAS'],
    ],
    init,
    honkRage,
    press,
    update,
    collide,
  };
})();
