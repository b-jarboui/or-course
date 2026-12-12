// STEP 05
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


  const half = P ? 2.72 : 5.0, axisY = P ? 0.64 : 0.40;
  const xAt = v => -half + (2 * half) * (v + 2) / 14;
  const axis = line(-half - 0.42, axisY, half + 0.42, axisY, C.muted, 3);
  const values = [
    { value: -2, label: 'Quiet', profit: '−2', color: C.amber, chance: '0.6' },
    { value: 3.6, label: 'Expected profit', profit: '3.6', color: C.violet },
    { value: 12, label: 'Busy', profit: '12', color: C.cyan, chance: '0.4' }
  ];
  const labels = values.map(({ value, label, profit, color, chance }) => {
    const x = xAt(value);
    return {
      dot: dot(x, axisY, 0.12, color),
      parts: [text(profit, x, axisY + 0.65, { size: 40, color, width: 1.55, mono: true }),
        text(label, x, axisY - 0.57, { size: 24, color, width: P ? 1.95 : 2.6 }),
        ...(chance ? [text('Chance ' + chance, x, axisY - 1.08, { size: 19, color, width: 1.65 })] : [])]
    };
  });
  const title = text('Large tent · profit in coins', 0, P ? 2.66 : 1.86, { size: 31, color: C.pink });
  const gapY = axisY - (P ? 2.02 : 1.78);
  function gap(v, label, color) {
    const a = xAt(3.6), b = xAt(v), mid = (a + b) / 2;
    const arrow = new M.Arrow({ start: pos(a, gapY), end: pos(b, gapY), color,
      strokeWidth: 3, buff: 0, tipLength: 0.15 });
    return [arrow, text(label, mid, gapY - 0.57,
      { size: 26, color, width: Math.abs(a - b) + 0.45, mono: true })];
  }
  const quietGap = gap(-2, '−2 − 3.6 = −5.6', C.amber);
  const busyGap = gap(12, '12 − 3.6 = 8.4', C.cyan);

  const qX = P ? -1.68 : -3.07, bX = -qX;
  const floorY = P ? -0.97 : -0.89;
  function square(x, side, color) {
    const sq = new M.Rectangle({ width: side, height: side, color, strokeWidth: 3 });
    sq.setFill(color, 0.20);
    sq.moveTo(pos(x, floorY + side / 2));
    return sq;
  }
  const smallSide = P ? 1.56 : 1.59, largeSide = smallSide * 8.4 / 5.6;
  const quietSquare = square(qX, smallSide, C.amber), busySquare = square(bX, largeSide, C.cyan);
  const quietSquared = text('31.36', qX, floorY + smallSide / 2, { size: 35, color: C.amber, width: smallSide - 0.15, mono: true });
  const busySquared = text('70.56', bX, floorY + largeSide / 2, { size: 39, color: C.cyan, width: largeSide - 0.20, mono: true });
  const qCalc = tag('(−5.6)² = 31.36', qX, P ? -2.27 : -1.72, P ? 3.1 : 4.7, C.amber, 0.80, 30);
  const bCalc = tag('8.4² = 70.56', bX, P ? -2.27 : -1.72, P ? 3.1 : 4.7, C.cyan, 0.80, 30);
  const qWeight = tag('31.36 × 0.6 = 18.816', qX, P ? -2.27 : -1.72, P ? 3.12 : 4.7, C.amber, 0.80, 28);
  const bWeight = tag('70.56 × 0.4 = 28.224', bX, P ? -2.27 : -1.72, P ? 3.12 : 4.7, C.cyan, 0.80, 28);
  const squareTitle = text('Square the distances from 3.6', 0, P ? 2.81 : 1.91, { size: 29 });
  const resultPanel = box(0, 0, P ? 6.3 : 9, P ? 5.7 : 4.1, C.violet);
  const sum = text('18.816 + 28.224', 0, P ? 1.12 : 0.68, { size: 36, mono: true });
  const result = text('47.04', 0, P ? -0.11 : -0.22, { size: 67, color: C.violet, width: 3.7, mono: true });
  const variance = text('Variance', 0, P ? 2.08 : 1.41, { size: 32, color: C.violet });
  const units = text('squared coins', 0, P ? -1.48 : -1.21, { size: 29 });
  const numberLine = [title, axis, labels.map(item => [item.dot, item.parts])];

  await change(0, { in: [numberLine] });
  await change(1, { pulse: [labels[1].dot], color: C.violet });
  await change(2, { in: [quietGap], pulse: [labels[0].dot], color: C.amber });
  await change(3, { in: [busyGap], pulse: [labels[2].dot], color: C.cyan });
  await change(4, { out: [numberLine, quietGap, busyGap], in: [squareTitle, quietSquare, busySquare] });
  await change(5, { in: [quietSquared, qCalc], pulse: [quietSquare], color: C.amber });
  await change(6, { in: [busySquared, bCalc], pulse: [busySquare], color: C.cyan });
  await change(7, { out: [qCalc, bCalc], in: [qWeight] });
  await until(S(7) + (E(7) - S(7)) * 0.42);
  await play(...bWeight.map(m => new M.FadeIn(m, { runTime: duration(7) })));
  bWeight.forEach(m => live.add(m));
  await change(8, { out: [squareTitle, quietSquare, busySquare, quietSquared, busySquared, qWeight, bWeight],
    in: [resultPanel, sum, result] });
  await change(9, { in: [variance] });
  await change(10, { in: [units], pulse: [result], color: C.violet });
  await change(11, { pulse: [resultPanel], color: C.violet });
  await finish(11);
}
