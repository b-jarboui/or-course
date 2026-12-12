// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const BLUE = '#5ec5ff', ORANGE = '#ffad66', GOLD = C.amber;
  const INK = C.ink, MUTED = '#a7b7d0', GRID = '#394861', CARD = '#101b31';
  const GREEN = '#8de8ba';
  const W = FW - (P ? 0.8 : 1.4), H = P ? 8.6 : 4.7, Y = P ? -0.06 : -0.18;
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const options = t => ({ duration: t, runTime: t });

  function box(x, y, w, h, stroke, fill = CARD, opacity = 1) {
    const m = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: Math.min(0.19, h * 0.18),
      color: stroke, strokeWidth: 1.6
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function text(value, size, color, x, y, maxW = W - 0.6, maxH = 0.68) {
    const m = T(value, size, color, false, true);
    const scale = Math.min(1, maxW / m.getWidth(), maxH / m.getHeight());
    if (scale < 1) m.scale(scale);
    m.moveTo(pt(x, y));
    return m;
  }

  function tag(value, color, x, y, w, size = 25, h = 0.58) {
    return group(box(x, y, w, h, color), text(value, size, color, x, y + 0.025, w - 0.26, h - 0.13));
  }

  function dot(x, y, radius, color, opacity = 1, weight = 1) {
    const m = new M.Circle({ radius, color, strokeWidth: weight });
    m.setFill(color, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  const line = (x1, y1, x2, y2, color, strokeWidth = 2) =>
    new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth });

  const stage = () => box(0, Y, W, H, GRID, '#10192c');
  const foot = Y - H / 2 + (P ? 0.53 : 0.43);
  const notice = (s, c = GOLD) => tag(s, c, 0, foot, Math.min(W - 0.65, 7.7), P ? 25 : 27, 0.63);
  const live = new Set();

  async function enter(items, t = 0.65, lag = 0) {
    const animations = items.map(m => new M.FadeIn(m, options(t)));
    if (lag) await play(new M.LaggedStart(animations, { ...options(t), lagRatio: lag }));
    else await play(...animations);
    items.forEach(m => live.add(m));
  }

  async function leave(items, t = 0.45) {
    const visible = items.filter(m => live.has(m));
    if (visible.length) await play(...visible.map(m => new M.FadeOut(m, options(t))));
    visible.forEach(m => live.delete(m));
  }

  async function replace(old, next) {
    await leave([old], 0.26);
    await enter([next], 0.43);
    return next;
  }

  async function pulse(items, color = GOLD, t = 0.85) {
    await play(...items.map(m => new M.Indicate(m, { ...options(t), color, scaleFactor: 1.025 })));
  }

  async function finish(i) {
    const fade = Math.min(0.52, (E(i) - S(i)) * 0.18);
    await until(E(i) - fade);
    await leave([...live], fade);
  }

  function bike(x, y, s, color) {
    const a = [x - 0.55 * s, y - 0.19 * s], b = [x + 0.55 * s, y - 0.19 * s];
    const hub = [x - 0.04 * s, y - 0.19 * s], seat = [x - 0.26 * s, y + 0.28 * s];
    const fork = [x + 0.32 * s, y + 0.26 * s];
    return group(
      ...[a, b].map(([wx, wy]) => dot(wx, wy, 0.25 * s, color, 0, 1.5)),
      line(...a, ...seat, color, 1.25), line(...seat, ...hub, color, 1.25),
      line(...a, ...hub, color, 1.25), line(...hub, ...fork, color, 1.25),
      line(...seat, ...fork, color, 1.25), line(...fork, ...b, color, 1.25),
      line(x - 0.43 * s, seat[1], x - 0.16 * s, seat[1], color, 1.25),
      line(...fork, x + 0.23 * s, y + 0.45 * s, color, 1.25),
      line(x + 0.23 * s, y + 0.45 * s, x + 0.46 * s, y + 0.45 * s, color, 1.25)
    );
  }

  const dockW = P ? 5.35 : 4.65, dockH = P ? 2.52 : 2.82;
  const east = P ? [0, Y + 2.46] : [3.62, Y + 0.25];
  const west = P ? [0, Y - 1.98] : [-3.62, Y + 0.25];

  function dock([x, y], name, color) {
    const roofY = y + dockH / 2 - 0.38;
    return group(
      box(x, y, dockW, dockH, color, '#17243a'),
      line(x - dockW / 2 + 0.26, roofY - 0.3, x + dockW / 2 - 0.26, roofY - 0.3, color, 1.5),
      text(name, 32, color, x, roofY, dockW - 0.38, 0.51)
    );
  }

  const rowY = (y, row) => y + 0.24 - row * (P ? 0.30 : 0.34);

  function fleet([x, y], row, color) {
    return group(...Array.from({ length: 10 }, (_, k) =>
      bike(x + (k - 4.5) * 0.38, rowY(y, row), 0.185, color)));
  }

  function count([x, y], value, color) {
    return text(value, 26, color, x, y - dockH / 2 + 0.25, dockW - 0.35, 0.40);
  }

  function moveTo(m, target, runTime, pathArc = 0) {
    return new M.Transform(m, target, { ...options(runTime), pathArc });
  }

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2 });
    bg.setFill(CARD, 0.96);
    bg.moveTo(pt(cx, cy));
    const head = T('YOUR TURN', 30, GOLD);
    head.moveTo(pt(cx, cy + h / 2 - 0.42));
    const lineAt = (s, y, color = INK) => text(s, 44, color, cx, y, w - 0.5, 0.62);
    const y2 = cy - 0.34;
    const a = lineAt(line1, cy + 0.38);
    const b = lineAt(line2, y2);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: GRID, strokeWidth: 1.5 });
    track.moveTo(pt(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo(pt(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, track], b, dots, lineAt, y2 };
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = E(i) - S(i);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  const eastDock = dock(east, 'East dock', BLUE), westDock = dock(west, 'West dock', ORANGE);
  const docks = [eastDock, westDock];
  const rows = [0, 1, 2, 3].map(r => fleet(east, r, BLUE));
  const start = [count(east, '40 bikes', BLUE), count(west, '0 bikes', ORANGE)];
  const card = turnCard(0, Y, P ? 6.5 : 7.2, P ? 4.1 : 3.65, 'Find one quarter', '¼ × 40');
  const band = r => box(east[0], rowY(east[1], r), 4.02, 0.27, BLUE, CARD, 0);
  const outlines = [0, 1, 2, 3].map(band);
  const forecast = [count(east, '30 expected', BLUE), count(west, '10 expected', ORANGE)];
  const moved = fleet(west, 0, BLUE);
  let note = null;

  await until(S(0));
  await enter([stage(), ...docks, ...rows, ...start], 1.35, 0.07);
  await until(S(1));
  note = notice('East row  ·  3/4 stay  ·  1/4 move');
  await enter([note]);
  await until(S(2));
  await pulse([note], GOLD, 0.55);
  await leave([...docks, ...rows, ...start, note], 0.35);
  await enter([...card.parts, card.b, ...card.dots], 0.52);
  await countdown(card, 3);
  await until(S(4));
  await leave([...card.parts, card.b], 0.33);
  note = notice('40 ÷ 4 = 10 bikes per group');
  await enter([...docks, ...rows, ...start]);
  await enter([...outlines, note], 0.86, 0.18);
  await until(S(5));
  await leave([...start, ...outlines]);
  note = await replace(note, notice('1 group moves to West', ORANGE));
  await play(moveTo(rows[0], moved, 1.18, P ? 0.42 : -0.20));
  await enter([forecast[1]]);
  await until(S(6));
  await pulse(rows.slice(1), BLUE);
  note = await replace(note, notice('3 × 10 = 30 stay at East', BLUE));
  await enter([forecast[0]]);
  await until(S(7));
  note = await replace(note, notice('30 + 10 = 40 bikes', GREEN));
  await until(S(8));
  note = await replace(note, notice('West’s actual count can vary', ORANGE));
  await pulse([forecast[1]], ORANGE);
  await until(S(9));
  note = await replace(note, notice('Expected count = average across repeats', ORANGE));
  await until(S(10));
  await pulse(forecast, INK);
  await until(S(11));
  await pulse([rows[0]], GOLD);
  await finish(11);
}
