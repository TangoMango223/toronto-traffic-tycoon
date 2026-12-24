'use strict';

// Presentation only. Coffee deals and the other games never read this preference.
const Looks = (() => {
  const sunset = {
    id: 'sunset', name: 'Retro Sunset', accent: '#ffab66',
    sky: [[0,'#41388c'],[0.27,'#9561ac'],[0.49,'#ee7c96'],[0.73,'#ffab66'],[1,'#ffe585']],
    far: ['#d67a83','#bb6b88','#ffb375'], middle: ['#845485','#6b4c80','#e78e89'],
    near: ['#44396d','#332e59','#995d89'], windows: '#ffd286',
    road: ['#443e58','#413b54'], shoulder: ['#3e3050','#473351'], rail: ['#8e7491','#ffd590'],
    verge: ['#342644','#854566'], trees: ['#266452','#64bc71'], lawn: ['#29755d','#328062'],
    path: '#c2a8a4', wall: '#cf5542', brick: '#a13845', stripe: '#fb4b42'
  };
  const night = {
    id: 'night', name: 'Night Shift', accent: '#50e7ff',
    sky: [[0,'#090e32'],[0.64,'#322c87'],[1,'#5845b5']],
    far: ['#5348ad','#463c96','#a880eb'], middle: ['#363980','#292967','#e979da'],
    near: ['#191d50','#11173f','#50e7ff'], windows: '#ffe399',
    road: ['#252947','#222540'], shoulder: ['#191d50','#1a244d'], rail: ['#545a9b','#db82ff'],
    verge: ['#142843','#20445c'], trees: ['#102439','#296e88'], lawn: ['#253962','#2a4068'],
    path: '#625987', wall: '#363f85', brick: '#202c57', stripe: '#177895',
    arrival: 'EVEN THE RACCOONS WORK NIGHTS.', clean: 'GREEN LIGHTS ALL THE WAY HOME.',
    delay: 'LAST TRAIN LEFT WITHOUT YOU.'
  };
  const lake = {
    id: 'lake', name: 'Lake Effect', accent: '#d8faff',
    sky: [[0,'#87bedb'],[0.75,'#edf8fa'],[1,'#fffdf3']],
    far: ['#b5d5e0','#98bdd3','#e9f9ff'], middle: ['#80aac4','#7096b6','#ccedff'],
    near: ['#466589','#344f75','#aacde1'], windows: '#ffe49c',
    road: ['#41566d','#3b5067'], shoulder: ['#55718e','#607e97'], rail: ['#7d9db9','#d8faff'],
    verge: ['#abcce1','#eefbff'], trees: ['#45698a','#edf9ff'], lawn: ['#dbeaf7','#e8f4fa'],
    path: '#93afca', wall: '#749bb1', brick: '#476b88', stripe: '#3786a0',
    arrival: 'THE PLOW JUST DID YOUR DRIVEWAY. AGAIN.',
    clean: 'BEAT THE SALT TRUCK.', delay: 'STILL DIGGING OUT.'
  };
  const choices = [sunset, night, lake];
  function fromCode(code) {
    if (code < 500000) {
      const month = Math.floor(code / 100) % 100, day = code % 100;
      const year = 2000 + Math.floor(code / 10000);
      if (month >= 1 && month <= 12 && day >= 1 && day <= new Date(Date.UTC(year, month, 0)).getUTCDate()) {
        return [sunset, lake, night][day % 3];
      }
    }
    // Distribute consecutive non-calendar codes evenly without consuming gameplay randomness.
    return choices[code % choices.length];
  }
  return { choices, fromCode, sunset, night, lake };
})();

function createLooks(graphics, sprites, state) {
  const key = 'toronto-traffic-tycoon-look';
  const legacyKey = 'traffic-hell-look';
  const dialog = document.getElementById('lookPicker');
  const options = [null, ...Looks.choices];
  let pin = null, draft = null;
  try {
    const saved = localStorage.getItem(key) ?? localStorage.getItem(legacyKey);
    pin = Looks.choices.find(look => look.id === saved) || null;
  } catch { /* Private browsing can block storage. */ }

  let today = Course.dailyCode(), nextCheck = 0, lastCode, automatic;
  const tiles = options.map((look, i) => {
    const button = document.createElement('button');
    const canvas = document.createElement('canvas');
    canvas.width = 180;
    canvas.height = 83;
    canvas.setAttribute('aria-hidden', 'true');
    button.append(canvas, look ? look.name : 'Auto');
    button.onclick = () => preview(i);
    document.getElementById('lookChoices').append(button);
    return button;
  });

  function preview(i) {
    draft = options[i];
    const daily = Looks.fromCode(today);
    for (const [j, button] of tiles.entries()) {
      button.setAttribute('aria-pressed', i === j);
      const look = options[j] || daily;
      const canvas = button.firstElementChild;
      if (canvas.dataset.look === look.id) continue;
      const sky = sprites.makeSky({ width: 180, center: 90, horizon: 80, wide: true }, look);
      canvas.getContext('2d').drawImage(sky, -40, 0);
      canvas.dataset.look = look.id;
    }
    document.getElementById('lookStatus').textContent = draft
      ? 'Pin ' + draft.name + ' for every run'
      : 'Auto / Today is ' + daily.name;
    sync();
  }

  function sync() {
    const title = state.mode === 'title' || state.mode === 'help';
    if (title && Date.now() >= nextCheck) {
      nextCheck = Date.now() + 500;
      const date = Course.dailyCode();
      if (today !== date) {
        today = date;
        if (dialog.open) preview(options.indexOf(draft));
      }
    }
    const code = title ? today : state.seed;
    if (code !== lastCode) {
      lastCode = code;
      automatic = Looks.fromCode(code);
    }
    const active = (dialog.open ? draft : pin) || automatic;
    if (graphics.look !== active) {
      graphics.look = active;
      document.documentElement.style.setProperty('--look-accent', active.accent);
    }
  }

  function open() {
    if (state.mode !== 'title' || dialog.open) return;
    dialog.showModal();
    const i = options.indexOf(pin);
    preview(i);
    tiles[i].focus();
  }
  function close(save) {
    if (save) {
      pin = draft;
      try {
        if (pin) localStorage.setItem(key, pin.id);
        else {
          localStorage.removeItem(legacyKey);
          localStorage.removeItem(key);
        }
      } catch { /* The in-memory pin still lasts until reload. */ }
    }
    dialog.close();
    sync();
    const trigger = document.getElementById('lookButton');
    if (trigger) {
      // Return focus for navigation while preserving the title's Enter shortcut.
      trigger.dataset.returned = 'true';
      trigger.onblur = () => delete trigger.dataset.returned;
      trigger.focus({ preventScroll: true });
    }
  }
  const back = document.getElementById('lookBack');
  back.onclick = () => close(false);
  document.getElementById('lookApply').onclick = () => close(true);
  dialog.oncancel = e => { e.preventDefault(); close(false); };
  dialog.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code];
    if (!step && e.code !== 'Enter' && e.code !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    if (step) {
      const i = (options.indexOf(draft) + step + options.length) % options.length;
      preview(i);
      tiles[i].focus();
    } else {
      close(e.code === 'Enter' && e.target !== back);
    }
  };
  return {
    sync, open,
    get today() { return today; },
    get label() { return (pin ? 'PIN / ' : '') + graphics.look.name; }
  };
}
