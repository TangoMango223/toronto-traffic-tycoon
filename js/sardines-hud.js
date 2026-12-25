'use strict';

function drawSardinesHud(g, game, input, view, cornerButtons, touchPads) {
  const { letters, panel, box, line } = g;
  const { white, ink, mint, gold, red } = g.palette;
  const { center, width, height } = view;
  const s = game.state, t = s.task;
  const ready = s.phase === 'ready';
  const scale = Math.min(width / 243, height / 270);
  const middle = Math.round(height * 0.52);
  const zoom = scale * (Math.ceil(height / scale / 2) + 14 > 200 ? 1.22 : 1);
  const top = middle - 77 * zoom, floor = middle + 57 * zoom;
  function text(str, x, y, max, c = white, span = width - 18) {
    const k = Math.min(max, span / (str.length * 6));
    letters(str, x, y - k * 3.5, k, c, 0, k * 0.16);
  }
  function sign(str, y, size, c = white) {
    const w = Math.min(width - 6, 14 + str.length * 6 * size);
    panel(center - w / 2, y - size * 3.5 - 4, w, size * 7 + 8, ink);
    text(str, center, y, size, c);
  }
  panel(6, 6, width - 60, 21, ink);
  text((s.stage + 1) + '/' + s.playlist.length + ' TTC SARDINES', (width - 103) / 2, 15, 1.15, white, width - 122);
  text(ready ? 'READY' : s.remaining.toFixed(1) + 'S', width - 81, 15, 1.15, gold, 45);
  const fraction = ready ? s.phaseTime / game.readySeconds : s.remaining / s.event.duration;
  box(9, 22, (width - 66) * fraction, 2.5, fraction > 0.25 ? mint : red);
  cornerButtons();

  const last = !ready && !t.outcome && s.remaining <= 3;
  const name = t.bus ? 'EGLINTON / SHUTTLE BUS' :
    t.station + (t.signal ? ' / SIGNAL DELAY' : '');
  const header = last ? 'DOORS CLOSE IN ' + Math.ceil(s.remaining) :
    t.stalled ? 'SORRY. SIGNAL PROBLEMS.' : ready ? 'GET IN!  ' + name : name;
  sign(header, Math.max(41, top - 18), last ? 2.25 : 1.68, last ? '#ff967c' : gold);
  // Use the extra wall on tall displays for a station map and a permanent objective.
  if (top > 117) {
    const mapY = (top + 6) / 2;
    const stops = ['UNION', 'ST GEORGE', 'BLOOR-YONGE', 'EGLINTON'];
    const active = stops.indexOf(t.station);
    panel(center - 104, mapY - 21, 208, 42, ink);
    box(center - 84, mapY - 11, 168, 3, gold);
    for (let i = 0; i < 4; i++) {
      const x = center - 84 + i * 56;
      const r = i === active ? 5 : 3;
      box(x - r, mapY - 10 - r, r * 2 + 1, r * 2 + 1, i === active ? mint : white);
      box(x - 1, mapY - 11, 3, 3, ink);
    }
    text(t.bus ? 'NO TRAIN. TAKE THE BUS!' : 'YOU + BAG ON THE STRIPES', center, mapY + 7, 1.17);
  }
  const pads = ready ? height - 32 : input.touch ? height - Math.min(34, height * 0.092) - 4 : height;
  const y = (pads + floor) / 2;
  if (t.outcome) {
    const win = s.hits === 1;
    const result = s.results.at(-1);
    const bonus = t.seatWon ? 100 : 0;
    sign(t.outcome, y - 9, 1.6, win ? mint : '#ff997e');
    sign(win ? '1/1 PASS   +' + ((result?.points ?? 0) + bonus) + ' BONUS' :
      '0/1 MISS   +6 MIN   -5 COFFEE', y + 9, 1.15);
    return;
  }
  if (t.reader) {
    const issue = { LOW: 'LOW FUNDS / PAY $3.25 OR WAIT', DOUBLE: 'DOUBLE FARE / $6.50',
      ERROR: 'READER OFFLINE', INSPECTOR: 'INSPECTOR', TAP: 'PRESTO' };
    const c = t.reader === 'TAP' ? mint : '#ff9b80';
    const label = input.touch ? 'TAP' : 'SPACE';
    sign(issue[t.reader] + ' - ' + label, y - 9, 1.2, c);
    panel(center - 84, y + 1, 168, 15, ink);
    box(center - 80, y + 7, 160, 2, white);
    box(center - 32, y + 3, 64, 11, c);
    text('>     <', center, y + 8, 1, ink);
    const x = center - 80 + 160 * t.age / 1.5;
    panel(x - 6, y, 12, 17, gold);
    if (input.touch && !ready) touchPads([['Space', 'TAP']]);
    return;
  }
  if (t.jammed) {
    sign(t.caption + ' - WAIT!', y - 8, 1.45, '#ff9478');
    sign('GATE OPENS AUTOMATICALLY', y + 10, 1.1);
    return;
  }
  const prompt = t.age < t.captionUntil ? t.caption :
    t.bounce >= 0 && t.age < t.bounceUntil ? 'NO ROOM! TURN OR MOVE' :
    Sardines.covered(t) ? 'ONE MORE SQUARE!' :
    t.warning ? (t.station === 'UNION' ? 'STROLLER RETURNING!' : 'BAG RETURNING!') :
    t.bus ? 'BOARD THE SHUTTLE ON THE STRIPES' : 'FIT BOTH ON THE STRIPES';
  sign(prompt, y - 9, 1.42, mint);
  if (prompt === 'TAP OK!') {
    line(center - 44, y - 9, center - 41, y - 6, mint, 2);
    line(center - 41, y - 6, center - 35, y - 13, mint, 2);
  }
  sign(input.touch ? 'TURN SWINGS YOUR BAG' : 'ARROWS / SPACE TO TURN / SHIFT+SPACE BACK', y + 10, 1.06);
  if (input.touch && !ready) {
    touchPads();
    const w = Math.min((width - 10) / 6, 70);
    for (const side of [-1, 1]) {
      const x = center + (2 + side / 2) * w;
      const a = pads + Math.min(34, height * 0.092) / 2 - 10;
      line(x - side * 4, a + 2, x - side * 2, a, ink);
      line(x - side * 2, a, x + side * 4, a, ink);
      for (const d of [-2, 2]) line(x + side * 4, a, x + side * 2, a + d, ink);
    }
  }
}
