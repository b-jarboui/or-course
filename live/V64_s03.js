// STEP 03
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

  function bracket(left, right, y, color = C.green) {
    return [
      line(left, y + 0.13, left, y, color),
      line(left, y, right, y, color),
      line(right, y, right, y + 0.13, color)
    ];
  }

  function timeline(y, x, span, { bills = false, label = 'Elapsed hours', h = 0.48 } = {}) {
    const u = span / 40;
    const p = hour => x + hour * u;
    const short = bar(0, 10, 2, x, y, u, h);
    const long = bar(12, 26, 2, x, y, u, h);
    const dots = [0, 12, 40].map(hour => circle(0.10, p(hour), y - h / 2, C.green));
    const ticks = [0, 12, 40].map(hour =>
      text(String(hour), 22, C.green, p(hour), y - h / 2 - 0.38, 0.70, 0.47));
    const runLabels = [text('10 h', 25, C.ink, p(5), y + h / 2 + 0.29, 9.5 * u, 0.42),
      text('26 h', 25, C.ink, p(25), y + h / 2 + 0.29, 23 * u, 0.42)];
    const heading = text(label, 27, C.ink, p(20), y + h / 2 + 1.18, span, 0.58);
    const tags = bills ? [10, 38].map(hour => {
      const tx = hour === 38 ? p(40) - 0.64 : p(hour);
      return [
        line(p(hour), y + h / 2, tx, y + h / 2 + 0.66, GOLD, 1.4),
        tag('60 coins', GOLD, tx, y + h / 2 + 0.79, span * 0.36)
      ];
    }) : [];
    const core = [heading, short.run, short.stop, long.run, long.stop, ...dots, ...ticks, ...runLabels];
    return { core, parts: [...core, ...tags.flat()], short, long, dots, ticks, tags, heading, p, runLabels };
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

  const span = width - (P ? 1.24 : 1.88);
  const time = timeline(P ? 1.75 : 0.30, -span / 2, span, { bills: true, h: P ? 0.70 : 0.48 });
  const billTags = time.tags.map(parts => parts[1]);
  const bracketY = P ? 0.42 : -0.77;
  const elapsedBracket = bracket(time.p(0), time.p(40), bracketY, C.green);
  const elapsed = text('40 elapsed hours', 27, C.green, 0, bracketY - 0.36, width - 1.10, 0.49);
  const footerY = P ? -2.32 : -1.63;
  const money = text('60 + 60 = 120 coins', 40, GOLD, 0, footerY, width - 0.80, 0.73);

  await until(S(0));
  await enter([frame(), ...time.core], beatTime(0));
  await enter(time.tags.flat(), beatTime(0, 1.30), true);
  await until(S(1));
  await calm(1, billTags, GOLD);
  await until(S(2));
  await calm(2, [time.dots[0], time.dots[1], time.dots[2]], C.green);
  await until(S(3));
  await enter([money], beatTime(3));
  await until(S(4));
  await enter([...elapsedBracket, elapsed], beatTime(4));
  await calm(4, [time.short.stop, time.long.stop], GOLD);

  const reminderWidth = P ? 5.55 : 5.25;
  const reminderX = P ? -reminderWidth / 2 : -width / 2 + 0.60;
  const reminderY = P ? -2.60 : -0.32;
  const reminder = timeline(reminderY, reminderX, reminderWidth, { bills: true, label: 'Hours between renewals', h: 0.37 });
  const reminderBracket = bracket(reminder.p(0), reminder.p(40), reminderY - 0.91, C.green);
  const reminderTotal = text('40 elapsed hours', 24, C.green, reminder.p(20), reminderY - 1.26, reminderWidth);
  const card = turnCard(P ? 0 : 2.98, P ? 1.65 : center, P ? 6.30 : 5.30, P ? 3.72 : 3.68,
    '120 coins ÷ 40 hours', 'How many coins per hour?');

  await until(S(5));
  await leave([...time.parts, ...elapsedBracket, elapsed, money]);
  await enter([...reminder.parts, ...reminderBracket, reminderTotal, ...card.parts, ...card.dots], beatTime(5, 1.10));
  await until(S(6));
  await countdown(card, 6);

  const answerY = P ? -2.14 : -1.78;
  const result = text('120 ÷ 40 = 3', 50, GOLD, 0, answerY, width - 1.02, 0.78);
  const unit = text('coins per elapsed hour', 25, C.ink, 0, answerY - (P ? 0.84 : 0.49), width - 1.02, 0.47);
  const amountAverage = text('120 ÷ 2 = 60 coins', 32, GOLD, P ? 0 : -2.75, P ? -1.62 : -1.56, P ? 5.8 : 5.1, 0.63);
  const hourAverage = text('40 ÷ 2 = 20 hours', 32, C.green, P ? 0 : 2.75, P ? -2.53 : -1.56, P ? 5.8 : 5.1, 0.63);
  const averageResult = text('60 ÷ 20 = 3', 49, GOLD, 0, answerY, width - 1.02, 0.78);
  const rateRule = tag('Average cost ÷ average total time', C.green, 0, P ? -4.15 : 1.75, width - 1.0);

  await until(S(7));
  await leave([...card.parts, ...reminder.parts, ...reminderBracket, reminderTotal]);
  await enter([...time.parts, ...elapsedBracket, elapsed, result, unit], beatTime(7, 1.35), true);
  await until(S(8));
  await leave([result, unit]);
  await enter([amountAverage, hourAverage], beatTime(8, 1.10), true);
  await until(S(9));
  await leave([amountAverage, hourAverage]);
  await enter([averageResult, unit], beatTime(9));
  await calm(9, [time.short.stop, time.long.stop], GOLD);
  await until(S(10));
  // The rule takes the heading's place in landscape.
  if (!P) await leave([time.heading]);
  await enter([rateRule], beatTime(10));
  await until(S(11));
  await calm(11, [averageResult, unit], GOLD);
  await finish(11);

}
