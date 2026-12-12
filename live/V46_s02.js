// STEP 02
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

  function arrow(x1, y1, x2, y2, color) {
    const horizontal = y1 === y2;
    const sx = Math.sign(x2 - x1), sy = Math.sign(y2 - y1);
    const wings = horizontal
      ? [[x2 - sx * 0.17, y2 + 0.095], [x2 - sx * 0.17, y2 - 0.095]]
      : [[x2 + 0.13, y2 - sy * 0.13], [x2 - 0.13, y2 - sy * 0.13]];
    return [
      line(x1, y1, x2, y2, color, 3),
      ...wings.map(([x, y]) => line(x, y, x2, y2, color, 3))
    ];
  }

  function rosters(sidePanel = false) {
    return plot({
      left: -width / 2 + 0.74, right: sidePanel && !P ? width * 0.105 : width / 2 - 0.62,
      bottom: sidePanel && P ? 0.02 : -1.02, top: 1.63,
      xRange: [22, 36], yRange: [15, 21], xTicks: [24, 30, 34], yTicks: [16, 19, 20],
      xTitle: 'Daily wages (coins)', yTitle: 'Calls served per day', target: [30, 20]
    });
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

  const graph = rosters(true);
  const a = graph.point('A', 24, 16, C.violet, 0, 0.27);
  const b = graph.point('B', 30, 20, C.green, 0, 0.26);
  const c = graph.point('C', 34, 19, C.muted, 0, -0.24);
  const sideX = P ? 0 : width * 0.30;
  const sideWidth = P ? width - 0.72 : width * 0.32;
  const sideY = P ? -1.27 : 0.32;
  const rowGap = P ? 0.76 : 0.91;
  const card = turnCard(sideX, P ? -1.64 : -0.1, sideWidth,
    'How many extra coins?', 'How many extra calls?');
  const wageArrow = arrow(graph.x(24) + 0.20, graph.y(16),
    graph.x(30), graph.y(16), C.cyan);
  const callsArrow = arrow(graph.x(30), graph.y(16),
    graph.x(30), graph.y(20) - 0.14, C.pink);
  const wageDiff = tile('30 − 24 = 6 coins', sideX, sideY, sideWidth, C.cyan);
  const callDiff = tile('20 − 16 = 4 calls', sideX, sideY - rowGap, sideWidth, C.pink);
  const efficient = tile('Efficient choices: A and B', sideX, sideY, sideWidth, C.green);
  const rule = tile('Both as good · At least one better', sideX, sideY - rowGap, sideWidth, C.ink, 25);
  const dominated = tile('B dominates C', sideX, sideY - rowGap, sideWidth, C.amber);

  await beat(0, { add: [backdrop, ...graph.elements, ...graph.guides, ...a.parts, ...b.parts], focus: [a.marker, b.marker] });
  await beat(1, { focus: [graph.xAxis, graph.yAxis] });
  await beat(2, { add: [...card.body, ...card.dots], focus: [a.marker, b.marker] });
  await countdown(card, 3);
  await beat(4, { drop: card.body, add: [...wageArrow, ...wageDiff], color: C.cyan });
  await beat(5, { add: [...callsArrow, ...callDiff] });
  await beat(6, { focus: [wageDiff[1], callDiff[1]] });
  await beat(7, { add: c.parts, focus: [c.marker], color: C.muted });
  await beat(8, { drop: [...wageDiff, ...callDiff, ...wageArrow, ...callsArrow], add: efficient, focus: [a.marker, b.marker] });
  await beat(9, { add: rule });
  await beat(10, { drop: [...rule, ...c.parts], add: dominated, focus: [b.marker], color: C.green });
  await beat(11, { focus: [a.marker, b.marker, efficient[1]], color: C.green });
  await finish(11);
}
