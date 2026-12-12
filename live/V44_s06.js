// STEP 06
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;

  const pos = (x, y) => [x, y, 0];
  const live = new Set();

  function text(value, x, y, { size = 32, color = C.ink, width = P ? 6.6 : 12, mono = false } = {}) {
    const label = T(value, size, color, mono, true);
    const measured = label.getWidth();
    if (measured > width) label.scale(width / measured);
    label.moveTo(pos(x, y));
    return label;
  }

  function box(x, y, width, height, color = C.grid, fill = C.card) {
    const shape = new M.RoundedRectangle({ width, height, cornerRadius: 0.16, color, strokeWidth: 2 });
    shape.setFill(fill, 0.96);
    shape.moveTo(pos(x, y));
    return shape;
  }

  const duration = i => Math.min(0.8, Math.max(0.05, (E(i) - S(i)) * 0.42));

  async function change(i, { in: incoming = [], out: outgoing = [], pulse = [], color = C.ink } = {}) {
    await until(S(i));
    const enter = incoming.flat(Infinity);
    const leave = outgoing.flat(Infinity).filter(m => live.has(m));
    const focus = pulse.flat(Infinity).filter(m => live.has(m) && !leave.includes(m));
    const t = duration(i);
    if (leave.length) await play(...leave.map(m => new M.FadeOut(m, { runTime: t * 0.65 })));
    const animations = [
      ...enter.map(m => new M.FadeIn(m, { runTime: t })),
      ...focus.map(m => new M.Indicate(m, { color, scaleFactor: 1.04, runTime: t }))
    ];
    if (animations.length) await play(...animations);
    leave.forEach(m => live.delete(m));
    enter.forEach(m => live.add(m));
  }

  async function finish(last) {
    const end = E(last);
    const t = Math.min(0.55, (end - S(last)) * 0.16);
    await until(end - t);
    if (live.size) await play(...[...live].map(m => new M.FadeOut(m, { runTime: t })));
  }

  const line = (x1, y1, x2, y2, color = C.muted, strokeWidth = 2) =>
    new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });

  function dot(x, y, radius, color) {
    const mark = new M.Circle({ radius, color, strokeWidth: 0 });
    mark.setFill(color, 1);
    mark.moveTo(pos(x, y));
    return mark;
  }

  function tag(value, x, y, width, color, height = 0.72, size = 25) {
    return [box(x, y, width, height, color), text(value, x, y + 0.05, { color, size, width: width - 0.28 })];
  }

  function kiosk(x, y, k, color, cart = false) {
    const post = dx => line(x + dx * k, y - 0.55 * k, x + dx * k, y + 0.66 * k, color, 3);
    const awning = new M.Polygon({ vertices: [[-1.05, 0.45], [-0.84, 0.91], [0.84, 0.91], [1.05, 0.45]]
      .map(([a, b]) => pos(x + a * k, y + b * k)), color, strokeWidth: 2 });
    awning.setFill(color, 0.95);
    const display = [-0.43, 0, 0.43].map(dx => dot(x + dx * k, y - 0.04 * k, 0.10 * k, C.amber));
    const counter = box(x, y - 0.34 * k, 1.9 * k, 0.53 * k, color);
    const trim = [-0.44, 0.44].map(dx => line(x + dx * k, y + 0.47 * k, x + dx * 0.8 * k, y + 0.89 * k, C.card, 4));
    const base = cart ? [-0.56, 0.56].map(dx => dot(x + dx * k, y - 0.72 * k, 0.15 * k, C.muted)) : [];
    return [post(-0.79), post(0.79), counter, awning, trim, display, base];
  }

  function bars(rows, y) {
    const width = P ? 5.9 : 8.8;
    const x = -width / 2;
    return rows.map(({ name, amount, color, max }, i) => {
      const cy = y - i * (P ? 2.0 : 1.38);
      const length = width * amount / max;
      const fill = box(x + length / 2, cy, length, P ? 0.68 : 0.52, color, color);
      return [
        text(name, x + 1.05, cy + 0.66, { size: 25, color, width: 2.1 }),
        box(0, cy, width, P ? 0.68 : 0.52),
        fill,
        text(amount.toFixed(1), x + length - 0.48, cy + 0.04, { size: 23, color: C.bg, width: 0.85, mono: true })
      ];
    });
  }


  const scores = [
    { profit: '−2', utility: '0' }, { profit: '4', utility: '6' },
    { profit: '6', utility: '7' }, { profit: '12', utility: '9' }
  ];
  const cellW = P ? 2.74 : 2.62, cellH = P ? 2.55 : 2.65;
  const yTop = P ? 1.80 : 0.12;
  const heading = text('Profit  →  utility points', 0, P ? 3.88 : 1.89, { size: 34 });
  const scoreCells = scores.map(({ profit, utility }, i) => {
    const x = P ? (i % 2 ? 1.61 : -1.61) : (i - 1.5) * 2.91;
    const y = P ? yTop - Math.floor(i / 2) * 2.85 : yTop;
    return {
      shell: box(x, y, cellW, cellH),
      profit: text(profit + ' coins', x, y + 0.62, { size: 31, width: cellW - 0.32 }),
      score: [
        text('↓', x, y + 0.04, { size: 23, color: C.muted, width: 0.60 }),
        text(utility + ' pts', x, y - 0.56, { size: 39, color: C.violet, width: cellW - 0.4 })
      ]
    };
  });
  const changeNote = P ? [
    tag('−2 to 4 coins   →   +6 points', 0, -2.92, 6.25, C.amber),
    tag('6 to 12 coins   →   +2 points', 0, -3.87, 6.25, C.cyan)
  ] : [
    tag('−2 to 4 coins   →   +6 points', -3.04, -1.83, 5.8, C.amber),
    tag('6 to 12 coins   →   +2 points', 3.04, -1.83, 5.8, C.cyan)
  ];
  const chances = (y) => [
    tag('Quiet  0.6', -1.56, y, 2.82, C.amber),
    tag('Busy  0.4', 1.56, y, 2.82, C.cyan)
  ];
  const stripChances = chances(P ? -3.13 : -1.84);
  const calcChances = chances(P ? 2.56 : 1.49);
  const smallLabel = text('Small tent', 0, P ? 1.17 : 0.60, { size: 33, color: C.cyan });
  const qCalc = tag('6 × 0.6 = 3.6', P ? 0 : -2.73, P ? 0.0 : -0.32, 4.60, C.amber, 0.83, 30);
  const bCalc = tag('7 × 0.4 = 2.8', P ? 0 : 2.73, P ? -1.08 : -0.32, 4.60, C.cyan, 0.83, 30);
  const smallTotal = tag('3.6 + 2.8 = 6.4 points', 0, P ? -2.51 : -1.56, P ? 5.9 : 5.8, C.violet, 0.92, 33);
  const utilityBars = bars([
    { name: 'Small tent', amount: 6.4, color: C.cyan, max: 7 },
    { name: 'Large tent', amount: 3.6, color: C.pink, max: 7 }
  ], P ? 0.58 : 0.12);
  const barTitle = text('Expected utility (points)', 0, P ? 3.57 : 1.90, { size: 36 });
  const largeCalc = text('(0 × 0.6) + (9 × 0.4) = 3.6', 0, P ? -3.14 : -2.29,
    { size: 32, color: C.pink, width: P ? 6.45 : 7.0, mono: true });
  const lead = tag('Expected profit: 4.8 vs 3.6 coins', 0, P ? -3.14 : -2.29, P ? 6.45 : 7.0, C.violet, 0.75, 28);

  const standX = P ? -1.66 : -3.28, cartX = -standX;
  const shopY = P ? 2.08 : 0.70;
  const stand = kiosk(standX, shopY, P ? 1.28 : 1.36, C.violet);
  const cart = kiosk(cartX, shopY, P ? 1.28 : 1.36, C.cyan, true);
  const shopNameY = P ? 0.77 : -0.47;
  const standLabel = text('Snack stand', standX, shopNameY, { size: 29, color: C.violet, width: 2.85 });
  const cartLabel = text('Snack cart', cartX, shopNameY, { size: 29, color: C.cyan, width: 2.85 });
  const offerY = P ? -0.28 : -1.23, offerW = P ? 3.04 : 3.85;
  const sure = tag('Sure   +3 coins', standX, offerY, offerW, C.violet, 0.77, 27);
  const options = [
    tag('½ chance   0 coins', cartX, offerY, offerW, C.amber, 0.77, 26),
    tag('½ chance   8 coins', cartX, offerY - (P ? 0.97 : 0.81), offerW, C.cyan, 0.77, 26)
  ];
  const cartExpected = tag('½ × 0 + ½ × 8 = 4 coins', P ? 0 : -2.48, P ? -2.57 : -2.27,
    P ? 5.95 : 5.10, C.green, 0.79, 30);

  const controlX = P ? 0 : -3.18, scoreX = P ? 0 : 3.10;
  const pY = P ? 1.83 : 0.0, scoresY = P ? -1.67 : 0.0;
  const controller = [box(controlX, pY, P ? 6.15 : 5.45, P ? 2.86 : 3.85, C.cyan),
    text('Busy-day chance', controlX, pY + 0.79, { size: 30, color: C.cyan, width: 4.4 }),
    line(controlX - 1.80, pY, controlX + 1.80, pY, C.grid, 5),
    line(controlX - 1.80, pY, controlX - 0.36, pY, C.cyan, 5),
    dot(controlX - 0.36, pY, 0.115, C.cyan),
    text('0.4', controlX - 0.36, pY - 0.54, { size: 25, color: C.cyan, mono: true })];
  const fields = scores.map(({ profit, utility }, i) => {
    const x = scoreX + (i - 1.5) * 1.20;
    return [
      text(profit, x, scoresY + 0.18, { size: 23, color: C.muted, width: 1.05, mono: true }),
      tag(utility, x, scoresY - 0.49, 1.00, C.violet, 0.65, 25)
    ];
  });
  const editable = [box(scoreX, scoresY, P ? 6.15 : 5.45, P ? 2.86 : 3.85, C.violet),
    text('Utility scores', scoreX, scoresY + 0.82, { size: 30, color: C.violet, width: 4.5 }), fields];
  const weighted = text('Multiply each outcome by its chance, then add', 0, P ? -4.18 : -2.47,
    { size: 27, width: P ? 6.45 : 11.4 });
  const application = text('Practise in the application', 0, P ? -4.18 : -2.47,
    { size: 31, color: C.green, width: P ? 6.45 : 11.4 });

  await change(0, { in: [heading, scoreCells.map(cell => [cell.shell, cell.profit])] });
  await change(1, { in: [scoreCells.map(cell => cell.score)] });
  await change(2, { in: [changeNote], pulse: [scoreCells.map(cell => cell.shell)], color: C.violet });
  await change(3, { out: [changeNote], in: [stripChances] });
  await change(4, { out: [heading, scoreCells.map(cell => [cell.shell, cell.profit, cell.score]), stripChances],
    in: [calcChances, smallLabel, qCalc, bCalc] });
  await change(5, { in: [smallTotal] });
  await change(6, { out: [calcChances, smallLabel, qCalc, bCalc, smallTotal], in: [barTitle, utilityBars, largeCalc] });
  await change(7, { out: [largeCalc], in: [lead], pulse: [utilityBars[0][2]], color: C.cyan });
  await change(8, { out: [barTitle, utilityBars, lead], in: [stand, cart, standLabel, cartLabel] });
  await until(S(8) + (E(8) - S(8)) * 0.36);
  const revealTime = duration(8) * 0.67;
  await play(...[sure, options[0]].flat().map(m => new M.FadeIn(m, { runTime: revealTime })));
  await play(...options[1].map(m => new M.FadeIn(m, { runTime: revealTime })));
  [sure, ...options].flat().forEach(m => live.add(m));
  await change(9, { in: [cartExpected], pulse: [sure[0]], color: C.green });
  await change(10, { out: [stand, cart, standLabel, cartLabel, sure, options, cartExpected],
    in: [controller, editable, weighted] });
  await change(11, { out: [weighted], in: [application], pulse: [controller[4]], color: C.green });
  await finish(11);
}
