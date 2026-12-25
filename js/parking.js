'use strict';

const Parking = {
  name: 'PARKING',
  command: 'PARK IT!',
  tip: 'MOVE LEFT OR RIGHT TO P / HOLD UP OR DOWN / RELEASE IN STRIPES',
  duration: 13,
  goal: 2,
  total: 3,
  win: 'PARKING LOT ROYALTY!',
  lose: 'STILL CIRCLING LEVEL 4.',
  controls: [
    ['ArrowLeft', '<'],
    ['ArrowRight', '>'],
    ['ArrowUp', 'UP'],
    ['ArrowDown', 'DOWN'],
  ],
  // Build all three lots before the first input. Windows use seconds from each cut.
  init(s, random) {
    const t = s.task;
    const pick = list => list[Math.floor(random() * list.length)];
    const side = () => pick([-1, 1]);
    const range = (lo, hi) => (lo + Math.floor(random() * (hi - lo + 1))) / 100;
    const venues = [
      ['YORKDALE', 'THE CLASSIC', 40, 'VALET WAS RIGHT THERE.', '#287860'],
      ['PACIFIC MALL', 'NARROW BAYS / MORE LINE HOGS', 30, 'PARALLEL PARKING IS A TEAM SPORT HERE.', '#a74758'],
      ['COSTCO', 'WATCH FOR CARTS IN EVERY LOT', 50, 'YOU CAME FOR MILK. YOU BOUGHT A KAYAK.', '#2f659e'],
      ['IKEA NORTH YORK', 'LOT 2 / DRIVE PAST THE X', 45, 'YOU PARKED IN BILLY. AISLE 4.', '#2050a1'],
      ['VAUGHAN MILLS', 'EVERY SPACE IS THREE MOVES AWAY', 35, 'STEPS GOAL COMPLETE.', '#7656a4'],
      ['PEARSON GARAGE', 'PARKING +$1 PER SECOND', 60, 'THAT SPOT COST MORE THAN THE FLIGHT.', '#206581'],
      ['DOWNTOWN GREEN P', 'LOT 2 / READ THE SIGNS', 25, '$4.50 FOR TWENTY MINUTES. A STEAL.', '#15735c'],
    ];
    const [venue, rule, threshold, joke, paint] = pick(venues);
    const tier = pick([0, 1, 1, 2]);
    const costco = venue === 'COSTCO', ikea = venue === 'IKEA NORTH YORK';
    const narrow = venue === 'PACIFIC MALL';
    const far = venue === 'VAUGHAN MILLS';
    const signs = venue === 'DOWNTOWN GREEN P' || (!costco && !ikea && random() < .10);
    const standard = [[.60, 1], [.65, .95], [.70, .90]][tier];
    const tight = [.50, .78];
    const bay = (dir, distance) => ({
      column: dir * distance, row: side(), band: standard, opens: 0,
    });
    function lot(radius, bays, limit = 3.6) {
      return { radius, limit, bays, obstacles: [] };
    }
    // On the opening approach a held direction reaches the third column at
    // 0.79 s after a 0.35 s reaction. The warning leaves time to let go.
    function moving(l, b, kind, first = false) {
      l.obstacles.push(kind);
      if (kind === 'SUV') {
        b.opens = range(100, 160);
        return;
      }
      const gate = kind === 'GATE';
      const start = gate ? 0 : range(65, first ? 76 : 105);
      const duration = gate ? range(100, 160) : kind === 'CART' ? range(45, 70) : range(75, 105);
      const end = Number((start + duration).toFixed(2));
      const distance = Math.abs(b.column);
      const offset = first && !gate ? 2.5 :
        distance > 2 && random() < .5 ? distance - 1.5 : distance - .5;
      const edge = Math.sign(b.column) * offset;
      l.crossing = {kind, edge, start, end, dir: side()};
    }
    function fake(l, b) {
      // Keep the pickup on the inside of the tight space unobstructed.
      l.fake = {column: Math.sign(b.column), row: Math.abs(b.column) === 2 ? -b.row : b.row};
      l.obstacles.push('X');
    }
    function hog(l, b) {
      b.band = tight;
      b.tight = true;
      l.obstacles.push('HOG');
    }
    const mobile = ['CART', 'RACCOON', 'GEESE', 'GATE', 'SUV'];
    const opening = costco ? 'CART' : pick(mobile);
    // A timed crossing needs three approach steps. A closed gate or SUV
    // can teach waiting even on a compact deck.
    const sizes = [2, 3, 4];
    const upper = far ? pick([3, 4]) : ['GATE', 'SUV'].includes(opening) ? pick(sizes) : 3;
    const a = bay(side(), far ? 3 : upper);
    const first = lot(upper, [a]);
    moving(first, a, opening, true);

    const middle = far ? (upper === 3 ? 4 : 3) : pick(sizes.filter(n => n !== upper));
    const lower = far ? upper : sizes.find(n => n !== upper && n !== middle);
    const b = bay(side(), far ? 3 : middle);
    if (!signs && b.column === a.column) b.column *= -1;
    const second = lot(middle, [b]);
    if (signs) {
      const other = bay(-Math.sign(b.column), far ? 3 : pick(sizes.filter(n => n <= middle)));
      second.bays.push(other);
      const afternoon = random() < .5;
      second.time = pick(['MON', 'FRI', 'SAT']) + (afternoon ? ' 5 PM' : ' 8 AM');
      const earlyLeft = random() < .5;
      for (const spot of second.bays) {
        const early = (spot.column < 0) === earlyLeft;
        spot.sign = early ? '7-9 AM' : '4-6 PM';
        spot.illegal = early !== afternoon;
      }
      second.obstacles.push('SIGNS');
    } else {
      moving(second, b, costco ? 'CART' : pick(mobile.filter(k => k !== opening)));
      if (ikea || (costco && tier === 0) || tier === 2 || (tier === 1 && random() >= (narrow ? .9 : .45))) fake(second, b);
      if (tier === 2 || (tier === 1 && !second.fake)) hog(second, b);
    }

    // Cap the trip from the spent ring to the fallback at six moves.
    const rival = bay(side(), far ? 3 : lower === 3 ? pick([2, 3]) : 2);
    const backup = bay(-Math.sign(rival.column), far ? 3 : lower);
    if (signs && second.bays.some(p => p.column === rival.column && p.row === rival.row)) {
      rival.row *= -1;
    }
    const last = lot(lower, [rival, backup], 4.6);
    last.obstacles.push('RIVAL');
    last.driver = pick(tier === 2 ? ['BMW', 'HAZARDS', 'GRANDMA'] : ['HAZARDS', 'GRANDMA']);
    rival.claim = last.driver === 'BMW' ? range(115, 180) : range(145, 210);
    backup.gold = random() < .125;
    // The rival side stays traversable until the ring expires. The other
    // side always clears by 2.10 s, even after a missed race across six bays.
    const remaining = mobile.filter(k => k !== opening && !second.obstacles.includes(k) &&
      !(backup.gold && k === 'SUV'));
    moving(last, backup, costco ? 'CART' : pick(remaining));
    if (tier === 2 || (tier === 1 && random() < (narrow ? .9 : .45))) {
      hog(last, backup.gold || random() < .5 ? rival : backup);
    }
    if (tier === 2 || (tier === 1 && !last.obstacles.includes('HOG'))) fake(last, rival);

    const places = ['P1 RED LIFT', 'P2 BLUE PILLAR', 'P3 GOLD STAIRS'];
    const shift = pick([0, 1, 2]);
    Object.assign(t, {
      venue, rule, threshold, joke, paint, narrow, tier, standard,
      crowd: ['LUNCH RUSH', 'SATURDAY', 'BOXING DAY'][tier],
      snow: (s.theme?.id ?? s.theme) === 'winter',
      lost: random() < .1, seconds: 0, lots: [first, second, last],
      places: places.slice(shift).concat(places.slice(0, shift)),
      locations: [pick([0,1,2]), pick([0,1,2]), pick([0,1,2])],
    });
    this.begin(t, 0);
  },
  begin(t, index) {
    Object.assign(t, {
      lot: index, current: t.lots[index], age: 0, column: 0, repeat: 0, wait: 0,
      row: 0, key: null, target: null, depth: 0, parked: false, message: '', damage: false,
      rearm: false,
    });
  },
  resolve(s, actions, ok, text, fee = 0) {
    const t = s.task;
    if (t.wait) return;
    t.wait = .40;
    t.parked = ok;
    t.damage = fee > 0;
    t.message = text;
    if (ok) {
      const b = t.target;
      const perfect = Math.abs(t.depth - (b.band[0] + b.band[1]) / 2) <= .0500001;
      const extra = b.gold ? 40 : (perfect ? 50 : 0) + (b.claim ? 75 : 0);
      if (extra) t.message += ' +' + extra;
      actions.hit(t.message);
      s.score += extra;
      if (b.illegal) {
        Wallet.post(s, 'THE SIGN WAS RIGHT THERE. ALL THREE OF THEM.', -3000);
        t.ticketSign = b.sign;
        t.message = 'NO PARKING ' + b.sign;
      }
      s.parkingMemory = { choices: t.places, answer: t.locations[t.lot] };
    } else {
      actions.miss(text, fee, 5, t.venue + ' / ' + text);
    }
  },
  taken(t, b) {
    return !!b.claim && t.age >= b.claim && t.target !== b;
  },
  doubleParker(t) {
    const l = t.current;
    return l.driver === 'HAZARDS' && t.age < .55 ? Math.sign(l.bays[0].column) : null;
  },
  step(s, dx, actions) {
    const t = s.task, l = t.current, c = l.crossing;
    const next = t.column + dx;
    if (Math.abs(next) > l.radius) return;
    if (c && t.column + dx / 2 === c.edge && t.age >= c.start && t.age < c.end) {
      if (c.kind === 'GATE') return this.resolve(s, actions, false, 'GATE STILL DOWN!', 25);
      if (c.kind === 'CART') return this.resolve(s, actions, false, 'CART KEPT THE LOONIE!', 25);
      return this.resolve(s, actions, false, c.kind === 'RACCOON' ?
        'RACCOON GOT THE DOUGHNUT!' : 'GEESE HAVE RIGHT OF WAY!');
    }
    if (next === this.doubleParker(t)) return;
    t.column = next;
  },
  press(s, key, actions) {
    const t = s.task;
    if (t.wait) return;
    if (t.key) {
      if (key === t.key) t.rearm = false;
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      t.repeat = .29;
      return this.step(s, key === 'ArrowRight' ? 1 : -1, actions);
    }
    if (key !== 'ArrowUp' && key !== 'ArrowDown') return;
    t.row = key === 'ArrowUp' ? -1 : 1;
    const matches = b => b && b.column === t.column && b.row === t.row;
    const b = t.current.bays.find(matches);
    if (matches(t.current.fake)) return this.resolve(s, actions, false, 'PARKED IN RECEIVING!');
    if (!b) return this.resolve(s, actions, false, 'THAT IS A MINIVAN!', 25);
    if (t.age < b.opens) return this.resolve(s, actions, false, 'REVERSING SUV!', 25);
    if (this.taken(t, b)) return this.resolve(s, actions, false, 'RIVAL GOT THERE FIRST!', 25);
    t.target = b;
    t.key = key;
    if (b.gold) return this.resolve(s, actions, true, 'PULL-THROUGH!');
  },
  stopZone(t) {
    const [low, high] = t.target.band;
    if (t.depth < low - 1e-7) return 'early';
    if (t.depth > high + 1e-7) return 'late';
    return 'inside';
  },
  release(s, key, actions) {
    const t = s.task;
    if (t.wait || t.rearm || key !== t.key) return;
    const zone = this.stopZone(t);
    if (zone === 'early') return this.resolve(s, actions, false, 'STILL IN THE AISLE!');
    if (zone === 'late') return this.resolve(s, actions, false, 'TOO FAR!');
    this.resolve(s, actions, true, t.target.claim ? 'BEAT THE RIVAL!' : 'PARKED!');
  },
  update(s, dt, actions) {
    const t = s.task;
    if (t.wait) {
      t.wait -= dt;
      if (t.wait > 1e-7) return false;
      actions.reset();
      if (t.lot === 2) return true;
      this.begin(t, t.lot + 1);
      return false;
    }
    if (t.key && !actions.down(t.key)) {
      this.release(s, t.key, actions);
      return false;
    }
    const elapsed = Math.min(dt, t.current.limit - t.age);
    t.age += elapsed;
    const rounded = Math.round(t.age * 100) / 100;
    if (Math.abs(t.age - rounded) < 1e-8) t.age = rounded;
    t.seconds += elapsed;
    if (t.key) {
      t.depth += elapsed;
      if (t.depth >= 1.2 - 1e-7) this.resolve(s, actions, false, 'MET THE WALL!', 25);
    } else {
      t.repeat -= dt;
      const dx = Number(actions.down('ArrowRight')) - Number(actions.down('ArrowLeft'));
      if (dx && t.repeat <= 0) {
        t.repeat = .15;
        this.step(s, dx, actions);
      }
    }
    if (t.age >= t.current.limit && !t.wait) {
      // A release at the exact deadline can still arrive before the next step.
      if (!t.key || elapsed < dt - 1e-7) this.resolve(s, actions, false, 'LEVEL 4 FOREVER!');
    }
    return false;
  },
  settle(s) {
    const t = s.task, w = s.wallet;
    const fee = w.parking + (t.venue === 'PEARSON GARAGE' ? Math.floor(t.seconds + 1e-6) * 100 : 0);
    Wallet.note(s, t.venue + ' ' + s.hits + '/3 / ' + t.joke);
    if (t.lost) Wallet.post(s, 'LOST TICKET. THE MACHINE HAS NO MERCY.', -3500);
    else if (s.cost >= t.threshold) Wallet.note(s, 'VALIDATED. FREE.');
    else if (w.cash >= fee) Wallet.post(s, t.venue + ' PARKING', -fee);
    else Wallet.note(s, 'FREE PARKING IN ANOTHER POSTCODE', 9);
    if (s.hits === 3) Wallet.post(s, 'CART RETURN', 100);
  },
  recall(s, key) {
    const m = s.parkingMemory;
    const choice = ['ArrowLeft', 'ArrowUp', 'ArrowRight'].indexOf(key);
    if (m.done || (key && choice < 0)) return;
    m.done = true;
    m.correct = choice === m.answer;
    if (m.correct) s.score += 50;
    Wallet.note(s, m.correct ? 'YOU TOOK A PHOTO. SMART. +50 PTS' : 'LEVEL 4 FOREVER.', m.correct ? 0 : 4);
    s.phaseTime = .85;
  },
  draw(view) {
    ParkingArt.draw(view);
  },
};
