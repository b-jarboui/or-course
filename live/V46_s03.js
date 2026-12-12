// STEP 03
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

  const guideWidth = width - 1.45;
  const left = -guideWidth / 2, right = guideWidth / 2;

  function ruler(name, y, low, high, color) {
    const axis = line(left, y, right, y, color, 4);
    const caption = text(name, 0, y + 0.58, guideWidth, color, 33);
    const graduations = Array.from({ length: 11 }, (_, k) => {
      const x = left + guideWidth * k / 10;
      const h = k % 5 === 0 ? 0.1 : 0.055;
      return line(x, y - h, x, y + h, color, k % 5 === 0 ? 3 : 1.4);
    });
    const valueLabels = [
      text(low, left + 0.28, y - 0.29, 0.92, color, 26, 0.29),
      text(high, right - 0.28, y - 0.29, 0.92, color, 26, 0.29)
    ];
    return { axis, caption, parts: [axis, caption, ...graduations, ...valueLabels] };
  }

  const wages = ruler('Wage savings', 1.06, '30', '24', C.cyan);
  const callPreview = ruler('Calls served', -0.88, '16', '20', C.pink);
  const coverage = ruler('Call coverage', 1.06, '16', '20', C.pink);
  const scores = [
    text('0 points', left + 0.53, 0.21, 1.45, C.muted, 27, 0.32),
    text('1 point', right - 0.53, 0.21, 1.45, C.amber, 27, 0.32)
  ];
  const wageGap = tile('30 − 24 = 6 coins', 0, -0.72, width * 0.76, C.cyan);
  const wageA = tile('A    (30 − 24) ÷ 6 = 1', 0, -1.66, width * 0.76, C.cyan);
  const wageB = tile('B    (30 − 30) ÷ 6 = 0', 0, -1.66, width * 0.76, C.cyan);
  const wageRule = tile('(30 − wage) ÷ 6', 0, -1.66, width * 0.76, C.cyan);

  const callGap = tile('20 − 16 = 4 calls', 0, -0.72, width * 0.76, C.pink);
  const callA = tile('A    (16 − 16) ÷ 4 = 0', 0, -1.66, width * 0.76, C.pink);
  const callB = tile('B    (20 − 16) ÷ 4 = 1', 0, -1.66, width * 0.76, C.pink);
  const callRule = tile('(calls served − 16) ÷ 4', 0, -1.66, width * 0.76, C.pink);

  const columns = [-width * 0.33, 0, width * 0.30];
  const summary = [
    ...tile('Roster', columns[0], 1.36, width * 0.23, C.ink),
    ...tile('Savings', columns[1], 1.36, width * 0.27, C.cyan),
    ...tile('Coverage', columns[2], 1.36, width * 0.27, C.pink)
  ];
  function resultRow(name, y, saving, calls) {
    return [
      ...tile(name, columns[0], y, width * 0.23, C.ink),
      ...tile(saving, columns[1], y, width * 0.27, C.cyan, 42),
      ...tile(calls, columns[2], y, width * 0.27, C.pink, 42)
    ];
  }
  const rowA = resultRow('A', 0.24, '1', '0');
  const rowB = resultRow('B', -0.87, '0', '1');
  const scaleLabel = text('Both scales run from 0 to 1', 0, -1.88, width - 1, C.amber, 36);

  await beat(0, { add: [backdrop, ...wages.parts, ...callPreview.parts], focus: [wages.caption, callPreview.caption] });
  await beat(1, { drop: callPreview.parts, add: scores });
  await beat(2, { add: wageGap, focus: [scores[1]] });
  await beat(3, { add: wageA, focus: [scores[1]] });
  await beat(4, { drop: wageA, add: wageB, focus: [scores[0]] });
  await beat(5, { drop: wageB, add: wageRule });
  await beat(6, { drop: [...wages.parts, ...wageGap, ...wageRule], add: [...coverage.parts, ...callGap] });
  await beat(7, { add: callA, focus: [scores[0]] });
  await beat(8, { drop: callA, add: callB, focus: [scores[1]] });
  await beat(9, { drop: callB, add: callRule });
  await beat(10, { drop: [...coverage.parts, ...scores, ...callGap, ...callRule], add: [...summary, ...rowA, ...rowB] });
  await beat(11, { add: [scaleLabel], focus: [rowA[3], rowA[5], rowB[3], rowB[5]] });
  await finish(11);
}
