// STEP 04
export default async function (L) {

  const { M, S, E, until, play, T, P, C } = L;
  const live = new Set();
  const pt = (x, y) => [x, y, 0];
  const at = (m, x, y) => {
    m.moveTo(pt(x, y));
    return m;
  };
  const label = (s, x, y, w, { color = C.ink, size = 30, h = 0.45 } = {}) => {
    const m = T(s, size, color, false, true);
    m.scale(Math.min(1, w / m.getWidth(), h / m.getHeight()));
    return at(m, x, y);
  };
  const box = (x, y, w, h, color = C.grid, fill = C.card, opacity = 1) => {
    const m = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.18, color, strokeWidth: 1.8 });
    m.setFill(fill, opacity);
    return at(m, x, y);
  };
  const line = (x1, y1, x2, y2, color = C.grid, strokeWidth = 2) =>
    new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth });
  const dot = (x, y, r, color, fill = 1) => {
    const m = new M.Circle({ radius: r, color, strokeWidth: fill ? 0 : 2 });
    m.setFill(color, fill);
    return at(m, x, y);
  };
  const fadeIn = m => new M.FadeIn(m, { runTime: 0.48 });
  const fadeOut = m => new M.FadeOut(m, { runTime: 0.36 });
  const pulse = (m, color = C.amber) =>
    new M.Indicate(m, { color, scaleFactor: 1.045, runTime: 0.66 });
  async function change(add = [], remove = [], ...emphasis) {
    remove.forEach(m => live.delete(m));
    add.forEach(m => live.add(m));
    await play(...remove.map(fadeOut), ...add.map(fadeIn), ...emphasis);
  }
  async function finish(i) {
    await until(Math.max(S(i), E(i) - 0.43));
    await change([], [...live]);
  }

  const calW = P ? 7.10 : 9.50;
  const calH = P ? 8.08 : 4.78;
  const cal = box(0, -0.02, calW, calH);
  const calTop = calH / 2;
  const calTitle = label("JUNE BOOKINGS", 0, calTop - 0.70, calW - 0.8, { color: C.violet, size: 44, h: 0.58 });
  const hooks = [-1.45, 1.45].map(x => line(x, calTop - 0.21, x, calTop + 0.18, C.violet, 5));
  const booking = [1, 2].flatMap((n, i) => {
    const x = P ? 0 : (i ? 2.20 : -2.20);
    const y = P ? 0.70 - i * 2.42 : -0.36;
    const w = P ? 5.68 : 3.92;
    const card = box(x, y, w, P ? 1.72 : 2.03, C.cyan);
    const check = label("✓", x - w / 2 + 0.56, y + 0.07, 0.59, { color: C.cyan, size: 35, h: 0.48 });
    const name = label("June event " + n, x + 0.27, y + 0.22, w - 1.30, { size: 33 });
    const booked = label("Booked", x + 0.27, y - 0.41, w - 1.30, { color: C.muted, size: 23 });
    return [card, check, name, booked];
  });

  const x0 = P ? -2.51 : -5.08;
  const x1 = P ? 2.76 : 4.78;
  const bottom = P ? -3.03 : -2.01;
  const top = P ? 3.87 : 1.98;
  const X = n => x0 + (x1 - x0) * n / 3.22;
  const Y = n => bottom + (top - bottom) * (n - 13) / 17;
  const chart = [
    box(0, P ? 0.05 : -0.10, P ? 7.41 : 12.88, P ? 9.14 : 5.28),
    label("Rentals per month", P ? -1.89 : -4.19, top + 0.38, P ? 2.55 : 3.25, { color: C.pink }),
    label("Events per month", P ? 0 : -0.75, bottom - 0.65, 3.30, { color: C.cyan }),
    label("Illustrative past months", P ? 1.63 : 3.28, top + 0.37, 2.95,
      { color: C.muted, size: 20, h: 0.25 }),
    ...[15, 18, 21, 24, 27, 30].flatMap(n => [
      line(x0, Y(n), x1, Y(n)),
      label(String(n), x0 - 0.39, Y(n), 0.54, { color: C.muted, size: 21, h: 0.25 })
    ]),
    line(x0, top, x0, bottom, C.pink),
    line(x0, bottom, x1, bottom, C.cyan)
  ];
  const ticks = [0, 1, 2, 3].map(n =>
    label(String(n), X(n), bottom - 0.26, 0.52, { color: C.cyan, size: 22, h: 0.26 }));
  const data = [[0, 15], [0, 19], [0, 20], [1, 18], [1, 22], [1, 23], [2, 21], [2, 25], [2, 26], [3, 25], [3, 29]];
  const scatter = data.map(([x, y]) => dot(X(x) + (x === 0 ? 0.025 : 0), Y(y), 0.076, C.cyan));
  const fitted = line(X(0), Y(18), X(3), Y(27), C.amber, 3);
  const intercept = dot(X(0), Y(18), 0.100, C.amber);
  const steps = [0, 1].flatMap(n => {
    const low = 18 + 3 * n;
    return [
      line(X(n), Y(low), X(n + 1), Y(low), C.violet),
      line(X(n + 1), Y(low), X(n + 1), Y(low + 3), C.violet),
      label("+3", X(n + 1) + 0.31, Y(low + 1.22), 0.56, { color: C.violet, size: 21, h: 0.28 })
    ];
  });
  const mark = dot(X(2), Y(24), 0.102, C.amber);
  const guide = [
    line(X(2), bottom + 0.10, X(2), Y(24), C.violet, 1.6),
    line(x0, Y(24), X(2), Y(24), C.violet, 1.6)
  ];
  const note = (s, color = C.amber) => label(s, P ? 0 : 3.40, P ? -4.22 : -2.68,
    P ? 6.47 : 4.38, { color, size: 25, h: 0.30 });
  const arithmetic = note("18 + (3 × 2) = 24 rentals");
  const rule = note("18 + 3 × booked events");
  const comparison = note("Seasonal factor · 24 rentals", C.violet);

  await until(S(0));
  await change([cal, calTitle, ...hooks, ...booking]);
  await until(S(1));
  await change([], [...live]);
  await change([...chart, ...ticks]);
  await until(S(2));
  await change(scatter);
  await until(S(3));
  await change([], [], ...scatter.slice(6, 9).map(m => pulse(m, C.cyan)));
  await until(S(4));
  await change([fitted]);
  await until(S(5));
  await change([intercept], [], pulse(ticks[0], C.cyan));
  await until(S(6));
  await change(steps.slice(0, 3));
  await change(steps.slice(3));
  await until(S(7));
  await change([guide[0]], [], pulse(ticks[2], C.cyan));
  await until(S(8));
  await change([guide[1], mark, arithmetic], steps);
  await until(S(9));
  await change([rule], [arithmetic], pulse(mark));
  await until(S(10));
  await change([comparison], [rule], pulse(mark));
  await until(S(11));
  await change([], [], pulse(mark), pulse(comparison, C.violet));
  await finish(11);

}
