'use strict';

// Roadside bonus. A separate stream keeps the photos and later café visit intact.
const Police = (() => {
  const directions = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
  const bay = [39, 54];
  const deceleration = 12;
  const lines = PoliceDialogue;
  const itemsById = new Map(lines.items.map(item => [item.id, item]));

  function storyIndex(seed) {
    return Math.floor(Course.randomSource(seed ^ 0x474c4f56)() * lines.stories.length);
  }
  const pullSeconds = 0.55;

  function gloveBox(request, buried, random) {
    const junk = Course.shuffled(lines.items.filter(item => !request.includes(item)), random);
    const targets = Course.shuffled(request, random);
    // Equal depths hide which two stacks contain the targets.
    const depth = 1 + Math.max(...buried);
    const stacks = Array.from({ length: 3 }, (_, i) =>
      Array.from({ length: depth }, (_, j) => j === buried[i] ? targets[i] : junk.pop()));
    return Course.shuffled(stacks, random);
  }
  function start(state, actions) {
    const seed = state.playlist[state.stage].seed;
    const random = Course.randomSource(seed ^ 0x504f4c49);
    const [prop, opener] = Course.shuffled(lines.officers, random)[0];
    const story = storyIndex(seed);
    const { targets } = lines.stories[story];
    const request = targets.map(id => itemsById.get(id));
    const stacks = gloveBox(request, Difficulty.rules(state).camera.buried, random);
    const p = state.task.police = {
      prop, opener, story, request, stacks, cursor: 0, found: [],
      index: 0, next: 'start', smiles: 0,
      speed: 18, distance: 0, awards: [], points: 0,
    };
    enter(p, 'mirror', 3, actions);
  }

  function ask(state, actions) {
    const p = state.task.police;
    const card = lines.stories[p.story].questions[p.next];
    const pair = p.prop === 'form' ? [card.direct, card.backup] : [card[p.prop], card.direct];
    const choices = [...pair, ...card.wild].map(([text, reply, next], i) => ({
      text, reply, next, smiles: Math.max(0, 2 - i),
    }));
    // Key the shuffle to the turn, independent of timeouts and wrong picks.
    const seed = state.playlist[state.stage].seed ^ 0x54414c4b;
    const random = Course.randomSource(seed + Math.imul(p.index, 0x9e3779b1));
    p.question = { ask: card.ask, timeout: card.timeout, choices: Course.shuffled(choices, random) };
    enter(p, 'question', Difficulty.rules(state).camera.answer, actions);
  }

  function enter(p, phase, time, actions) {
    actions.reset();
    Object.assign(p, { phase, time, duration: time });
  }
  function projected(p) {
    return p.distance + p.speed ** 2 / (2 * deceleration);
  }
  function inside(distance) {
    return distance >= bay[0] - 1e-8 && distance <= bay[1] + 1e-8;
  }
  function award(state, success) {
    const p = state.task.police;
    const amount = success ? 150 : 0;
    p.awards.push(amount);
    state.score += amount;
    p.points += amount;
  }
  function finishSearch(state, actions) {
    const p = state.task.police;
    const ok = p.found.length === p.request.length;
    award(state, ok);
    p.reply = ok ? lines.stories[p.story].found : p.found.length ? lines.missingOne : lines.missingBoth;
    enter(p, 'searched', 2.3, actions);
  }
  function answer(state, choice, actions) {
    const p = state.task.police;
    p.reply = choice?.reply ?? lines.timeout;
    p.next = choice ? choice.next : p.question.timeout;
    p.gain = choice?.smiles || 0;
    p.smiles = Math.min(3, p.smiles + p.gain);
    enter(p, 'reaction', 2, actions);
  }
  function reach(p, direction) {
    for (let i = 0; i < p.stacks.length; i++) {
      p.cursor = (p.cursor + direction + p.stacks.length) % p.stacks.length;
      if (p.stacks[p.cursor].length) return;
    }
  }
  function rummage(state, key, actions) {
    const p = state.task.police;
    if (p.inHand) {
      const give = key === 'ArrowRight';
      if (!give && key !== 'ArrowLeft') return;
      const item = p.inHand;
      p.inHand = null;
      if (p.request.some(target => target.id === item.id)) {
        if (give) p.found.push(item.id);
        else p.stacks[p.cursor].unshift(item);
      } else if (give) p.joke = item.joke;
      if (p.found.length === p.request.length) finishSearch(state, actions);
      else if (!p.stacks[p.cursor].length) reach(p, 1);
      return;
    }
    // A release chooses a destination. A tap or Space leaves the item on the door.
    if (/^lift[0-2](Left|Right)?$/.test(key)) {
      const index = Number(key[4]);
      if (p.pull && (p.cursor !== index || !p.pull.key)) return;
      if (!p.stacks[index].length) return;
      p.cursor = index;
      p.pull = { progress: p.pull?.progress ?? 0, drop: key.slice(5) };
      p.joke = null;
      return;
    }
    if (p.pull) return;
    if (key === 'ArrowLeft' || key === 'ArrowRight') return reach(p, key === 'ArrowLeft' ? -1 : 1);
    if (/^grab[0-2]$/.test(key)) p.cursor = Number(key[4]);
    else if (key !== 'Space') return;
    if (!p.stacks[p.cursor].length) return;
    p.joke = null;
    p.pull = { progress: 0, key: key === 'Space' ? null : key };
  }
  function press(state, key, actions) {
    const p = state.task.police;
    const dir = directions.indexOf(key);
    if (p.phase === 'question' && dir >= 0) {
      answer(state, p.question.choices[dir], actions);
    } else if (p.phase === 'glove') rummage(state, key, actions);
  }
  function update(state, dt, actions) {
    const p = state.task.police;
    const step = Math.min(dt, p.time);
    p.time -= step;
    if (p.phase === 'glove' && p.pull) {
      if (p.pull.key && !actions.down(p.pull.key)) p.pull = null;
      else {
        p.pull.progress = Math.min(1, p.pull.progress + step / pullSeconds);
        if (!p.pull.key && p.pull.progress >= 1 - 1e-8) {
          const { drop } = p.pull;
          p.inHand = p.stacks[p.cursor].shift();
          actions.reset();
          p.pull = null;
          if (drop) rummage(state, 'Arrow' + drop, actions);
        }
      }
    }
    if (p.phase === 'brake') {
      const braking = actions.down('ArrowDown');
      const moving = braking ? Math.min(step, p.speed / deceleration) : step;
      const next = braking ? Math.max(0, p.speed - moving * deceleration) : p.speed;
      p.distance += (p.speed + next) * 0.5 * moving;
      p.speed = next;
      if (p.speed > 1e-8 && p.time > 1e-8) return false;
      const ok = p.speed <= 1e-8 && inside(p.distance);
      award(state, ok);
      p.reply = ok ? lines.parked : p.distance < bay[0] ? lines.early : lines.late;
      enter(p, 'parked', 2.3, actions);
      return false;
    }
    if (p.time > 1e-8) return false;
    switch (p.phase) {
      case 'mirror': enter(p, 'brake', 5, actions); break;
      case 'parked': enter(p, 'glove', 8, actions); break;
      case 'glove': finishSearch(state, actions); break;
      case 'searched': enter(p, 'intro', 3, actions); break;
      case 'intro': ask(state, actions); break;
      case 'question': answer(state, null, actions); break;
      case 'reaction':
        if (p.next) {
          p.index++;
          ask(state, actions);
        } else {
          award(state, p.smiles === 3);
          state.score += 50;
          p.points += 50;
          p.reply = lines.verdicts[p.awards.filter(Boolean).length];
          enter(p, 'verdict', 4, actions);
        }
        break;
      case 'verdict': return true;
    }
    return false;
  }
  return { storyIndex, start, update, press, projected, inside, directions, bay };
})();
