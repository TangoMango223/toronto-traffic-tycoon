'use strict';

// Short timed decisions after the finish line. No input always advances the run.
const PitStop = (() => {
  const left = 'ArrowLeft',
    right = 'ArrowRight',
    space = 'Space';
  function show(t, kind, time) {
    t.stop = { kind, time, duration: time, count: 0 };
  }
  function start(s) {
    const t = s.task;
    t.passed = t.hearts > 0 && s.distance >= t.length;
    const w = s.wallet;
    w.repairs = (w.repairs || 0) + t.repairs;
    w.impacts = (w.impacts || 0) + 3 - t.hearts;
    if (t.drive.number === t.drive.count) {
      t.repairs = w.repairs;
      t.claimImpacts = w.impacts;
    }
    s.braking = true;

    show(t, 'coast', 1.1);
  }
  function next(s) {
    if (s.wallet.solo || s.task.drive.number > 1) {
      return show(s.task, 'done', 0);
    }
    show(s.task, 'gas', 4);
  }
  function claim(s, insured) {
    const t = s.task,
      w = s.wallet;
    if (insured) {
      const terms = Wallet.claimTerms(s, true);
      const reversal = w.credit - terms.credit;
      w.credit = terms.credit;
      if (reversal) {
        Wallet.note(s, 'INSURANCE PAID CARD ' + Wallet.money(reversal));
      }
      Wallet.post(s, 'REPAIRS COVERED', terms.cash - w.cash);
      w.renewal = terms.renewal;
      Wallet.note(s, 'NEXT RANDOM DAY PREMIUM ' + Wallet.money(terms.premium));
    } else {
      Wallet.note(s, 'NO CLAIM. DEDUCTIBLE WINS.');
    }
    next(s);
  }
  function fuel(s, key) {
    const t = s.task,
      w = s.wallet;
    if (key === space) {
      Wallet.note(s, 'SKIPPED GAS. THOUGHTS AND PRAYERS.');
      if (w.hike) {
        Wallet.note(s, 'MIDNIGHT HIKE. REGULAR +15C/L.');
      }
      Wallet.burn(s, 10);
      show(t, 'done', 0);
      return;
    }
    const cheap = key === left;
    const costco = cheap && w.owned.includes('costco');
    const price = prices(w)[cheap ? 0 : 1];
    if (price.cost > w.cash) {
      return;
    }
    Wallet.post(
      s,
      costco ? 'COSTCO ' + w.city : cheap ? 'REGULAR / 12 L' : 'EXPRESS / 12 L',
      -price.cost,
    );
    if (cheap) {
      s.minutes += price.delay;
      Wallet.note(
        s,
        'SAVED ' +
          Wallet.money(prices(w)[1].cost - price.cost) +
          '. SPENT ' +
          price.delay +
          ' MIN.',
      );
    }
    if (w.hike) {
      Wallet.note(s, 'BEAT THE HIKE. SMUG.');
    }
    w.range += 100;
    if (costco) {
      Wallet.note(s, 'DRIVER WENT FOR A HOT DOG.');
    }
    show(t, costco ? 'hose' : w.pump, 3);
  }
  function prices(w) {
    const member = w.owned.includes('costco');
    return [w.price - (member ? 80 : 0), w.price + 150].map((price, i) => ({
      rate: (price / 10).toFixed(1),
      cost: Math.round(price * 1.2),
      delay: i ? 0 : member ? 34 : 22,
    }));
  }
  // Both the display and the stop input use the same forgiving $20 window.
  function pumpCents(time) {
    return Math.abs(time - 1) <= 0.16 ? 2000 : Math.round((3 - time) * 1000);
  }
  function pumped(s, ok) {
    const t = s.task;
    if (ok) {
      s.score += 150;
      Wallet.note(s, 'PUMP HERO +150 PTS');
    } else if (t.stop.kind === 'wash') {
      Wallet.post(s, 'ACCIDENTAL CAR WASH', -900);
    } else if (t.stop.kind === 'grade') {
      Wallet.post(s, 'PREMIUM FOR A HATCHBACK', -450);
    } else {
      Wallet.note(s, 'PUMP ATTENDANT TO THE RESCUE', 5);
    }
    show(t, 'verdict', 0.85);
    t.stop.ok = ok;
  }
  function press(s, key) {
    const p = s.task.stop;
    if (![left, right, space].includes(key)) {
      return;
    }
    switch (p.kind) {
      case 'claim':
        if (key !== space) {
          claim(s, key === right);
        }
        break;
      case 'gas':
        if (key === space && !p.confirmSkip) {
          p.confirmSkip = true;
        } else {
          fuel(s, key);
        }
        // A stray skip or an unaffordable choice buys time once. Idle runs stay short.
        if (s.task.stop === p && !p.extended) {
          p.extended = true;
          p.duration += 3;
          p.time += 3;
        }
        break;
      case 'grade':
        if (key !== space) {
          pumped(s, key === left);
        }
        break;
      case 'stop':
        if (key === space) {
          pumped(s, pumpCents(p.time) === 2000);
        }
        break;
      case 'wash':
        if (key === space && ++p.count === 3) {
          pumped(s, true);
        }
        break;
      case 'hose':
      case 'wipe':
        if (key === (p.count % 2 ? right : left) && ++p.count === 4) {
          pumped(s, true);
        }
        break;
    }
  }
  function update(s, dt) {
    const t = s.task,
      p = t.stop;
    p.time -= dt;
    if (p.time > 0) {
      return false;
    }
    switch (p.kind) {
      case 'coast':
        if (t.repairs && t.drive.number === t.drive.count && !s.wallet.solo) {
          show(t, 'claim', 3.5);
        } else {
          next(s);
        }
        break;
      case 'claim':
        claim(s, false);
        break;
      case 'gas':
        fuel(s, space);
        break;
      case 'verdict':
      case 'done':
        return true;
      default:
        pumped(s, false);
    }
    return t.stop.kind === 'done';
  }
  return { start, prices, press, update, pumpCents };
})();
