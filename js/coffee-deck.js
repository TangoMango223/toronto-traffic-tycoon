'use strict';

const CoffeeDeck = (() => {
  const directions = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];
  const { menu, prizes, shifts, cards } = CoffeeLines;
  // Keep the order within each pool stable for replays.
  const rules = {
    order: { opening: 2.65, floor: 1.95, miss: 'wrong' },
    tip: { opening: 1.95, floor: 1.32, miss: 'delay' },
    catch: { opening: 3.25, floor: 2.55, miss: 'spill' },
    brake: { opening: 2.65, floor: 1.9, miss: 'disaster' },
    pay: { opening: 1.8, floor: 1.25, miss: 'delay' },
    reverse: { opening: 3.45, floor: 2.95, miss: 'disaster' },
    lid: { opening: 2.4, floor: 1.8, miss: 'spill' },
    match: { opening: 1.85, floor: 1.18, miss: 'wrong' },
    upsell: { opening: 2.35, floor: 1.75, miss: 'wrong' },
    coins: { opening: 2.85, floor: 2.1, miss: 'delay' },
    rim: { opening: 2.5, floor: 1.8, miss: 'prize' },
    balance: { opening: 3.6, floor: 3.1, miss: 'disaster' },
    sugar: { opening: 2.8, floor: 2.25, miss: 'wrong' },
    stir: { opening: 2.15, floor: 1.55, miss: 'wrong' },
    swap: { opening: 1.65, floor: 1.1, miss: 'wrong' },
    brace: { opening: 2.7, floor: 2.1, miss: 'spill' },
    pass: { opening: 2.9, floor: 2.4, miss: 'spill' },
    wallet: { opening: 2.35, floor: 1.85, miss: 'theft' },
    dodge: { opening: 3.45, floor: 2.6, miss: 'delay' },
    donut: { opening: 1.08, floor: 0.72, miss: 'wrong' },
    heist: { special: true, opening: 1.55, floor: 1, miss: 'theft' },
    office: { special: true, opening: 3.9, floor: 3.35, miss: 'disaster' },
    goose: { special: true, opening: 2.4, floor: 1.8, miss: 'spill' },
    mobile: { special: true, opening: 2.7, floor: 2, miss: 'delay' },
    machine: { special: true, opening: 3.95, floor: 3.4, miss: 'wrong' },
  };
  const regularOrders = Object.keys(rules).filter(kind => !rules[kind].special);
  const specialOrders = Object.keys(rules).filter(kind => rules[kind].special);
  const employees = {
    REGULAR: [],
    TRAINEE: ['match', 'swap'],
    MANAGER: ['tip', 'upsell'],
    'NIGHT SHIFT': ['pay', 'stir'],
    'SPEED DEMON': ['catch', 'lid'],
    OWNER: ['coins', 'tip'],
    GREG: ['wallet', 'donut', 'heist'],
  };
  const staff = [...Object.keys(employees).filter(name => name !== 'GREG'), 'REGULAR', 'REGULAR'];
  const variants = {
    winter: 'brake',
    spring: 'catch',
    summer: 'sugar',
    night: 'pass',
    holidays: 'balance',
    hockey: 'order',
  };
  function deal(s, random) {
    const pick = (list) => list[Math.floor(random() * list.length)];
    // This older deck draws even the last item. Changing the draw count changes replay codes.
    function shuffle(list) {
      const pool = list.slice(),
        out = [];
      while (pool.length) {
        out.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
      }
      return out;
    }
    const rush = s.rush;
    const special = rush ? rush.visit % 10 === 0 : random() < 0.1;
    const server = random() < 0.1 ? 'GREG' : pick(staff);
    const pool = (special ? specialOrders : regularOrders).filter((k) => k !== rush?.last);
    const favourites = employees[server].filter((k) => pool.includes(k));
    const kind = pick(favourites.length && random() < 0.34 ? favourites : pool);
    const { cue, hint, win, loss } = cards[kind];
    const band = Math.min(4, Math.floor((rush?.wins || 0) / 3));
    const { opening, floor, miss } = rules[kind];
    const seconds = opening - (opening - floor) * (rush ? band / 4 : pick([0.25, 0.5, 0.75]));
    // Standalone visits sample the window variations. An unthemed commute stays neutral.
    const theme =
      s.theme ??
      (s.wallet?.solo && random() < 0.5
        ? Object.keys(variants).find((v) => variants[v] === kind)
        : null);
    const variant = variants[theme] === kind ? theme : '';
    const c = {
      kind,
      cue,
      hint,
      win,
      loss,
      miss,
      server,
      special,
      seconds,
      variant,
      shift: shifts[band],
      food: pick(menu),
      speech: server === 'GREG' ? pick(CoffeeLines.greg) : CoffeeLines.greeting,
    };
    const choices = directions.slice(0, 3);
    const sides = [directions[0], directions[2]];
    const pads = (keys) => keys.map((k) => [k, ['<', 'UP', '>', 'DOWN'][directions.indexOf(k)]]);
    c.controls = [['Space', 'TAP']];
    if (['catch', 'balance', 'office', 'stir', 'dodge', 'mobile'].includes(kind)) {
      c.controls = pads(sides);
    }
    if (['match', 'coins', 'swap', 'donut', 'heist'].includes(kind)) {
      c.controls = pads(choices);
    }
    switch (kind) {
      case 'order':
      case 'upsell': {
        c.keys = Array.from(
          { length: kind === 'upsell' ? 3 : 4 + Number(variant === 'hockey' || band >= 2) },
          () => pick(directions),
        );
        c.fade = 1.12 - band * 0.065;
        c.controls = pads(directions);
        if (variant) {
          c.hint = 'COPY ALL 5 ARROWS';
        }
        break;
      }
      case 'tip': {
        c.custom = random() < 0.2;
        if (c.custom) {
          c.max = pick([300, 400, 500]);
          c.target = 0.3;
          c.radius = 0.078;
          c.hint = 'SPACE IN STRIPES';
          c.controls = [['Space', 'STOP']];
        } else {
          c.tips = shuffle(
            pick([
              [15, 18, 20],
              [30, 50, 75],
              [100, 200, 900],
            ]),
          );
          if (random() < 0.4) {
            c.tips.push(0);
          }
          c.photo = random() < 0.5;
          c.answer = directions[c.tips.indexOf(Math.min(...c.tips))];
          c.controls = pads(directions.slice(0, c.tips.length));
          if (c.tips.length === 4) {
            c.controls[3][1] = 'NO TIP';
          }
        }
        break;
      }
      case 'catch': {
        const side = pick([-1, 1]);
        c.landings = [side * (0.37 + random() * 0.26), -side * (0.39 + random() * 0.26)];
        c.half = pick([0.145, 0.17, 0.185]);
        c.arc = pick([0.14, 0.22, 0.31]);
        c.size = pick([13, 17, 21]);
        c.drift = variant ? pick([-1, 1]) * 0.21 : 0;
        if (variant) {
          c.detail = 'DRIFT ' + (c.drift > 0 ? '→' : '←');
        }
        break;
      }
      case 'reverse':
        c.vehicle = pick(['SUV', 'MINIVAN', 'COURIER']);
        c.distance = pick([10, 11, 12]);
        c.stopAt = pick([0.35, 0.41, 0.46]);
        c.controls = [['ArrowDown', 'BACK']];
        break;
      case 'match':
        c.drinks = shuffle(['ICED', 'HOT', 'DECAF']);
        c.index = pick([0, 1, 2]);
        c.food = c.drinks[c.index] + ' COFFEE';
        c.answer = choices[c.index];
        break;
      case 'coins':
        c.coins = shuffle([25, 100, 200]);
        c.total = pick([125, 225, 300]);
        break;
      case 'swap':
      case 'heist': {
        c.index = pick([0, 1, 2]);
        c.swaps = [];
        let slot = c.index;
        for (let i = 0; i < 2; i++) {
          const next = pick([0, 1, 2].filter((n) => n !== slot));
          c.swaps.push([slot, next]);
          slot = next;
        }
        c.answer = choices[slot];
        c.observe = 2.4;
        break;
      }
      case 'donut':
        c.index = pick([0, 1, 2]);
        c.answer = choices[c.index];
        c.observe = pick([0.7, 1, 1.4]);
        break;
      case 'balance':
      case 'office':
        c.wind = pick([-1, 1]);
        c.food =
          kind === 'office' ? 'OFFICE / FOUR COFFEES' : pick(['47 DONUT HOLES', 'FOUR COFFEES']);
        if (variant) {
          c.detail = 'GIFT PULLS ' + (c.wind > 0 ? '→' : '←');
        }
        break;
      case 'dodge':
        c.gaps = [pick([0, 2]), 1, pick([0, 2]), 1];
        break;
      case 'mobile':
        c.town = pick(['BRAMPTON', 'OSHAWA', 'BARRIE', 'VAUGHAN']);
        c.controls = [
          ['ArrowLeft', 'BUY'],
          ['ArrowRight', 'WAIT'],
        ];
        break;
      case 'machine':
        c.controls = [['Space', 'FILL']];
        break;
      case 'wallet':
      case 'pass':
      case 'sugar':
        c.controls = [['Space', 'HOLD']];
        c.detail = variant === 'night' ? 'SLOW HAND' : variant === 'summer' ? 'MOVING TARGET' : '';
        c.target = kind === 'wallet' ? 0.57 : kind === 'pass' ? 0.65 : pick([0.45, 0.58, 0.7]);
        c.radius = kind === 'wallet' ? 0.088 : 0.066;
        if (kind === 'wallet') {
          c.target = pick([0.44, 0.55, 0.62]);
        }
        break;
      case 'brace':
        c.controls = [['Space', 'BRACE']];
        break;
      case 'rim':
        c.prize = pick(prizes);
        c.food = 'DOUBLE DOUBLE';
        break;
      case 'brake':
        c.slide = variant ? 0.17 : 0.035;
        if (variant) {
          c.detail = 'ICE / LONGER STOP';
        }
        break;
    }
    if (['brake', 'lid', 'rim', 'goose'].includes(kind)) {
      c.target = 0.42 + random() * 0.34;
      c.radius = 0.061 - 0.003 * band;
    }
    return c;
  }
  return { deal, directions };
})();
