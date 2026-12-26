'use strict';

function createInput() {
  const keys = new Set(),
    pads = new Map();
  const $ = (id) => document.getElementById(id);
  let touch = navigator.maxTouchPoints > 0;
  function reset() {
    keys.clear();
    pads.clear();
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
    const timingKey = 'toronto-traffic-tycoon-instruction-time';
    let sessionOnly = false;
    try {
      const saved = window.localStorage.getItem(timingKey);
      if (saved && String(Number(saved)) === saved) game.setInstructionTime(Number(saved));
    } catch {
      sessionOnly = true;
    }
    const timingButtons = game.instructionTimes.map(seconds => {
      const button = document.createElement('button');
      button.textContent = seconds ? seconds + 's' : 'WAIT FOR ME';
      button.setAttribute('aria-label', seconds ? seconds + ' seconds' : 'Wait for me');
      button.onclick = () => {
        game.setInstructionTime(seconds);
        try {
          window.localStorage.setItem(timingKey, String(seconds));
        } catch {
          sessionOnly = true;
        }
        syncTiming();
      };
      $('timingChoices').append(button);
      return button;
    });
    function syncTiming() {
      timingButtons.forEach((button, i) => {
        button.setAttribute('aria-pressed', game.instructionTimes[i] === game.instructionTime);
      });
      const hint = game.instructionTime ? 'Start early with Enter or Start now.' : 'Press Enter or choose Start now to play.';
      $('timingStatus').textContent = hint + (sessionOnly ? ' This session only.' : '');
    }
    function openSettings(continueButton) {
      syncTiming();
      settings.onclose = () => continueButton.focus({ preventScroll: true });
      settings.showModal();
      timingButtons[game.instructionTimes.indexOf(game.instructionTime)].focus();
    }

    function choice(list, name, detail, badge, launch) {
      const button = document.createElement('button');
      const description = document.createElement('small');
      description.textContent = detail;
      button.append(name, description);
      if (badge) {
        const tag = document.createElement('strong');
        tag.textContent = badge;
        button.append(tag);
      }
      button.onclick = () => {
        if (list.closest('dialog') === modes) modes.close();
        launch();
      };
      list.append(button);
    }

    const shortcuts = game.threeGameFocus
      ? { Digit1: () => game.practice(Drive), Digit2: () => game.practice(SpeedTrap),
          Digit3: game.coffeeRush, KeyH: game.coffeeRush }
      : { KeyR: game.randomDay, KeyC: game.coffeeRun, KeyH: game.coffeeRush, KeyG: game.gasRun };
    if (!game.threeGameFocus) {
      const modeList = $('modeChoices');
      choice(modeList, 'DAILY COMMUTE', "Today’s five stops", 'Enter', game.start);
      choice(modeList, 'RANDOM DAY', 'Five shuffled stops', 'R', shortcuts.KeyR);
      choice(modeList, 'COFFEE RUSH', 'Three lives, one streak', 'H', shortcuts.KeyH);
      modeList.firstElementChild.autofocus = true;

      const singles = $('singleChoices');
      choice(singles, Drive.name, 'Dodge traffic for 350 m', '', () => game.practice(Drive));
      choice(singles, Parking.name, 'Park in two of three lots', '', () => game.practice(Parking));
      choice(singles, CoffeeShop.name, 'One drive-thru order', 'C', shortcuts.KeyC);
      choice(singles, SpeedTrap.name, 'Beat three of four flashes', '', () => game.practice(SpeedTrap));
      choice(singles, Sardines.name, 'Fit your backpack on board', '', () => game.practice(Sardines));
      choice(singles, Union.name, 'Catch the train', '', () => game.practice(Union));
      choice(singles, GasRun.name, 'Stop the pump at $20.00', 'G', shortcuts.KeyG);

      for (const { code, title } of Course.featured) {
        const count = Course.build(code).length;
        choice($('codeChoices'), String(code), title, count === 1 ? '1 stop' : count + ' stops', () => {
          $('code').value = code;
          describeCode();
          $('codeForm').querySelector('button').focus();
        });
      }
    }
    function describeCode() {
      const field = $('code');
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
      codes.close();
      game.start(Number($('code').value));
    };
    const mapping = { KeyA: 'ArrowLeft', KeyD: 'ArrowRight', KeyW: 'ArrowUp', KeyS: 'ArrowDown' };
    addEventListener('keydown', (e) => {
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
        } else if (game.threeGameFocus) {
          if (state.mode === 'help') game.changeMode('title');
          else game.practice(Drive);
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

    return { openCode, openSettings, openModes: () => modes.showModal() };
  }
  return {
    reset,
    down,
    bind,
    bindPad,
    get touch() {
      return touch;
    },
  };
}
