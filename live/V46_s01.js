// STEP 01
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

  const heading = text('Service desk', 0, 1.82, width - 1, C.ink, 49);
  const deskWidth = P ? 4.9 : 6.9;
  const desk = [
    box(0, 0.03, deskWidth - 0.35, 0.68, C.violet, '#243054'),
    box(0, 0.37, deskWidth, 0.16, C.violet, '#536393'),
    line(-deskWidth * 0.35, 0.02, deskWidth * 0.35, 0.02, '#526285')
  ];
  const xDevice = deskWidth * 0.26;
  const equipment = [
    box(-xDevice, 0.85, 1.35, 0.74, C.cyan, '#193044'),
    line(-xDevice, 0.49, -xDevice, 0.43, C.cyan, 3),
    line(-xDevice - 0.36, 0.92, -xDevice + 0.33, 0.92, C.cyan),
    line(-xDevice - 0.36, 0.72, -xDevice + 0.07, 0.72, C.cyan),
    dot(0, 1.16, 0.21, C.ink),
    box(0, 0.66, 0.77, 0.42, C.violet, '#3d3c71'),
    box(xDevice, 0.60, 1.06, 0.27, C.pink, '#44203d'),
    line(xDevice - 0.36, 0.78, xDevice + 0.36, 0.78, C.pink, 7),
    line(xDevice - 0.36, 0.78, xDevice - 0.41, 0.67, C.pink, 5),
    line(xDevice + 0.36, 0.78, xDevice + 0.41, 0.67, C.pink, 5)
  ];
  const targets = [
    ...tile('Wages ≤ 30 coins', -width * 0.235, -0.81, width * 0.43, C.cyan),
    ...tile('Calls ≥ 20', width * 0.235, -0.81, width * 0.43, C.pink)
  ];

  function rosterCard(name, wages, calls, x, accent) {
    const w = width * 0.297;
    return [
      box(x, -1.80, w, 1.08, accent),
      text('Roster ' + name, x, -1.47, w - 0.25, accent, 28, 0.28),
      text(wages + ' coins', x, -1.82, w - 0.24, C.cyan, 24, 0.25),
      text(calls + ' calls', x, -2.13, w - 0.24, C.pink, 24, 0.25)
    ];
  }
  const rosterA = rosterCard('A', 24, 16, -width * 0.317, C.violet);
  const rosterB = rosterCard('B', 30, 20, 0, C.green);
  const rosterC = rosterCard('C', 34, 19, width * 0.317, C.amber);

  await beat(0, { add: [backdrop, heading, ...desk] });
  await beat(1, { focus: [heading], color: C.ink });
  await beat(2, { add: equipment });
  await beat(3, { add: targets.slice(0, 2) });
  await enter(targets.slice(2), Math.min(0.55, (E(3) - S(3)) * 0.24));
  await beat(4, { add: rosterA });
  await beat(5, { add: rosterB, focus: [targets[1], targets[3]], color: C.green });
  await beat(6, { add: rosterC });
  await beat(7, { focus: [rosterA[1], rosterB[1], rosterC[1]] });

  const graph = rosters();
  const a = graph.point('A', 24, 16, C.violet);
  const b = graph.point('B', 30, 20, C.green);
  const c = graph.point('C', 34, 19, C.amber);
  const fromC = [
    ...arrow(graph.x(34) - 0.17, graph.y(19), graph.x(30), graph.y(19), C.cyan),
    ...arrow(graph.x(30), graph.y(19), graph.x(30), graph.y(20) - 0.12, C.pink)
  ];
  const less = tile('34 − 30 = 4 fewer coins', -width * 0.235, -2.12, width * 0.44, C.cyan);
  const more = tile('20 − 19 = 1 more call', width * 0.235, -2.12, width * 0.44, C.pink);
  const keep = tile('Keep A and B', 0, -2.12, width * 0.57, C.green);

  await beat(8, {
    drop: [heading, ...desk, ...equipment, ...targets, ...rosterA, ...rosterB, ...rosterC],
    add: [...graph.elements, ...graph.guides, ...a.parts, ...b.parts, ...c.parts]
  });
  await beat(9, { add: [...fromC, ...less, ...more] });
  await beat(10, { focus: [less[1], more[1], b.marker], color: C.green });
  await beat(11, { drop: [...c.parts, ...fromC, ...less, ...more], add: keep, focus: [a.marker, b.marker] });
  await finish(11);
}
