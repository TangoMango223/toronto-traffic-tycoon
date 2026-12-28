'use strict';

function createInput(mobile = false) {
  const keys = new Set(),
    pads = new Map();
  const $ = (id) => document.getElementById(id);
  let touch = mobile || navigator.maxTouchPoints > 0;
  let swipes = mobile, clearGesture;
  function reset() {
    keys.clear();
    pads.clear();
    clearGesture?.();
  }
  function down(key) {
    if (keys.has(key)) {
      return true;
    }
    for (const held of pads.values()) {
      if (held === key) {
        return true;
      }
    }
    return false;
  }
  function bindPad(el, key, press, release) {
    el.onpointerdown = (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      pads.set(e.pointerId, key);
      press(key);
    };
    el.onlostpointercapture = el.onpointerup = el.onpointercancel = (e) => {
      if (pads.delete(e.pointerId) && !down(key)) release?.(key, e.type !== 'pointerup');
    };
  }
  function bind(game) {
    const { state } = game;
    const modes = $('modes');
    const codes = $('codes');
    const settings = $('settings');
    const difficultyKey = 'toronto-traffic-tycoon-difficulty';
    const timingKey = 'toronto-traffic-tycoon-instruction-time';
    const nameKey = 'toronto-traffic-tycoon-player-name';
    const movementKey = 'toronto-traffic-tycoon-mobile-movement';
    let sessionOnly = false;
    try {
      if (mobile) {
        const savedMovement = window.localStorage.getItem(movementKey) ??
          window.localStorage.getItem('toronto-traffic-tycoon-android-movement');
        swipes = savedMovement !== 'buttons';
      }
      game.setDifficulty(window.localStorage.getItem(difficultyKey));
      const saved = window.localStorage.getItem(timingKey);
      if (saved && String(Number(saved)) === saved) game.setInstructionTime(Number(saved));
      const name = window.localStorage.getItem(nameKey);
      if (game.playerNames.includes(name)) game.playerName = name;
    } catch {
      sessionOnly = true;
    }
    function saveSetting(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        sessionOnly = true;
      }
      syncSettings();
    }
    const difficultyButtons = Difficulty.levels.map(({ id, label }) => {
      const button = addButton($('difficultyChoices'), () => {
        game.setDifficulty(id);
        saveSetting(difficultyKey, id);
      });
      button.textContent = label;
      button.setAttribute('aria-label', label);
      return button;
    });
    const nameButtons = game.playerNames.map(name => {
      const button = addButton($('nameChoices'), () => {
        game.playerName = name;
        saveSetting(nameKey, name);
      });
      button.textContent = name + ' Smith';
      button.setAttribute('aria-label', button.textContent);
      return button;
    });
    const timingButtons = game.instructionTimes.map(seconds => {
      const button = document.createElement('button');
      button.textContent = seconds ? seconds + 's' : 'WAIT FOR ME';
      button.setAttribute('aria-label', seconds ? seconds + ' seconds' : 'Wait for me');
      button.onclick = () => {
        game.setInstructionTime(seconds);
        saveSetting(timingKey, String(seconds));
      };
      $('timingChoices').append(button);
      return button;
    });
    if (mobile) {
      clearGesture = bindSwipes($('display'), game, pads, () => swipes);
      $('mobileControls').hidden = false;
      for (const style of ['swipes', 'buttons']) {
        const button = addButton($('movementChoices'), () => {
          swipes = style === 'swipes';
          saveSetting(movementKey, style);
        });
        button.textContent = style.toUpperCase();
      }
    }
    function syncSettings() {
      const locked = state.mode !== 'title';
      difficultyButtons.forEach((button, i) => {
        button.disabled = locked;
        button.setAttribute('aria-pressed', Difficulty.levels[i] === state.difficulty);
      });
      const { extraPercent } = state.difficulty;
      const pace = extraPercent ? extraPercent + '% more time to react.' : 'Original game speed.';
      $('difficultyStatus').textContent = locked ? 'Change difficulty on the title screen.' : pace;
      if (mobile) {
        const [gestures, buttons] = $('movementChoices').children;
        gestures.setAttribute('aria-pressed', swipes);
        buttons.setAttribute('aria-pressed', !swipes);
      }
      nameButtons.forEach((button, i) => {
        button.setAttribute('aria-pressed', game.playerNames[i] === game.playerName);
      });
      timingButtons.forEach((button, i) => {
        button.setAttribute('aria-pressed', game.instructionTimes[i] === game.instructionTime);
      });
      const hint = game.instructionTime ? 'Start early with Enter or Start now.' : 'Press Enter or choose Start now to play.';
      $('timingStatus').textContent = hint + (sessionOnly ? ' This session only.' : '');
    }
    function openSettings(continueButton) {
      syncSettings();
      settings.onclose = () => continueButton.focus({ preventScroll: true });
      settings.showModal();
      const selected = state.mode === 'title' ? difficultyButtons[Difficulty.levels.indexOf(state.difficulty)]
        : timingButtons[game.instructionTimes.indexOf(game.instructionTime)];
      selected.focus({ preventScroll: true });
      settings.scrollTop = 0;
    }

    function addButton(list, launch) {
      const button = document.createElement('button');
      button.onclick = () => {
        if (list.closest('dialog') === modes) modes.close();
        launch();
      };
      list.append(button);
      return button;
    }

    function choice(list, name, detail, badge, launch) {
      const button = addButton(list, launch);
      const description = document.createElement('small');
      description.textContent = detail;
      button.append(name, description);
      if (badge) {
        const tag = document.createElement('strong');
        tag.textContent = badge;
        button.append(tag);
      }
    }

    const shortcuts = game.threeGameFocus
      ? { Digit1: () => game.practice(Drive), Digit2: () => game.practice(SpeedTrap),
          Digit3: game.coffeeRush, KeyH: game.coffeeRush }
      : { KeyR: game.randomDay, KeyC: game.coffeeRun, KeyH: game.coffeeRush, KeyG: game.gasRun };
    const modeList = $('modeChoices');
    const activeCodes = new Map();
    const gameCards = [];
    if (game.threeGameFocus) {
      for (const heading of modes.querySelectorAll('h3')) heading.hidden = true;
      $('codeTitle').textContent = 'CHEAT CODES';
      $('codeForm').querySelector('label').textContent = 'Cheat code';
      $('todayCode').parentElement.hidden = true;
      $('code').placeholder = '6 digits';
      modes.classList.add('gameCards');
      const games = [
        [Drive, 'drive', Drive.metres + ' M IN ' + Drive.duration + ' SECONDS', 500007,
          'Practise lane changes in the same traffic on the way to Markham Rd.'],
        [SpeedTrap, 'camera', 'CLEAR 75% OF FLASHES', 500003,
          'Practise all three rounds with the same speed targets and events.'],
        [CoffeeRush, 'rush', 'GRAB CUP. CATCH 504', 900006,
          'Start in the fast left line. Race the goose for a window seat on visit three.'],
      ];
      games.forEach(([event, id, goal, code, tip], i) => {
        const key = String(i + 1);
        const button = addButton(modeList, shortcuts['Digit' + key]);
        button.setAttribute('aria-label', event.name);
        button.setAttribute('aria-description', goal);
        button.setAttribute('aria-keyshortcuts', key);
        gameCards.push({ button, id, name: event.name, goal, key });
        activeCodes.set(String(code), { event, tip });
        codeChoice(code, tip, event.name);
      });
    } else {
      choice(modeList, 'DAILY COMMUTE', "Today’s five stops", 'Enter', game.start);
      choice(modeList, 'RANDOM DAY', 'Five shuffled stops', 'R', shortcuts.KeyR);
      choice(modeList, 'COFFEE RUSH', 'Three lives, one streak', 'H', shortcuts.KeyH);

      const singles = $('singleChoices');
      choice(singles, Drive.name, 'Dodge traffic for ' + Drive.metres + ' m', '', () => game.practice(Drive));
      choice(singles, Parking.name, 'Park in two of three lots', '', () => game.practice(Parking));
      choice(singles, CoffeeShop.name, 'One drive-thru order', 'C', shortcuts.KeyC);
      choice(singles, SpeedTrap.name, 'Beat three of four flashes', '', () => game.practice(SpeedTrap));
      choice(singles, Sardines.name, 'Fit your backpack on board', '', () => game.practice(Sardines));
      choice(singles, Union.name, 'Catch the train', '', () => game.practice(Union));
      choice(singles, GasRun.name, 'Stop the pump at $20.00', 'G', shortcuts.KeyG);

      for (const { code, title } of Course.featured) {
        const count = Course.build(code).length;
        codeChoice(code, title, count === 1 ? '1 stop' : count + ' stops');
      }
    }
    modeList.firstElementChild.autofocus = true;
    function codeChoice(code, title, badge) {
      choice($('codeChoices'), String(code), title, badge, () => {
        $('code').value = code;
        describeCode();
        $('codeForm').querySelector('button').focus();
      });
    }
    function describeCode() {
      const field = $('code');
      if (game.threeGameFocus) {
        const challenge = activeCodes.get(field.value);
        const error = field.value && !challenge ? 'Choose one of the three listed codes.' : '';
        field.setCustomValidity(error);
        $('codeSummary').textContent = challenge ? challenge.event.name + ' · ' + challenge.tip
          : error || 'Choose or enter a code to practise the same challenge every time.';
        return;
      }
      const code = Number(field.value);
      const rounds = Course.build(code);
      const mode = rounds.length === 1 ? 'Coffee Run · 1 stop'
        : (code < 500000 ? 'Daily Commute' : 'Random Day') + ' · 5 stops · ' + rounds[0].event.name + ' first';
      $('codeSummary').textContent = field.validity.valid ? mode
        : field.value ? 'Use a number from 1 to 999999.' : 'Enter a code to see what it replays.';
    }
    $('code').oninput = describeCode;
    function openCode() {
      $('todayCode').textContent = String(Course.dailyCode()).padStart(6, '0');
      $('codeForm').reset();
      describeCode();
      codes.showModal();
      // Keep the featured codes visible until a touch player requests the keyboard.
      if (!touch) $('code').focus();
    }
    $('codeForm').onsubmit = (e) => {
      e.preventDefault();
      const value = $('code').value;
      const event = activeCodes.get(value)?.event;
      if (game.threeGameFocus && !event) return;
      codes.close();
      if (event === CoffeeRush) game.start(Number(value), false, true);
      else game.start(Number(value), event);
    };
    const mapping = { KeyA: 'ArrowLeft', KeyD: 'ArrowRight', KeyW: 'ArrowUp', KeyS: 'ArrowDown' };
    addEventListener('keydown', (e) => {
      if (mobile && $('rotate').open) return;
      if ($('records').open || $('account').open || $('lookPicker').open || codes.open || settings.open) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      const k = mapping[e.code] || e.code;
      const launch = shortcuts[k];
      if (launch && (state.mode === 'title' || state.mode === 'finish')) {
        e.preventDefault();
        if (e.repeat) return;
        if (modes.open) modes.close();
        launch();
        return;
      }
      if (modes.open) return;
      if (k === 'KeyT' && state.mode === 'title' && !e.repeat) {
        $('lookButton')?.click();
        return;
      }
      if (
        ![
          'ArrowLeft',
          'ArrowRight',
          'ArrowUp',
          'ArrowDown',
          'Space',
          'KeyP',
          'Escape',
          'Enter',
        ].includes(k)
      ) {
        return;
      }
      const launchDefault = k === 'Enter' && e.target.id === 'lookButton' && e.target.dataset.returned;
      if (!launchDefault && e.target.tagName === 'BUTTON' && (k === 'Enter' || k === 'Space')) {
        return;
      }
      e.preventDefault();
      if (e.repeat) {
        return;
      }
      if (k === 'Escape' || k === 'KeyP') {
        if (state.mode === 'help' || state.mode === 'finish') {
          game.changeMode('title');
        } else {
          game.pause();
        }
      } else if (state.mode === 'play') {
        keys.add(k);
        const turnBack = k === 'Space' && e.shiftKey && state.event === Sardines &&
          state.phase === 'active' && !state.task.reader;
        game.press(turnBack ? 'Shift+Space' : k);
      } else if (k === 'Enter' || k === 'Space') {
        if (state.mode === 'pause') {
          game.pause();
        } else if (state.mode === 'finish') {
          if (k === 'Enter') game.retry();
        } else if (game.threeGameFocus && state.mode === 'help') {
          game.changeMode('title');
        } else {
          game.start();
        }
      }
    });
    addEventListener('keyup', (e) => {
      const key = mapping[e.code] || e.code;
      if (keys.delete(key) && !down(key)) game.release(key);
    });
    addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        touch = true;
      }
    });
    addEventListener('blur', () => {
      if (state.mode === 'play') {
        game.pause();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.mode === 'play') {
        game.pause();
      }
    });

    return { gameCards, openCode, openSettings, openModes: () => modes.showModal() };
  }
  return {
    reset,
    down,
    bind,
    bindPad,
    mobile,
    get swipes() { return swipes; },
    get touch() {
      return touch;
    },
  };
}
