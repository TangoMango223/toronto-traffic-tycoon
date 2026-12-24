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
    const form = $('codeForm');

    function openCode() {
      form.hidden = false;
      $('controls').inert = true;
      $('code').value = Course.dailyCode();
      $('code').focus();
      $('code').select();
    }
    function closeCode() {
      if (form.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      form.hidden = true;
      $('controls').inert = false;
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      game.start(Number($('code').value) || 1);
      closeCode();
    };
    $('cancel').onclick = closeCode;
    $('random').onclick = () => {
      game.randomDay();
      closeCode();
    };
    const mapping = { KeyA: 'ArrowLeft', KeyD: 'ArrowRight', KeyW: 'ArrowUp', KeyS: 'ArrowDown' };
    addEventListener('keydown', (e) => {
      if ($('account').open || $('lookPicker').open) {
        return;
      }
      if (!form.hidden) {
        if (e.code === 'Escape') {
          closeCode();
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      const k = mapping[e.code] || e.code;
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
          'KeyC',
          'KeyH',
          'KeyR',
          'KeyP',
          'Escape',
          'Enter',
        ].includes(k)
      ) {
        return;
      }
      const launchDaily = k === 'Enter' && e.target.id === 'lookButton' && e.target.dataset.returned;
      if (!launchDaily && e.target.tagName === 'BUTTON' && (k === 'Enter' || k === 'Space')) {
        return;
      }
      e.preventDefault();
      if (e.repeat) {
        return;
      }
      if (k === 'KeyR' || k === 'KeyC' || k === 'KeyH') {
        if (state.mode === 'title' || state.mode === 'finish') {
          if (k === 'KeyH') {
            game.coffeeRush();
          } else if (k === 'KeyC') {
            game.coffeeRun();
          } else {
            game.randomDay();
          }
        }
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
        } else {
          if (state.mode === 'finish') {
            game.retry();
          } else {
            game.start();
          }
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

    return { openCode };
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
