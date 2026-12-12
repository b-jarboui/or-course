// STEP 02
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

  const x0 = P ? -2.55 : -5.15;
  const x1 = P ? 3.02 : 4.95;
  const bottom = P ? -3.15 : -2.05;
  const top = P ? 3.70 : 1.97;
  const X = i => x0 + 0.10 + (x1 - x0 - 0.20) * i / 24;
  const Y = value => bottom + (value - 8) * (top - bottom) / 19;
  const horizon = X(23.5);
  const frame = box(0, P ? 0 : -0.10, P ? 7.42 : 12.8, P ? 9.24 : 5.29);
  const yTitle = label("Rentals per month", P ? -1.94 : -4.23, top + 0.40, P ? 2.4 : 3, { color: C.pink });
  const xTitle = label("Month", P ? 0 : 0.35, bottom - 0.65, 1.35, { color: C.cyan });
  const boundary = line(horizon, bottom, horizon, top, C.muted, 1.5);
  const grid = [10, 15, 20, 25].flatMap(n => [
    line(x0, Y(n), x1, Y(n)),
    label(String(n), x0 - 0.34, Y(n), 0.51, { color: C.muted, size: 20, h: 0.26 })
  ]);
  const axis = [line(x0, top, x0, bottom, C.pink), line(x0, bottom, x1, bottom, C.cyan)];
  const chart = [frame, ...grid, ...axis, boundary, yTitle, xTitle];
  // Illustrative observations, with the narrated May and last-June values fixed.
  const counts = [9, 10, 11, 10, 12, 11, 10, 12, 13, 14, 15, 16, 23, 19, 18, 16, 15, 14, 13, 15, 13, 16, 18, 20];
  const history = counts.map((n, i) => dot(X(i), Y(n), P ? 0.057 : 0.075, C.cyan));
  const may = history[23], lastJune = history[12];
  const mayLabel = label("May", X(23) - (P ? 0.58 : 0.50), bottom - 0.25, 0.68, { color: C.cyan, size: 21, h: 0.26 });
  const juneLabel = label("June", X(24) + (P ? 0.17 : 0.22), bottom - 0.25, 0.85, { color: C.amber, size: 21, h: 0.26 });
  const priorLabel = label("Last June", X(12), bottom - 0.25, 1.46, { color: C.cyan, size: 21, h: 0.26 });
  const illustration = label("Illustrative history", P ? -1.76 : -4.35, bottom - 0.65, 2.15, { color: C.muted, size: 19, h: 0.24 });
  const months = [mayLabel, juneLabel, priorLabel, illustration];

  const futureY = Y(23);
  const guide = Array.from({ length: 20 }, (_, i) =>
    dot(X(12) + (X(24) - X(12)) * (i + 1) / 21, futureY, P ? 0.029 : 0.037, C.amber));
  const copy = dot(X(12), futureY, 0.091, C.amber);
  const oldTrend = dot(X(24), Y(22), 0.071, C.amber, 0);
  const oldValue = label("23", X(12), futureY + 0.33, 0.59, { color: C.cyan, h: 0.28 });
  const newValue = label("23", X(24) + 0.38, futureY + 0.12, 0.57, { color: C.amber, h: 0.25 });
  const priorValue = label("22", X(24) + 0.38, Y(22) - 0.13, 0.57, { color: C.amber, h: 0.25 });
  const note = (s, color = C.amber) => label(s, P ? 0 : 3.70, P ? -4.30 : -2.72,
    P ? 6.35 : 4.20, { color, size: 29, h: 0.30 });
  const repeat = note("Seasonality · same month each year", C.violet);
  const rule = note("Seasonal naïve · copy last June");
  const gap = note("23 − 22 = 1 rental");
  const mayValue = label("20", X(23) - 0.10, Y(20) - 0.34, 0.65, { color: C.cyan, h: 0.28 });

  await until(S(0));
  await change([...chart, ...history, ...months]);
  await until(S(1));
  await change([], [], pulse(priorLabel, C.cyan), pulse(juneLabel));
  await until(S(2));
  await change([repeat]);
  await until(S(3));
  await change([oldValue], [], pulse(lastJune, C.cyan));
  await until(S(4));
  await change(guide);
  await change([copy]);
  await play(new M.Transform(copy, dot(X(24), futureY, 0.091, C.amber), { runTime: 0.85 }));
  await change([newValue]);
  await until(S(5));
  await change([rule], [repeat]);
  await until(S(6));
  await change([], [], pulse(priorLabel, C.cyan), pulse(juneLabel));
  await until(S(7));
  await change([mayValue], [], pulse(oldValue, C.cyan));
  await until(S(8));
  await change([], [], pulse(mayValue, C.cyan), pulse(priorLabel, C.cyan));
  await until(S(9));
  await change([oldTrend, priorValue], [mayValue]);
  await until(S(10));
  await change([gap], [rule], pulse(newValue), pulse(priorValue));
  await until(S(11));
  await change([], [], pulse(copy), pulse(lastJune, C.cyan));
  await finish(11);

}
