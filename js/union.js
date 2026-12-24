'use strict';

const Union = (() => {
  const directions = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  const dx = [-1, 1, 0, 0], dy = [0, 0, -1, 1];
  const platforms = [3, 9, 12, 21];
  const menu = [
    ['COFFEE', 2, 1, '+15 COFFEE'],
    ['BREAKFAST SANDWICH', 6, 2, '6S SPRINT'],
    ['JAMAICAN PATTY', 4, 1.5, '+100 PTS'],
    ['POUTINE', 12, 3, '+250 PTS / SLOW'],
    ['AIRPORT SALAD', 19, 2, 'FINANCIAL REGRET'],
    ['FREE SAMPLE', 0, 0.5, 'SURPRISE!'],
  ];
  const bumps = {
    case: 'THE SUITCASE HAS ITS OWN ITINERARY.',
    phone: 'THEY WILL NOT MOVE.',
    coffee: 'FOUR COFFEES. ZERO AWARENESS.',
    commuter: 'A GAME OF CHICKEN. THEY WIN.',
    tour: 'PLEASE KEEP THE GROUP TOGETHER.',
    busker: 'LOVELY. IN THE WAY.',
    greg: 'GREG IS ALSO LOST.',
    fan: 'REBUILDING SINCE THE LAST PLATFORM.',
    suit: 'LATE FOR A CALL ABOUT PUNCTUALITY.',
  };
  function init({ task: t, remaining, cost }, random) {
    const roll = n => Math.floor(random() * n);
    const target = roll(4), wrong = (target + 1 + roll(3)) % 4;
    const destinations = ['BURLINGTON', 'OSHAWA', 'KITCHENER', 'BARRIE'];
    const cities = roll(4);
    const doors = ['GREG', 'NO SERVICE'];
    const signs = platforms.map((_, i) => i === target ? destinations[cities] :
      i === wrong ? destinations[(cities + 1) % 4] : doors.pop());
    // Allow at least three seconds for the kiosk before the earliest call.
    const reveal = 8 + roll(5);
    const food = roll(menu.length);
    const issue = roll(10);
    const offset = roll(20);
    Object.assign(t, {
      target, wrong, signs, reveal, openingCost: cost, left: remaining, announced: false, departure: '17:' + (12 + roll(9) * 5),
      gate: !roll(3), philosopher: !roll(5), offset, mirror: !!roll(2),
      issue: ['LOW', 'DOUBLE', 'ERROR', 'WALLET'][issue] || '',
      inspect: !roll(2), transfer: roll(5), paid: false, fare: 0,
      food, surprise: roll(2), complication: roll(2) ? '' :
        ['LID', 'HASH BROWN', 'TIP', '87', 'TIP', '87'][food],
      x: 5, y: 7, age: 0, next: 0, repeat: 0, immunity: 0, boost: 0,
      spills: 0, messageUntil: 0, climb: null, order: null, result: null,
    });
  }

  // Patrols advance off the announcement clock. A suitcase occupies the previous
  // square even on a turn. Later announcements leave the express lanes clear.
  function crowd(t, left = t.left) {
    const people = [];
    const add = (x, y, kind, prop = '') => people.push({ x: t.mirror ? 11 - x : x, y, kind, prop });
    const time = t.announced ? Math.max(0, t.reveal - left) : 0;
    const beat = (speed, length) => (t.offset + Math.floor(time * speed + 1e-7)) % length;
    const bounce = (i, n) => n - Math.abs(n - i);
    const suitcase = beat(1.8, 16);
    function drag(i, prop) {
      add(i < 8 ? i : 15 - i, i < 8 ? 3 : 4, 'case', prop);
    }
    drag(suitcase, '');
    drag((suitcase + 15) % 16, 'bag');
    const group = bounce(beat(1.35, 14), 7);
    for (let i = 0; i < 6; i++) add(group + i % 3, 5 + Math.floor(i / 3), 'tour');
    add(bounce(beat(2.6, 22), 11), 2, 'coffee');
    add(8, beat(2.7, 6) + 1, 'commuter');
    add(5, 3, 'greg');
    add(9, 4, 'busker');
    add(10, 4, 'busker', 'fan');
    add(9, 3, 'busker', 'fan');
    add(2, Math.max(0, 2 - Math.floor(time * 3)), 'phone');
    if (t.reveal >= 10) add(bounce(beat(3, 22), 11), 1, 'fan');
    if (t.reveal >= 12) {
      add(11 - beat(4, 12), 5, 'suit');
      add(3, beat(3, 5) + 1, 'commuter');
    }
    return people;
  }

  function say(t, message, seconds = 1.1) {
    t.message = message;
    t.messageUntil = t.age + seconds;
  }
  function reader(t) {
    if (t.y === 7 && Math.abs(t.x - 7) <= 1) return 'ENTRY';
    if (t.y <= 1 && Math.abs(t.x - 6) <= 1) return 'STAIRS';
  }
  function counter(t) {
    return (t.y === 7 && t.x <= 3) || (t.y === 6 && t.x <= 2);
  }
  function zoom(left) {
    return 1 + Math.max(0, 5 - left) * 0.004;
  }
  function card(t) {
    return Math.abs(1 - (t.age * 1.6) % 2);
  }
  function action(t) {
    if (t.inspection || t.result) return '';
    if (t.climb) return t.climb.squeeze ? 'SQUEEZE' : '';
    if (t.detour) return t.age >= t.wrongUntil ? 'BOARD ' + t.signs[t.wrong] : '';
    if (counter(t) && !t.order) return 'ORDER';
    if (t.order?.pending && t.order.tip) return 'SKIP';
    if (!reader(t) || t.paid || t.search) return '';
    if (t.reload) return 'RELOAD';
    return 'TAP';
  }
  function tap(s) {
    const t = s.task;
    if (t.reload) {
      Wallet.post(s, 'PRESTO RELOAD', -2000);
      t.issue = '';
      t.reload = false;
      return say(t, 'RELOADED. TAP AGAIN!');
    }
    if (t.gate && reader(t) === 'STAIRS' && Math.abs(card(t) - 0.5) > 0.2) {
      return say(t, 'RED BEEP. TRY THE CENTRE!');
    }
    if (t.issue === 'ERROR' && reader(t) === 'ENTRY') return say(t, 'X READER DOWN. TAP AT STAIRS.');
    if (t.issue === 'WALLET') {
      t.search = t.age + 1;
      return say(t, 'WHICH POCKET? HOLD STILL.');
    }
    if (t.issue === 'LOW') {
      if (!s.wallet.owned.includes('presto')) {
        t.reload = true;
        return;
      }
      Wallet.post(s, 'PRESTO AUTOLOAD', -2000);
    }
    t.paid = true;
    t.fare = 325;
    Wallet.post(s, 'UNION / PRESTO', -325);
    if (t.issue === 'DOUBLE') {
      t.fare += 325;
      Wallet.post(s, 'UNION / SECOND TAP', -325);
      Wallet.note(s, 'DOUBLE FARE DISPUTE FILED');
    }
    say(t, t.issue === 'DOUBLE' ? 'CHARGED TWICE. DISPUTED!' : 'PAID. THE READER HAS SPOKEN.');
  }
  function order(s) {
    const t = s.task, [name, price, wait] = menu[t.food];
    if (price) Wallet.post(s, name, -price * 100);
    t.order = { ready: t.age + wait + (t.complication === 'HASH BROWN' ? 2 : 0),
      tip: t.complication === 'TIP', pending: true };
  }
  function settleFood(s, collect) {
    const t = s.task, o = t.order;
    if (!o?.pending) return;
    o.pending = false;
    const [name, , , effect] = menu[t.food];
    Wallet.note(s, name + (collect ? ' PICKED UP' : ' LEFT AT COUNTER'));
    if (!collect) return say(t, 'LEFT ' + name + ' BEHIND!');
    if (t.food === 0 || (t.food === 5 && t.surprise)) s.coffee = Math.min(100, s.coffee + 15);
    if (t.food === 0) t.lidless = t.complication === 'LID';
    if (t.food === 1) t.boost = t.age + 6;
    if (t.food === 2) s.score += 100;
    if (t.food === 3) {
      s.score += 250;
      t.slow = true;
    }
    if (t.food === 5 && !t.surprise) s.score += 50;
    say(t, t.lidless ? 'NO LID. EASY ON THE TURNS!' :
      t.food === 5 ? (t.surprise ? '+15 COFFEE' : '+50 PTS') : effect);
  }

  function finish(s, actions, outcome) {
    const t = s.task;
    settleFood(s, false);
    t.result = outcome;
    t.reportTime = t.age;
    // Leave room for an empty-tank push in the 90-second idle budget.
    if (outcome === 'missed') t.resultSeconds = 1.15;
    t.margin = Math.round(s.remaining * 1e6) / 1e6;
    const win = outcome === 'caught', missed = outcome === 'missed';
    const city = t.signs[t.target];
    const actual = missed ? 'NONE' : win ? city : t.signs[t.wrong];
    Wallet.note(s, 'UNION / ' + city + ' / PLATFORM ' + platforms[t.target] + ' / BOARDED ' + actual);
    Wallet.note(s, t.spills + (t.spills === 1 ? ' SPILL' : ' SPILLS') + ' / FARE ' + Wallet.money(t.fare));
    if (win) {
      actions.hit();
      t.bonus = t.margin >= 5 ? 100 : t.margin >= 2 ? 50 : 0;
      t.photo = t.margin < 0.5;
      s.score += t.bonus;
      t.outcome = t.photo ? 'YOUR BAG IS GOING TO KITCHENER.' :
        t.bonus === 100 ? 'WINDOW SEAT. QUIET ZONE. BLISS.' :
        t.bonus ? 'AN ACTUAL SEAT!' : 'STANDING ROOM ONLY.';
      Wallet.note(s, t.margin.toFixed(2) + 'S TO SPARE / ' + t.outcome + ' +' + t.bonus);
    } else {
      s.misses++;
      t.outcome = missed ? 'NEXT TRAIN IN 47 MINUTES' : 'WRONG TRAIN TO ' + actual;
      Wallet.note(s, missed ? 'NEXT TRAIN' : t.outcome, missed ? 47 : 25);
    }
    actions.reset();
    if (!missed && !t.paid && t.inspect) {
      t.inspection = 2;
      t.messageUntil = 0;
    } else {
      if (!missed && !t.paid) Wallet.note(s, 'NO TAP / NO INSPECTION');
      total(s);
    }
  }
  function total(s) {
    const cents = Math.round((s.cost - s.task.openingCost) * 100);
    Wallet.note(s, 'UNION TOTAL ' + Wallet.money(cents));
  }
  function inspect(s, valid) {
    s.task.inspection = 0;
    if (valid) Wallet.note(s, 'INSPECTION / VALID TRANSFER');
    else Wallet.post(s, 'INSPECTION / NO PROOF', -3500);
    total(s);
    s.task.proof = valid ? 'TRANSFER ACCEPTED' : 'NO PROOF. -$35';
  }
  function spill(s) {
    s.task.spills++;
    s.score = Math.max(0, s.score - 25);
    s.coffee = Math.max(0, s.coffee - 5);
  }
  function bump(s, kind) {
    const t = s.task;
    if (t.age < t.immunity) return;
    t.next = t.age + 0.3;
    t.immunity = t.age + 0.75;
    if (kind === 'coffee') spill(s);
    say(t, bumps[kind], 0.8);
  }
  function step(s, d) {
    const t = s.task;
    if (t.age + 1e-7 < t.next && !t.detour) return;
    const x = t.x + dx[d], y = t.y + dy[d];
    if (y < 0) {
      if (!t.announced) return say(t, 'WAIT FOR THE BOARD!');
      const door = (x - 1) / 3;
      if (!Number.isInteger(door)) return say(t, 'LINE UP WITH A STAIRCASE.');
      if (door !== t.target) {
        t.detour = door === t.wrong;
        t.wrongUntil = t.age + 0.3;
        t.next = t.age + 0.3;
        t.held = null;
        return say(t, t.signs[door] + '! WRONG DOOR.');
      }
      t.climb = { steps: 0 };
      t.search = false;
      return;
    }
    if (x < 0 || x > 11 || y > 7) return;
    const person = crowd(t).find(p => p.x === x && p.y === y);
    if (person) return bump(s, person.kind);
    if (t.lidless && t.dir !== d && t.age - t.moved < 0.32) {
      spill(s);
      t.lidless = false;
      say(t, 'THERE GOES THE COFFEE.');
    }
    t.fromX = t.x;
    t.fromY = t.y;
    t.x = x;
    t.y = y;
    t.dir = d;
    t.moved = t.age;
    t.detour = false;
    t.reload = false;
    t.search = false;
    // Backing out is immediate, but a wrong entrance still costs one beat.
    const delay = t.slow ? 0.23 : t.age < t.boost ? 0.095 : 0.16;
    t.next = Math.max(t.age, t.wrongUntil || 0) + delay;
    if (!counter(t)) settleFood(s, false);
    if (y === 1 && !t.paid && !t.reminded) {
      t.reminded = true;
      say(t, 'NOT TAPPED! READER AT STAIRS.');
    }
  }
  function press(s, key, actions) {
    const t = s.task, d = directions.indexOf(key);
    if (t.inspection && d >= 0) {
      if (t.transfer === d) inspect(s, true);
      else say(t, ['LOYALTY CARD!', 'PARKING RECEIPT!', 'LINT!', 'EMPTY!'][d], 0.45);
      return;
    }
    if (t.result) return;
    if (key === 'Space') {
      const verb = action(t);
      if (verb === 'SQUEEZE') return finish(s, actions, 'caught');
      if (t.detour) {
        if (t.age >= t.wrongUntil) finish(s, actions, 'wrong');
        return;
      }
      if (verb === 'ORDER') order(s);
      if (verb === 'SKIP') t.order.tip = false;
      if (verb === 'TAP' || verb === 'RELOAD') tap(s);
      return;
    }
    if (d < 0) return;
    const c = t.climb;
    if (c) {
      if (d > 1 || c.squeeze || t.age + 1e-7 < t.next) return;
      if (d === c.last) {
        if (!c.tripped) {
          c.tripped = true;
          t.next = t.age + 0.35;
          say(t, 'TRIPPED! SWITCH FEET.', 0.55);
        }
        return;
      }
      c.last = d;
      if (++c.steps === 4) {
        if (t.philosopher) c.squeeze = true;
        else finish(s, actions, 'caught');
      }
      return;
    }
    t.held = d;
    t.repeat = t.age + 0.22;
    step(s, d);
  }
  function update(s, dt, actions) {
    const t = s.task;
    if (t.result) {
      if (t.inspection) {
        t.age += dt;
        t.inspection -= dt;
        if (t.inspection <= 1e-7) inspect(s, false);
      }
      return !t.inspection;
    }
    const expired = dt > s.remaining + 1e-7;
    dt = Math.min(dt, s.remaining);
    t.age += dt;
    s.remaining = Math.max(0, s.remaining - dt);
    t.left = s.remaining;
    if (!t.announced && s.remaining <= t.reveal + 1e-7) {
      t.announced = true;
      t.flip = t.age;
    }
    if (t.search && t.age + 1e-7 >= t.search) {
      t.search = false;
      t.issue = '';
      say(t, 'FOUND IT! TAP NOW.');
    }
    if (t.order?.pending && !t.order.tip && t.age + 1e-7 >= t.order.ready) settleFood(s, true);
    if (!t.climb && t.held != null && actions.down(directions[t.held]) && t.age >= t.repeat) {
      t.repeat = t.age + 0.04;
      step(s, t.held);
    }
    // Leave the exact deadline open for an input at zero.
    if (!s.remaining && expired) finish(s, actions, 'missed');
    return !!t.result;
  }
  return {
    name: 'UNION SPRINT', duration: 15, total: 1, goal: 1, ownsClock: true,
    init, update, press, zoom, crowd, action, reader, counter, card, platforms, menu, directions,
    draw(view) { drawUnion(view); },
  };
})();
