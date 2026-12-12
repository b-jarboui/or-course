// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const BLUE = '#63a8ff';
  const GOLD = C.amber;
  const center = P ? -0.30 : -0.20;
  const width = FW - (P ? 0.72 : 1.50);
  const height = P ? 9.25 : 4.60;
  const top = center + height / 2;
  const bottom = center - height / 2;
  const at = (x, y) => [x, y, 0];
  const shown = new Set();

  function box(w, h, x, y, stroke = C.line, fill = C.card, opacity = 0.96, radius = 0.17) {
    const shape = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: radius, color: stroke, strokeWidth: 1.5
    });
    shape.setFill(fill, opacity);
    shape.moveTo(at(x, y));
    return shape;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({ start: at(x1, y1), end: at(x2, y2), color, strokeWidth });
  }

  function circle(r, x, y, color, fill = color, opacity = 1, strokeWidth = 1.5) {
    const shape = new M.Circle({ radius: r, color, strokeWidth });
    shape.setFill(fill, opacity);
    shape.moveTo(at(x, y));
    return shape;
  }

  function text(value, size, color, x, y, maxW = width - 0.50, maxH = 0.66) {
    const item = T(value, size, color, false, true);
    const scale = Math.min(1, maxW / item.getWidth(), maxH / item.getHeight());
    if (scale < 1) item.scale(scale);
    item.moveTo(at(x, y));
    return item;
  }

  function tag(value, color, x, y, maxW = width - 0.60) {
    const item = pill(value, color, P ? 20 : 19);
    if (item.getWidth() > maxW) item.scale(maxW / item.getWidth());
    item.moveTo(at(x, y));
    return item;
  }

  const frame = () => box(width, height, 0, center);
  const beatTime = (i, cap = 0.85) => Math.min(cap, Math.max(0.10, (E(i) - S(i)) * 0.28));
  const fadeIn = (item, runTime) => new M.FadeIn(item, { runTime });
  const fadeOut = (item, runTime) => new M.FadeOut(item, { runTime });

  async function enter(items, duration = 0.60, stagger = false) {
    const animations = items.map(item => fadeIn(item, duration));
    await play(...(stagger
      ? [new M.LaggedStart(animations, { lagRatio: 0.13, runTime: duration })]
      : animations));
    items.forEach(item => shown.add(item));
  }

  async function leave(items, duration = 0.32) {
    const visible = items.filter(item => shown.has(item));
    if (!visible.length) return;
    await play(...visible.map(item => fadeOut(item, duration)));
    visible.forEach(item => shown.delete(item));
  }

  async function clear(duration = 0.32) {
    await leave([...shown], duration);
  }

  async function calm(i, items, color) {
    await play(...items.map(item => new M.Indicate(item, {
      color, scaleFactor: 1.025, runTime: beatTime(i, 0.95)
    })));
  }

  async function finish(i) {
    const duration = beatTime(i, 0.55);
    await until(E(i) - duration);
    await clear(duration);
  }

  function bar(start, working, stopped, x, y, unit, h) {
    const segment = (from, length, color) =>
      box(length * unit, h, x + (from + length / 2) * unit, y,
        color, color, 0.70, Math.min(0.08, length * unit / 3));
    return {
      run: segment(start, working, BLUE),
      stop: segment(start + working, stopped, GOLD)
    };
  }


  // V1 YOUR TURN card: place the text separately and drain the dot ring in order.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2
    });
    bg.setFill(C.card, 0.96);
    bg.moveTo(at(cx, cy));
    const head = text('YOUR TURN', 30, GOLD, cx, cy + h / 2 - 0.42, w - 0.5, 0.58);
    const a = text(line1, 44, C.ink, cx, cy + 0.37, w - 0.5, 0.70);
    const b = text(line2, 35, C.ink, cx, cy - 0.38, w - 0.5, 0.62);
    const r = 0.30;
    const ry = cy - h / 2 + 0.53;
    const track = circle(r, cx, ry, C.grid, C.card, 0);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      return circle(0.055, cx + r * Math.cos(angle), ry + r * Math.sin(angle), GOLD, GOLD, 1, 0);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await play(new M.LaggedStart(card.dots.map(dot => new M.FadeOut(dot)), {
      lagRatio: 1, runTime: E(i) - S(i)
    }));
    card.dots.forEach(dot => shown.delete(dot));
  }

  const rowX = -width / 2 + (P ? 0.62 : 0.88);
  const span = width - (P ? 1.55 : 3.42);
  const scale = span / 28;
  const rowYs = P ? [2.16, -0.02] : [0.80, -0.57];

  function cycleRow(name, working, y, x, u, labelWidth, compact = false) {
    const bars = bar(0, working, 2, x, y, u, compact ? 0.31 : (P ? 0.63 : 0.47));
    const label = text(name, compact ? 20 : 24, C.ink, x + labelWidth / 2, y + 0.49, labelWidth, 0.47);
    const total = x + (working + 2) * u;
    const marks = [circle(0.08, x, y, C.green), circle(0.08, total, y, C.green)];
    return { ...bars, marks, parts: [bars.run, bars.stop, ...marks, label] };
  }

  const short = cycleRow('Short cycle', 10, rowYs[0], rowX, scale, 2.05);
  const long = cycleRow('Long cycle', 26, rowYs[1], rowX, scale, 2.05);
  const legend = [
    tag('Working', BLUE, -1.37, top - 0.46, 2.55),
    tag('Stopped', GOLD, 1.37, top - 0.46, 2.55)
  ];
  const totalX = P ? 0.35 : width / 2 - 1.64;
  const totalY = y => P ? y - 0.92 : y;
  const shortTotal = text('10 + 2 = 12 h', 31, C.ink, totalX, totalY(rowYs[0]), 2.75, 0.59);
  const longTotal = text('26 + 2 = 28 h', 31, C.ink, totalX, totalY(rowYs[1]), 2.75, 0.59);
  const sum = text('12 + 28 = 40 h', 32, C.ink, 0, P ? -1.98 : -1.42, width - 0.7, 0.57);
  const average = text('40 ÷ 2 = 20 h per cycle', 37, C.green, 0, P ? -3.12 : -2.07, width - 0.7, 0.66);

  await until(S(0));
  await enter([frame(), ...short.parts, ...long.parts, ...legend], beatTime(0, 1.40), true);
  await until(S(1));
  await calm(1, [...short.marks, ...long.marks], C.green);
  await until(S(2));
  await enter([shortTotal], beatTime(2));
  await calm(2, [short.stop, short.marks[1]], GOLD);
  await until(S(3));
  await enter([longTotal], beatTime(3));
  await calm(3, [long.stop, long.marks[1]], GOLD);
  await until(S(4));
  await enter([sum, average], beatTime(4, 1.50), true);

  const smallX = P ? -2.68 : -width / 2 + 0.55;
  const smallScale = (P ? 5.36 : 5.32) / 28;
  const reminderShort = cycleRow('Short cycle', 10, P ? -1.83 : 0.68, smallX, smallScale, 1.75, true);
  const reminderLong = cycleRow('Long cycle', 26, P ? -3.00 : -0.56, smallX, smallScale, 1.75, true);
  const reminder = text('20 total hours per cycle', 25, C.green, P ? 0 : smallX + 2.66,
    P ? -3.89 : -1.44, P ? 6.0 : 5.4, 0.58);
  const card = turnCard(P ? 0 : 2.98, P ? 1.75 : center, P ? 6.30 : 5.30, P ? 3.75 : 3.68,
    '18 ÷ 20', 'What percentage is working?');

  await until(S(5));
  await leave([...short.parts, ...long.parts, ...legend, shortTotal, longTotal, sum, average]);
  await enter([...reminderShort.parts, ...reminderLong.parts, reminder, ...card.parts, ...card.dots], beatTime(5, 0.98));
  await until(S(6));
  await countdown(card, 6);

  const percentX = -width / 2 + 0.69;
  const percentW = width - 1.38;
  const percentY = P ? -0.30 : -0.36;
  const percent = bar(0, 90, 10, percentX, percentY, percentW / 100, P ? 0.94 : 0.65);
  const result = text('18 ÷ 20 = 0.9 = 90%', 49, C.ink, 0, P ? 1.90 : 1.26, width - 0.9, 0.90);
  const available = tag('Availability', BLUE, 0, P ? 0.85 : 0.54, 3.0);
  const work = text('90 h working', 31, BLUE, P ? -1.55 : -2.70, P ? -1.81 : -1.20, P ? 2.80 : 4.0);
  const wait = text('10 h stopped', 31, GOLD, P ? 1.55 : 2.70, P ? -1.81 : -1.20, P ? 2.80 : 4.0);
  const hundred = text('Per 100 elapsed hours', 24, C.ink, 0, P ? -2.88 : -1.88, width - 0.80, 0.60);

  await until(S(7));
  await leave([...card.parts, ...reminderShort.parts, ...reminderLong.parts, reminder]);
  await enter([result, available, percent.run, percent.stop], beatTime(7, 1.30), true);
  await until(S(8));
  await enter([work, wait, hundred], beatTime(8, 1.05), true);
  await until(S(9));
  await leave([result, available, percent.run, percent.stop, work, wait, hundred]);
  await enter([...short.parts, ...long.parts, shortTotal, longTotal, ...legend], beatTime(9));
  await calm(9, [short.marks[1], long.marks[1]], C.green);
  await until(S(10));
  const ratio = text('18 ÷ 20 = 36 ÷ 40 = 90%', 39, BLUE, 0, P ? -2.42 : -1.91, width - 0.9, 0.73);
  await enter([ratio], beatTime(10));
  await until(S(11));
  await calm(11, [ratio], BLUE);
  await finish(11);

}
