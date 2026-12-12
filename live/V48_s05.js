// STEP 05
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

  // V1's two-line task card and 12-dot silent countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(cx, cy, w, h, C.amber, C.card, 0.96);
    const head = label("YOUR TURN", cx, cy + h / 2 - 0.42, w - 0.5, { color: C.amber });
    const a = label(line1, cx, cy + 0.38, w - 0.5, { size: 44, h: 0.53 });
    const b = label(line2, cx, cy - 0.34, w - 0.5, { size: 44, h: 0.53 });
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = at(new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 }), cx, ry);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return dot(cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0.055, C.amber);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    await change([...card.parts, ...card.dots]);
    const t = Math.max(0.5, E(i) - S(i) - 0.48);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  const tx = P ? 0 : -2.40;
  const ty = P ? 1.83 : -0.08;
  const tw = P ? 7.36 : 7.75;
  const th = P ? 5.46 : 5.34;
  const divider = tx + 0.90;
  const beforeX = tx - 1.43;
  const afterX = tx + 2.27;
  const timeline = y => {
    const low = y - 0.74, high = y + 1.22;
    const topX = tx + tw / 2 - 0.40;
    const track = line(tx - tw / 2 + 0.42, low, topX, low, C.cyan, 2);
    const cutoff = line(divider, low - 0.17, divider, high, C.amber, 3);
    const title = label("Planning cutoff", divider, y + 1.48, 2.18, { color: C.amber, h: 0.32 });
    const time = label("When each booking was made", tx, low - 0.57, tw - 0.8, { color: C.cyan, size: 26, h: 0.35 });
    return { parts: [box(tx, y, tw, th), track, cutoff, title, time,
      line(topX, low, topX - 0.17, low + 0.08, C.cyan),
      line(topX, low, topX - 0.17, low - 0.08, C.cyan)],
    cutoff, title };
  };
  function booking(x, y, w, s, color) {
    const name = label(s, x, y, w - 0.24, { color, size: 24, h: 0.31 });
    return { parts: [box(x, y, w, 0.68, color), name], name };
  }
  const bike = timeline(ty);
  const first = booking(beforeX - 0.91, ty + 0.24, 1.62, "June event 1", C.cyan);
  const second = booking(beforeX + 0.94, ty + 0.24, 1.65, "June event 2", C.cyan);
  const third = booking(afterX, ty + 0.24, 1.88, "June event 3", C.violet);
  const bikeDates = [
    label("Before planning", beforeX, ty - 0.34, 2.78, { color: C.muted, h: 0.27 }),
    label("Next day", afterX, ty - 0.34, 1.62, { color: C.violet, h: 0.27 })
  ];
  const sideX = P ? 0 : 3.87;
  const sideY = P ? -2.77 : -0.08;
  const sideW = P ? 6.42 : 4.38;
  const card = turnCard(sideX, sideY, sideW, 3.60, "Which June bookings count?", "Use the planning cutoff.");
  const rentals = badge(sideX, sideY, sideW, "Two events known at the cutoff", "18 + 3 × 2 = 24 rentals", C.amber);
  const late = label("Booked after the cutoff", sideX, sideY - 1.16, sideW, { color: C.violet, h: 0.35 });
  const facade = [
    box(tx, ty, tw, th),
    box(tx, ty - 0.41, tw - 1.05, 3.40),
    box(tx, ty + 1.30, tw - 1.45, 0.85, C.violet),
    label("CINEMA", tx, ty + 1.32, 3.8, { color: C.violet, size: 44, h: 0.49 }),
    box(tx - 1.57, ty - 0.58, 1.77, 2.30, C.muted, C.bg),
    box(tx + 1.59, ty - 0.22, 2.40, 1.66, C.amber, C.bg),
    label("SNACKS", tx + 1.59, ty + 0.11, 1.96, { color: C.amber, h: 0.33 }),
    line(tx - tw / 2 + 0.38, ty - 2.04, tx + tw / 2 - 0.38, ty - 2.04, C.muted)
  ];
  for (const dx of [-0.53, 0, 0.53]) {
    const cx = tx + 1.59 + dx;
    facade.push(box(cx, ty - 0.55, 0.31, 0.38, C.amber));
    for (const [px, py] of [[-0.09, 0], [0.09, 0.02], [0, 0.11]]) {
      facade.push(dot(cx + px, ty - 0.32 + py, 0.065, C.amber));
    }
  }
  const snackBase = badge(sideX, P ? -2.25 : 0.83, sideW, "Zero school visits", "30 snack orders", C.cyan);
  const snackRate = badge(sideX, P ? -3.84 : -0.83, sideW, "Per booked school visit", "+5 snack orders", C.amber);

  const cinema = timeline(ty);
  const schoolA = booking(beforeX, ty + 0.24, 2.67, "School visit 1 · June", C.cyan);
  const schoolB = booking(afterX, ty + 0.24, 2.11, "School visit 2 · June", C.violet);
  const schoolDates = [
    label("Before planning", beforeX, ty - 0.34, 2.78, { color: C.muted, h: 0.27 }),
    label("Booked later", afterX, ty - 0.34, 1.82, { color: C.violet, h: 0.27 })
  ];
  const snacks = badge(sideX, sideY, sideW, "One school visit known at cutoff", "30 + 5 × 1 = 35 orders", C.amber);
  const compareFrame = box(0, -0.06, P ? 7.32 : 11.70, P ? 9.27 : 5.18);
  const compareTitle = label("June bike rental forecasts", 0, P ? 3.91 : 1.98,
    P ? 6.65 : 10.5, { color: C.ink, size: 41, h: 0.55 });
  const forecasts = [
    ["Monthly trend", "22 rentals", C.cyan],
    ["Same month last year", "23 rentals", C.violet],
    ["June seasonal factor", "24 rentals", C.amber],
    ["Known events", "24 rentals", C.amber]
  ].map(([name, number, color], i) => badge(
    P ? 0 : (i % 2 ? 2.60 : -2.60),
    P ? 2.68 - 1.78 * i : (i < 2 ? 0.86 : -0.93),
    P ? 6.06 : 4.80, name, number, color));
  const app = label("Practise in the application · link in the description", 0, P ? -4.18 : -2.21,
    P ? 6.38 : 10.40, { color: C.muted, size: 27, h: 0.37 });

  await until(S(0));
  await change(bike.parts);
  await until(S(1));
  await change([...first.parts, ...second.parts, ...third.parts, ...bikeDates]);
  await until(S(2));
  await change([], [], pulse(third.name, C.violet), pulse(bike.title));
  await countdown(card, 3);
  await until(S(4));
  await change(rentals.parts, card.parts, pulse(first.name, C.cyan), pulse(second.name, C.cyan));
  await until(S(5));
  await change([late], [], pulse(third.name, C.violet));
  await until(S(6));
  await change([], [...live]);
  await change(facade);
  await until(S(7));
  await change(snackBase.parts);
  await change(snackRate.parts);
  await change([], facade);
  await change([...cinema.parts, ...schoolA.parts, schoolDates[0]]);
  await until(S(8));
  await change([...schoolB.parts, schoolDates[1]]);
  await change(snacks.parts, [...snackBase.parts, ...snackRate.parts], pulse(schoolA.name, C.cyan));
  await until(S(9));
  await change([], [], pulse(snacks.value), pulse(cinema.title));
  await until(S(10));
  await change([], [...live]);
  await change([compareFrame, compareTitle, ...forecasts.flatMap(f => f.parts)]);
  await until(S(11));
  await change([app]);
  await finish(11);

}
