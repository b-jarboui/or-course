// STEP 06
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const width = FW - (P ? 0.75 : 1.18);
  const stretch = P ? 1.8 : 1;
  const stage = new Set();
  const at = (x, y) => [x, y * stretch, 0];

  function text(value, x, y, maxWidth, color = C.ink, size = 34, maxHeight = 0.48) {
    const label = T(value, size, color, false, true);
    const scale = Math.min(1, maxWidth / label.getWidth(), maxHeight / label.getHeight());
    if (scale < 1) label.scale(scale);
    label.moveTo(at(x, y));
    return label;
  }

  function box(x, y, w, h, color = C.grid, fill = C.card, opacity = 0.95) {
    const frame = new M.RoundedRectangle({
      width: w, height: h * stretch, cornerRadius: Math.min(0.2, h * stretch / 3),
      color, strokeWidth: 2
    });
    frame.setFill(fill, opacity);
    frame.moveTo(at(x, y));
    return frame;
  }

  function tile(value, x, y, w, color = C.ink, size = 31) {
    return [
      box(x, y, w, 0.64, color),
      text(value, x, y + 0.035, w - 0.24, color, size, 0.36)
    ];
  }

  function line(x1, y1, x2, y2, color = C.grid, strokeWidth = 2) {
    return new M.Line({ start: at(x1, y1), end: at(x2, y2), color, strokeWidth });
  }

  function dot(x, y, radius, color, opacity = 1) {
    const marker = new M.Circle({ radius, color, strokeWidth: 0 });
    marker.setFill(color, opacity);
    marker.moveTo(at(x, y));
    return marker;
  }

  const backdrop = box(0, -0.16, width, 4.88, C.grid, C.bg, 0.45);

  async function enter(items, runTime) {
    await play(...items.map(m => new M.FadeIn(m, { runTime })));
    items.forEach(m => stage.add(m));
  }

  async function leave(items, runTime) {
    await play(...items.map(m => new M.FadeOut(m, { runTime })));
    items.forEach(m => stage.delete(m));
  }

  async function beat(i, { add = [], drop = [], focus = [], color = C.amber } = {}) {
    await until(S(i));
    const span = E(i) - S(i);
    const runTime = Math.min(0.55, span * 0.24);
    if (drop.length) await leave(drop, runTime);
    if (add.length) await enter(add, runTime);
    if (focus.length) {
      await play(...focus.map(m => new M.Indicate(m, {
        color, scaleFactor: 1.035, runTime: Math.min(0.7, span * 0.24)
      })));
    }
  }

  async function finish(i) {
    const duration = Math.min(0.45, (E(i) - S(i)) * 0.16);
    await until(E(i) - duration);
    await leave([...stage], duration);
  }

  // Adapted from V1's YOUR TURN card. The data stays visible beside the prompt.
  function turnCard(cx, cy, w, line1, line2) {
    const h = P ? 1.68 : 2.70;
    const spacing = P ? 0.61 : 1;
    const bg = box(cx, cy, w, h, C.amber);
    const head = text('YOUR TURN', cx, cy + 0.94 * spacing, w - 0.5, C.amber, 30);
    const a = text(line1, cx, cy + 0.38 * spacing, w - 0.5, C.ink, 43);
    const b = text(line2, cx, cy - 0.17 * spacing, w - 0.5, C.ink, 43);
    const radius = 0.30;
    const [, ry] = at(cx, cy - 0.79 * spacing);
    const track = new M.Circle({ radius, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + radius * Math.cos(angle), ry + radius * Math.sin(angle), 0]);
      return d;
    });
    return { body: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    await play(new M.LaggedStart(
      card.dots.map(d => new M.FadeOut(d)),
      { lagRatio: 1, runTime: E(i) - S(i) }
    ));
    card.dots.forEach(d => stage.delete(d));
  }

  const xLeft = -width * 0.33, xRight = width * 0.39;
  const meterWidth = xRight - xLeft;
  const xFor = value => xLeft + meterWidth * value / 8;
  const scaleName = text('Penalty points', 0, 1.87, width - 1, C.ink, 43);
  const meter = [scaleName, line(xLeft, 0.69, xRight, 0.69, C.muted, 3)];
  [0, 2, 4, 6, 8].forEach(value => meter.push(
    line(xFor(value), 0.60, xFor(value), 0.78, C.muted),
    text(String(value), xFor(value), 0.39, 0.50, C.ink, 25, 0.25)
  ));
  const callPrice = tile('2 points per missed call', -width * 0.23, -0.58, width * 0.43, C.amber);
  const wagePrice = tile('1 point per excess coin', width * 0.23, -0.58, width * 0.43, C.cyan);

  const calculation = (label, color) => tile(label, 0, -1.41, width * 0.85, color);
  const aCalls = calculation('A    4 × 2 = 8 missed-call points', C.amber);
  const aFull = calculation('A    8 + (0 × 1) = 8 points', C.amber);
  const bCalc = calculation('B    0 × 2 + 0 × 1', C.green);
  const bFull = calculation('B    0 + 0 = 0 points', C.green);
  const targets = text('Targets: 20 calls · 30 coins', 0, P ? 1.15 : 1.77, width - 1,
    C.muted, 27, 0.30);
  const cData = tile('Roster C   19 calls · 34 coins', 0, P ? 0.40 : 1.08, width * 0.86, C.violet);
  const card = turnCard(0, P ? -1.52 : -0.98, width * 0.86, 'Find the missed calls and excess coins.',
    'Add the penalty points.');

  const cGaps = [
    ...tile('20 − 19 = 1 missed call', 0, -0.55, width * 0.82, C.amber),
    ...tile('34 − 30 = 4 excess coins', 0, -1.40, width * 0.82, C.cyan)
  ];
  const cTotal = tile('1 × 2 + 4 × 1 = 2 + 4 = 6 points', 0, -2.18, width * 0.87, C.ink);

  function result(name, callPoints, wagePoints, y, color) {
    const total = callPoints + wagePoints;
    const blocks = [
      text(name, xLeft - 0.50, y, 0.48, color, 31),
      box((xLeft + xRight) / 2, y, meterWidth, 0.31, C.grid)
    ];
    [[0, callPoints, C.amber], [callPoints, wagePoints, C.cyan]].forEach(([from, count, fill]) => {
      if (count) blocks.push(box(xFor(from + count / 2), y, xFor(count) - xLeft, 0.31, fill, fill, 0.75));
    });
    return [...blocks, dot(xFor(total), y, 0.085, color),
      text(String(total), xRight + 0.39, y, 0.44, color, 27, 0.27)];
  }

  const aResult = result('A', 8, 0, -0.24, C.ink);
  const bResult = result('B', 0, 0, -0.92, C.green);
  const cResult = result('C', 2, 4, -1.60, C.ink);
  const reminder = text('Penalty applies only to wages above 30', 0, -2.20, width - 0.9, C.cyan, 26, 0.29);

  await beat(0, { add: [backdrop, ...meter], focus: [scaleName] });
  await beat(1, { add: [...callPrice, ...wagePrice] });
  await beat(2, { add: aCalls, focus: [callPrice[1]] });
  await beat(3, { drop: aCalls, add: aFull, focus: [wagePrice[1]], color: C.cyan });
  await beat(4, { drop: aFull, add: bCalc });
  await beat(5, { drop: bCalc, add: bFull, focus: [bFull[1]], color: C.green });
  await beat(6, {
    drop: [...meter, ...bFull, ...callPrice, ...wagePrice],
    add: [targets, ...cData, ...card.body, ...card.dots]
  });
  await countdown(card, 7);
  await beat(8, { drop: card.body, add: cGaps });
  await beat(9, { add: cTotal, focus: [cGaps[1], cGaps[3]] });
  await beat(10, {
    drop: [targets, ...cData, ...cGaps, ...cTotal],
    add: [...meter, ...aResult, ...bResult, ...cResult], focus: [bResult[0], bResult[3]], color: C.green
  });
  await beat(11, { add: [reminder], focus: [reminder], color: C.cyan });
  await finish(11);
}
