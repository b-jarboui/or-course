// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;

  const pos = (x, y) => [x, y, 0];
  const live = new Set();

  function text(value, x, y, { size = 32, color = C.ink, width = P ? 6.6 : 12, mono = false } = {}) {
    const label = T(value, size, color, mono, true);
    const measured = label.getWidth();
    if (measured > width) label.scale(width / measured);
    label.moveTo(pos(x, y));
    return label;
  }

  function box(x, y, width, height, color = C.grid, fill = C.card) {
    const shape = new M.RoundedRectangle({ width, height, cornerRadius: 0.16, color, strokeWidth: 2 });
    shape.setFill(fill, 0.96);
    shape.moveTo(pos(x, y));
    return shape;
  }

  const duration = i => Math.min(0.8, Math.max(0.05, (E(i) - S(i)) * 0.42));

  async function change(i, { in: incoming = [], out: outgoing = [], pulse = [], color = C.ink } = {}) {
    await until(S(i));
    const enter = incoming.flat(Infinity);
    const leave = outgoing.flat(Infinity).filter(m => live.has(m));
    const focus = pulse.flat(Infinity).filter(m => live.has(m) && !leave.includes(m));
    const t = duration(i);
    if (leave.length) await play(...leave.map(m => new M.FadeOut(m, { runTime: t * 0.65 })));
    const animations = [
      ...enter.map(m => new M.FadeIn(m, { runTime: t })),
      ...focus.map(m => new M.Indicate(m, { color, scaleFactor: 1.04, runTime: t }))
    ];
    if (animations.length) await play(...animations);
    leave.forEach(m => live.delete(m));
    enter.forEach(m => live.add(m));
  }

  async function finish(last) {
    const end = E(last);
    const t = Math.min(0.55, (end - S(last)) * 0.16);
    await until(end - t);
    if (live.size) await play(...[...live].map(m => new M.FadeOut(m, { runTime: t })));
  }

  const line = (x1, y1, x2, y2, color = C.muted, strokeWidth = 2) =>
    new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });

  function dot(x, y, radius, color) {
    const mark = new M.Circle({ radius, color, strokeWidth: 0 });
    mark.setFill(color, 1);
    mark.moveTo(pos(x, y));
    return mark;
  }

  function tag(value, x, y, width, color, height = 0.72, size = 25) {
    return [box(x, y, width, height, color), text(value, x, y + 0.05, { color, size, width: width - 0.28 })];
  }

  function tent(x, y, k, color) {
    const piece = (points, stroke, fill) => {
      const shape = new M.Polygon({ vertices: points.map(([a, b]) => pos(x + a * k, y + b * k)),
        color: stroke, strokeWidth: 2 });
      shape.setFill(fill, 0.96);
      return shape;
    };
    const roof = [[-1.35, 0.18], [0, 1.03], [1.35, 0.18]];
    return [
      piece([[-1.08, -0.70], [-1.08, 0.23], [1.08, 0.23], [1.08, -0.70]], color, C.card),
      piece(roof, color, color),
      piece([[-0.38, -0.70], [-0.38, 0.04], [0.38, 0.04], [0.38, -0.70]], color, C.grid)
    ];
  }

  function kiosk(x, y, k, color, cart = false) {
    const post = dx => line(x + dx * k, y - 0.55 * k, x + dx * k, y + 0.66 * k, color, 3);
    const awning = new M.Polygon({ vertices: [[-1.05, 0.45], [-0.84, 0.91], [0.84, 0.91], [1.05, 0.45]]
      .map(([a, b]) => pos(x + a * k, y + b * k)), color, strokeWidth: 2 });
    awning.setFill(color, 0.95);
    const display = [-0.43, 0, 0.43].map(dx => dot(x + dx * k, y - 0.04 * k, 0.10 * k, C.amber));
    const counter = box(x, y - 0.34 * k, 1.9 * k, 0.53 * k, color);
    const trim = [-0.44, 0.44].map(dx => line(x + dx * k, y + 0.47 * k, x + dx * 0.8 * k, y + 0.89 * k, C.card, 4));
    const base = cart ? [-0.56, 0.56].map(dx => dot(x + dx * k, y - 0.72 * k, 0.15 * k, C.muted)) : [];
    return [post(-0.79), post(0.79), counter, awning, trim, display, base];
  }

  function days(yQuiet, yBusy, quiet, busy) {
    const centers = (count, step) => Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * step);
    const spacing = P ? 1.05 : 1.33;
    const w = P ? 0.91 : 1.16, h = P ? 1.25 : 0.92;
    const row = (n, y, value, color) => centers(n, spacing).map(x => [
      box(x, y, w, h, color),
      text(value, x, y + 0.05, { size: value.length > 3 ? 20 : 30, color, width: w - 0.17 })
    ]);
    return { quiet: row(6, yQuiet, quiet, C.amber), busy: row(4, yBusy, busy, C.cyan) };
  }


  const smallX = P ? -1.75 : -4.25, largeX = -smallX;
  const tentY = P ? 0.95 : 0.60, stallY = P ? 3.05 : 0.58;
  const nameY = P ? -0.34 : -0.76;
  const stall = kiosk(0, stallY, P ? 1.35 : 1.28, C.violet);
  const small = [tent(smallX, tentY, P ? 0.91 : 1.0, C.cyan),
    text('Small tent', smallX, nameY, { color: C.cyan, width: 2.5 })];
  const large = [tent(largeX, tentY, P ? 1.12 : 1.26, C.pink),
    text('Large tent', largeX, nameY, { color: C.pink, width: 2.5 })];
  const profit = (x, quiet, busy) => [
    tag('Quiet  ' + quiet, x, P ? -1.45 : -1.49, 2.65, C.amber),
    tag('Busy  ' + busy, x, P ? -2.45 : -2.25, 2.65, C.cyan)
  ];
  const smallProfit = profit(smallX, '+4 coins', '+6 coins');
  const largeProfit = profit(largeX, '−2 coins', '+12 coins');
  const tie = tag('Equal chances → 5 coins each', 0, P ? -3.85 : -2.05, P ? 5.6 : 4.25, C.violet);
  const day = days(P ? 1.45 : 0.68, P ? -0.30 : -0.66, 'Quiet', 'Busy');
  const observation = text('10 market days', 0, P ? 3.2 : 1.77, { size: 38 });
  const qX = P ? 0 : -2.65, bX = P ? 0 : 2.65;
  const quiet = tag('6 ÷ 10 = 0.6', qX, P ? -2.0 : -1.82, 3.2, C.amber);
  const busy = tag('4 ÷ 10 = 0.4', bX, P ? -3.0 : -1.82, 3.2, C.cyan);
  const total = text('0.6 + 0.4 = 1', 0, P ? -4.05 : -2.55, { size: 26, mono: true });
  const quietPct = tag('Quiet   60%', qX, P ? -2.0 : -1.82, 3.2, C.amber);
  const busyPct = tag('Busy   40%', bX, P ? -3.0 : -1.82, 3.2, C.cyan);

  await change(0, { in: [stall] });
  await change(1, { pulse: [stall[2]], color: C.violet });
  await change(2, { in: [small, large] });
  await change(3, { in: [smallProfit] });
  await change(4, { in: [largeProfit] });
  await change(5, { in: [tie] });
  await change(6, { pulse: [tie[0]], color: C.violet });
  await change(7, { out: [stall, small, large, smallProfit, largeProfit, tie], in: [observation, day.quiet, day.busy] });
  await change(8, { in: [busy, quiet] });
  await change(9, { in: [total] });
  await change(10, { out: [quiet, busy], in: [quietPct, busyPct] });
  await change(11, { pulse: [observation, quietPct[0], busyPct[0]], color: C.violet });
  await finish(11);
}
