'use strict';

const Wallet = (() => {
  const key = 'toronto-traffic-tycoon-wallet-v1';
  const tiers = [
    ['BROKE', 4000],
    ['EMPLOYED', 12000],
    ['BAY STREET', 40000],
  ];
  const shop = {
    transponder: [3500, '407 transponder', 'Half-price tolls.'],
    costco: [6000, 'Costco membership', 'Cheapest gas, longest line.'],
    presto: [2000, 'Presto autoload', 'Skip the GO transfer delay.'],
    hybrid: [15000, 'Used hybrid', '+10 km per tank.'],
  };
  const profile = { bank: 0, premium: 0, owned: [] };
  // Recheck before mutations. A background tab can miss or delay storage events.
  function refresh() {
    if (profile.sessionOnly) return profile;
    let raw;
    try {
      raw = window.localStorage.getItem(key) ?? window.localStorage.getItem('traffic-hell-wallet-v1');
    } catch {
      profile.sessionOnly = true;
      return profile;
    }
    let saved;
    try {
      saved = JSON.parse(raw);
    } catch {
      // An unreadable save should not prevent the next valid save.
    }
    if (saved && Number.isSafeInteger(saved.bank) && saved.bank >= 0 &&
        Number.isSafeInteger(saved.premium) && saved.premium >= 0 && Array.isArray(saved.owned)) {
      const { bank, premium, owned } = saved;
      Object.assign(profile, { bank, premium, owned });
    } else {
      Object.assign(profile, { bank: 0, premium: 0, owned: [] });
    }
    return profile;
  }
  function save() {
    if (profile.sessionOnly) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(profile));
    } catch {
      profile.sessionOnly = true;
    }
  }
  function buy(id) {
    refresh();
    if (!Object.hasOwn(shop, id) || profile.bank < shop[id][0] || profile.owned.includes(id)) {
      return;
    }
    profile.bank -= shop[id][0];
    profile.owned.push(id);
    save();
  }
  function money(cents) {
    return (cents < 0 ? '-' : '') + '$' + (Math.abs(cents) / 100).toFixed(2);
  }
  function note(s, text, minutes = 0) {
    s.minutes += minutes;
    s.wallet.lines.push(text + (minutes ? '  ' + (minutes > 0 ? '+' : '') + minutes + ' MIN' : ''));
  }
  function post(s, text, cents) {
    const w = s.wallet;
    w.cash += cents;
    if (cents < 0) {
      s.cost = Math.round(s.cost * 100 - cents) / 100;
    }
    note(s, text + '  ' + (cents > 0 ? '+' : '') + money(cents));
    if (w.cash < 0) {
      w.credit -= w.cash;
      note(s, 'ON CREDIT  ' + money(-w.cash));
      w.cash = 0;
    }
  }
  function open(s) {
    refresh();
    const random = Course.randomSource(Math.imul(s.seed ^ 0x38a97f, 0x9e3779b1));
    const pick = (arr) => arr[Math.floor(random() * arr.length)];
    const daily = s.seed < 500000,
      // A temporary wallet also skips insurance, fuel stops and garage deposits.
      solo = s.playlist.length === 1 || !!s.focusDaily;
    const owned = daily || s.previousDrives ? [] : profile.owned.slice();
    const [tier, start] = pick(tiers);
    const code = daily ? s.seed : Course.dailyCode();
    const day = code % 100;
    const date = new Date(
      Date.UTC(2000 + Math.floor(code / 10000), (Math.floor(code / 100) % 100) - 1, day),
    );
    const toll = pick([3900, 7900, 9900, 17900, 21900]) / (owned.includes('transponder') ? 2 : 1);
    const price = pick([1369, 1419, 1489]);
    s.wallet = {
      tier,
      start,
      cash: start,
      credit: 0,
      lines: [],
      owned,
      toll,
      price,
      solo,
      daily,
      friday: date.getUTCDay() === 5,
      rent: day === 1,
      parking: pick([500, 700, 2400]),
      hike: random() < 0.5,
      range: pick([30, 34, 38, 44]) + (owned.includes('hybrid') ? 10 : 0),
      best: 0,
      renewal: 0,
      highwayCredit: 0,
      city: pick(['VAUGHAN', 'MARKHAM']),
      pump: pick(['stop', 'wash', 'grade', 'wipe']),
      dry: false,
    };
    note(s, tier + ' OPENING BALANCE  ' + money(start));
    if (!daily && !solo && profile.premium) {
      post(s, 'INSURANCE RENEWAL', -profile.premium);
    }
  }
  function burn(s, km) {
    const w = s.wallet;
    if (w.solo || w.dry) {
      return;
    }
    w.range = Math.max(0, w.range - km);
    if (w.range < 1e-6) {
      w.range = 0;
      w.dry = true;
      note(s, 'CAA ON HOLD. PUSH THE CAR.', 25);
    }
  }
  function miracle(s) {
    const w = s.wallet;
    if (w.tollPaid !== undefined) {
      const refund = Math.min(2500, w.tollPaid);
      post(s, 'HIGHWAY MIRACLE / 407 REFUND', refund);
      w.highwayCredit = 2500 - refund;
    } else {
      w.highwayCredit = 2500;
      w.toll = Math.max(0, w.toll - w.highwayCredit);
      note(s, 'HIGHWAY MIRACLE / $25.00 CREDIT');
    }
  }
  function payToll(s) {
    const w = s.wallet;
    if (w.tollPaid !== undefined) return;
    w.tollPaid = w.toll;
    if (w.highwayCredit) {
      note(s, 'HIGHWAY MIRACLE APPLIED ' + money(w.highwayCredit));
      w.highwayCredit = 0;
    }
    post(s, '407 ETR', -w.toll);
  }
  function nextPremium(w, renewal) {
    return Math.min(3000, Math.round(profile.premium * (w.daily ? 1 : 0.75)) + renewal);
  }
  // Repairs have already been charged. Insurance pays existing credit before refunding cash.
  function claimTerms({ wallet: w, task: t }, insured) {
    const covered = insured ? t.repairs : 0;
    const reversal = Math.min(covered, w.credit);
    const renewal = insured ? (t.claimImpacts ?? (3 - t.hearts)) * 600 : 0;
    return {
      cash: w.cash + covered - reversal,
      credit: w.credit - reversal,
      renewal,
      premium: nextPremium(w, renewal),
    };
  }
  function close(s, eta) {
    if (s.wallet.highwayCredit) {
      note(s, '407 CREDIT EXPIRED ' + money(s.wallet.highwayCredit));
    }
    const w = s.wallet;
    if (!w.solo) {
      if (w.rent) {
        post(s, 'RENT DAY. NICE CLOSET.', -12500);
      }
      const pay = (w.friday ? 9600 : 4800) + (eta <= 45 ? 1500 : 0) + Math.min(12, w.best) * 200;
      post(s, (w.friday ? 'FRIDAY DOUBLE PAY' : 'DAY PAY') + ' / BEST STREAK ' + w.best, pay);
      if (eta <= 45) {
        note(s, 'INCLUDES $15 ON TIME');
      }
    }
    if (w.credit) {
      const interest = Math.ceil(w.credit * 0.05);
      w.credit += interest;
      note(s, 'CARD INTEREST  +' + money(interest) + ' OWED');
      const minimum = Math.min(w.cash, Math.ceil(w.credit * 0.15));
      w.credit -= minimum;
      post(s, 'MINIMUM PAYMENT', -minimum);
    }
    w.net = w.cash - w.credit;
    note(s, 'ENDING CASH  ' + money(w.cash) + ' / DEBT ' + money(w.credit));
    note(s, 'NET CHANGE  ' + money(w.net - w.start) + ' / ' + (eta - 25) + ' MIN');
    if (!w.solo) {
      const deposit = Math.max(0, w.net - w.start);
      refresh();
      profile.bank += deposit;
      profile.premium = nextPremium(w, w.renewal);
      note(s, 'GARAGE SAVINGS  +' + money(deposit));
      save();
      if (profile.sessionOnly) note(s, 'GARAGE CHANGES LOST ON RELOAD');
      s.score = Math.max(0, s.score + Math.round(w.net / 50));
    }
  }
  refresh();
  return { open, miracle, payToll, post, note, burn, claimTerms, close, money, shop, buy, key, refresh, profile };
})();
