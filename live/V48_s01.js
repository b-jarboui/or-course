// STEP 01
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
  function badge(x, y, w, title, value, color) {
    const titleLabel = label(title, x, y + 0.30, w - 0.28, { color: C.muted, size: 23, h: 0.27 });
    const valueLabel = label(value, x, y - 0.24, w - 0.36, { color, size: 36, h: 0.51 });
    return { parts: [box(x, y, w, 1.37, color), titleLabel, valueLabel], value: valueLabel };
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

  const shopX = P ? 0 : -2.55;
  const shopY = P ? 1.42 : -0.13;
  const sy = d => shopY + d;
  const sx = d => shopX + d;
  const shop = [
    box(shopX, shopY, 6.35, P ? 5.7 : 5.15),
    line(sx(-2.7), sy(-2.03), sx(2.7), sy(-2.03), C.muted),
    box(shopX, sy(-0.24), 4.95, 3.55),
    box(shopX, sy(1.65), 4.95, 0.68, C.cyan),
    label("BIKE RENTALS", shopX, sy(1.67), 4.45, { color: C.cyan, size: 37 }),
    box(sx(1.62), sy(-0.89), 1.05, 2.26, C.muted, C.bg),
    box(sx(-0.65), sy(-0.55), 2.90, 1.90, C.muted, C.bg)
  ];
  for (let k = 0; k < 8; k++) {
    const color = k % 2 ? C.card : C.cyan;
    shop.push(box(sx((k - 3.5) * 0.58), sy(0.93), 0.59, 0.48, color, color));
  }
  const bike = [];
  const bx = sx(-0.66), by = sy(-0.88);
  for (const dx of [-0.82, 0.82]) bike.push(dot(bx + dx, by, 0.35, C.cyan, 0));
  const joints = [[-0.82, 0], [-0.35, 0.70], [0.02, 0], [0.49, 0.63], [0.82, 0], [0.40, 0.88]];
  for (const [a, b] of [[0, 1], [1, 2], [2, 0], [1, 3], [3, 2], [3, 4], [3, 5]]) {
    bike.push(line(bx + joints[a][0], by + joints[a][1], bx + joints[b][0], by + joints[b][1], C.cyan, 3));
  }
  bike.push(line(bx - 0.53, by + 0.70, bx - 0.23, by + 0.70, C.ink, 3),
    line(bx + 0.39, by + 0.88, bx + 0.64, by + 0.88, C.ink, 3));
  const cardX = P ? 0 : 3.55;
  const part = badge(cardX, P ? -2.36 : 1.48, P ? 6.35 : 4.55, "Forecasting demand", "Part 2", C.violet);
  const decision = badge(cardX, P ? -2.36 : 1.48, P ? 6.35 : 4.55, "June planning", "How many bikes?", C.violet);
  const records = badge(P ? -1.65 : cardX, P ? -4.03 : -0.05, P ? 3.05 : 4.55, "24 monthly records", "May level · 20", C.cyan);
  const prior = badge(P ? 1.65 : cardX, P ? -4.03 : -1.58, P ? 3.05 : 4.55, "Last June · 23 rentals", "2 events booked", C.amber);
  const forecastKeyDot = dot(P ? 1.46 : 2.93, top + 0.41, 0.072, C.amber);
  const forecastKey = label("Forecast", P ? 2.27 : 3.80, top + 0.41, 1.39, { color: C.amber, size: 24 });
  const advance = [
    line(X(23), Y(20), X(24), Y(20), C.amber, 3),
    line(X(24), Y(20), X(24), Y(22), C.amber, 3),
    line(X(24), Y(22), X(24) - 0.08, Y(22) - 0.13, C.amber),
    line(X(24), Y(22), X(24) + 0.08, Y(22) - 0.13, C.amber)
  ];
  const forecast = dot(X(24), Y(22), P ? 0.081 : 0.095, C.amber);
  const trendNote = label("Monthly trend · +2 rentals", P ? 0 : 2.69, P ? -4.34 : -2.73,
    P ? 3.9 : 2.9, { color: C.amber, size: 23, h: 0.26 });
  const resultNote = label("20 + 2 = 22 rentals", P ? 0 : 3.72, P ? -4.34 : -2.73,
    P ? 4.1 : 3.5, { color: C.amber, size: 28, h: 0.31 });

  await until(S(0));
  await change(shop);
  await until(S(1));
  await change(part.parts);
  await until(S(2));
  await change([...bike, ...decision.parts], part.parts);
  await until(S(3));
  await change(records.parts, [], pulse(decision.value, C.violet));
  await until(S(4));
  await change(prior.parts);
  await until(S(5));
  await change([], [...live]);
  await change([...chart, ...history, ...months]);
  await until(S(6));
  await change([forecastKeyDot, forecastKey]);
  await until(S(7));
  await change([], [], ...history.slice(-3).map(m => pulse(m, C.cyan)));
  await until(S(8));
  await change([trendNote], [], pulse(may, C.cyan));
  await until(S(9));
  await change([...advance, forecast, resultNote], [trendNote]);
  await until(S(10));
  await change([], [], pulse(resultNote), pulse(forecast));
  await until(S(11));
  await change([], [], pulse(forecast), pulse(priorLabel, C.cyan));
  await finish(11);

}
