// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const BLUE = '#50AFFF';
  const LIGHT = '#A5D8FF';
  const W = FW - (P ? 1.25 : 2.05);
  const AXIS_Y = P ? -2.70 : -1.58;
  const MARK_Y = P ? -1.36 : -0.74;
  const BRACKET_Y = P ? -0.35 : -0.12;
  const ROW_Y = P ? 2.55 : 1.56;
  const x = minute => W * (minute / 60 - 0.5);
  const live = new Set();

  function text(value, size, color, px, py, maxWidth = W, mono = false) {
    const t = T(value, size, color, mono);
    if (t.getWidth() > maxWidth) t.scale(maxWidth / t.getWidth());
    t.moveTo([px, py, 0]);
    return t;
  }

  function segment(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({ start: [x1, y1, 0], end: [x2, y2, 0], color, strokeWidth });
  }

  function card(lines, color) {
    const width = P ? 6.55 : 9.2;
    const height = P ? 1.9 : 1.45;
    const box = new M.RoundedRectangle({ width, height, cornerRadius: 0.18, color, strokeWidth: 2 });
    box.setFill(C.card, 0.96);
    box.moveTo([0, ROW_Y, 0]);
    return new M.VGroup(
      box,
      text(lines[0], 37, color, 0, ROW_Y + 0.22, width - 0.6, true),
      text(lines[1], 23, C.muted, 0, ROW_Y - 0.38, width - 0.6)
    );
  }

  async function enter(...objects) {
    objects.forEach(o => live.add(o));
    await play(...objects.map(o => new M.FadeIn(o, { runTime: 0.55 })));
  }

  async function leave(...objects) {
    const active = objects.filter(o => live.has(o));
    if (!active.length) return;
    await play(...active.map(o => new M.FadeOut(o, { runTime: 0.4 })));
    active.forEach(o => live.delete(o));
  }

  async function pulse(color, ...objects) {
    await play(...objects.map(o => new M.Indicate(o, { color, scaleFactor: 1.03, runTime: 0.85 })));
  }

  function arrival(minute) {
    const px = x(minute);
    const halo = new M.Dot({ point: [px, MARK_Y, 0], radius: 0.18, color: BLUE });
    halo.setFill(BLUE, 0.16);
    return new M.VGroup(
      segment(px, AXIS_Y, px, MARK_Y, BLUE, 3),
      halo,
      new M.Dot({ point: [px, MARK_Y, 0], radius: 0.09, color: BLUE })
    );
  }

  function bracket(start, end, label, color) {
    const a = x(start), b = x(end), y = BRACKET_Y;
    return new M.VGroup(
      segment(a, y, b, y, color, 3),
      segment(a, y - 0.19, a, y, color, 3),
      segment(b, y - 0.19, b, y, color, 3),
      text(label, P ? 20 : 23, color, (a + b) / 2, y + 0.35, P ? 1.7 : 2.1)
    );
  }

  const ticks = [0, 15, 30, 45, 60].flatMap(v => [
    segment(x(v), AXIS_Y - 0.10, x(v), AXIS_Y + 0.10, C.muted),
    text(String(v), 22, C.ink, x(v), AXIS_Y - 0.34, 0.75, true)
  ]);
  const timeline = new M.VGroup(
    segment(x(0), AXIS_Y, x(60), AXIS_Y, C.ink, 3),
    ...ticks,
    text('Time (minutes)', 23, C.muted, 0, AXIS_Y - 0.83)
  );
  const [a, b, c, d, e, f] = [6, 24, 34, 40, 46, 57].map(arrival);
  const gap = bracket(34, 40, 'Gap', C.amber);
  const shortGap = bracket(34, 40, 'Short gap', C.amber);
  const longGap = bracket(6, 24, 'Long gap', C.amber);
  const rate = card(['60 minutes for 6 arrivals', 'Average rate across many windows'], LIGHT);
  const division = card(['60 ÷ 6 = 10 minutes', 'One hour divided by the average arrivals'], C.green);
  const mean = card(['Mean gap = 10 minutes', 'Average across many gaps'], C.green);
  const rule = card(['exp(−average count)', 'Chance that the gap outlasts the window'], C.violet);
  const exponential = card(['Exponential gap lengths', 'Mean gap = 10 minutes'], C.violet);

  await until(S(0));
  await enter(timeline, c, d);

  await until(S(1));
  await enter(gap);

  await until(S(2));
  await leave(gap);
  await enter(a, b, e, f);

  await until(S(3));
  await enter(rate);

  await until(S(4));
  await leave(rate);
  await enter(division);

  await until(S(5));
  await leave(division);
  await enter(mean);

  await until(S(6));
  await enter(shortGap, longGap);

  await until(S(7));
  await pulse(C.amber, shortGap, longGap);

  await until(S(8));
  await leave(mean, shortGap, longGap, c, d, e, f);
  const windowHeight = BRACKET_Y - AXIS_Y - 0.27;
  const quietWindow = new M.Rectangle({ width: x(16) - x(6), height: windowHeight, color: BLUE, strokeWidth: 2 });
  quietWindow.setFill(BLUE, 0.10);
  quietWindow.moveTo([(x(6) + x(16)) / 2, AXIS_Y + windowHeight / 2, -0.01]);
  const empty = text('0 new', 22, LIGHT, (x(6) + x(16)) / 2, AXIS_Y + windowHeight / 2, x(16) - x(6) - 0.12);
  await enter(quietWindow, empty, longGap);

  await until(S(9));
  await enter(rule);

  await until(S(10));
  await leave(rule);
  await enter(exponential);

  await until(S(11));
  await pulse(LIGHT, quietWindow, longGap);

  await until(Math.max(S(11), E(11) - 0.5));
  await leave(...live);
}
