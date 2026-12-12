// STEP 02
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

  const cx = P ? 0 : -3.33;
  const cy = P ? 2.22 : -0.10;
  const radius = P ? 2.36 : 2.47;
  const clock = circle(cx, cy, radius, TEAL, 0);
  const inner = circle(cx, cy, radius * 0.53, C.grid, 0);
  const at = (r, angle) => pos(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
  const angleAt = i => Math.PI / 2 - i * Math.PI / 4;
  const marks = Array.from({ length: 8 }, (_, i) => new M.Line({
    start: at(radius * 0.53, angleAt(i)),
    end: at(radius, angleAt(i)), color: MUTED, strokeWidth: 1.8
  }));
  const busySectors = Array.from({ length: 6 }, (_, i) => {
    const arc = Array.from({ length: 13 }, (_, j) => angleAt(i + j / 12));
    const vertices = [
      ...arc.map(angle => at(radius - 0.045, angle)),
      ...arc.reverse().map(angle => at(radius * 0.53 + 0.035, angle))
    ];
    const wedge = new M.Polygon({ vertices, color: TEAL, strokeWidth: 0.8 });
    wedge.setFill(TEAL, 0.45);
    return wedge;
  });
  const mini = counter(cx, cy - 0.32, 0.57);
  const served = person(cx - 0.45, cy - 0.24, BLUE, 0.51);
  const hand = line(cx, cy + radius * 0.59, cx, cy + radius * 0.89, TEAL, 4);

  const rx = P ? 0 : 2.95;
  const py = P ? -2.65 : -0.06;
  const width = P ? 6.76 : 5.96;
  const readout = panel(rx, py, width, P ? 3.52 : 4.44, C.grid);
  const title = text('BUSY SHARE OF AN HOUR', 23, TEAL, rx, py + (P ? 1.30 : 1.64), width - 0.54, true);
  const numerator = text('6 completions / average hour', 26, BLUE, rx, py + 0.64, width - 0.60, true);
  const fractionLine = line(rx - width * 0.34, py + 0.23, rx + width * 0.34, py + 0.23, MUTED);
  const denominator = text('8 completions / busy hour', 26, TEAL, rx, py - 0.16, width - 0.60, true);
  const question = text('6 ÷ 8 = ?', 39, AMBER, rx, py - 1.09, width - 0.62, true);
  const reduced = text('6 ÷ 8 = 3 ÷ 4', 38, AMBER, rx, py - 1.09, width - 0.62, true);
  const result = text('3 ÷ 4 = 0.75 = 75%', 37, TEAL, rx, py - 1.09, width - 0.62, true);
  const longRun = text('Average across many hours', 25, TEAL, rx, py - 1.09, width - 0.58, true);
  const utilization = text('Utilization = arrival rate ÷ service rate', 25, TEAL, rx, py - 1.09, width - 0.58, true);
  const recap = text('6 ÷ 8 = ¾ busy', 37, TEAL, rx, py - 1.09, width - 0.60, true);
  const turn = turnCard(rx, py, width, 3.10, '6 ÷ 8 = ?', 'Write it as a decimal');

  await until(S(0));
  await change([], [clock, inner, ...marks, ...mini, served, hand]);
  await pulse([hand], TEAL);

  await until(S(1));
  await change([], [readout, title]);

  await until(S(2));
  await change([], [numerator]);

  await until(S(3));
  await change([], [fractionLine, denominator]);

  await until(S(4));
  await change([], [question]);
  await pulse([question], AMBER);

  const fraction = [readout, title, numerator, fractionLine, denominator];
  await countdown(turn, 5, [...fraction, question]);

  await until(S(6));
  await change(turn.parts, [...fraction, reduced]);

  await until(S(7));
  await change([reduced, hand], [result]);
  for (const wedge of busySectors) {
    await change([], [wedge], 0.13);
  }

  await until(S(8));
  await change([result], [longRun]);
  await pulse([longRun], TEAL);

  await until(S(9));
  await change([longRun], [utilization]);

  await until(S(10));
  await change([utilization], [recap]);
  await pulse([recap], TEAL);

  await until(S(11));
  await pulse([numerator, denominator], BLUE);
  await close();
}
