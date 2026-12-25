'use strict';

const CoffeeTill = (() => {
  // Coffee points, total delay, additional cents, line item.
  const effects = {
    perfect: [20, 0, 0],
    success: [10, 0, 0],
    wrong: [-5, 2, 0],
    delay: [0, 2, 0],
    spill: [-15, 2, 400, 'CLEANING'],
    disaster: [-25, 4, 800, 'DEEP CLEAN'],
    theft: [0, 2, 200, 'MISSING CASH'],
    prize: [0, 0, 0],
    cold: [-5, 2, 0],
  };
  function reward(s, prize) {
    switch (prize) {
      case 'FREE COFFEE':
        Wallet.post(s, prize, 200);
        break;
      case 'FREE DONUT':
        s.score += 100;
        Wallet.note(s, prize + ' +100 PTS');
        break;
      case 'OFFICE HERO':
        Wallet.post(s, prize, 500);
        break;
      case 'GAS MONEY':
        Wallet.post(s, prize, 1000);
        break;
      case 'GOLDEN CUP':
        s.score += 500;
        Wallet.note(s, prize + ' +500 PTS');
        break;
      case 'GRAND PRIZE':
        Wallet.note(s, 'GRAND PRIZE / TINY TOY CAR');
        break;
      case 'HIGHWAY MIRACLE':
        Wallet.miracle(s);
        break;
    }
  }
  function settle(s, actions, ok, perfect, reason) {
    const t = s.task,
      c = t.card;
    if (t.outcome !== null) {
      return;
    }
    const start = s.coffee,
      cost = s.wallet.cash - s.wallet.credit,
      points = s.score;
    t.outcome = ok;
    t.perfect = ok && perfect;
    t.wait = 0.8;
    const category = ok ? (perfect ? 'perfect' : 'success') : reason || c.miss;
    const [change, delay, fee, item] = effects[category];
    t.delay = delay + (t.waitFree ? 3 : 0);
    t.punch = ok ? c.win : c.loss;
    Wallet.note(s, 'SERVER / ' + (c.server === 'GREG' ? 'Greg (1 employee)' : c.server));
    Wallet.post(s, c.food, -200);
    if (c.kind === 'tip') {
      if (t.tip !== undefined) {
        Wallet.post(s, 'TIP', -t.tip);
        if (!t.tip && ok) {
          t.punch = 'NO TIP. HE WILL REMEMBER THIS.';
        }
        if (t.tip === 1800) {
          t.punch = '900%? YOU BOUGHT THE FRANCHISE.';
        }
      } else {
        Wallet.note(s, 'JUDGMENT: FREE.');
        t.punch = 'JUDGMENT: FREE. COFFEE: COLD.';
      }
    }
    if (fee) {
      Wallet.post(s, item, -fee);
    }
    if (ok) {
      actions.hit();
      if (perfect) {
        s.score += 150;
      }
      if (c.kind === 'rim') {
        reward(s, c.prize);
        t.punch = c.prize === 'GRAND PRIZE' ? 'GRAND PRIZE! ACTUAL SIZE.' : c.prize + '!';
      }
      if (c.kind === 'office') {
        Wallet.post(s, 'OFFICE DELIVERY', 300);
      }
      if (['office', 'balance'].includes(c.kind) && perfect) {
        t.punch = 'NOT A DROP!';
      }
      if (c.kind === 'mobile') {
        if (!t.waitFree) {
          Wallet.post(s, 'REPLACEMENT', -200);
        }
        t.punch = t.waitFree ? 'FREE ROAD TRIP.' : 'THE SECOND COFFEE IS HERE!';
      }
    } else {
      s.misses++;
      s.streak = 0;
      s.shake = 0.19;
      if (reason === 'disaster' && c.kind === 'machine') {
        t.punch = 'ESPRESSO EXPLOSION!';
      }
    }
    s.coffee = Math.min(100, Math.max(0, s.coffee + change));
    const signed = (n) => (n > 0 ? '+' : '') + n;
    const delta = s.wallet.cash - s.wallet.credit - cost;
    t.receipt =
      (delta > 0 ? '+' : '') +
      Wallet.money(delta) +
      ' / ' +
      signed(s.coffee - start) +
      ' CUP / +' +
      t.delay +
      ' MIN';
    t.points = s.score - points;
    Wallet.note(
      s,
      c.cue + ' ' + (perfect ? 'PERFECT' : ok ? 'CLEAR' : 'MISS') + ' / ' + t.punch,
      t.delay,
    );
    t.coffeeChange = signed(s.coffee - start);
    s.toast = { text: t.punch, positive: ok };
    s.toastTime = 0.8;
  }
  function finishVisit(s, bonus) {
    const t = s.task;
    t.points += bonus;
    Wallet.note(s, 'COFFEE ' + t.coffeeChange + ' / ' + s.coffee + '% / +' + t.points + ' PTS');
  }
  return { settle, finishVisit };
})();
