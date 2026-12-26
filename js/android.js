'use strict';

// A modal also blocks the title shortcuts and any open settings or code form.
function bindAndroidScreen(game) {
  document.body.classList.add('android');
  const prompt = document.getElementById('rotate');
  prompt.oncancel = e => e.preventDefault();
  function pause() {
    if (game.state.mode === 'play') game.pause();
  }
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) pause();
  });
  addEventListener('pagehide', pause);
  function update() {
    if (innerWidth <= innerHeight) {
      pause();
      if (!prompt.open) prompt.showModal();
    } else if (prompt.open) prompt.close();
    return prompt.open;
  }
  return { update, get blocked() { return prompt.open; } };
}

const toggleGameFullscreen = async android => {
  // Either request can be declined. Landscape browser play stays available.
  try {
    if (document.fullscreenElement) return await document.exitFullscreen();
    await document.documentElement.requestFullscreen();
    if (android && document.fullscreenElement) await screen.orientation?.lock?.('landscape');
  } catch {
    // No retry without a fresh tap.
  }
};

// One scene finger and independent pedal/action fingers. Pointer capture keeps
// a swipe from activating a button if the finger crosses it before lifting.
function bindSwipes(surface, game, pads, enabled) {
  const { state } = game;
  let finger;
  function clear() {
    if (!finger) return;
    const { id } = finger;
    finger = null;
    pads.delete(id);
    if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
  }
  surface.addEventListener('pointerdown', e => {
    if (!enabled() || finger || state.mode !== 'play' || state.phase !== 'active' ||
        (state.event !== Drive && state.event !== CoffeeRush)) return;
    e.preventDefault();
    surface.setPointerCapture(e.pointerId);
    finger = { id: e.pointerId, x: e.clientX, y: e.clientY, start: e.timeStamp, tap: true };
  });
  function move(e) {
    if (finger?.id !== e.pointerId || finger.direction) return;
    const dx = e.clientX - finger.x, dy = e.clientY - finger.y;
    const x = Math.abs(dx), y = Math.abs(dy);
    if (Math.max(x, y) > 9) finger.tap = false;
    if (Math.max(x, y) < 20 || Math.max(x, y) < Math.min(x, y) * 1.25) return;
    if (state.event === Drive && y > x) return;
    finger.direction = x > y ? (dx < 0 ? 'ArrowLeft' : 'ArrowRight') : (dy < 0 ? 'ArrowUp' : 'ArrowDown');
    game.press(finger.direction);
    // Rush already rate-limits steps. Drive consumes just the initial press.
    if (state.event === CoffeeRush) pads.set(finger.id, finger.direction);
  }
  surface.addEventListener('pointermove', move);
  surface.addEventListener('pointerup', e => {
    if (finger?.id !== e.pointerId) return;
    move(e);
    const honk = finger.tap && state.event === Drive && e.timeStamp - finger.start <= 300;
    clear();
    if (honk) game.press('Space');
  });
  for (const event of ['pointercancel', 'lostpointercapture']) {
    surface.addEventListener(event, e => {
      if (finger?.id === e.pointerId) clear();
    });
  }
  return clear;
}
