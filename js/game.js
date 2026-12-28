'use strict';

function createGame(input, { threeGameFocus = false, lineup = FocusLineup } = {}) {
  const state = { threeGameFocus, mode: 'title', seed: Course.dailyCode(), position: 0, distance: 0 };
  state.difficulty = Difficulty.defaultLevel;
  // Retain unsaved records in this tab when switching levels.
  const records = new Map(Difficulty.levels.map(({ id }) => [id, createRecords(id)]));
  function setDifficulty(id) {
    const level = Difficulty.find(id);
    if (state.mode === 'title' && level) state.difficulty = level;
  }
  const playerNames = ['John', 'Jane'];
  const instructionTimes = [2, 5, 10, 15, 30, 0];
  let instructionTime = 10;
  const resultSeconds = 1.65,
    pushSeconds = 2.2;

  // Zero means manual confirmation. Freeze the ready meter at full in that mode.
  function readySeconds() {
    return instructionTime || 1;
  }
  function setInstructionTime(seconds) {
    if (!instructionTimes.includes(seconds) || seconds === instructionTime) return;
    instructionTime = seconds;
    if (state.phase === 'ready') {
      state.phaseTime = readySeconds();
      if (state.event === CoffeeShop) state.task.preview = state.phaseTime;
    }
  }
  function changeMode(next) {
    input.reset();
    state.mode = next;
    if (next === 'title') {
      state.position = 0;
      state.distance = 0;
      state.event = null;
    }
  }
  const rushRecords = new Map();
  function rushRecord(best = 0) {
    const { id } = state.difficulty;
    const key = Difficulty.recordKey('toronto-traffic-tycoon-rush-best', id);
    const last = rushRecords.get(id);
    let record = best, sessionOnly = false;
    try {
      const saved = Number(window.localStorage.getItem(key) ??
        (id === 'hard' ? window.localStorage.getItem('traffic-hell-rush-best') : null));
      const previous = Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;
      // Retry an unsaved streak, but respect a cleared save after a successful write.
      record = Math.max(best, previous, last?.sessionOnly ? last.record : 0);
      if (record > previous) window.localStorage.setItem(key, String(record));
    } catch {
      record = Math.max(record, last?.record ?? 0);
      sessionOnly = true;
    }
    rushRecords.set(id, { record, sessionOnly });
    return rushRecords.get(id);
  }
  function start(seed = Course.dailyCode(), practice = false, rush = false, previousDrives = []) {
    if (practice === true) practice = Drive;
    // Guard before building a commute or opening a wallet, including for replay codes.
    const focusDaily = threeGameFocus && !rush && !practice && seed < 500000;
    if (threeGameFocus && !focusDaily) {
      const card = lineup.byEvent.get(rush ? CoffeeRush : practice);
      if (!card || !!card.rush !== rush) return;
    }
    // Pick the game explicitly. A shuffled day can leave out either transit game.
    const playlist = rush ? [{ event: CoffeeRush, seed }]
      : practice ? [{ event: practice, seed: Course.randomSource(seed)() * 4294967296 }]
      : focusDaily ? Course.focusDay(seed, lineup) : Course.build(seed);
    const day = rush ? 'COFFEE RUSH' : practice ? practice.name
      : seed >= 900000 ? 'COFFEE RUN' : seed >= 500000 ? 'RANDOM DAY' : 'DAILY COMMUTE';
    Object.assign(state, {
      seed,
      rush: rush ? { lives: 3, wins: 0, visit: 1, ...rushRecord() } : null,
      practice,
      previousDrives: practice === Drive ? previousDrives : null,
      driveLabel: practice === Drive ? 'DRIVE ' + (previousDrives.length + 1) + '/3' : null,
      focusDaily,
      playlist,
      day,
      stage: 0,
      results: [],
      score: 0,
      scoreParts: null,
      personalBest: null,
      streak: 0,
      cost: 0,
      minutes: 25,
      coffee: 100,
      elapsed: 0,
      cardCopied: false,
      parkingMemory: null,
    });
    if (practice?.standalone) state.wallet = null;
    else Wallet.open(state);
    changeMode('play');
    startRound();
  }
  function startRound() {
    const { event, seed } = state.playlist[state.stage];
    input.reset();
    Object.assign(state, {
      event,
      task: {},
      phase: 'ready',
      phaseTime: readySeconds(),
      remaining: event.duration,
      hits: 0,
      misses: 0,
      toast: null,
      toastTime: 0,
      flash: 0,
      shake: 0,
      position: 0,
      distance: 0,
    });
    const visitSeed = state.rush ? seed + Math.imul(state.rush.visit, 0x9e3779b1) : seed;
    event.init(state, Course.randomSource(visitSeed));
    if (state.rush?.visit > 1) startNow();
  }
  function pause() {
    if (state.mode === 'play') {
      if (
        state.event === Parking &&
        state.phase === 'active' &&
        state.task.key &&
        !state.task.wait
      ) {
        state.task.rearm = true;
      }
      if (state.event === CoffeeShop) {
        CoffeeShop.suspend(state.task);
      }
      changeMode('pause');
    } else if (state.mode === 'pause') {
      changeMode('play');
    }
  }
  function feedback(text, positive) {
    state.toast = { text, positive };
    state.toastTime = 0.95;
  }
  function hit(text) {
    state.hits++;
    state.streak++;
    state.score += 100 + Math.min(5, state.streak - 1) * 20;
    state.wallet.best = Math.max(state.wallet.best, state.streak);
    if (text) {
      feedback(text, true);
    }
  }
  function miss(text, fee = 0, spill = 5, description = state.event.name + ' / ' + text) {
    state.misses++;
    if (fee) {
      Wallet.post(state, description, -Math.round(fee * 100));
    }
    state.coffee = Math.max(0, state.coffee - spill);
    state.minutes += 2;
    state.streak = 0;
    state.shake = 0.24;
    if (state.event !== Drive) {
      feedback(text, false);
    }
  }
  function showResult() {
    state.phase = 'result';
    state.phaseTime = state.rush ? 0.7 : state.task.resultSeconds ?? resultSeconds;
  }
  function endRound() {
    const { event, hits } = state;
    const { task: t, wallet: w } = state;
    if (event.standalone) {
      state.results.push(event.finish(state));
      changeMode('finish');
      return;
    }
    const driving = event === Drive;
    const passed = driving ? t.passed : hits >= (t.cameraRounds ? t.cameraRounds.length * 3 : event.goal);
    if (t.cameraRounds) {
      if (t.police) Wallet.note(state, 'POLICE / +' + t.police.points + ' PTS');
      Wallet.note(state, 'CAMERAS / ' + t.cameraRounds.map(n => n + '/4').join('  '));
    }
    if (driving) {
      Wallet.note(
        state,
        '401 ' + (state.driveLabel || 'DRIVE ' + t.drive.number) + ' / ' + state.misses + ' IMPACTS / ' + hits + ' CLEAN / ' + t.wrong + ' WRONG EXITS',
      );
    } else if (!w.solo) {
      Wallet.burn(state, 4);
      if (event === Parking) {
        Parking.settle(state);
      }
    }
    const points = passed ? 250 + Math.round(state.remaining * 10) : 0;
    state.score += points;
    if (event === CoffeeShop) CoffeeTill.finishVisit(state, points);
    if (!passed) {
      if (!state.rush && event !== CoffeeShop && event !== Union) {
        state.minutes += 4;
      }
      state.streak = 0;
    }
    if (state.rush) {
      const r = state.rush;
      if (passed) {
        r.wins++;
      } else {
        r.lives--;
      }
      Object.assign(r, rushRecord(w.best));
    }
    state.results.push({
      name: driving && t.drive.count > 1 ? '401 DRIVE ' + t.drive.number
        : state.rush ? t.result : event === Parking ? t.venue : event.name,
      hits,
      total: driving ? t.road.rows.length : t.cameraRounds ? t.shots.length : event.total,
      ...(t.cameraRounds && { cameraRounds: t.cameraRounds, policePoints: t.police?.points }),
      passed,
      points,
      impacts: driving ? state.misses : undefined,
    });
    if (w.dry && w.pushes === undefined) {
      w.pushes = 0;
      state.phase = 'push';
      state.phaseTime = pushSeconds;
    } else {
      showResult();
    }
    input.reset();
  }
  const actions = { hit, miss, feedback, down: input.down, reset: input.reset };
  function release(key, cancelled = false) {
    if (state.mode !== 'play' || state.phase !== 'active' || state.event !== Parking) {
      return;
    }
    if (cancelled && state.task.key === key && !state.task.wait) {
      return pause();
    }
    Parking.release(state, key, actions);
  }
  function startNow() {
    if (state.mode !== 'play' || state.phase !== 'ready') return;
    if (state.event === CoffeeShop) {
      CoffeeShop.beginPlay(state, actions);
    } else if (state.event === CoffeeRush || state.event === Parking || state.event === Union) {
      input.reset();
    }
    state.phaseTime = 0;
    state.phase = 'active';
  }
  function press(key) {
    if (key === 'Enter' && state.phase === 'ready') return startNow();
    if (state.mode === 'play' && state.phase === 'recall') {
      return Parking.recall(state, key);
    }
    if (
      state.mode === 'play' &&
      state.phase === 'push' &&
      key === 'Space' &&
      state.wallet.pushes < 4
    ) {
      if (++state.wallet.pushes === 4) {
        Wallet.note(state, 'PUSHED IT TO THE PUMP', -10);
      }
      return;
    }
    if (state.mode !== 'play' || state.phase !== 'active') {
      return;
    }
    state.event.press?.(state, key, actions);
  }
  function advance(dt) {
    if (state.mode !== 'play') {
      return;
    }
    state.flash = Math.max(0, state.flash - dt);
    if (state.phase !== 'active') {
      if (state.phase === 'ready' && !instructionTime) return;
      state.phaseTime -= dt;
      if (state.phaseTime > 0) {
        return;
      }
      if (state.phase === 'push') {
        showResult();
        input.reset();
      } else if (state.phase === 'ready') {
        startNow();
      } else if (state.rush?.lives > 0) {
        state.rush.visit++;
        startRound();
      } else if (state.stage + 1 === state.playlist.length) {
        if (state.parkingMemory && !state.parkingMemory.done) {
          if (state.phase === 'recall') {
            return Parking.recall(state);
          }
          input.reset();
          state.phase = 'recall';
          state.phaseTime = 3;
          return;
        }
        const play = state.score;
        const coffee = state.coffee * 3;
        const time = Math.max(0, 55 - state.minutes) * 6;
        state.score += coffee + time;
        Wallet.close(state, eta());
        // Include the actual wallet adjustment after the zero-point floor.
        state.scoreParts = { play, coffee, time, wallet: state.score - play - coffee - time };
        state.personalBest = records.get(state.difficulty.id).finish(state);
        changeMode('finish');
      } else {
        state.stage++;
        startRound();
      }
      return;
    }
    if (state.event === Parking && state.task.rearm) {
      return;
    }
    // The roadside bonus has its own timers and never affects commute ETA.
    if (!state.task.police) state.elapsed += dt;
    const ownsClock = state.event === Drive || state.event === CoffeeShop || state.event.ownsClock;
    if (!ownsClock) {
      state.remaining = Math.max(0, state.remaining - dt);
    }
    state.toastTime -= dt;
    state.shake = Math.max(0, state.shake - dt);
    const finished = state.event.update(state, dt, actions);
    if (finished || (!ownsClock && state.remaining <= 0)) {
      endRound();
    }
  }
  function eta() {
    return state.minutes + Math.floor(state.elapsed / 6);
  }
  function retry() {
    start(state.seed, state.practice, !!state.rush, state.previousDrives);
  }
  function canContinueDrive() {
    return state.mode === 'finish' && state.practice === Drive && state.previousDrives.length < 2;
  }
  function nextDrive() {
    if (!canContinueDrive()) return;
    const history = [...state.previousDrives, { seed: state.seed, passed: state.results[0].passed }];
    let seed = Course.randomCode(state.seed);
    while (history.some(drive => drive.seed === seed)) {
      seed = seed === 899999 ? 500000 : seed + 1;
    }
    start(seed, Drive, false, history);
  }
  function randomDay() {
    start(Course.randomCode(state.seed));
  }
  function coffeeRun() {
    start(Course.coffeeCode(state.seed));
  }
  return {
    state,
    threeGameFocus,
    lineup,
    launch(card, seed) {
      if (card.rush) start(seed ?? Course.coffeeCode(state.seed), false, true);
      else start(seed ?? Course.randomCode(state.seed), card.event);
    },
    get records() { return records.get(state.difficulty.id); },
    setDifficulty,
    start,
    practice: (event = Drive) => start(Course.randomCode(state.seed), event),
    coffeeRun,
    gasRun: () => start(Course.dailyCode(), GasRun),
    coffeeRush: () => start(Course.coffeeCode(state.seed), false, true),
    retry,
    canContinueDrive,
    nextDrive,
    randomDay,
    changeMode,
    pause,
    advance,
    press,
    release,
    eta,
    playerNames,
    playerName: playerNames[0],
    instructionTimes,
    get instructionTime() { return instructionTime; },
    setInstructionTime,
    startNow,
    get readySeconds() { return readySeconds(); },
    resultSeconds,
    pushSeconds,
  };
}
