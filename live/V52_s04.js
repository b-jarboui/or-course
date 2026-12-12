// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const BLUE = '#50AFFF';
  const LIGHT = '#A5D8FF';
  const W = FW - (P ? 1.10 : 2.45);
  const AXIS_Y = P ? -3.35 : -1.72;
  const WINDOW_H = P ? 2.40 : 1.54;
  const CARD_Y = P ? 1.56 : 1.30;
  const HALF = W / 2;
  const live = new Set();

  function text(value, size, color, x, y, maxWidth = W, mono = false) {
    const t = T(value, size, color, mono);
    if (t.getWidth() > maxWidth) t.scale(maxWidth / t.getWidth());
    t.moveTo([x, y, 0]);
    return t;
  }

  function segment(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({ start: [x1, y1, 0], end: [x2, y2, 0], color, strokeWidth });
  }

  function panel(width, height, x, y, color, fill = C.card, opacity = 0.96) {
    const box = new M.RoundedRectangle({ width, height, cornerRadius: 0.17, color, strokeWidth: 2 });
    box.setFill(fill, opacity);
    box.moveTo([x, y, 0]);
    return box;
  }

  function circle(x, y, radius, color, opacity) {
    const m = new M.Circle({ radius, color, strokeWidth: 2 });
    m.setFill(color, opacity);
    m.moveTo([x, y, 0]);
    return m;
  }

  async function enter(...objects) {
    objects.forEach(o => live.add(o));
    await play(...objects.map(o => new M.FadeIn(o, { runTime: 0.52 })));
  }

  async function leave(...objects) {
    const active = objects.filter(o => live.has(o));
    if (!active.length) return;
    await play(...active.map(o => new M.FadeOut(o, { runTime: 0.36 })));
    active.forEach(o => live.delete(o));
  }

  async function pulse(color, ...objects) {
    await play(...objects.map(o => new M.Indicate(o, { color, scaleFactor: 1.025, runTime: 0.85 })));
  }

  function clock(x, y, reset) {
    const color = C.amber;
    return new M.VGroup(
      circle(x, y, 0.44, color, 0.10),
      segment(x, y, x, y + 0.17, color, 2.8),
      segment(x, y, x + (reset ? 0 : 0.15), y + (reset ? 0.30 : 0.26), color, 2.8),
      circle(x, y, 0.037, color, 1)
    );
  }

  const windowCenterY = AXIS_Y + WINDOW_H / 2;
  const pastX = -HALF / 2;
  const nextX = HALF / 2;
  const windowBox = (x, opacity) => panel(HALF - 0.11, WINDOW_H, x, windowCenterY, BLUE, BLUE, opacity);
  const past = windowBox(pastX, 0.13);
  const next = windowBox(nextX, 0.04);
  const pastLabel = text('Already quiet', 26, LIGHT, pastX, windowCenterY, HALF - 0.30);
  const nextLabel = text('Next window', 26, LIGHT, nextX, windowCenterY, HALF - 0.30);
  const ticks = [[-HALF, '0'], [0, '5'], [HALF, '10']].flatMap(([x, n]) => [
    segment(x, AXIS_Y - 0.11, x, AXIS_Y + 0.11, C.muted),
    text(n, 22, C.ink, x, AXIS_Y - 0.32, 0.7, true)
  ]);
  const axis = new M.VGroup(
    segment(-HALF, AXIS_Y, HALF, AXIS_Y, C.ink, 3),
    ...ticks,
    text('Time (minutes)', 23, C.muted, 0, AXIS_Y - 0.80)
  );

  const workerX = P ? -1.35 : -1.75;
  const waitingWorker = new M.VGroup(
    circle(workerX, CARD_Y + 0.66, 0.25, LIGHT, 0.94),
    panel(0.68, 0.63, workerX, CARD_Y + 0.15, LIGHT, LIGHT, 0.70),
    panel(2.58, 0.78, workerX, CARD_Y - 0.34, BLUE),
    text('Bike request desk', 22, LIGHT, workerX, CARD_Y - 0.31, 2.30)
  );
  const clockX = P ? 1.47 : 1.85;
  const elapsedClock = clock(clockX, CARD_Y + 0.35, false);
  const elapsedLabel = text('5 quiet minutes', 24, C.amber, clockX, CARD_Y - 0.39, 2.75);

  // YOUR TURN card from V1, with the same twelve-dot countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T('YOUR TURN', 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const a = text(line1, 36, C.ink, cx, cy + 0.29, w - 0.5, true);
    const b = text(line2, 36, C.ink, cx, cy - 0.19, w - 0.5, true);
    const r = 0.30, ry = cy - h / 2 + 0.45;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { body: new M.VGroup(bg, head, a, b, track), dots };
  }

  const prompt = turnCard(0, CARD_Y, P ? 6.7 : 8.4, 2.64, 'Find the average arrivals', 'in five minutes');
  const calcWidth = P ? 6.55 : 8.8;
  function calculation(main, note, color) {
    return new M.VGroup(
      panel(calcWidth, P ? 2.0 : 1.62, 0, CARD_Y, color),
      text(main, P ? 34 : 43, color, 0, CARD_Y + 0.23, calcWidth - 0.6, true),
      text(note, 23, C.muted, 0, CARD_Y - 0.39, calcWidth - 0.6)
    );
  }

  const share = calculation('5 ÷ 60 = 1/12', 'of an hour', LIGHT);
  const average = calculation('6 × 1/12 = 0.5', 'arrivals on average', C.green);
  const exp = calculation('exp(−0.5) ≈ 0.6065', 'Chance of zero arrivals', C.violet);
  const percent = calculation('0.6065 × 100 = 60.65%', 'Chance of a quiet five minutes', C.green);
  const freshChance = text('60.65% quiet', 29, C.green, nextX, windowCenterY, HALF - 0.30, true);
  const same = calculation('Memorylessness', 'The remaining wait has the same chances', LIGHT);

  await until(S(0));
  await enter(waitingWorker, elapsedClock, elapsedLabel);
  await enter(past, axis, pastLabel);

  await until(S(1));
  await enter(next, nextLabel);
  await pulse(LIGHT, next);

  await until(S(2));
  await leave(waitingWorker, elapsedClock, elapsedLabel);
  await enter(prompt.body, ...prompt.dots);

  await until(S(3));
  await play(new M.LaggedStart(prompt.dots.map(d => new M.FadeOut(d)), {
    lagRatio: 1,
    runTime: Math.max(0.5, E(3) - S(3) - 0.15)
  }));
  prompt.dots.forEach(d => live.delete(d));

  await until(S(4));
  await leave(prompt.body);
  await enter(share);

  await until(S(5));
  await leave(share);
  await enter(average);

  await until(S(6));
  await leave(average);
  await enter(exp);

  await until(S(7));
  await leave(exp);
  await enter(percent);

  await until(S(8));
  await leave(percent, nextLabel);
  const insetH = WINDOW_H - 0.26;
  const insetW = HALF - 0.36;
  const outline = x => panel(insetW, insetH, x, windowCenterY, LIGHT, BLUE, 0);
  const freshWindow = outline(pastX);
  await enter(freshWindow);
  await play(new M.Transform(freshWindow, outline(nextX), { runTime: 0.9 }));
  await enter(freshChance);

  await until(S(9));
  await enter(same);

  await until(S(10));
  await leave(same);
  const freshClock = clock(0, CARD_Y + 0.26, true);
  const restart = text('Start fresh here', 26, C.amber, 0, CARD_Y - 0.46, HALF - 0.30);
  const guide = segment(0, CARD_Y - 0.71, 0, AXIS_Y + WINDOW_H + 0.10, C.amber);
  await enter(freshClock, restart, guide);

  await until(S(11));
  await pulse(LIGHT, freshWindow);

  await until(Math.max(S(11), E(11) - 0.48));
  await leave(...live);
}
