// STEP 04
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

  const units = width * 0.205, gap = width * 0.022;
  const centers = Array.from({ length: 4 }, (_, j) => (j - 1.5) * (units + gap));
  const emptyBlocks = centers.map(x => box(x, 0.87, units, 1.22, C.grid));
  const weights = centers.map((x, j) => {
    const color = j < 3 ? C.amber : C.cyan;
    return box(x, 0.87, units, 1.22, color, color, 0.52);
  });
  const coverage = text('Coverage', centers[1], 1.88, units * 3, C.amber, 37);
  const savings = text('Savings', centers[3], 1.88, units + 0.28, C.cyan, 34);
  const ahp = tile('Analytic Hierarchy Process (AHP)', 0, -0.43, width * 0.85, C.violet);
  const total = tile('3 + 1 = 4 equal blocks', 0, -0.43, width * 0.81, C.ink);
  const covWeight = tile('3 ÷ 4 = 0.75', -width * 0.23, -1.52, width * 0.41, C.amber);
  const savWeight = tile('1 ÷ 4 = 0.25', width * 0.23, -1.52, width * 0.41, C.cyan);

  const formulaW = width * 0.80;
  const charge = (name, save, calls, y) => [
    text('Roster ' + name, 0, y + 0.94, formulaW, C.ink, 39),
    ...tile(save, 0, y + 0.14, formulaW, C.cyan),
    ...tile(calls, 0, y - 0.62, formulaW, C.amber)
  ];
  const a = charge('A', 'Savings   1 × 0.25 = 0.25', 'Coverage   0 × 0.75 = 0', 0.75);
  const b = charge('B', 'Savings   0 × 0.25 = 0', 'Coverage   1 × 0.75 = 0.75', 0.75);
  const totalA = tile('0.25 + 0 = 0.25', 0, -1.19, formulaW, C.green);
  const totalB = tile('0 + 0.75 = 0.75', 0, -1.19, formulaW, C.green);

  const span = width * 0.68, start = -span / 2 + width * 0.06;
  function score(name, value, y, color) {
    return [
      text(name, start - 0.48, y, 0.50, color, 32),
      box(start + span / 2, y, span, 0.45, C.grid),
      box(start + span * value / 2, y, span * value, 0.45, color, color, 0.8),
      text(String(value), start + span + 0.42, y, 0.68, color, 27, 0.29)
    ];
  }
  const bars = [
    text('Weighted scores', 0, 1.76, width - 1, C.ink, 42),
    ...score('A', 0.25, 0.70, C.cyan),
    ...score('B', 0.75, -0.36, C.green),
    text('Multiply each score by its weight, then add', 0, -1.63, width - 0.78, C.ink, 33)
  ];

  await beat(0, { add: [backdrop, ...emptyBlocks], focus: emptyBlocks });
  await beat(1, { drop: emptyBlocks, add: [...weights, coverage, savings] });
  await beat(2, { add: ahp, focus: [coverage, savings] });
  await beat(3, { drop: ahp, add: total });
  await beat(4, { add: covWeight, focus: weights.slice(0, 3), color: C.amber });
  await beat(5, { add: savWeight, focus: [weights[3]], color: C.cyan });
  await beat(6, { drop: [...weights, coverage, savings, ...total, ...covWeight, ...savWeight], add: a });
  await beat(7, { add: totalA, focus: [a[2]], color: C.cyan });
  await beat(8, { drop: [...a, ...totalA], add: b });
  await beat(9, { add: totalB, focus: [b[4]], color: C.amber });
  await beat(10, { drop: [...b, ...totalB], add: bars, focus: [bars[7]], color: C.green });
  await beat(11, { focus: [bars[8]], color: C.green });
  await finish(11);
}
