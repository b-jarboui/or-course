// STEP 05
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

  const left = -width * 0.38, right = width * 0.38;
  function numberLine(title, min, max, ticks, target, color) {
    const x = value => left + (right - left) * (value - min) / (max - min);
    const y = 0.83;
    const targetLine = line(x(target), y - 0.21, x(target), y + 0.48, color, 4);
    const heading = text(title, 0, 1.89, width - 1, color, 42);
    const elements = [heading, line(left, y, right, y, color, 3), targetLine];
    ticks.forEach(value => elements.push(
      line(x(value), y - 0.075, x(value), y + 0.075, color, 2),
      text(String(value), x(value), y - 0.29, 0.60, color, 27, 0.29)
    ));
    elements.push(text('Target', x(target), y + 0.66, 1.12, color, 24, 0.23));
    return { x, y, elements, targetLine };
  }

  const calls = numberLine('Calls served per day', 14, 23, [14, 16, 18, 20, 22], 20, C.pink);
  const wages = numberLine('Daily wages (coins)', 22, 36, [24, 27, 30, 33, 36], 30, C.cyan);
  const gapY = 1.04;
  const gap = [
    dot(calls.x(16), calls.y, 0.115, C.amber),
    line(calls.x(16), gapY, calls.x(20), gapY, C.amber, 4),
    line(calls.x(16), gapY - 0.12, calls.x(16), gapY + 0.12, C.amber, 3),
    text('4 calls', (calls.x(16) + calls.x(20)) / 2, gapY + 0.28, 1.35, C.amber, 27, 0.29)
  ];
  const shortfall = tile('Shortfall: below 20', -width * 0.23, -0.30, width * 0.42, C.amber);
  const surplus = tile('Surplus: above 20', width * 0.23, -0.30, width * 0.42, C.pink);
  const ruleWidth = width * 0.88;
  const balance = tile('Add shortfall · Subtract surplus', 0, -1.25, ruleWidth, C.ink);
  const callEquation = tile('Calls served + shortfall − surplus = 20', 0, -1.25, ruleWidth, C.pink);
  const a = tile('A    16 + 4 − 0 = 20', 0, -2.04, ruleWidth, C.amber);
  const b = tile('B    20 + 0 − 0 = 20', 0, -2.04, ruleWidth, C.green);
  const bDot = dot(calls.x(20), calls.y, 0.125, C.green);
  const savings = tile('Savings: below 30', -width * 0.23, -0.30, width * 0.42, C.cyan);
  const excess = tile('Excess: above 30', width * 0.23, -0.30, width * 0.42, C.amber);
  const wageEquation = tile('Wages + savings − excess wages = 30', 0, -1.25, ruleWidth, C.cyan);
  const goal = tile('Goal programming', 0, -2.04, ruleWidth, C.violet);
  const counts = tile('Count missed calls and excess wages', 0, -2.04, ruleWidth, C.amber);

  await beat(0, { add: [backdrop, ...calls.elements], focus: [calls.targetLine] });
  await beat(1, { add: gap });
  await beat(2, { add: [...shortfall, ...surplus], focus: [gap[3]] });
  await beat(3, { add: balance });
  await beat(4, { drop: balance, add: callEquation });
  await beat(5, { add: a, focus: [gap[3]] });
  await beat(6, { focus: [gap[1], a[1]] });
  await beat(7, { drop: [...a, ...gap], add: [bDot, ...b], focus: [bDot], color: C.green });
  await beat(8, {
    drop: [...calls.elements, bDot, ...b, ...callEquation, ...shortfall, ...surplus],
    add: [...wages.elements, ...savings, ...excess], focus: [wages.targetLine], color: C.cyan
  });
  await beat(9, { add: wageEquation });
  await beat(10, { add: goal });
  await beat(11, { drop: goal, add: counts, focus: [excess[1]] });
  await finish(11);
}
