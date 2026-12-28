'use strict';

/**
 * One event object describes a minigame. Store per-run data on state.task.
 * @typedef {object} RoundEvent
 * @property {string} name
 * @property {number} duration Initial game seconds
 * @property {number} [goal] Required hits for the default outcome
 * @property {number} [total] Number of possible hits
 * @property {function(Object, Function):void} init Set up a fresh task using the supplied random source
 * @property {function(Object, Object):void} [beginPlay] Called once when instructions end
 * @property {function(Object, string, Object):void} [press] Handle a key, pad or gesture
 * @property {function(Object, number, Object):boolean} update Return true to finish
 * @property {boolean} [ownsClock] Manage remaining time and timeout inside update
 * @property {boolean} [ownsFuel] Handle fuel use directly instead of the usual stop charge
 * @property {function(Object):boolean} [countsForEta] Whether this step adds commute time
 * @property {function(Object):Object} [outcome] Supply result fields and optional receipt notes once
 * @property {function(Object):void} [draw] Paint the world using the supplied scene coordinates
 * @property {function(Object):Function} [createHud] Return a renderer accepting (viewport, cue)
 */
const Round = {
  // dt already includes the difficulty multiplier. Never scale it a second time.
  advance(state, dt, actions) {
    const { event } = state;
    if (event.countsForEta?.(state) !== false) state.elapsed += dt;
    if (!event.ownsClock) state.remaining = Math.max(0, state.remaining - dt);
    state.toastTime -= dt;
    state.shake = Math.max(0, state.shake - dt);
    return event.update(state, dt, actions) || (!event.ownsClock && state.remaining <= 0);
  },

  result(state) {
    const { event, hits } = state;
    const { notes = [], ...fields } = event.outcome?.(state) ?? {};
    for (const note of notes) Wallet.note(state, note);
    const passed = fields.passed ?? hits >= event.goal;
    const points = passed ? 250 + Math.round(state.remaining * 10) : 0;
    return { name: event.name, total: event.total, ...fields, hits, passed, points };
  },
};
