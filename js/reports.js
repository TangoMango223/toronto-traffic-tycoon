'use strict';

// Keep the finish screen, receipt and shared card on the same score breakdown.
function createReports(game, looks) {
  const { state } = game;

  function openRecords() {
    const stats = game.records.read();
    const dialog = document.getElementById('records');
    const points = n => n === null ? '—' : n.toLocaleString('en-CA') + ' pts';
    document.getElementById('dailyBest').textContent = points(stats.daily);
    document.getElementById('randomBest').textContent = points(stats.random);
    document.getElementById('recordStatus').textContent = state.difficulty.label + ' · ' + (game.records.sessionOnly
      ? 'Storage unavailable. New scores last until you reload.'
      : 'Personal bests on this browser');
    document.getElementById('recordTotals').textContent = [
      stats.trips + (stats.trips === 1 ? ' commute' : ' commutes'),
      stats.passed + ' stops passed',
      points(stats.points),
    ].join(' · ');

    const achievements = document.getElementById('achievements');
    achievements.replaceChildren();
    for (const [label, earned] of [
      ['Finish both modes', stats.daily !== null && stats.random !== null],
      ['Pass all five stops in one commute', stats.sweeps > 0],
      ['Finish 10 commutes', stats.trips >= 10],
    ]) {
      const item = document.createElement('li');
      item.textContent = label;
      const status = document.createElement('span');
      status.textContent = earned ? 'Earned' : 'Locked';
      if (earned) status.className = 'earned';
      item.append(status);
      achievements.append(item);
    }

    const history = document.getElementById('history');
    history.hidden = !stats.trips;
    document.getElementById('noRuns').hidden = !!stats.trips;
    const body = history.tBodies[0];
    body.replaceChildren();
    for (const run of stats.recent) {
      const row = body.insertRow();
      row.insertCell().textContent = run.seed < 500000 ? 'Daily' : 'Random';
      row.insertCell().textContent = String(run.seed).padStart(6, '0');
      row.insertCell().textContent = run.passed + '/5';
      row.insertCell().textContent = run.score.toLocaleString('en-CA');
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  addEventListener('storage', ({ key }) => {
    if (key !== Wallet.key && key !== null) return;
    if (state.mode === 'title' && document.getElementById('account').open) account(true);
    else Wallet.refresh();
  });
  function account(garage) {
    const dialog = document.getElementById('account');
    const focused = Array.from(dialog.querySelectorAll('button')).indexOf(document.activeElement);
    dialog.replaceChildren();
    function add(tag, text) {
      const el = document.createElement(tag);
      el.textContent = text;
      dialog.append(el);
      return el;
    }
    add('h2', garage ? 'GARAGE' : 'RECEIPT / ' + state.difficulty.label.toUpperCase()).id = 'accountTitle';
    if (garage) {
      const profile = Wallet.refresh();
      add(
        'p',
        'Savings ' +
          Wallet.money(profile.bank) +
          (profile.sessionOnly ? ' / Changes last until reload.' : ''),
      );
      add('small', 'Finish a day to bank profits.');
      add('small', 'Random Day upgrades. Daily stays stock.');
      if (profile.premium) {
        add('p', 'Random Day premium ' + Wallet.money(profile.premium));
      }
      let locked = false;
      for (const [id, [cost, name, detail]] of Object.entries(Wallet.shop)) {
        const owned = profile.owned.includes(id);
        const btn = add('button', name + ' ' + (owned ? 'OWNED' : Wallet.money(cost)));
        const effect = document.createElement('small');
        effect.textContent = detail;
        btn.append(effect);
        btn.disabled = owned || profile.bank < cost;
        if (!owned && btn.disabled) locked = true;
        btn.onclick = () => {
          Wallet.buy(id);
          account(true);
        };
      }
      if (locked) add('small', 'Grey price = insufficient funds');
    } else {
      add('p', state.score + ' PTS / ' + scoreLine());
      for (const entry of state.wallet.lines) {
        add('p', entry);
      }
    }
    add('button', 'BACK').onclick = () => dialog.close();
    if (!dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (focused >= 0) {
      // Preserve keyboard focus when a purchase or another tab updates the Garage.
      const buttons = Array.from(dialog.querySelectorAll('button'));
      buttons.slice(focused).find(button => !button.disabled).focus();
    }
  }
  function replayLabel() {
    const details = state.difficulty.label.toUpperCase() + ' / ' + looks.label;
    if (state.focusDaily) return state.playlist.length + ' STOPS / ' + details;
    if (state.previousDrives) {
      const passed = state.previousDrives.filter(d => d.passed).length + Number(state.results[0].passed);
      return state.driveLabel + '  /  ' + passed + ' PASSED  /  ' + details;
    }
    return (state.practice || state.rush ? '' : 'CODE ' + state.seed + ' / ') + details;
  }
  function scoreLine() {
    const { play, coffee, time, wallet } = state.scoreParts;
    const base = 'PLAY ' + play + '  COFFEE +' + coffee + '  TIME +' + time;
    return state.wallet.solo ? base : base + '  WALLET ' + (wallet >= 0 ? '+' : '') + wallet;
  }
  function receipt() {
    return [
      'TORONTO TRAFFIC TYCOON - ' + state.day,
      replayLabel() + ' / ' + state.score + ' PTS',
      scoreLine(),
      ...state.results.map(
        (r) => r.name + ' ' + r.hits + '/' + r.total + (r.passed ? ' PASS' : ' MISS'),
      ),
      'TIME ' + state.elapsed.toFixed(1) + ' S / ETA ' + game.eta() + ' MIN',
      'COFFEE ' + state.coffee + '%',
      ...state.wallet.lines,
    ].join('\n');
  }
  async function copyCard() {
    const text = receipt();
    try {
      await navigator.clipboard.writeText(text);
      state.cardCopied = true;
    } catch {
      window.prompt('Copy your disaster card', text);
    }
  }

  return {
    openRecords,
    openGarage: () => account(true),
    openReceipt: () => account(false),
    copyCard,
    replayLabel,
    scoreLine,
  };
}
