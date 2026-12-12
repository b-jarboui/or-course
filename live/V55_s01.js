// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P } = L;
  const CYAN = '#38BDF8', PINK = '#F472B6', GOLD = '#FBBF24';
  const WHITE = '#F1F5F9', MUTED = '#94A3B8', PANEL = '#1E293B', GRID = '#475569';
  const W = P ? 7 : 11.8;
  const H = P ? 8.8 : 4.45;
  const pos = (x, y) => [x, y, 0];
  const at = (i, part) => until(S(i) + (E(i) - S(i)) * part);
  const live = new Set();

  function text(value, x, y, size, color = WHITE, width = W - 0.4) {
    const label = T(value, size, color, false, true);
    label.scale(Math.min(1, width / label.getWidth()));
    label.moveTo(pos(x, y));
    return label;
  }

  function panel(x, y, width, height, color = GRID) {
    const item = new M.RoundedRectangle({ width, height, cornerRadius: 0.18, color, strokeWidth: 2 });
    item.setFill(PANEL, 0.96);
    item.moveTo(pos(x, y));
    return item;
  }

  async function enter(parts, runTime = 0.37, shift) {
    await play(...parts.map(item => new M.FadeIn(item, { runTime, shift })));
    parts.forEach(item => live.add(item));
  }

  async function leave(parts, runTime = 0.3) {
    if (!parts.length) return;
    await play(...parts.map(item => new M.FadeOut(item, { runTime })));
    parts.forEach(item => live.delete(item));
  }

  const pulse = (item, color = GOLD) => play(new M.Indicate(item, { color, scaleFactor: 1.05, runTime: 0.55 }));
  const line = (x1, y1, x2, y2, color, strokeWidth = 4) => new M.Line({
    start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth
  });

  function person(x, y, color, size) {
    const head = new M.Circle({ radius: 0.16 * size, color, strokeWidth: 2 });
    head.setFill(color, 0.85);
    head.moveTo(pos(x, y + 0.28 * size));
    const foot = y - 0.45 * size;
    return [head, line(x, y + 0.06 * size, x, y - 0.22 * size, color),
      line(x - 0.2 * size, y - 0.04 * size, x + 0.2 * size, y - 0.04 * size, color),
      line(x, y - 0.22 * size, x - 0.2 * size, foot, color),
      line(x, y - 0.22 * size, x + 0.2 * size, foot, color)];
  }

  const laneX = W * 0.23;
  const positions = [-laneX, laneX];
  const counterY = H * 0.19;
  const serviceY = H * 0.19 - (P ? 1.25 : 0.79);
  const queueY = -H * 0.24;
  const rowY = -H * 0.41;

  function clerk(index, color) {
    const x = positions[index];
    const counter = panel(x, counterY, W * 0.36, P ? 0.83 : 0.58, color);
    return { counter, parts: [
      ...person(x, counterY + (P ? 1.03 : 0.77), color, P ? 1.28 : 1.12),
      counter, text(`Clerk ${index + 1}`, x, counterY, 27, WHITE, W * 0.34)
    ] };
  }

  // The card and dot countdown follow the approved V1 card.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2 });
    bg.setFill(PANEL, 0.96);
    bg.moveTo(pos(cx, cy));
    const head = text('YOUR TURN', cx, cy + h / 2 - 0.30, 26, GOLD, w - 0.5);
    const a = text(line1, cx, cy + 0.22, 34, WHITE, w - 0.5);
    const b = text(line2, cx, cy - 0.21, 34, WHITE, w - 0.5);
    const r = 0.28, ry = cy - h / 2 + 0.43;
    const track = new M.Circle({ radius: r, color: GRID, strokeWidth: 1.5 });
    track.moveTo(pos(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo(pos(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = Math.max(0.5, E(i) - S(i) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  const first = clerk(0, CYAN);
  const second = clerk(1, PINK);
  const sign = text('SERVICE DESK', 0, H * 0.43, 35, CYAN);
  const room = panel(0, 0, W, H);
  const queue = [
    line(-W * 0.38, queueY - 0.38, W * 0.11, queueY - 0.38, GRID, 2),
    new M.Arrow({ start: pos(W * 0.16, queueY), end: pos(W * 0.32, queueY), color: GOLD, strokeWidth: 3 }),
    text('ONE WAITING LINE', W * 0.02, queueY + 0.48, 22, MUTED, W * 0.40)
  ];
  const waiting = [person(W * 0.02, queueY, GOLD, 0.86), person(-W * 0.14, queueY, MUTED, 0.86),
    person(-W * 0.30, queueY, MUTED, 0.86)];
  const served = positions.map(x => person(x, serviceY, WHITE, 0.95));
  let note = [];

  async function callout(value, color = WHITE) {
    await leave(note);
    note = [panel(0, rowY, W * 0.9, P ? 0.95 : 0.57, color), text(value, 0, rowY, P ? 28 : 30, color, W * 0.83)];
    await enter(note);
  }

  await until(S(0));
  await enter([room, sign]);

  await until(S(1));
  await pulse(sign, CYAN);

  await until(S(2));
  await enter(first.parts);
  await at(2, 0.27);
  await enter([...queue, ...served[0], ...waiting[0], ...waiting[1]]);
  await at(2, 0.73);
  await callout('Room for everyone to wait');

  await until(S(3));
  await callout('6 arrivals / hour', CYAN);
  await at(3, 0.44);
  await enter(waiting[2]);
  await at(3, 0.76);
  await callout('Poisson arrivals • 6 / hour', CYAN);

  await until(S(4));
  await callout('8 served / hour per busy clerk', CYAN);
  await at(4, 0.42);
  await callout('Independent exponential service', CYAN);
  await at(4, 0.72);
  await pulse(first.counter, CYAN);

  await until(S(5));
  await callout('22.5 minutes average wait', GOLD);
  await at(5, 0.49);
  await callout('4 coins per customer-hour of waiting', GOLD);
  await at(5, 0.78);
  await callout('9 coins / hour in waiting costs', GOLD);

  await until(S(6));
  await callout('Second clerk wage • 8 coins / hour', GOLD);

  await until(S(7));
  await enter(second.parts, 0.65, pos(0.55, 0));
  await enter(served[1]);
  await leave(waiting[0]);
  await pulse(queue[2]);

  await until(S(8));
  await leave([...served.flat(), ...waiting[1], ...waiting[2]]);
  await callout('Empty desk • 0 departures / hour', GOLD);
  await at(8, 0.55);
  await enter(served[0]);
  await callout('One busy clerk • 8 departures / hour', GOLD);

  await until(S(9));
  await leave(note);
  note = [];
  await enter([...served[1], ...waiting[0]]);
  const card = turnCard(0, P ? -H * 0.34 : -1.52, W * 0.93, P ? 2.55 : 2.2,
    'Count the busy clerks', 'Add their departure rates');
  const exerciseWaiting = person(W * 0.40, serviceY, GOLD, 0.85);
  await leave([...queue, ...waiting[0]]);
  await enter(exerciseWaiting);
  await enter([...card.parts, ...card.dots]);

  await countdown(card, 10);

  await until(S(11));
  await leave([...card.parts, ...exerciseWaiting]);
  await enter([...queue, ...waiting[0]]);
  await callout('Two in service • one waiting', WHITE);
  await at(11, 0.20);
  await callout('8 + 8 = 16 departures / hour', GOLD);
  await at(11, 0.43);
  await enter([...waiting[1], ...waiting[2]]);
  await pulse(note[1]);
  await at(11, 0.78);
  await pulse(queue[2]);

  await until(Math.max(S(11), E(11) - 0.38));
  await leave([...live], 0.38);
}
