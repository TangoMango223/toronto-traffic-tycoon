'use strict';

const CoffeeDeck = (() => {
  const directions = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];
  const menu = [
    'DOUBLE DOUBLE',
    'LARGE REGULAR',
    'TRIPLE TRIPLE',
    'ICED COFFEE',
    'FRENCH VANILLA',
    'BREAKFAST SANDWICH',
    'TEN DONUT HOLES',
    'EXTRA LARGE SMALL COFFEE',
    'HOT ICED COFFEE',
    'DECAF ESPRESSO',
    '47 DONUT HOLES',
    'COFFEE WITH NO COFFEE',
    'SIX CREAM NINE SUGAR',
    'ONE INDIVIDUAL ICE CUBE',
    "YESTERDAY'S BAGEL",
    'EMOTIONAL SUPPORT MUFFIN',
    'FAMILY-SIZED HASH BROWN',
    'THE USUAL ON A FIRST VISIT',
    'BRAMPTON BREAKFAST',
    'MARKHAM MORNING RUSH',
    'MISSISSAUGA MEGA MEAL',
    'SCARBOROUGH SPECIAL',
    'BAY STREET EXPENSE ACCOUNT',
    '401 SURVIVAL KIT',
    'VAUGHAN MILLS SHOPPING FUEL',
    'PEARSON AIRPORT COFFEE',
  ];
  const prizes = [
    'FREE COFFEE',
    'FREE DONUT',
    'OFFICE HERO',
    'GAS MONEY',
    'HIGHWAY MIRACLE',
    'GOLDEN CUP',
    'GRAND PRIZE',
  ];
  // Opening time and fastest playable time, by skill. Watching a shuffle is free.
  const budgets = {
    order: [2.65, 1.95],
    tip: [1.95, 1.32],
    catch: [3.25, 2.55],
    brake: [2.65, 1.9],
    pay: [1.8, 1.25],
    reverse: [3.45, 2.95],
    lid: [2.4, 1.8],
    match: [1.85, 1.18],
    upsell: [2.35, 1.75],
    coins: [2.85, 2.1],
    rim: [2.5, 1.8],
    balance: [3.6, 3.1],
    sugar: [2.8, 2.25],
    stir: [2.15, 1.55],
    swap: [1.65, 1.1],
    brace: [2.7, 2.1],
    pass: [2.9, 2.4],
    wallet: [2.35, 1.85],
    dodge: [3.45, 2.6],
    donut: [1.08, 0.72],
    heist: [1.55, 1],
    office: [3.9, 3.35],
    goose: [2.4, 1.8],
    mobile: [2.7, 2],
    machine: [3.95, 3.4],
  };
  // Command, action, punchlines and miss category.
  const cards = {
    order: [
      'ORDER UP!',
      'COPY FAST! ARROWS FADE',
      'THEY SPEAK DRIVE-THRU!',
      'GRAVY IN A CUP.',
      'wrong',
    ],
    tip: [
      'TIP THE LEAST!',
      'PICK THE LOWEST TIP',
      'RENT MONEY SAVED!',
      'THE CASHIER RETIRED.',
      'delay',
    ],
    catch: ['CATCH BOTH!', 'STEER TO EACH SHADOW', 'STICK THE LANDING!', 'LAP LATTE!', 'spill'],
    brake: [
      'BRAKE!',
      'SPACE WHEN THE MARKER IS IN THE BOX',
      'PERFECTLY PARALLEL!',
      'BUMPER ESPRESSO!',
      'disaster',
    ],
    pay: [
      'CARD DECLINED!',
      'TAP SPACE FIVE TIMES',
      'THE BANK CAVED!',
      'TERMINAL ATE YOUR CARD.',
      'delay',
    ],
    reverse: [
      'BACK IT UP!',
      'HOLD DOWN / LET GO ON BRAKE!',
      'CLEAR BY A BAGEL!',
      'MINIVAN KISS!',
      'disaster',
    ],
    lid: [
      "WHERE'S MY LID?",
      'SPACE WHEN THE LID MEETS THE CUP',
      'SEALED WITH A CLICK!',
      'COFFEE FOUNTAIN!',
      'spill',
    ],
    match: [
      "THAT'S NOT MINE!",
      'MATCH THE DRINK ON THE SLIP',
      'THAT ONE IS YOURS!',
      "SOMEONE ELSE'S DECAF.",
      'wrong',
    ],
    upsell: [
      'DECLINE THE UPSELL!',
      'FOLLOW EACH NO ARROW',
      'NOT EVEN A HASH BROWN!',
      'BREAKFAST FOR TWELVE.',
      'wrong',
    ],
    coins: [
      'EXACT CHANGE!',
      'PICK TWO COINS TO MAKE THE TOTAL',
      'EXACTLY CANADIAN!',
      'COUNTING OUT NICKELS...',
      'delay',
    ],
    rim: ['ROLL THE RIM!', 'SPACE IN THE STRIPED ZONE', 'WINNER!', 'PLEASE BUY AGAIN.', 'prize'],
    balance: [
      'BALANCE IT!',
      'STEER THE NEEDLE BETWEEN THE RAILS',
      'STEADY',
      'FOUR DRINKS. ONE LAP.',
      'disaster',
    ],
    sugar: [
      'TOO MUCH SUGAR!',
      'HOLD SPACE. RELEASE IN THE BAND',
      'JUST SIX SUGARS!',
      'SUGAR WITH A HINT OF COFFEE.',
      'wrong',
    ],
    stir: [
      'STIR IT!',
      'ALTERNATE LEFT AND RIGHT SIX TIMES',
      'WHIRLPOOL APPROVED!',
      'SUGAR ICEBERG.',
      'wrong',
    ],
    swap: [
      'CUP SWAP!',
      'FOLLOW THE STAR. PICK AFTER TWO SWAPS',
      'FOUND YOUR CAFFEINE!',
      'DECAF. AGAIN.',
      'wrong',
    ],
    brace: [
      'BRACE!',
      'HOLD SPACE ACROSS THE POTHOLE',
      'SUSPENSION OPTIONAL!',
      'WINDSHIELD LATTE!',
      'spill',
    ],
    pass: [
      'PASS THE COFFEE!',
      'HOLD SPACE. RELEASE AT THE HAND',
      'HANDOFF COMPLETE!',
      'PASSENGER WEARS IT.',
      'spill',
    ],
    wallet: [
      'SAVE YOUR WALLET!',
      'HOLD SPACE. RELEASE AS THE PAW MOVES',
      'PAWS OFF MY PAYCHEQUE!',
      'RACCOON POCKETS $2.',
      'theft',
    ],
    dodge: [
      'DODGE THE RECEIPT!',
      'STEER INTO EACH OPEN LANE',
      'PAPERLESS AT LAST!',
      'BURIED IN PAPERWORK.',
      'delay',
    ],
    donut: [
      'LAST DONUT!',
      'WAIT FOR OPEN. MATCH THE BOX ARROW',
      'THE LAST ONE IS YOURS!',
      'HE ATE IT. FULL EYE CONTACT.',
      'wrong',
    ],
    heist: [
      'RACCOON HEIST!',
      'TRACK THE WALLET THROUGH TWO SWAPS',
      'WALLET RECOVERED!',
      'THE PERFECT CRIME.',
      'theft',
    ],
    office: [
      'OFFICE ORDER!',
      'BALANCE FOUR CUPS OVER THE BUMP',
      'STEADY',
      'HR WOULD LIKE A WORD.',
      'disaster',
    ],
    goose: [
      'THE GOOSE!',
      'SPACE AT THE STRIPE TO SHUT THE WINDOW',
      'HONK DENIED!',
      'HONK IF YOU LOVE LAUNDRY.',
      'spill',
    ],
    mobile: [
      'MOBILE ORDER!',
      'BUY A REPLACEMENT OR WAIT FOR FREE',
      'YOUR ORDER IS HERE!',
      '',
      'delay',
    ],
    machine: [
      'BROKEN MACHINE!',
      'HOLD SPACE TO FILL. RELEASE TO VENT',
      'PRESSURE UNDER CONTROL!',
      'HALF A COFFEE. FULL PRICE.',
      'wrong',
    ],
  };
  const kinds = Object.keys(cards);
  const employees = {
    REGULAR: [],
    TRAINEE: ['match', 'swap'],
    MANAGER: ['tip', 'upsell'],
    'NIGHT SHIFT': ['pay', 'stir'],
    'SPEED DEMON': ['catch', 'lid'],
    OWNER: ['coins', 'tip'],
    GREG: ['wallet', 'donut', 'heist'],
  };
  const shifts = [
    'MORNING SHIFT',
    'BREAKFAST RUSH',
    'UNDERSTAFFED',
    'MANAGER CALLED IN',
    'FRANCHISE COLLAPSE',
  ];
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
    const staff = Object.keys(employees);
    const server = random() < 0.1 ? 'GREG' : pick([...staff.slice(0, -1), 'REGULAR', 'REGULAR']);
    const pool = (special ? kinds.slice(20) : kinds.slice(0, 20)).filter((k) => k !== rush?.last);
    const favourites = employees[server].filter((k) => pool.includes(k));
    const kind = pick(favourites.length && random() < 0.34 ? favourites : pool);
    const [cue, hint, win, loss, miss] = cards[kind];
    const band = Math.min(4, Math.floor((rush?.wins || 0) / 3));
    const [opening, floor] = budgets[kind];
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
      speech:
        server === 'GREG'
          ? pick([
              'WE ARE ONE EMPLOYEE.',
              'PLEASE DO NOT COUNT GREG.',
              'GREG HAS WORKED HERE FOR YEARS.',
            ])
          : 'NEXT IN LINE!',
    };
    const choices = directions.slice(0, 3);
    const sides = [directions[0], directions[2]];
    const pads = (keys) => keys.map((k) => [k, ['<', 'UP', '>', 'DOWN'][directions.indexOf(k)]]);
    c.controls = [['Space', 'SPACE']];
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
          c.hint = 'HOCKEY TEAM! COPY THE EXTRA ARROW';
        }
        break;
      }
      case 'tip': {
        c.custom = random() < 0.2;
        if (c.custom) {
          c.max = pick([300, 400, 500]);
          c.target = 0.3;
          c.radius = 0.078;
          c.hint = 'SPACE TO STOP IN THE LOW TIP BAND';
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
      case 'catch':
        const side = pick([-1, 1]);
        c.landings = [side * (0.37 + random() * 0.26), -side * (0.39 + random() * 0.26)];
        c.half = pick([0.145, 0.17, 0.185]);
        c.arc = pick([0.14, 0.22, 0.31]);
        c.size = pick([13, 17, 21]);
        c.drift = variant ? pick([-1, 1]) * 0.21 : 0;
        if (variant) {
          c.hint = 'DRIFT ' + (c.drift > 0 ? 'RIGHT' : 'LEFT') + ' / CATCH BOTH SHADOWS';
        }
        break;
      case 'reverse':
        c.vehicle = pick(['SUV', 'MINIVAN', 'COURIER']);
        c.distance = pick([10, 11, 12]);
        c.stopAt = pick([0.35, 0.41, 0.46]);
        c.controls = [['ArrowDown', 'BACK']];
        break;
      case 'pay':
        c.controls = [['Space', 'TAP']];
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
          c.hint = 'GIFT ON ' + (c.wind > 0 ? 'RIGHT' : 'LEFT') + ' / KEEP NEEDLE CENTRED';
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
        if (variant === 'night') {
          c.hint = 'SLEEPY HAND! RELEASE ON OVERLAP';
        }
        if (variant === 'summer') {
          c.hint = 'MELTING! RELEASE IN THE MOVING BAND';
        }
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
          c.hint = 'ICE! BRAKE FOR THE PROJECTED STOP';
        }
        break;
    }
    if (['brake', 'lid', 'rim', 'goose'].includes(kind)) {
      c.target = 0.42 + random() * 0.34;
      c.radius = 0.061 - 0.003 * band;
    }
    return c;
  }
  return { deal, kinds, prizes, directions, budgets };
})();
