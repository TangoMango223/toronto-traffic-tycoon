'use strict';

// All positions use the café floor grid. The two tills and pickup bays stay fixed.
const CoffeeRush = (() => {
  const directions = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  const tills = [3, 9], mats = [5, 7];
  const events = ['office', 'double', 'riders'];
  const decoy = t => t.mark && ready(t) && brew(t) < 4 - 1e-7 && !t.cup;

  // Draw only after the original room is dealt. Neither chatter nor player actions
  // consume this stream. Hard keeps the original three-visit deal.
  function deal(s, random) {
    const t = s.task, r = s.rush;
    if (!s.threeGameFocus) return;
    const practice = s.seed === 900006 && r?.visit <= 3;
    let cards;
    if (r) {
      const index = (r.visit - 1) % 3;
      if (index === 0) {
        const deck = practice ? events : Course.shuffled(events, random);
        // Visit four must repeat visit two to avoid both events on visit three.
        if (r.visit === 4) {
          const first = deck.indexOf(r.deck[0]);
          [deck[0], deck[first]] = [deck[first], deck[0]];
        } else if (r.deck && deck[0] === r.deck[2]) {
          [deck[0], deck[1]] = [deck[1], deck[0]];
        }
        r.deck = deck;
      }
      if (r.visit === 1 && !t.rules.pair) return;
      cards = r.visit === 2 ? [r.deck[0]] : r.visit === 3 ? r.deck.slice(1) : [r.deck[index]];
    } else cards = [events[Math.floor(random() * events.length)]];

    if (t.rules.eventChance < 1) {
      cards = random() < t.rules.eventChance ? cards.slice(0, 1) : [];
    } else if (t.rules.pair) {
      // Keep the practice code’s fast left queue on the first visit.
      if (practice && r.visit === 1) cards = r.deck.slice(1);
      if (cards.length === 1) {
        const others = events.filter(event => event !== cards[0]);
        cards.push(others[Math.floor(random() * others.length)]);
      }
    }
    t.office = cards.includes('office');
    if (cards.includes('double')) t.mark = practice || random() < 0.5 ? 'STAR' : 'RING';
    t.riders = cards.includes('riders');
    t.crossing = 10 + Math.floor(random() * 3);
  }
  const queues = [
    { drinks: ['12'], seconds: 6, cue: 'OFFICE X12' },
    { drinks: ['?', 'HOT'], seconds: 6, cue: 'STILL DECIDING' },
    { drinks: ['$', 'ICE'], seconds: 6, cue: 'WALLET?' },
    { drinks: ['HOT', 'ICE', 'TEA'], seconds: 6, cue: 'MIXED' },
    { drinks: ['HOT', 'HOT', 'HOT'], seconds: 2, cue: 'ONE BATCH' },
    { drinks: ['ICE'], seconds: 2, cue: 'ONE ICED' },
  ];
  function init(s, random) {
    const roll = n => Math.floor(random() * n);
    // Adjacent codes have similar first draws. Use that draw for independent chatter.
    const talk = Course.randomSource(roll(0x100000000));
    const slow = roll(4), fast = slow === 0 ? 4 : slow === 3 ? 5 : 4 + roll(2);
    const lines = roll(2) ? [slow, fast] : [fast, slow];
    const band = Math.min(4, Math.floor((s.rush?.wins ?? 0) / 3));
    const crowdSeed = roll(12);
    s.remaining = 15 - band;
    Object.assign(s.task, {
      rules: Difficulty.rules(s).rush,
      lines: lines.map(i => queues[i]), pickup: mats[roll(2)], crowdSeed,
      group: band > 0 || (s.rush?.visit ?? 1) % 10 === 0, duration: s.remaining,
      x: 6, y: 5, age: 0, next: 0, immune: 0, line: -1,
      ordered: null, cup: false, donut: false, result: '', chatterCount: 0,
      talk,
    });
    deal(s, random);
    if (s.threeGameFocus) {
      KingStreet.deal(s, random);
      if (s.rush && s.task.street.stage === 1) s.rush.blockStart = s.score;
    }
  }
  function waiting(t, i) {
    const q = t.lines[i], left = q.seconds - t.age;
    if (left < 1e-7) return 0;
    if (q.seconds === 2) return q.drinks.length;
    return Math.min(q.drinks.length, Math.ceil((left - 1e-7) / 2));
  }
  function brew(t) {
    return t.ordered === null ? -1 : t.age - t.ordered;
  }
  const ready = t => brew(t) >= 3 - 1e-7;
  const atCase = t => t.x === 0 && t.y >= 1 && t.y <= 3;
  const atExit = t => t.street ? t.y === KingStreet.platform : t.x === 12 && t.y >= 1 && t.y <= 3;
  const atMat = t => mats.includes(t.x) && t.y <= 1;
  const donutAvailable = t => !t.cup && !t.donut && brew(t) < 2.65;
  function action(t) {
    if (t.result || t.ride || t.boarded) return '';
    if (t.ordered === null) return t.line >= 0 && t.y === 0 ? 'ORDER' : '';
    if (atCase(t) && donutAvailable(t)) return 'DONUT';
    if (!t.cup && atMat(t)) return KingStreet.slide(t) ? 'CATCH' : 'GRAB';
    return '';
  }
  // Render and collide with the same moving customers. Keep the back aisle clear.
  function crowd(t) {
    const p = brew(t);
    if (p < 0) return [];
    const people = [];
    const add = (x, y, kind) => {
      if (x >= 0 && x <= 12) people.push({ x, y, kind });
    };
    const walk = (time, speed) => Math.max(0, time * speed);
    const other = 12 - t.pickup;
    if (t.mark) {
      if (p >= 3 && p < 4.75 && !t.cup) add(other, 1 + Math.abs(p - 4) * 3, 'twin');
    } else {
      const steps = walk(p - 1, 4);
      if (steps <= 2) add(other, 3 - steps, 'chris');
      else if (steps < 5) add(other, 1 + Math.max(0, steps - 4), 'chris');
      else add(other + steps - 5, 2, 'chris');
    }
    const rival = Math.max(0, 8 - walk(p, 8 / 2.65));
    if (p < 2.65) add(rival, 3, 'donut');
    else add(walk(p - 3.15, 3), Math.min(4, 3 + (p - 2.65) * 2), 'rival');
    // The street has its own suitcase on the sidewalk.
    const density = t.rules.crowd;
    const offset = t.crossing ?? t.crowdSeed;
    if (density !== 'sparse') {
      const commuter = 13 - (walk(p, 2.5) + offset + 5) % 16;
      add(commuter, 1, 'commuter');
      if (!t.street) {
        const bag = (offset + walk(p, 2)) % 16;
        add(bag, 2, 'case');
        add(bag - 1, 2, 'bag');
      }
    }
    if (density === 'normal' || density === 'packed') {
      const bikes = walk(p - 0.5, 3) + t.crowdSeed;
      add(13 - bikes % 16, 4, 'bike');
      if (density === 'packed') {
        add(13 - (bikes + 8) % 16, 4, 'bike');
        add((offset + walk(p, 2) + 8) % 16, 2, 'batch');
      }
      if (t.group && p >= 3) {
        const leader = walk(p - 3, 3.5);
        for (let i = 0; i < 3; i++) add(leader - i, 1, 'batch');
      }
    }
    if (t.street) KingStreet.traffic(t, add);
    return people;
  }
  function say(s, kind, who) {
    const t = s.task;
    if (s.remaining <= 2 || t.chatterCount >= 2 || t.until > t.age) return;
    const pool = CafeChatter[kind].filter(line => !s.rush?.previous?.includes(line) && !t.said?.includes(line));
    if (!pool.length) return;
    t.aside = pool[Math.floor(t.talk() * pool.length)];
    (t.said ??= []).push(t.aside);
    t.speaker = who;
    t.until = t.age + 1.35;
    t.chatterCount++;
  }
  function message(t, text) {
    t.notice = text;
    t.noticeUntil = t.age + 0.75;
  }
  function move(t, x, y) {
    t.fromX = t.x;
    t.fromY = t.y;
    t.x = x;
    t.y = y;
    t.moved = t.age;
  }
  function step(s, d) {
    const t = s.task;
    if (t.age + 1e-7 < t.next || t.result || t.boarded) return;
    const x = t.x + [-1, 1, 0, 0][d], y = t.y + [0, 0, -1, 1][d];
    if (x < 0 || x > 12 || y < 0 || y > (t.street ? KingStreet.platform : 5)) return;
    if (t.street && !KingStreet.enter(t, x, y, message)) return;
    if (t.ordered === null) {
      const i = tills.indexOf(x);
      if (i >= 0 && y < waiting(t, i)) {
        if (t.line !== i) message(t, 'JOIN AT THE FOOTPRINTS');
        return;
      }
      t.line = i >= 0 && y === waiting(t, i) ? i : -1;
      if (t.line >= 0) {
        t.noticeUntil = 0;
        say(s, 'hello', 'line');
      }
    }
    move(t, x, y);
    t.next = t.age + 0.16;
    if (atExit(t)) {
      if (t.cup) t.boarded = true;
      else message(t, t.ordered === null ? 'ORDER FIRST!' : 'FORGOT YOUR COFFEE!');
    }
  }
  function press(s, key) {
    const t = s.task, d = directions.indexOf(key);
    if (t.ride) return KingStreet.steer(t, key);
    if (t.result || t.boarded) return;
    if (d >= 0) {
      t.direction = d;
      step(s, d);
      return;
    }
    if (key !== 'Space') return;
    switch (action(t)) {
      case 'ORDER':
        Wallet.post(s, 'DOUBLE DOUBLE', -200);
        t.ordered = t.age;
        t.line = -1;
        t.noticeUntil = 0;
        break;
      case 'DONUT':
        t.donut = true;
        message(t, 'DONUT! +100 IF YOU BOARD');
        say(s, 'donut', 'donut');
        break;
      case 'CATCH':
        t.caught = t.x === t.pickup && KingStreet.slide(t).inside;
        t.attempted = true;
        if (t.x !== t.pickup) message(t, t.mark ? RushLines.wrong : "THAT'S CHRIS'S!");
        else if (!t.caught) message(t, 'MISSED! GRAB WHEN READY');
        else {
          t.cup = true;
          message(t, RushLines.caught);
        }
        break;
      case 'GRAB':
        if (t.mark && ready(t) && t.x !== t.pickup) {
          message(t, decoy(t) ? RushLines.wrong : RushLines.gone);
        } else if (!t.mark && t.x !== t.pickup && brew(t) >= 1) {
          message(t, brew(t) < 2 ? "THAT'S CHRIS'S!" : 'CHRIS TOOK THAT ONE!');
          say(s, 'wrong', 'chris');
        } else if (!ready(t)) message(t, 'STILL BREWING!');
        else {
          t.cup = true;
          t.noticeUntil = 0;
          say(s, 'exit', 'case');
        }
        break;
    }
  }
  function update(s, dt, actions) {
    const t = s.task;
    if (t.ride) {
      if (!KingStreet.balance(t, dt, actions)) return false;
    } else if (!t.boarded) {
      t.age = Math.min(t.duration, t.age + dt);
      s.remaining = Math.max(0, t.duration - t.age);
      if (t.office && !t.switched && t.age >= 0.8 - 1e-7) {
        t.switched = true;
        t.lines = t.lines.map(q => q.seconds === 2
          ? { ...q, seconds: 6, cue: RushLines.office }
          : { ...q, seconds: 3, cue: RushLines.wave });
        message(t, RushLines.phone);
      }
      if (t.line >= 0 && waiting(t, t.line) < t.y) move(t, t.x, waiting(t, t.line));
      const d = t.direction !== undefined && actions.down(directions[t.direction]) ? t.direction :
        directions.findIndex(key => actions.down(key));
      if (d >= 0) step(s, d);
      if (t.ordered !== null && !t.boarded && t.age >= t.immune) {
        const person = crowd(t).find(p => Math.round(p.x) === t.x && Math.round(p.y) === t.y);
        if (person) {
          t.next = t.age + 0.25;
          t.immune = t.next + 1;
          if (t.cup && t.street && t.street.fill > 0) {
            t.street.fill = Math.max(0, t.street.fill - (t.street.pair ? 2 : 1));
            t.spilled = t.age;
            message(t, RushLines.spill);
          } else message(t, person.kind === 'bag' ? 'TRIPPED ON A BAG!' : 'BUMP!');
          say(s, 'bump', person.kind);
        }
      }
    }
    if (t.boarded) {
      if (t.street?.finale && !t.ride) {
        KingStreet.startRide(t, actions);
        return false;
      }
      t.result = 'CAUGHT THE 504!';
      actions.hit();
      t.bonus = 0;
      function award(label, points) {
        s.score += points;
        t.bonus += points;
        Wallet.note(s, label + ' +' + points + ' PTS');
      }
      if (t.donut) award('LAST DONUT', 100);
      if (t.caught) award('EARLY CATCH', 100);
      if (t.street?.fill === 3) award('FULL DELIVERY', t.street.pair ? 200 : 100);
      if (t.ride?.points) award('STEADY HANDS', t.ride.points);
    } else if (s.remaining <= 1e-7) {
      s.misses++;
      t.result = t.ordered === null ? 'STILL IN LINE' :
        t.cup ? 'MISSED IT BY ONE SIP' : 'LEFT YOUR COFFEE';
    } else return false;
    Wallet.note(s, t.result);
    if (s.rush) s.rush.previous = t.said;
    return true;
  }
  function draw({ g, edge, bottom }) {
    // The floor and all labels share the high-resolution UI layer.
    g.box(-edge, -bottom, edge * 2, bottom * 2, '#3c203b');
  }
  return {
    name: 'COFFEE RUSH', goal: 1, total: 1, duration: 15, init, press, update, draw,
    ownsClock: true, countsForEta: s => !s.task.ride,
    beginPlay(s, actions) { actions.reset(); },
    outcome(s) { return { name: s.rush ? s.task.result : this.name }; },
    createHud({ graphics, game, input, cornerButtons, touchPads }) {
      return (view, cue) => drawRushHud(graphics, game, input, view, cornerButtons, touchPads, cue);
    },
    tills, mats, directions, waiting, brew, ready, action, crowd, donutAvailable,
    decoy };
})();
