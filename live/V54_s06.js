// STEP 06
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

  // From V1: keep the prompt in place while the countdown ring empties.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: AMBER, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo(pos(cx, cy));
    const head = text('YOUR TURN', 26, AMBER, cx, cy + h / 2 - 0.37, w - 0.5, true);
    const a = text(line1, 38, INK, cx, cy + 0.29, w - 0.55, true);
    const b = text(line2, 30, INK, cx, cy - 0.33, w - 0.55, true);
    const r = 0.30, ry = cy - h / 2 + 0.48;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(pos(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return circle(cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0.055, AMBER, 1, 0);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i, remove) {
    await until(S(i));
    const entrance = 0.30;
    await change(remove, [...card.parts, ...card.dots], entrance);
    const duration = Math.max(0.5, E(i) - S(i) - entrance - 0.15);
    await play(new M.LaggedStart(card.dots.map(dot => new M.FadeOut(dot)), { lagRatio: 1, runTime: duration }));
    for (const dot of card.dots) live.delete(dot);
  }

  const whole = text('MEAN VISIT   30 MINUTES', 27, INK, 0, bracketY - 0.41, span - 0.50, true);
  const start = text('0', 22, MUTED, left + 0.41, barY + barH / 2 + 0.22, 0.60, true);
  const end = text('30 min', 22, MUTED, right - 0.45, barY + barH / 2 + 0.22, 1.18, true);
  const priceScope = formula('Waiting time', 'The only time we price', AMBER);
  const serviceHours = formula('1 ÷ 8 hour', 'Mean service time at 8 services per busy hour', TEAL);
  const serviceMinutes = formula('60 ÷ 8 = 7.5 min', 'Mean service time', TEAL);
  const serviceValue = text('7.5 min', 24, TEAL, serviceX, barY, right - split - 0.23, true);
  const turn = turnCard(0, calcY - (P ? 0.10 : 0.05), calcW, 2.90, '30 − 7.5', 'How many minutes?');
  const first = formula('30 − 7 = 23', 'Subtract the seven whole minutes', AMBER);
  const second = formula('23 − 0.5 = 22.5', 'Subtract the remaining half minute', AMBER);
  const answer = formula('30 − 7.5 = 22.5 min', 'Mean wait, from arrival to service start', AMBER);
  const waitMinutes = text('22.5 min waiting', 25, AMBER, waitX, barY, split - left - 0.34, true);
  const identity = formula('Visit = wait + service', 'The amber part remains when service is removed', INK);
  const convert = formula('22.5 ÷ 60', 'Convert minutes to hours to match the arrival rate', AMBER);
  const hourAnswer = formula('22.5 ÷ 60 = 0.375 h', 'Same mean wait in hours', AMBER);
  const waitHours = text('0.375 h waiting', 25, AMBER, waitX, barY, split - left - 0.34, true);

  await until(S(0));
  await change([], [...bracket, whole, start, end, waitBar, serviceBar, serviceLabel, ...markers, ...events]);
  await pulse([waitBar], AMBER);

  await until(S(1));
  await change([], [calcPanel, ...priceScope]);

  await until(S(2));
  await change(priceScope, serviceHours);

  await until(S(3));
  await change([...serviceHours, serviceLabel], [...serviceMinutes, serviceValue]);

  await until(S(4));
  await pulse([whole, serviceValue], INK);

  await countdown(turn, 5, [calcPanel, ...serviceMinutes]);

  await until(S(6));
  await change(turn.parts, [calcPanel, ...first]);
  await until(S(6) + (E(6) - S(6)) * 0.52);
  await change(first, second);

  await until(S(7));
  await change(second, [...answer, waitMinutes]);

  await until(S(8));
  await change(answer, identity);
  await pulse([waitBar], AMBER);

  await until(S(9));
  await change(identity, convert);

  await until(S(10));
  await change([...convert, waitMinutes], [...hourAnswer, waitHours]);

  await until(S(11));
  await pulse([waitHours], AMBER);
  await close();
}
