'use strict';

function cameraTally(rounds) {
  return rounds.map((hits, i) => 'R' + (i + 1) + ' ' + hits + '/4').join('   ');
}

function createCameraHud({ graphics, game, input, cornerButtons, touchPads, region, banner, roundHeader, standardHud }) {
  const { letters, panel } = graphics;
  const { ink, white, mint, gold } = graphics.palette;
  const { state } = game;
  let viewport, width, height, center;
  function cameraResults(photos) {
    const w = Math.min(83, (width - 10) / SpeedTrap.total);
    const y = height - 53;
    photos.forEach(({ speed, band, outcome }, i) => {
      const x = center + (i - (photos.length - 1) / 2) * w;
      const color = outcome === 'CLEAR' ? mint : '#ff957a';
      panel(x - w / 2 + 2, y, w - 4, 46, ink, color, 1.5);
      letters(speed + ' KM/H', x, y + 6, 1, white);
      letters(band, x, y + 19, 1, gold);
      letters(outcome, x, y + 32, Math.min(1, (w - 10) / (6 * outcome.length)), color);
    });
  }
  function cameraHud(t, offset) {
    const goal = t.cameraRounds.length * 3, total = t.shots.length;
    const n = t.photos.length;
    const shot = t.shots[n];
    const special = cameraEvents[shot.event];
    const photo = t.photos.at(-1);
    if (special) {
      drawCameraCue(graphics, center, offset - 3, t, special, shot.event);
    } else {
      banner(input.touch ? 'MATCH THE TARGET' : SpeedTrap.hint(), offset, 1.35, white);
    }
    if (photo) {
      const caption = photo.outcome === 'TOO SLOW' ? state.toast.text : photo.outcome;
      banner('LAST ' + photo.speed + ' KM/H / ' + photo.band + ' / ' + caption,
        offset + 37, 1.08, photo.outcome === 'CLEAR' ? mint : '#ff957a');
    }
    const need = goal - state.hits, left = total - n;
    const status = need <= 0 ? 'PASSED' : need > left ? 'GOAL MISSED' : 'NEED ' + need + ' OF ' + left + ' LEFT';
    if (input.mobile) {
      const tally = state.hits + '/' + total + ' CLEAR    ' + Wallet.money(state.wallet.cash);
      const size = Math.min(1.25, (width - 2 * viewport.pedalWidth - 28) / (6 * Math.max(tally.length, status.length)));
      letters(tally, center, height - 33, size, white);
      letters(status, center, height - 18, size, need > left ? '#ff957a' : mint);
      touchPads();
      return;
    }
    const footer = input.touch ? height - viewport.padHeight - 24 : height - 28;
    const scale = Math.min(1.15, (width - 26) / 234);
    panel(6, footer, width - 12, 19, ink);
    letters(state.hits + '/' + total + ' CLEAR', 12, footer + 6, scale, white, -1);
    letters(status, center, footer + 6, scale, need > left ? '#ff957a' : mint);
    letters(Wallet.money(state.wallet.cash), width - 12, footer + 6, scale, gold, 1);
    if (input.touch) touchPads();
  }

  function lastPhoto(offset) {
    const photo = state.task.photos.at(-1);
    const caption = photo.outcome === 'TOO SLOW' ? state.toast.text : photo.outcome;
    banner(
      'LAST PHOTO  ' + photo.speed + ' KM/H  /  ' + photo.band + '  /  ' + caption,
      offset + 24, 1.2, photo.outcome === 'CLEAR' ? mint : '#ff957a',
    );
  }
  return function render(view) {
    viewport = view;
    ({ width, height, center } = view);
    if (state.phase === 'active' && state.task.police) {
      drawPoliceHud(graphics, viewport, game, region, input.touch);
      if (input.mobile && state.task.police.phase === 'brake') touchPads([SpeedTrap.controls[0]]);
      cornerButtons();
      return;
    }
    const t = state.task;
    const rounds = t.cameraRounds;
    const index = Math.min(t.photos.length, t.shots.length - 1);
    const district = width >= 345 ? ['BLOOR', 'DUFFERIN', 'DVP'][Math.floor(index / 4)] + ' / ' : '';
    const title = rounds && district + 'ROUND ' + (1 + Math.floor(index / 4)) + '/' + rounds.length +
      '  PHOTO ' + (1 + index % 4) + '/4';
    const offset = roundHeader(title, rounds ? t.duration : SpeedTrap.duration, '#fffbe54a');
    if (state.phase === 'result') {
      if (rounds) banner(cameraTally(rounds), offset + 39, 1.1, white);
      cameraResults(t.photos.slice(-4));
    } else if (rounds) cameraHud(t, offset);
    else standardHud(offset, t.photos.length ? lastPhoto : null);
  };
}
