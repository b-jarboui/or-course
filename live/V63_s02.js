// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const STEEL = '#435479';
  const W = P ? 7.1 : 12.4;
  const H = P ? 8.8 : 4.8;
  const center = -0.25;
  const point = (x, y) => [x, y, 0];

  function box(x, y, w, h, edge = C.line, fill = C.card, opacity = 1, strokeWidth = 2) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.14, color: edge, strokeWidth });
    shape.setFill(fill, opacity);
    shape.moveTo(point(x, y));
    return shape;
  }

  function label(text, x, y, size, color = C.ink, maxWidth = W - 0.75, mono = false) {
    const m = T(text, size, color, mono, true);
    const width = m.getWidth();
    if (width > maxWidth) m.scale(maxWidth / width);
    m.moveTo(point(x, y));
    return m;
  }

  function dot(x, y, radius, color) {
    const m = new M.Circle({ radius, color, strokeWidth: 0 });
    m.setFill(color, 1);
    m.moveTo(point(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 3) {
    return new M.Line({ start: point(x1, y1), end: point(x2, y2), color, strokeWidth });
  }

  const stage = box(0, center, W, H);
  const live = new Map();
  const appear = (m, runTime = 0.34) => new M.FadeIn(m, { runTime });
  const vanish = (m, runTime = 0.26) => new M.FadeOut(m, { runTime });

  async function change(entries, accents = []) {
    const outgoing = entries.flatMap(([key]) => live.has(key) ? [vanish(live.get(key))] : []);
    if (outgoing.length) await play(...outgoing);
    const incoming = [];
    for (const [key, m] of entries) {
      if (m) {
        live.set(key, m);
        incoming.push(appear(m));
      } else {
        live.delete(key);
      }
    }
    if (incoming.length || accents.length) await play(...incoming, ...accents);
  }

  const pulse = (m, color = C.amber) => new M.Indicate(m, { color, scaleFactor: 1.035, runTime: 0.6 });
  async function finish(i) {
    await until(Math.max(S(i) + 0.8, E(i) - 0.42));
    await play(...Array.from(live.values(), m => vanish(m, 0.38)));
  }

  function readout(title, value, color = C.cyan, x = 0, y = P ? -3.14 : -1.72, w = P ? 6.05 : 8.1) {
    return new M.VGroup(
      box(x, y, w, 1.24, color, C.bg, 0.96),
      label(title, x, y + 0.32, 17, color, w - 0.42),
      label(value, x, y - 0.16, 34, C.ink, w - 0.48, true)
    );
  }

  const gx = P ? 0 : -3.4;
  const gy = P ? 1.02 : center;
  const pitch = P ? 0.558 : 0.382;
  const gridSize = pitch * 10;
  const statX = P ? 0 : 2.35;
  const statY = P ? -3.12 : -0.42;
  const statWidth = P ? 6.08 : 6.37;

  function tileGroup(first, end, color) {
    const tiles = [];
    for (let k = first; k < end; k++) {
      const x = gx + (k % 10 - 4.5) * pitch;
      const y = gy + (4.5 - Math.floor(k / 10)) * pitch;
      const tile = new M.RoundedRectangle({ width: pitch * 0.79, height: pitch * 0.79, cornerRadius: 0.045, color, strokeWidth: 0 });
      tile.setFill(color, 1);
      tile.moveTo(point(x, y));
      tiles.push(tile);
    }
    return new M.VGroup(...tiles);
  }

  function gridOutline(rows, color) {
    const height = pitch * rows;
    return box(gx, gy + (gridSize - height) / 2, gridSize + 0.095, height + 0.095, color, C.bg, 0, 2.6);
  }

  const gridStatus = (title, value, color) => readout(title, value, color, statX, statY, statWidth);

  // The V1 practice card and its twelve-dot countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(cx, cy, w, h, C.amber, C.card, 0.98, 2.2);
    const head = label('YOUR TURN', cx, cy + h / 2 - 0.46, 27, C.amber, w - 0.6);
    const a = label(line1, cx, cy + 0.38, 36, C.ink, w - 0.64, true);
    const b = label(line2, cx, cy - 0.32, 36, C.ink, w - 0.64, true);
    const r = 0.29;
    const ry = cy - h / 2 + 0.5;
    const track = new M.Circle({ radius: r, color: STEEL, strokeWidth: 1.5 });
    track.moveTo(point(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      return dot(cx + r * Math.cos(angle), ry + r * Math.sin(angle), 0.055, C.amber);
    });
    return { body: new M.VGroup(bg, head, a, b, track), dots };
  }

  async function showTurn(card, i, clear = ['status'], lead = 0.45) {
    await change(clear.map(key => [key, null]));
    live.set('turn', card.body);
    await play(appear(card.body, 0.19), ...card.dots.map(d => appear(d, 0.19)));
    const duration = Math.max(0.5, E(i) - S(i) - lead);
    await play(new M.LaggedStart(card.dots.map(d => vanish(d)), { lagRatio: 1, runTime: duration }));
  }

  const active = gridOutline(9, C.amber);
  const whole = gridOutline(10, C.cyan);
  const remaining = tileGroup(0, 81, C.green);
  const timelineY = P ? -2.12 : 0.99;
  function timeline(secondShift) {
    const span = P ? 2.25 : 2.38;
    return new M.VGroup(
      line(statX - span, timelineY, statX + span, timelineY, STEEL),
      box(statX - span / 2, timelineY, 1.53, 0.48, secondShift ? STEEL : C.cyan, C.bg),
      box(statX + span / 2, timelineY, 1.53, 0.48, secondShift ? C.amber : STEEL, C.bg),
      label('SHIFT ONE', statX - span / 2, timelineY, 14, C.ink, 1.34),
      label('SHIFT TWO', statX + span / 2, timelineY, 14, C.ink, 1.34)
    );
  }
  const card = turnCard(statX, P ? -3.07 : -0.52, P ? 6.35 : 6.0, P ? 2.48 : 3.0,
    '9 ÷ starting count', 'What do you get?');

  await until(S(0));
  await change([['stage', stage], ['working', remaining], ['secondFailures', tileGroup(81, 90, C.green)],
    ['firstFailures', tileGroup(90, 100, STEEL)], ['outline', active], ['timeline', timeline(true)],
    ['status', gridStatus('START OF SHIFT TWO', 'Still working', C.green)]]);
  await until(S(1));
  await change([], [pulse(active)]);
  await until(S(2));
  await change([['secondFailures', tileGroup(81, 90, '#7b859e')],
    ['status', gridStatus('END OF SHIFT TWO', '9 new failures', C.pink)]]);
  await until(S(3));
  await change([['status', gridStatus('WHICH STARTING COUNT?', '9 ÷ ?', C.amber)]]);
  await until(S(4));
  await showTurn(card, 4, ['timeline', 'status']);
  await until(S(5));
  await change([['turn', null], ['timeline', timeline(true)], ['status', gridStatus('STARTED SHIFT TWO', '90 pieces', C.amber)]], [pulse(active)]);
  await until(S(6));
  await change([['status', gridStatus('SECOND-SHIFT FAILURE', '9 ÷ 90 = 0.10 = 10%', C.pink)]]);
  await until(S(7));
  await change([['status', gridStatus('CONDITIONAL CHANCE', 'Given survival in shift one', C.amber)]], [pulse(active)]);
  await until(S(8));
  await change([['outline', whole], ['status', gridStatus('SURVIVED BOTH SHIFTS?', '? out of original 100', C.cyan)]]);
  await until(S(9));
  await change([['status', gridStatus('SURVIVED BOTH SHIFTS', '90 − 9 = 81 out of 100', C.green)]], [pulse(remaining, C.green)]);
  await until(S(10));
  await change([['outline', gridOutline(9, C.amber)], ['status', gridStatus('SECOND-SHIFT FAILURE', '9 out of 90', C.pink)]]);
  await until(S(11));
  await change([['timeline', timeline(false)], ['status', gridStatus('BACK TO ONE SHIFT', 'What if both must work?', C.cyan)]]);
  await finish(11);
}
