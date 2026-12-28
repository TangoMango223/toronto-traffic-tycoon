'use strict';

const CoffeeShop = (() => {
  const space = 'Space',
    left = 'ArrowLeft',
    right = 'ArrowRight',
    down = 'ArrowDown';
  const settle = (...args) => CoffeeTill.settle(...args);
  const clamp = (n, limit = 1) => Math.min(limit, Math.max(-limit, n));
  function init(s, random) {
    const card = CoffeeDeck.deal(s, random);
    s.remaining = card.seconds;
    s.task.preview = s.phaseTime;
    Object.assign(s.task, {
      card,
      age: 0,
      watch: card.observe || 0,
      wait: 0,
      outcome: null,
      count: 0,
      tray: 0,
      caught: 0,
      centered: true,
      tilt: 0,
      outside: 0,
      lane: 1,
      moves: 0,
      strip: 0,
      coins: [],
      held: 0,
      pressure: 0,
      fill: 0,
      mistakes: 0,
      poor: s.wallet?.cash < 400,
      holding: false,
      travel: 0,
    });
  }
  function progress(t) {
    return Math.min(1, t.age / t.card.seconds);
  }
  // All timing art and collision checks read the same coordinates.
  function marker(t) {
    const c = t.card,
      p = progress(t);
    switch (c.kind) {
      case 'brake':
        return p + c.slide;
      case 'tip':
        return Math.max(0, (p - 0.16) / 0.84);
      case 'pass':
        return t.held / (c.variant === 'night' ? 2.75 : 2.04);
      case 'wallet':
        return t.held / 2.1;
      case 'sugar':
        return t.held / 2.35;
      default:
        return p;
    }
  }
  function target(t) {
    return t.card.target - (t.card.variant === 'summer' ? progress(t) * 0.2 : 0);
  }
  function timed(s, actions) {
    const t = s.task,
      c = t.card;
    const distance = Math.abs(marker(t) - target(t));
    if (c.kind === 'tip') {
      t.tip = Math.round(marker(t) * c.max);
    }
    settle(s, actions, distance <= c.radius, distance <= c.radius / 3);
  }
  function pick(s, actions, ok) {
    const t = s.task;
    settle(s, actions, ok, ok && !t.mistakes && progress(t) <= 0.75);
  }
  function press(s, key, actions) {
    const t = s.task,
      c = t.card;
    if (t.outcome !== null || !c.controls.some(([k]) => key === k)) {
      return;
    }
    if (t.watch > 0) {
      if (c.kind === 'donut') {
        pick(s, actions, false);
      }
      return;
    }
    const index = CoffeeDeck.directions.indexOf(key);
    const fast = () => pick(s, actions, true);
    switch (c.kind) {
      case 'order':
      case 'upsell':
        if (key !== c.keys[t.count]) {
          pick(s, actions, false);
        } else if (++t.count === c.keys.length) {
          fast();
        } else if (t.count === 2) {
          t.managerTime = t.age;
        }
        break;
      case 'tip':
        if (c.custom) {
          timed(s, actions);
        } else {
          t.tip = c.tips[index] * 2;
          pick(s, actions, key === c.answer);
        }
        break;
      case 'donut':
      case 'heist':
      case 'swap':
      case 'match':
        t.chosen = index;
        pick(s, actions, key === c.answer);
        break;
      case 'coins':
        if (t.coins.includes(index)) {
          t.mistakes++;
          return;
        }
        t.coins.push(index);
        if (t.coins.length === 2) {
          pick(s, actions, c.coins[index] + c.coins[t.coins[0]] === c.total);
        }
        break;
      case 'pay':
        if (++t.count === 5) {
          fast();
        }
        break;
      case 'stir':
        if (t.last === key) {
          t.mistakes++;
          return;
        }
        t.last = key;
        if (++t.count === 6) {
          fast();
        }
        break;
      case 'brake':
      case 'lid':
      case 'rim':
      case 'goose':
        timed(s, actions);
        break;
      case 'sugar':
      case 'wallet':
      case 'pass':
      case 'brace':
        t.holding = true;
        t.resumeGrip = false;
        break;
      case 'dodge': {
        const lane = clamp(t.lane + (key === left ? -1 : 1) - 1) + 1;
        if (lane !== t.lane) {
          t.moves++;
        }
        t.lane = lane;
        break;
      }
      case 'mobile':
        if (key === left && s.wallet.cash < 400) {
          return;
        }
        t.waitFree = key === right;
        settle(s, actions, true, false);
        break;
    }
  }
  function reverseSignal(t) {
    const gap = t.card.stopAt - progress(t);
    if (gap > 0 && gap * t.card.seconds <= 0.45) {
      return 'BRAKE!';
    }
    if (gap <= 0 && gap > -0.14) {
      return 'STOP!';
    }
    return 'BACK!';
  }
  function balance(t, axis, dt, p) {
    const c = t.card;
    const bump = c.kind === 'office' && p > 0.4 && p < 0.62 ? 1.15 : 0;
    const pull =
      c.wind *
      ((p < 0.27 || (p > 0.56 && p < 0.78) ? 1.22 : -1.18) +
        (c.variant === 'holidays' ? 0.3 : 0) +
        bump);
    t.tilt = clamp(t.tilt + (pull + axis * 2.75) * dt);
    if (Math.abs(t.tilt) > 0.36) {
      t.outside += dt;
    }
  }
  function update(s, dt, actions) {
    const t = s.task,
      c = t.card;
    if (t.outcome !== null) {
      t.wait = Math.max(0, t.wait - dt);
      return t.wait <= 1e-8;
    }
    if (t.watch > 0) {
      t.watch = Math.max(0, t.watch - dt);
      if (!t.watch) {
        actions.reset();
      }
      return false;
    }
    if (t.resumeGrip && t.grace > 0) {
      t.grace -= dt;
      return false;
    }
    dt = Math.min(dt, s.remaining);
    t.age = Math.min(c.seconds, t.age + dt);
    s.remaining = Math.max(0, c.seconds - t.age);
    const p = progress(t),
      end = s.remaining <= 1e-8;
    const held = actions.down(space);
    const axis = Number(actions.down(right)) - Number(actions.down(left));
    const miss = () => settle(s, actions, false, false);
    switch (c.kind) {
      case 'catch':
        t.tray = clamp(t.tray + dt * (axis * 1.72 + c.drift), 0.84);
        if ((!t.caught && p >= 0.46) || end) {
          const err = Math.abs(t.tray - c.landings[t.caught]);
          if (err > c.half) {
            miss();
            break;
          }
          t.centered &&= err <= c.half / 3;
          if (++t.caught === 2) {
            settle(s, actions, true, t.centered);
          }
        }
        break;
      case 'balance':
      case 'office':
        balance(t, axis, dt, p);
        if (end) {
          settle(s, actions, t.outside <= c.seconds * 0.2, t.outside === 0);
        }
        break;
      case 'dodge':
        if (p >= (t.strip + 1) / c.gaps.length - 1e-8) {
          if (t.lane !== c.gaps[t.strip]) {
            miss();
          } else {
            if (t.moves > 1) {
              t.mistakes++;
            }
            t.moves = 0;
            t.strip++;
            if (t.strip === c.gaps.length) {
              settle(s, actions, true, !t.mistakes);
            }
          }
        }
        break;
      case 'reverse':
        if (actions.down(down)) {
          if (reverseSignal(t) === 'STOP!') {
            miss();
            break;
          }
          t.travel = Math.min(c.distance, t.travel + dt * 7.5);
        }
        if (p > c.stopAt + 0.14 && t.travel >= c.distance) {
          settle(s, actions, true, p < 0.9);
        }
        break;
      case 'machine':
        t.pressure = Math.max(0, t.pressure + dt * (held ? 0.74 : -1.22));
        if (held) {
          t.fill += dt * 0.46;
        }
        if (t.pressure >= 0.78) {
          t.mistakes++;
        }
        if (t.pressure >= 1) {
          settle(s, actions, false, false, 'disaster');
        } else if (t.fill >= 1) {
          settle(s, actions, true, !t.mistakes);
        }
        break;
      case 'brace':
        if (p >= 0.43) {
          if (!held || !t.holding) {
            miss();
          } else if (p >= 0.72) {
            settle(s, actions, true, t.grab >= 0.43 / 3 && t.grab <= (0.43 * 2) / 3);
          }
        } else if (held && t.holding && t.grab === undefined) {
          t.grab = p;
        } else if (!held && t.holding) {
          miss();
        }
        break;
      case 'wallet':
      case 'pass':
      case 'sugar':
        if (t.holding) {
          if (!held) {
            timed(s, actions);
          } else {
            t.held += dt;
            if (marker(t) > target(t) + c.radius) {
              miss();
            }
          }
        }
        break;
    }
    if (end && t.outcome === null) {
      if (c.kind === 'mobile') {
        t.waitFree = true;
        settle(s, actions, true, false);
      } else if (c.kind === 'tip') {
        settle(s, actions, false, false, 'cold');
      } else {
        miss();
      }
    }
    return false;
  }
  const grips = new Set(['sugar', 'wallet', 'pass', 'brace']);
  const continuous = new Set(['machine', 'reverse']);
  function canHoldEarly(kind) {
    return grips.has(kind) || continuous.has(kind);
  }
  function beginPlay(s, actions) {
    // Preserve a live grip, including pointer capture. Never turn a preview tap into a press.
    const { kind } = s.task.card;
    if (grips.has(kind) && actions.down(space)) {
      press(s, space, actions);
    } else if (!continuous.has(kind)) {
      actions.reset();
    }
  }
  function suspend(t) {
    // A focus change is never a release. Require a fresh grip to continue.
    if (t.outcome === null && t.holding) {
      t.holding = false;
      t.resumeGrip = true;
      t.grace = 0.7;
    }
  }
  function draw(view) {
    drawCoffeeWindow(view);
  }
  return {
    name: 'COFFEE RUN',
    ownsClock: true,
    command: 'DOUBLE DOUBLE!',
    duration: 4.5,
    goal: 1,
    total: 1,
    init,
    beginPlay,
    canHoldEarly,
    press,
    update,
    draw,
    marker,
    reverseSignal,
    target,
    progress,
    suspend,
  };
})();
