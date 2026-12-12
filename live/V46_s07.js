// STEP 07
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

  function plot({ left, right, bottom, top, xRange, yRange, xTicks, yTicks, xTitle, yTitle, target }) {
    const x = value => left + (right - left) * (value - xRange[0]) / (xRange[1] - xRange[0]);
    const y = value => bottom + (top - bottom) * (value - yRange[0]) / (yRange[1] - yRange[0]);
    const xAxis = line(left, bottom, right, bottom, C.cyan, 3);
    const yAxis = line(left, bottom, left, top, C.pink, 3);
    const elements = [
      xAxis, yAxis,
      text(xTitle, (left + right) / 2, bottom - 0.64, right - left, C.cyan, 25, 0.29),
      text(yTitle, (left + right) / 2, top + 0.31, right - left, C.pink, 25, 0.29)
    ];
    xTicks.forEach(v => elements.push(
      line(x(v), bottom, x(v), bottom - 0.08, C.cyan),
      text(String(v), x(v), bottom - 0.27, 0.55, C.cyan, 22, 0.25)
    ));
    yTicks.forEach(v => elements.push(
      line(left - 0.08, y(v), left, y(v), C.pink),
      text(String(v), left - 0.29, y(v), 0.42, C.pink, 22, 0.25)
    ));

    function guide(x1, y1, x2, y2, color) {
      return Array.from({ length: 13 }, (_, j) => {
        const a = j / 13, b = (j + 0.47) / 13;
        return line(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a,
          x1 + (x2 - x1) * b, y1 + (y2 - y1) * b, color, 1.5);
      });
    }

    const guides = [
      ...guide(x(target[0]), bottom, x(target[0]), top, '#326373'),
      ...guide(left, y(target[1]), right, y(target[1]), '#754963')
    ];

    function point(name, vx, vy, color, dx = 0, dy = 0.29) {
      const marker = dot(x(vx), y(vy), 0.115, color);
      const label = text(name + ' (' + vx + ', ' + vy + ')',
        x(vx) + dx, y(vy) + dy, P ? 1.4 : 1.6, color, 23, 0.26);
      return { marker, parts: [dot(x(vx), y(vy), 0.21, color, 0.14), marker, label] };
    }

    return { x, y, elements, guides, point, xAxis, yAxis };
  }


  const checkHeading = text('First priority: missed calls', 0, 1.82, width - 0.8, C.pink, 43);
  const target = tile('Daily target: 20 calls', 0, 0.76, width * 0.72, C.pink);
  const a = tile('A    4 missed', -width * 0.30, -0.40, width * 0.27, C.violet);
  const c = tile('C    1 missed', 0, -0.40, width * 0.27, C.amber);
  const b = tile('B    0 missed', width * 0.30, -0.40, width * 0.27, C.green);
  const wageCheck = tile('B meets the 30-coin wage target', 0, -1.60, width * 0.83, C.green);

  const shopWidth = P ? 5.6 : 7.0;
  const pressX = -shopWidth * 0.23, paperX = shopWidth * 0.23;
  const shop = [
    box(0, 0.67, shopWidth, 1.66, C.violet, '#252849'),
    box(0, 1.49, shopWidth + 0.25, 0.60, C.violet, '#424474'),
    text('Print shop', 0, 1.53, shopWidth - 0.55, C.ink, 37, 0.36),
    box(pressX, 0.52, shopWidth * 0.38, 0.68, C.cyan, '#153844'),
    box(pressX, 0.54, shopWidth * 0.24, 0.16, C.cyan, '#0b2030'),
    dot(pressX + shopWidth * 0.14, 0.74, 0.048, C.green),
    box(pressX, 0.31, shopWidth * 0.19, 0.43, C.ink, '#526085'),
    box(paperX + 0.18, 0.56, shopWidth * 0.24, 0.54, C.pink, '#3c2846'),
    box(paperX, 0.46, shopWidth * 0.24, 0.54, C.ink, '#535d87'),
    line(paperX - 0.35, 0.55, paperX + 0.35, 0.55, C.ink),
    line(paperX - 0.35, 0.36, paperX + 0.22, 0.36, C.ink),
    line(-shopWidth * 0.45, 0.04, shopWidth * 0.45, 0.04, C.violet, 3)
  ];
  const shopTargets = [
    ...tile('Budget ≤ 10 coins', -width * 0.23, -0.64, width * 0.42, C.cyan),
    ...tile('Target ≥ 50 copies', width * 0.23, -0.64, width * 0.42, C.pink)
  ];
  function supplier(name, cost, copies, x, color) {
    const w = width * 0.44;
    return [
      box(x, -1.77, w, 1.13, color),
      text('Supplier ' + name, x, -1.42, w - 0.24, color, 29, 0.27),
      text(cost + ' coins', x, -1.76, w - 0.24, C.cyan, 25, 0.26),
      text(copies + ' copies', x, -2.09, w - 0.24, C.pink, 25, 0.26)
    ];
  }
  const dData = supplier('D', 8, 49, -width * 0.24, C.amber);
  const eData = supplier('E', 13, 50, width * 0.24, C.green);
  const graph = plot({
    left: -width / 2 + 0.75, right: width / 2 - 0.68, bottom: -0.36, top: 1.58,
    xRange: [7, 14], yRange: [48, 51], xTicks: [8, 10, 13], yTicks: [48, 49, 50],
    xTitle: 'Supplier cost (coins)', yTitle: 'Copies delivered', target: [10, 50]
  });
  const d = graph.point('D', 8, 49, C.amber, 0.15);
  const e = graph.point('E', 13, 50, C.green, -0.12);
  const left = -width * 0.235, right = width * 0.235, tagWidth = width * 0.44;

  function comparison(dLine, eLine, dColor, eColor, y = -1.58) {
    return [...tile(dLine, left, y, tagWidth, dColor), ...tile(eLine, right, y, tagWidth, eColor)];
  }
  const dGaps = comparison('50 − 49 = 1 missing', '8 ≤ 10: zero excess', C.pink, C.cyan);
  const eGaps = comparison('50 − 50 = 0 missing', '13 − 10 = 3 excess', C.pink, C.cyan);
  const missingPoints = comparison('D    1 × 2 = 2', 'E    0 × 2 = 0', C.amber, C.amber);
  const costPoints = comparison('D    0 × 1 = 0', 'E    3 × 1 = 3', C.cyan, C.cyan, -2.26);
  const totals = comparison('D    2 + 0 = 2', 'E    0 + 3 = 3', C.green, C.muted);
  const priority = comparison('D    1 missing copy', 'E    0 missing copies', C.muted, C.green);
  const penaltyWins = text('Penalty rule chooses D', 0, -2.28, width - 0.8, C.green, 27, 0.28);
  const copiesWin = text('Copies-first rule chooses E', 0, -2.28, width - 0.8, C.green, 27, 0.28);

  await beat(0, { add: [backdrop, checkHeading, ...target], focus: [target[1]] });
  await beat(1, { add: [...a, ...c, ...b], focus: [b[1]], color: C.green });
  await beat(2, { drop: [...a, ...c], add: wageCheck, focus: [b[1]], color: C.green });
  await beat(3, { drop: [checkHeading, ...target, ...b, ...wageCheck], add: shop });
  const targetTime = Math.min(0.5, (E(3) - S(3)) * 0.22);
  await enter(shopTargets.slice(0, 2), targetTime);
  await enter(shopTargets.slice(2), targetTime);
  await beat(4, { add: dData });
  await enter(eData, Math.min(0.5, (E(4) - S(4)) * 0.24));
  await beat(5, {
    drop: [...shop, ...shopTargets, ...dData, ...eData],
    add: [...graph.elements, ...graph.guides, ...d.parts, ...e.parts, ...dGaps], focus: [d.marker]
  });
  await beat(6, { drop: dGaps, add: eGaps, focus: [e.marker], color: C.green });
  await beat(7, { drop: eGaps, add: missingPoints });
  await beat(8, { add: costPoints, focus: [costPoints[1], costPoints[3]], color: C.cyan });
  await beat(9, { drop: [...missingPoints, ...costPoints], add: [...totals, penaltyWins], focus: [d.marker], color: C.green });
  await beat(10, { drop: [...totals, penaltyWins], add: [...priority, copiesWin], focus: [e.marker], color: C.green });
  await beat(11, { focus: [copiesWin], color: C.green });
  await finish(11);
}
