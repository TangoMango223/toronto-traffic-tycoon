'use strict';

// Roadside bonus. A separate stream keeps the photos and later café visit intact.
const Police = (() => {
  const directions = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
  const bay = [39, 54];
  const deceleration = 12;
  const officers = [
    ['book', 'Got fired from a calendar factory. Took a day off.'],
    ['coffee', 'This is my first coffee. In this hand.'],
    ['form', 'I have one line left on this form.'],
    ['map', 'I left at seven. Yesterday.'],
    ['receipt', 'I went in for milk. I own a kayak now.'],
  ];
  const junk = [
    ['Costco card', 'Expired! You will need to renew that. Eventually.'],
    ['2019 receipt', 'A medium was HOW much?'],
    ['Tire money', 'I am six dollars away from a canoe.'],
    ['One mitten', 'Oh good. I have the other one.'],
    ['Ketchup', 'Keep it. You never know.'],
  ];
  const verdicts = [
    "We'll call that a practice stop. Want a mint?",
    'You know what? We both learned something.',
    'Two out of three. Better than my turn signals.',
    'Perfect. Can you parallel park my cruiser?',
  ];

  // Each card has a direct answer, a backup for the professional, four
  // personality favourites and two wild cards. Keep the reply with its joke.
  const cards = [
    {
      ask: 'Where are you headed?',
      direct: ["Work. I'm late.", "I'll keep it short."],
      backup: ['Back to the office.', 'Have a good shift.'],
      book: ['To a fork in the road.', 'Bring a spoon.'],
      coffee: ['Drive-thru. Want one?', 'Double double. Strictly hypothetical.'],
      map: ['Home, via six detours.', 'Ah, the scenic route.'],
      receipt: ['Costco. Samples at ten.', 'Which location?'],
      wild: [['Wherever the GPS finds parking.', "So we'll be here a while."],
        ['Following a really nice bus.', 'Was it the one that says SORRY?']],
    },
    {
      ask: 'Any reason for the rush?',
      direct: ['Running late. Sorry.', 'It happens. Take your time.'],
      backup: ['Early meeting.', 'Thanks for letting me know.'],
      book: ['My watch is fast.', 'Time flies. You should drive.'],
      coffee: ['My iced capp is melting.', "Understandable. Mine's soup."],
      map: ['My parking expires in 43s.', 'Oh. We both need to wrap this up.'],
      receipt: ['Last rotisserie chicken.', 'Save me a drumstick.'],
      wild: [['A goose looked at me.', 'That guy again?'],
        ['The radio played my song.', 'Try a ballad next time.']],
    },
    {
      ask: 'Know why I pulled you over?',
      direct: ['Could you tell me?', 'Of course. Thanks for asking.'],
      backup: ['Was it my driving?', 'I appreciate you checking.'],
      book: ['For a brake?', 'Good one. Give me five minutes.'],
      coffee: ['Coffee on my roof?', 'I was hoping you had a spare.'],
      map: ['You need a way off the DVP?', 'We all do.'],
      receipt: ['You saw my bulk muffins?', 'Those come in pairs. Just saying.'],
      wild: [['My car needs a hug?', 'It does look a little tired.'],
        ['You liked my bumper sticker?', 'HONK IF YOU LIKE SOUP? I did.']],
    },
    {
      ask: 'Do you know where you are?',
      direct: ['On the shoulder.', 'Precisely. Thank you.'],
      backup: ['Just past the last sign.', 'Good eye.'],
      book: ['In a roundabout way.', 'We keep going in circles.'],
      coffee: ['Two cups east of home.', 'I use that scale too.'],
      map: ['Following my GPS emotionally.', 'Yeah. It got me yesterday too.'],
      receipt: ['Aisle 401?', 'Tires are at the back.'],
      wild: [['Somewhere near a condo.', 'That narrows it down to everywhere.'],
        ['Inside a little red car.', 'Technically correct.']],
    },
    {
      ask: "What's rattling back there?",
      direct: ['My keys.', 'Mystery solved.'],
      backup: ['A loose water bottle.', 'Thanks for checking.'],
      book: ['A spare tire. It is tired.', 'Give it a rest.'],
      coffee: ['My travel mug collection.', 'Can I borrow the big one?'],
      map: ['An emergency bag of bags.', 'Good. You are prepared.'],
      receipt: ['A family pack of pickles.', 'How big is your family?'],
      wild: [['A raccoon on maracas.', 'Tell him I liked the solo.'],
        ['My last two brain cells.', 'Long week, huh?']],
    },
  ];

  function start(state, actions) {
    const random = Course.randomSource(state.playlist[state.stage].seed ^ 0x504f4c49);
    function shuffled(items) {
      const copy = items.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
    const [prop, opener] = shuffled(officers)[0];
    const items = shuffled([['Licence'], ['Insurance'], ...shuffled(junk).slice(0, 4)]);
    const questions = shuffled(cards).slice(0, 3).map(card => {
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
    const ok = p.found.length === 2;
    award(state, ok);
    p.reply = ok ? 'Both documents! More organized than my desk.' : 'Found them. Under the other glove.';
    enter(p, 'documents', 2.3, actions);
  }
  function answer(state, choice, actions) {
    const p = state.task.police;
    p.reply = choice?.reply || "Take your time. I'll do the talking.";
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
      const [, joke] = p.items[p.cursor];
      p.joke = joke;
      if (!joke) p.found.push(p.cursor);
      if (p.found.length === 2) documents(state, actions);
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
      p.reply = ok ? 'Right on the stripes. Beautiful.' : p.distance < bay[0]
        ? 'A little closer, please. I left my hiking boots at home.' : 'Perfect. For the next spot.';
      enter(p, 'parked', 2.3, actions);
      return false;
    }
    if (p.time > 1e-8) return false;
    switch (p.phase) {
      case 'mirror': enter(p, 'brake', 5, actions); break;
      case 'parked': enter(p, 'glove', 8, actions); break;
      case 'glove': documents(state, actions); break;
      case 'documents': enter(p, 'intro', 3, actions); break;
      case 'intro': enter(p, 'question', 5, actions); break;
      case 'question': answer(state, null, actions); break;
      case 'reaction':
        if (p.index + 1 < p.questions.length) {
          p.index++;
          enter(p, 'question', 5, actions);
        } else {
          award(state, p.smiles === 3);
          state.score += 50;
          p.points += 50;
          p.reply = verdicts[p.awards.filter(Boolean).length];
          enter(p, 'verdict', 4, actions);
        }
        break;
      case 'verdict': return true;
    }
    return false;
  }
  return { start, update, press, projected, inside, directions, bay };
})();
