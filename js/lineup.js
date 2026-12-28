'use strict';

// Build once, before binding any listeners. Reject ambiguous routes at startup.
function createLineup(cards) {
  const ids = new Set(), slots = new Set();
  const byCode = new Map(), byKey = new Map(), byEvent = new Map();
  for (const card of cards) {
    const { id, event, code, daily, key, alternate } = card;
    if (!id || !event || ids.has(id) || byEvent.has(event)) throw Error('Duplicate or missing game ID or event');
    if (!Number.isInteger(daily) || daily < 1 || slots.has(daily)) throw Error('Invalid Daily slot');
    if (!/^[1-9]\d{5}$/.test(code) || byCode.has(String(code))) throw Error('Invalid or duplicate code');
    if (!/^[1-9]$/.test(key)) throw Error('Invalid shortcut');
    for (const shortcut of ['Digit' + key, alternate].filter(Boolean)) {
      if (byKey.has(shortcut)) throw Error('Duplicate shortcut ' + shortcut);
      byKey.set(shortcut, card);
    }
    ids.add(id);
    slots.add(daily);
    byCode.set(String(code), card);
    byEvent.set(event, card);
  }
  const daily = [...cards].sort((a, b) => a.daily - b.daily).map(card => card.event);
  return { cards, daily, byCode, byKey, byEvent };
}

const FocusLineup = createLineup(GameCards);
