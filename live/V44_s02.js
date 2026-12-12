// STEP 02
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

  function tent(x, y, k, color) {
    const piece = (points, stroke, fill) => {
      const shape = new M.Polygon({ vertices: points.map(([a, b]) => pos(x + a * k, y + b * k)),
        color: stroke, strokeWidth: 2 });
      shape.setFill(fill, 0.96);
      return shape;
    };
    const roof = [[-1.35, 0.18], [0, 1.03], [1.35, 0.18]];
    return [
      piece([[-1.08, -0.70], [-1.08, 0.23], [1.08, 0.23], [1.08, -0.70]], color, C.card),
      piece(roof, color, color),
      piece([[-0.38, -0.70], [-0.38, 0.04], [0.38, 0.04], [0.38, -0.70]], color, C.grid)
    ];
  }


  const left = P ? -1.77 : -4.11, right = -left;
  const tentY = P ? 2.83 : 1.16;
  const junctionY = P ? 1.42 : -0.15;
  const endpointY = P ? -1.34 : -1.08;
  const profitY = P ? -2.54 : -2.08;
  const chanceY = P ? 0.11 : -0.49;
  const sourceY = P ? -4.12 : -2.61;
  const chanceX = left * 0.70;
  const panelW = P ? 2.90 : 3.4;
  const large = [tent(0, tentY, 1.13, C.pink),
    text('Large tent', 0, junctionY + 0.37, { color: C.pink, size: 27, width: 2.7 })];
  const small = [tent(0, tentY, 0.90, C.cyan),
    text('Small tent', 0, junctionY + 0.37, { color: C.cyan, size: 27, width: 2.7 })];
  const branch = (x, color, count) => [
    line(0, junctionY, x, endpointY + 0.43, color, 3),
    dot(0, junctionY, 0.06, color),
    Array.from({ length: count }, (_, i) => dot(x + (i - (count - 1) / 2) * 0.24, endpointY + 0.46, 0.07, color))
  ];
  const quietPath = branch(left, C.amber, 2), busyPath = branch(right, C.cyan, 5);
  const quiet = tag('Quiet crowd', left, endpointY, panelW, C.amber);
  const busy = tag('Busy crowd', right, endpointY, panelW, C.cyan);
  const loss = tag('−2 coins', left, profitY, panelW, C.amber, 0.82, 32);
  const gain = tag('+12 coins', right, profitY, panelW, C.cyan, 0.82, 32);
  const smallQuiet = tag('+4 coins', left, profitY, panelW, C.amber, 0.82, 32);
  const smallBusy = tag('+6 coins', right, profitY, panelW, C.cyan, 0.82, 32);
  const quietBadge = tag('0.6', 0, sourceY, 1.22, C.amber);
  const busyBadge = tag('0.4', 0, sourceY, 1.22, C.cyan);

  async function bringChance(i, badge, value, x, color) {
    await change(i, { in: [badge] });
    const target = tag(value, x, chanceY, 1.22, color);
    await play(...badge.map((m, k) => new M.Transform(m, target[k], { runTime: duration(i) })));
  }

  await change(0, { in: [large, quietPath, busyPath] });
  await change(1, { pulse: [quietPath[0], busyPath[0]], color: C.violet });
  await change(2, { in: [quiet, loss], pulse: [quietPath[0]], color: C.amber });
  await change(3, { pulse: [loss[0]], color: C.amber });
  await bringChance(4, quietBadge, '0.6', chanceX, C.amber);
  await change(5, { in: [busy, gain], pulse: [busyPath[0]], color: C.cyan });
  await bringChance(6, busyBadge, '0.4', -chanceX, C.cyan);
  await change(7, { pulse: [quietBadge[0], busyBadge[0]], color: C.ink });
  await change(8, { pulse: [quietBadge[0], loss[0]], color: C.amber });
  await change(9, { out: [large, loss, gain], in: [small, smallQuiet, smallBusy] });
  await change(10, { pulse: [quietBadge[0], busyBadge[0]], color: C.ink });
  await change(11, { pulse: [smallQuiet[0], smallBusy[0]], color: C.violet });
  await finish(11);
}
