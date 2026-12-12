// STEP 01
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

  function person(x, y, color, scale = 1) {
    return new M.VGroup(
      circle(x, y + 0.30 * scale, 0.17 * scale, color),
      panel(x, y - 0.06 * scale, 0.44 * scale, 0.48 * scale, color, color, 0.88)
    );
  }

  function counter(x, y, scale = 1) {
    return [
      person(x, y + 0.55 * scale, TEAL, scale),
      panel(x, y, 1.9 * scale, 0.65 * scale, TEAL),
      line(x - 1.03 * scale, y + 0.33 * scale, x + 1.03 * scale, y + 0.33 * scale, TEAL, 3)
    ];
  }

  const laneX = P ? -1.05 : -1.66;
  const deskX = P ? 2.25 : 3.50;
  const deskY = Y(0.96);
  const laneW = P ? 4.0 : 6.5;
  const lane = panel(laneX, deskY, laneW, 1.12, AMBER, C.card, 0.62);
  const arrows = [0, 1, 2].map(i =>
    text('›', 26, BLUE, laneX + (i - 1) * laneW * 0.26, deskY + 0.02, 0.47, true));
  const clerk = counter(deskX, deskY, P ? 1.06 : 1.16);
  const clerkLabel = text('SERVICE DESK', 20, TEAL, deskX, deskY - 0.67, 2.5, true);
  const people = [0, 1, 2].map(i =>
    person(laneX + (i - 1) * laneW * 0.26 - laneW * 0.09, deskY, i ? AMBER : BLUE));

  const axisY = Y(-1.95);
  const tx = i => (i / 6 - 0.5) * (FW - (P ? 1.30 : 3.0));
  const timeline = [line(tx(0), axisY, tx(6), axisY, MUTED)];
  for (let i = 0; i <= 6; i++) {
    timeline.push(line(tx(i), axisY - 0.08, tx(i), axisY + 0.08, MUTED));
    timeline.push(text(String(i), 19, MUTED, tx(i), axisY - 0.29, 0.55));
  }
  timeline.push(text('MINUTES', 15, MUTED, 0, axisY - 0.65, 2.0, true));

  const arrivals = [0, 1, 3].map(i => circle(tx(i), axisY + 0.20, 0.069, BLUE));
  const serviceY = axisY + 0.57;
  const service = [0, 2, 4].flatMap((i, k) => [
    panel((tx(i) + tx(i + 2)) / 2, serviceY, tx(i + 2) - tx(i) - 0.10, 0.32, TEAL, TEAL, 0.30),
    text(String.fromCharCode(65 + k), 18, INK, (tx(i) + tx(i + 2)) / 2, serviceY, 0.45, true)
  ]);
  const waiting = [1, 3].map(i =>
    line(tx(i) + 0.04, axisY + 0.23, tx(i + 1) - 0.04, axisY + 0.23, AMBER, 5));
  const totalWait = text('Total wait    0 + 1 + 1 = 2 min', 27, AMBER, 0, axisY + 1.11, FW - 1, true);
  const fixedTimeline = [...timeline, ...arrivals, ...service, ...waiting, totalWait];
  const arrivalRate = text('6 arrivals/hour', 26, BLUE, laneX, deskY - 0.81, laneW, true);
  const room = text('ROOM FOR EVERYONE', 16, AMBER, laneX, deskY - 1.16, laneW, true);
  const serviceRate = text('8 services / busy hour', 25, TEAL, deskX, deskY - 1.29, P ? 2.7 : 4.15, true);

  const markX = i => (i - 1) * (P ? 2.28 : 3.07);
  const markY = Y(-1.49);
  const markW = P ? 2.04 : 2.68;
  const marks = ['M /', 'M /', '1'].map((value, i) =>
    text(value, 36, MUTED, markX(i), markY + 0.26, markW - 0.25, true));
  const markPanels = marks.map((_, i) => panel(markX(i), markY, markW, 1.50, C.grid));
  const conditions = ['Arrival gaps', 'Service times', 'One clerk'];
  const colors = [BLUE, TEAL, INK];
  const meanings = conditions.map((value, i) => text(value, 20, colors[i], markX(i), markY - 0.14, markW - 0.23, true));
  const exponential = [0, 1].map(i =>
    text('Exponential', 16, MUTED, markX(i), markY - 0.46, markW - 0.23));
  const independent = text('Independent service times', 23, TEAL, 0, Y(-2.52), FW - 1.0);
  const shorter = text('Shorter times are more common', 23, INK, 0, Y(-2.52), FW - 1.0);

  await until(S(0));
  await change([], [lane, ...arrows, ...clerk, clerkLabel, ...people]);

  await until(S(1));
  await pulse([clerkLabel], TEAL);

  await until(S(2));
  await change([], [...timeline, ...arrivals]);

  await until(S(3));
  await change([], service);
  await pulse([clerk[1]], TEAL);

  await until(S(4));
  await change([], [...waiting, totalWait]);

  await until(S(5));
  await change(fixedTimeline, []);

  await until(S(6));
  await change([], [arrivalRate, room]);

  await until(S(7));
  await change([], [serviceRate]);

  await until(S(8));
  await change([], [...markPanels, ...marks, meanings[0], exponential[0]]);
  await pulse([marks[0]], BLUE);

  await until(S(9));
  await change([], [meanings[1], exponential[1], independent]);
  await pulse([marks[1]], TEAL);

  await until(S(10));
  await change([independent], [shorter]);
  await pulse(meanings.slice(0, 2), INK);

  await until(S(11));
  await change([], [meanings[2]]);
  await pulse([marks[2], clerk[1]], TEAL);
  await close();
}
