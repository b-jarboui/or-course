// STEP 04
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


  const graphX = -width / 2 + (P ? 0.76 : 0.85);
  const graphW = P ? 5.76 : 7.52;
  const u = graphW / 28;
  const ageX = graphX + 12 * u;
  const rowA = P ? 2.01 : 0.78;
  const rowB = P ? -0.20 : -0.76;
  const h = P ? 0.58 : 0.43;
  const ghost = box(26 * u, h, graphX + 13 * u, rowB, C.grid, BLUE, 0.10, 0.07);
  const marker = line(ageX, rowB - 0.52, ageX, rowA + 0.47, GOLD, 2.5);
  const age = tag('Age 12 h', GOLD, ageX, top - 0.43, 2.45);
  const short = bar(0, 10, 2, graphX, rowA, u, h);
  const long = bar(0, 12, 2, graphX, rowB, u, h);
  const natural = text('Would run 26 h', 23, C.ink,
    graphX + (P ? 4.32 : 5.62), rowB + 0.43, P ? 2.46 : 3.0, 0.43);

  function cycleDetail(label, cost, run, total, y, color) {
    const detailsX = P ? 0 : width / 2 - 2.15;
    const labelY = y + (P ? 0.54 : 0.39);
    const billX = P ? 1.79 : detailsX;
    const billY = y + (P ? 0.57 : 0.38);
    const totalY = y - (P ? 0.65 : 0.27);
    return [
      text(label, 24, color, graphX + 0.93, labelY, 1.84, 0.46),
      tag(cost + ' coins', GOLD, billX, billY, P ? 2.45 : 3.25),
      text(run + ' + 2 = ' + total + ' h', 30, C.ink, detailsX, totalY, 3.15, 0.61)
    ];
  }

  const shortDetails = cycleDetail('Failure', 60, 10, 12, rowA, BLUE);
  const longDetails = cycleDetail('Planned change', 20, 12, 14, rowB, C.green);
  const footerY = P ? -2.70 : -1.85;
  const meanBill = text('60 + 20 = 80  ·  80 ÷ 2 = 40 coins', 34, GOLD, 0, footerY, width - 0.7, 0.64);
  const meanHours = text('12 + 14 = 26  ·  26 ÷ 2 = 13 h', 30, C.ink, 0,
    P ? -2.22 : -1.60, width - 0.75, 0.52);
  const rate = text('40 ÷ 13 ≈ 3.08 coins/h', 35, GOLD, 0, P ? -3.30 : -2.15, width - 0.75, 0.57);

  await until(S(0));
  await enter([frame()], beatTime(0, 0.45));
  await play(...[marker, age].map(item => new M.FadeIn(item, {
    shift: [-0.45, 0, 0], runTime: beatTime(0, 1.00)
  })));
  [marker, age].forEach(item => shown.add(item));
  await until(S(1));
  await enter([short.run, short.stop, ...shortDetails], beatTime(1, 1.35), true);
  await until(S(2));
  await enter([ghost, natural], beatTime(2));
  await leave([ghost, natural], beatTime(2, 0.63));
  await enter([long.run, long.stop, ...longDetails], beatTime(2, 1.20), true);
  await until(S(3));
  await enter([meanBill], beatTime(3));
  await calm(3, [shortDetails[1], longDetails[1]], GOLD);
  await until(S(4));
  await leave([meanBill]);
  await enter([meanHours, rate], beatTime(4, 1.35), true);

  function plan(title, cost, availability, x, y, w, color) {
    const planHeight = P ? 2.80 : 2.58;
    return {
      base: [box(w, planHeight, x, y, color, C.bg),
        text(title, 27, color, x, y + 0.80, w - 0.42, 0.54)],
      cost: text(cost, 37, GOLD, x, y + 0.16, w - 0.40, 0.65),
      share: text(availability, 32, BLUE, x, y - 0.62, w - 0.40, 0.60)
    };
  }

  const planW = P ? 6.20 : 5.18;
  const waiting = plan('Wait for failure', '3 coins/h', '90% available',
    P ? 0 : -2.87, P ? 2.16 : 0.24, planW, C.green);
  const replacing = plan('Replace at age 12 h', '≈ 3.08 coins/h', '11 ÷ 13 ≈ 84.6% available',
    P ? 0 : 2.87, P ? -0.86 : 0.24, planW, C.violet);
  const working = text('10 + 12 = 22  ·  22 ÷ 2 = 11 h', 32, BLUE, 0,
    P ? -3.20 : -1.80, width - 0.79, 0.62);

  await until(S(5));
  await clear();
  await enter([frame(), ...waiting.base, ...replacing.base, waiting.cost, replacing.cost], beatTime(5, 1.35), true);
  await calm(5, [waiting.cost], C.green);
  await until(S(6));
  await enter([working], beatTime(6));
  await enter([replacing.share], beatTime(6));
  await until(S(7));
  await enter([waiting.share], beatTime(7));
  await calm(7, [waiting.cost, waiting.share], C.green);

  const ovenX = P ? 0 : -3.52;
  const ovenY = P ? 2.15 : -0.25;
  const oven = [
    box(3.22, 2.40, ovenX, ovenY, '#9eacd2', '#354363'),
    box(2.65, 1.30, ovenX, ovenY - 0.26, '#9eacd2', '#191d31', 1),
    box(1.70, 0.12, ovenX, ovenY + 0.40, '#aebce0', '#aebce0', 1, 0.04),
    line(ovenX - 1.01, ovenY - 0.62, ovenX + 1.01, ovenY - 0.62, '#64749b'),
    ...[-0.29, 0.29].map(dx => circle(0.125, ovenX + dx, ovenY + 0.83, C.ink, '#6d7eaa')),
    ...Array.from({ length: 6 }, (_, j) => {
      const a = ovenX - 0.82 + j * 0.27;
      const dy = j % 2 === 0 ? -0.11 : -0.42;
      return line(a, ovenY + dy, a + 0.27, ovenY - 0.53 - dy, '#fb923c', 3);
    }),
    text('Bakery oven', 25, C.ink, ovenX, ovenY - 1.58, 3.2, 0.54)
  ];
  const ovenStatsX = P ? 0 : 2.25;
  const fails = tag('Heating part fails at 18 h', BLUE, ovenStatsX, P ? -0.12 : 1.23, 5.85);
  const stop = tag('2 h to change the part', GOLD, ovenStatsX, P ? -1.16 : 0.39, 5.85);
  const billFail = tag('Failure  ·  60 coins', GOLD, ovenStatsX, P ? -2.20 : -0.45, 5.85);
  const billPlan = tag('Change at 8 h  ·  20 coins', GOLD, ovenStatsX, P ? -3.24 : -1.29, 5.85);

  await until(S(8));
  await clear();
  await enter([frame(), ...oven], beatTime(8, 1.15), true);
  await enter([fails], beatTime(8));
  await enter([stop], beatTime(8));
  await enter([billFail], beatTime(8));
  await enter([billPlan], beatTime(8));

  function ovenRow(title, work, y, cost, color) {
    const x = P ? -2.96 : -5.60;
    const scale = P ? 0.292 : 0.332;
    const bars = bar(0, work, 2, x, y, scale, P ? 0.60 : 0.41);
    const caption = text(title, 25, color, x + (P ? 1.41 : 1.67), y + (P ? 0.72 : 0.60),
      P ? 2.80 : 3.30, 0.51);
    const textX = P ? 0 : 3.30;
    const total = work + 2;
    const totalLine = text(work + ' + 2 = ' + total + ' h', 28, C.ink,
      textX, y + (P ? -0.65 : 0.61), P ? 6.10 : 4.80, 0.52);
    const share = text(work + ' ÷ ' + total + ' = ' + (100 * work / total) + '%', 31, BLUE,
      P ? -1.57 : textX, y + (P ? -1.40 : 0.02), P ? 3.0 : 4.80, 0.55);
    const rate = text(cost + ' ÷ ' + total + ' = ' + (cost / total) + ' coins/h', 31, GOLD,
      P ? 1.57 : textX, y + (P ? -1.40 : -0.59), P ? 3.0 : 4.80, 0.55);
    return { parts: [caption, bars.run, bars.stop], total: totalLine, share, rate };
  }

  const ovenWait = ovenRow('Wait for failure', 18, P ? 2.43 : 0.84, 60, C.green);
  const ovenPlan = ovenRow('Change at age 8 h', 8, P ? -1.23 : -1.07, 20, C.violet);

  await until(S(9));
  await leave([...oven, fails, stop, billFail, billPlan]);
  await enter([...ovenWait.parts, ovenWait.total, ovenWait.share, ovenWait.rate], beatTime(9, 1.70), true);
  await until(S(10));
  await enter([...ovenPlan.parts, ovenPlan.total, ovenPlan.share, ovenPlan.rate], beatTime(10, 1.70), true);

  function control(label, value, x, y, w, fraction, color) {
    const low = x - w / 2 + 0.56;
    const high = x + w / 2 - 0.56;
    const knobX = low + (high - low) * fraction;
    const railY = y - 0.49;
    const knob = circle(0.13, knobX, railY, color);
    return { knob, parts: [
      box(w, 1.72, x, y, C.grid, C.bg),
      text(label, 26, C.ink, x - 0.66, y + 0.30, w - 1.78, 0.54),
      tag(value, color, x + w / 2 - 0.75, y + 0.30, 1.16),
      line(low, railY, high, railY, C.muted, 3),
      line(low, railY, knobX, railY, color, 3),
      knob
    ] };
  }

  const controlW = P ? 6.12 : 5.46;
  const replacementAge = control('Replacement age', '8 h', P ? 0 : -2.87, P ? 2.60 : 0.90, controlW, 0.37, C.violet);
  const serviceTime = control('Service time', '2 h', P ? 0 : 2.87, P ? 0.55 : 0.90, controlW, 0.28, GOLD);
  const summary = [
    text('Average uptime ÷ average total time', 30, BLUE, 0, P ? -1.43 : -0.55, width - 0.65, 0.64),
    text('Average cost ÷ average total time', 30, GOLD, 0, P ? -2.33 : -1.23, width - 0.65, 0.64),
    tag('Practise in the application', C.green, 0, P ? -3.67 : -2.03, width - 0.72)
  ];

  await until(S(11));
  await leave([...ovenWait.parts, ovenWait.total, ovenWait.share, ovenWait.rate,
    ...ovenPlan.parts, ovenPlan.total, ovenPlan.share, ovenPlan.rate]);
  await enter(summary.slice(0, 2), beatTime(11, 1.05), true);
  await enter([...replacementAge.parts, ...serviceTime.parts], beatTime(11, 1.20), true);
  await calm(11, [replacementAge.knob, serviceTime.knob], C.green);
  await enter([summary[2]], beatTime(11));
  await finish(11);

}
