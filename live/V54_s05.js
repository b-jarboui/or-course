// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const BLUE = C.cyan;
  const TEAL = '#2DD4BF';
  const AMBER = C.amber;
  const INK = C.ink;
  const MUTED = C.muted;
  const live = new Set();
  const pos = (x, y) => [x, y, 0];
  const Y = y => P ? y * 1.68 : y;

  function text(value, size, color, x, y, maxWidth = FW - 1.0, bold = false) {
    const label = T(value, size, color, bold);
    if (label.getWidth() > maxWidth) label.scale(maxWidth / label.getWidth());
    label.moveTo(pos(x, y));
    return label;
  }

  function panel(x, y, w, h, color, fill = C.card, opacity = 0.88, strokeWidth = 1.7) {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.16, color, strokeWidth });
    r.setFill(fill, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });
  }

  function circle(x, y, radius, color, opacity = 1, strokeWidth = 1.6) {
    const dot = new M.Circle({ radius, color, strokeWidth });
    dot.setFill(color, opacity);
    dot.moveTo(pos(x, y));
    return dot;
  }

  async function change(remove, add, duration = 0.48) {
    for (const obj of remove) live.delete(obj);
    for (const obj of add) live.add(obj);
    await play(
      ...remove.map(obj => new M.FadeOut(obj, { runTime: duration })),
      ...add.map(obj => new M.FadeIn(obj, { runTime: duration }))
    );
  }

  async function pulse(objects, color) {
    await play(...objects.map(obj =>
      new M.Indicate(obj, { color, scaleFactor: 1.045, runTime: 0.64 })));
  }

  async function close() {
    await until(Math.max(S(11), E(11) - 0.55));
    await change([...live], [], 0.52);
  }

  const span = FW - (P ? 1.24 : 2.20);
  const left = -span / 2;
  const right = span / 2;
  const split = left + span * 0.75;
  const barY = Y(0.98);
  const barH = P ? 0.98 : 0.75;
  const waitX = (left + split) / 2;
  const serviceX = (split + right) / 2;
  const waitBar = panel(waitX - 0.02, barY, split - left - 0.04, barH, AMBER, AMBER, 0.32);
  const serviceBar = panel(serviceX + 0.02, barY, right - split - 0.04, barH, TEAL, TEAL, 0.37);
  const eventY = barY - (P ? 0.99 : 0.80);
  const markers = [left, split, right].map(x => line(x, barY - barH / 2 - 0.03, x, eventY + 0.21, MUTED));
  const events = ['Arrival', 'Service starts', 'Departure'].map((name, i) =>
    text(name, 19, MUTED, [left + 0.44, split - 0.26, right - 0.37][i], eventY,
      i === 1 ? 1.45 : 1.15, true));
  const bracketY = Y(2.27);
  const bracket = [
    line(left, bracketY, right, bracketY, C.grid, 3),
    line(left, bracketY, left, bracketY - 0.22, C.grid, 3),
    line(right, bracketY, right, bracketY - 0.22, C.grid, 3)
  ];
  const waitLabel = text('WAITING', 23, AMBER, waitX, barY, split - left - 0.35, true);
  const serviceLabel = text('SERVICE', 21, TEAL, serviceX, barY, right - split - 0.27, true);
  const calcY = Y(-1.41);
  const calcW = P ? 6.70 : 8.50;
  const calcPanel = panel(0, calcY, calcW, P ? 2.50 : 1.89, C.grid);

  function formula(value, label, color = INK) {
    return [
      text(value, 42, color, 0, calcY + 0.22, calcW - 0.66, true),
      text(label, 19, MUTED, 0, calcY - 0.51, calcW - 0.70)
    ];
  }

  const whole = text('COMPLETE VISIT', 26, INK, 0, bracketY - 0.41, span - 0.50, true);
  const meanVisit = text('MEAN VISIT   30 MINUTES', 27, INK, 0, bracketY - 0.41, span - 0.50, true);
  const arrivals = text('6 arrivals/hour', 23, BLUE, -calcW * 0.25, calcY + 0.04, calcW * 0.45, true);
  const services = text('8 services/busy hour', 23, TEAL, calcW * 0.25, calcY + 0.04, calcW * 0.45, true);
  const gap = formula('8 − 6 = 2', 'Customers/hour of spare capacity', BLUE);
  const reciprocal = formula('1 ÷ (8 − 6)', 'Mean visit in hours', TEAL);
  const hours = formula('1 ÷ 2 = 0.5 hour', 'Half of a 60-minute hour', TEAL);
  const minutes = formula('0.5 × 60 = 30 min', 'Average from arrival to departure', TEAL);
  const varying = formula('Visit times vary', 'Some go straight to service. Others wait.', AMBER);
  const serviceOnly = formula('1 ÷ 8 hour', 'Which part of the visit?', TEAL);
  const serviceAnswer = formula('1 ÷ 8 hour', 'Mean time with the clerk', TEAL);
  const rule = formula('1 ÷ (service rate − arrival rate)', 'Mean visit in hours', TEAL);
  const parts = formula('Waiting + service', 'Two parts of the 30-minute mean visit', INK);

  await until(S(0));
  await change([], [...bracket, whole, waitBar, serviceBar, ...markers, ...events]);

  await until(S(1));
  await change([], [waitLabel, serviceLabel]);
  await pulse([waitLabel], AMBER);

  await until(S(2));
  await change([], [calcPanel, arrivals, services]);

  await until(S(3));
  await change([arrivals, services], gap);

  await until(S(4));
  await change(gap, reciprocal);

  await until(S(5));
  await change(reciprocal, hours);

  await until(S(6));
  await change([...hours, whole], [...minutes, meanVisit]);

  await until(S(7));
  await change(minutes, varying);

  await until(S(8));
  await change(varying, serviceOnly);

  await until(S(9));
  await change(serviceOnly, serviceAnswer);
  await pulse([serviceLabel], TEAL);

  await until(S(10));
  await change(serviceAnswer, rule);
  await pulse([meanVisit], INK);

  await until(S(11));
  await change(rule, parts);
  await pulse([waitLabel, serviceLabel], INK);
  await close();
}
