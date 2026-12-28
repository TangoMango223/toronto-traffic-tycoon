'use strict';

// Roadside bonus. A separate stream keeps the photos and later café visit intact.
const Police = (() => {
  const directions = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
  const bay = [39, 54];
  const deceleration = 12;
  const lines = PoliceDialogue;
  const documentIds = new Set(lines.documents.map(item => item.id));

  function start(state, actions) {
    const random = Course.randomSource(state.playlist[state.stage].seed ^ 0x504f4c49);
    const shuffled = items => Course.shuffled(items, random);
    const [prop, opener] = shuffled(lines.officers)[0];
    const decoys = shuffled(lines.distractions).slice(0, 4);
    const items = shuffled([...lines.documents, ...decoys]);
    const questions = shuffled(lines.cards).slice(0, 3).map(card => {
      const pair = prop === 'form' ? [card.direct, card.backup] : [card[prop], card.direct];
      const choices = [...pair, ...card.wild].map(([text, reply], i) => ({
        text, reply, smiles: Math.max(0, 2 - i),
      }));
      return { ask: card.ask, choices: shuffled(choices) };
    });
    const p = state.task.police = {
      prop, opener, items, questions, index: 0, smiles: 0, cursor: 0, found: [],
      speed: 18, distance: 0, awards: [], points: 0,
    };
    enter(p, 'mirror', 3, actions);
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
  function documents(state, actions) {
    const p = state.task.police;
    const ok = p.found.length === documentIds.size;
    award(state, ok);
    p.reply = ok ? lines.found : lines.missed;
    enter(p, 'documents', 2.3, actions);
  }
  function answer(state, choice, actions) {
    const p = state.task.police;
    p.reply = choice?.reply ?? lines.timeout;
    p.gain = choice?.smiles || 0;
    p.smiles = Math.min(3, p.smiles + p.gain);
    enter(p, 'reaction', 2, actions);
  }
  function press(state, key, actions) {
    const p = state.task.police;
    const dir = directions.indexOf(key);
    if (p.phase === 'question' && dir >= 0) {
      answer(state, p.questions[p.index].choices[dir], actions);
    } else if (p.phase === 'glove') {
      if (dir >= 0) {
        const col = p.cursor % 3;
        p.cursor = dir % 2 ? p.cursor - col + (col + (dir === 1 ? 1 : 2)) % 3 : (p.cursor + 3) % 6;
        return;
      }
      if (/^item[0-5]$/.test(key)) p.cursor = Number(key[4]);
      else if (key !== 'Space') return;
      if (p.found.includes(p.cursor)) return;
      const item = p.items[p.cursor];
      p.joke = item.joke;
      if (documentIds.has(item.id)) p.found.push(p.cursor);
      if (p.found.length === documentIds.size) documents(state, actions);
    }
  }
  function update(state, dt, actions) {
    const p = state.task.police;
    const step = Math.min(dt, p.time);
    p.time -= step;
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
      case 'glove': documents(state, actions); break;
      case 'documents': enter(p, 'intro', 3, actions); break;
      case 'intro': enter(p, 'question', Difficulty.rules(state).camera.answer, actions); break;
      case 'question': answer(state, null, actions); break;
      case 'reaction':
        if (p.index + 1 < p.questions.length) {
          p.index++;
          enter(p, 'question', Difficulty.rules(state).camera.answer, actions);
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
  return { start, update, press, projected, inside, directions, bay };
})();
