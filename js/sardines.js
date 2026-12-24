'use strict';

const Sardines = (() => {
  // A-D train, E doors, F-G platform. X is a bag or stroller that folds away.
  // Repeated letters mark oversized riders or luggage. D guards the doorway.
  const stations = [
    ['BLOOR-YONGE', 'GGSSSRR', 'RROTT.R', 'RHHR.RR', 'RMMRX.R', '##RD.##'],
    ['BLOOR-YONGE', 'SSSRRGG', 'R.TTORR', 'RR..HHR', 'RRX.RRR', '##.DR##'],
    ['ST GEORGE', 'RRRRGGR', 'RT..ORR', 'RT.O.RR', 'R..X.RR', '##RD.##'],
    ['ST GEORGE', 'SSSRRMM', 'RRO..TR', 'RR..OTR', 'RR.X..R', '##.D###'],
    ['UNION', 'GGRJJJR', 'RTT.O.R', 'RL...LR', 'RL.X.LR', '#R.D.R#'],
    ['UNION', 'RRMMRGG', 'RLO..TR', 'RL...TR', 'RR.X.LL', '##..D##'],
  ];
  const shuttle = ['EGLINTON', 'RRRGGRR', 'RRTTORR', 'R....RR', 'RR..RRR', '###..##'];
  const steps = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const arrows = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
  function neighbor(cell, dir) {
    const [dx, dy] = steps[dir];
    const x = cell % 7 + dx, y = Math.floor(cell / 7) + dy;
    return x < 0 || x > 6 || y < 0 || y > 6 ? -1 : y * 7 + x;
  }
  function bag(t) {
    return neighbor(t.player, t.dir);
  }
  function ghost(t) {
    return neighbor(t.player, (t.dir + t.turn + 4) % 4);
  }
  function covered(t) {
    return Number(t.board[t.player] === 'T') + Number(t.board[bag(t)] === 'T');
  }
  function free(t, cell) {
    return cell >= 0 && ('.T'.includes(t.board[cell]) || (cell === t.moving && !t.extended));
  }
  function init({ task: t }, random) {
    const event = random();
    const bus = event < 0.04, signal = !bus && event < 0.12;
    const [station, ...rows] = bus ? shuttle : stations[Math.floor(random() * stations.length)];
    const mirror = random() < 0.5;
    const board = rows.map(row => mirror ? [...row].reverse().join('') : row).join('') + '.'.repeat(14);
    const fare = random();
    const reader = bus || fare >= 0.26 ? null :
      fare < 0.02 ? 'LOW' : fare < 0.04 ? 'DOUBLE' : fare < 0.06 ? 'ERROR' :
      fare < 0.08 ? 'INSPECTOR' : 'TAP';
    Object.assign(t, {
      station, board, bus, signal, reader, moving: board.indexOf('X'),
      seat: station === 'BLOOR-YONGE' && random() < 0.25,
      player: 38, dir: 0, turn: 1, age: 0, extended: board.includes('X'),
      warning: false, stalled: false, bounce: -1, bounceUntil: 0,
      caption: '', captionUntil: 0, jammed: false, outcome: null,
    });
  }
  function caption(t, text, seconds = 1) {
    t.caption = text;
    t.captionUntil = t.age + seconds;
  }
  // All reader variants open automatically so a missed tap cannot trap a player.
  function tap(s, onTime) {
    const t = s.task;
    const reader = t.reader;
    t.reader = null;
    if (!onTime || reader === 'ERROR') {
      const line = reader === 'ERROR' ? 'READER ERROR' : 'MISSED TAP';
      t.jammed = t.age < 1.5;
      caption(t, line);
      Wallet.note(s, 'PRESTO / ' + line);
    } else if (reader === 'LOW' || reader === 'DOUBLE') {
      Wallet.post(s, 'PRESTO / ONE RIDE', -325);
      if (reader === 'DOUBLE') {Wallet.post(s, 'PRESTO / STILL ONE RIDE!', -325);}
      caption(t, reader === 'DOUBLE' ? 'TWO FARES?!' : 'FARE PAID');
    } else {
      caption(t, reader === 'INSPECTOR' ? 'INSPECTED. JUST YOU.' : 'TAP OK!');
    }
  }
  function resolve(s, actions, win) {
    const t = s.task;
    if (t.outcome) {return;}
    const seat = win && t.seat && s.remaining >= 3;
    t.finishTime = s.remaining;
    t.seatWon = seat;
    if (win) {
      t.outcome = seat ? 'YOU GOT A SEAT. AT BLOOR.' :
        t.bus ? 'THE SHUTTLE ACTUALLY CAME!' : "YOU'RE IN. DON'T BREATHE.";
      actions.hit();
      if (seat) {s.score += 100;}
    } else {
      t.outcome = covered(t) ? 'YOUR BAG WILL TAKE THE NEXT ONE.' :
        t.bus ? 'EVEN THE SHUTTLE LEFT.' : 'NEXT TRAIN IN 2 MINUTES. STILL.';
      actions.miss(t.outcome, 0, 5);
    }
    Wallet.note(s, 'TTC SARDINES ' + (win ? '1/1 PASS' : '0/1 MISS') + ' / ' +
      t.outcome + (seat ? ' +100 PTS' : ''));
  }
  function press(s, key, actions) {
    const t = s.task;
    if (t.outcome || t.jammed) {return;}
    if (t.reader) {
      const ticks = Math.round(t.age * 1e6);
      if (key === 'Space') {tap(s, ticks >= 450000 && ticks <= 1050000);}
      return;
    }
    const move = arrows.indexOf(key);
    if (key === 'Space' || key === 'Shift+Space') {t.turn = key === 'Space' ? 1 : -1;}
    else if (move < 0) {return;}
    const player = move < 0 ? t.player : neighbor(t.player, move);
    const dir = move < 0 ? (t.dir + t.turn + 4) % 4 : t.dir;
    const pack = player < 0 ? -1 : neighbor(player, dir);
    if (!free(t, player) || !free(t, pack)) {
      const blocked = free(t, player) ? pack : player;
      t.bounce = blocked < 0 ? (player < 0 ? t.player : bag(t)) : blocked;
      t.bounceUntil = t.age + 0.26;
      return;
    }
    t.player = player;
    t.dir = dir;
    t.bounce = -1;
    if (covered(t) === 2) {resolve(s, actions, true);}
  }
  function update(s, dt, actions) {
    const t = s.task;
    if (t.outcome) {
      s.remaining = t.finishTime;
      return true;
    }
    const previous = t.age;
    t.age += dt;
    // The shared clock already subtracted dt. Refund only time inside each signal hold.
    if (t.signal) {
      t.stalled = false;
      for (const start of [3, 7]) {
        const end = start + 0.8;
        s.remaining += Math.max(0, Math.min(end, t.age) - Math.max(start, previous));
        if (start <= t.age && t.age < end) {t.stalled = true;}
      }
    }
    const ticks = Math.round(t.age * 1e6);
    if (t.reader && ticks >= 1500000) {tap(s, false);}
    if (ticks >= 1500000) t.jammed = false;
    if (t.moving >= 0) {
      const cycle = Math.floor(ticks / 4000000);
      const phase = ticks % 4000000;
      if (cycle > Math.floor(Math.round(previous * 1e6) / 4000000)) {
        t.extended = t.player !== t.moving && bag(t) !== t.moving;
      }
      if (phase >= 1500000) {t.extended = false;}
      t.warning = phase >= 3250000;
    }
    if (s.remaining <= 0) {resolve(s, actions, false);}
    return !!t.outcome;
  }
  return {
    name: 'TTC SARDINES', duration: 12, total: 1, goal: 1,
    controls: [['ArrowLeft', '<'], ['ArrowRight', '>'], ['ArrowUp', 'UP'],
      ['ArrowDown', 'DOWN'], ['Shift+Space', '<TURN'], ['Space', 'TURN>']],
    init, press, update, bag, ghost, covered, free,
    draw(view) { drawSardines(view); },
  };
})();
