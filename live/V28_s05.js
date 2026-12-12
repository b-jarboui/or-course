// STEP 05
export default async function (L) {
  const names = ['S', 'A', 'B', 'T'];
  const weights = { SA: 2, SB: 5, AB: 1, AT: 6, BT: 2 };
  const sideCard = false;
  const { M, S, E, until, play, T, P, C } = L;
  const point = (x, y) => [x, y, 0];
  const group = (...parts) => new M.VGroup(...parts);
  const live = new Set();
  const labels = {};
  const travelTimes = {};
  let note;
  let duration;

  function text(value, size, color, x, y, maxWidth, maxHeight = 0.55) {
    const object = T(String(value), size, color, false, true);
    const scale = Math.min(1, maxWidth / object.getWidth(), maxHeight / object.getHeight());
    if (scale < 1) object.scale(scale);
    object.moveTo(point(x, y));
    return object;
  }

  function box(x, y, w, h, stroke, fill = C.card, opacity = 0.98, radius = 0.16) {
    const object = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color: stroke, strokeWidth: 1.6 });
    object.setFill(fill, opacity);
    object.moveTo(point(x, y));
    return object;
  }

  function circle(x, y, radius, color, fill = color, opacity = 1, strokeWidth = 1.8) {
    const object = new M.Circle({ radius, color, strokeWidth });
    object.setFill(fill, opacity);
    object.moveTo(point(x, y));
    return object;
  }

  const line = (start, end, color, strokeWidth) => new M.Line({ start, end, color, strokeWidth });
  const fadeIn = (object, time) => new M.FadeIn(object, { runTime: time });
  const fadeOut = (object, time) => new M.FadeOut(object, { runTime: time });

  async function change(oldObjects, newObjects, fraction = 1) {
    const leaving = oldObjects.filter(object => live.has(object));
    const entering = newObjects.filter(object => !live.has(object));
    const time = duration * fraction;
    if (leaving.length) await play(...leaving.map(object => fadeOut(object, entering.length ? time * 0.37 : time)));
    leaving.forEach(object => live.delete(object));
    if (entering.length) await play(...entering.map(object => fadeIn(object, leaving.length ? time * 0.63 : time)));
    entering.forEach(object => live.add(object));
  }

  const enter = (...objects) => change([], objects);
  const byName = name => nodes[name] || travelTimes[name] || roads[name];
  const targets = names => names.split(' ').map(byName).filter(object => live.has(object));

  async function pulse(names, color = C.ink) {
    const objects = targets(names);
    if (objects.length) {
      await play(...objects.map(object => new M.Indicate(object, { color, scaleFactor: 1.055, runTime: duration })));
    }
  }

  async function pulseLabels(names, color = C.amber) {
    const objects = names.split(' ').map(name => labels[name]?.object).filter(object => live.has(object));
    if (objects.length) {
      await play(...objects.map(object => new M.Indicate(object, { color, scaleFactor: 1.055, runTime: duration })));
    }
  }

  const centerX = P ? 0 : sideCard ? -2.16 : 0;
  const span = P ? 2.78 : sideCard ? 3.72 : 5.10;
  const midY = P ? 0.62 : 0.30;
  const highY = P ? 3.22 : 1.70;
  const lowY = P ? -1.84 : -1.47;
  const radius = P ? 0.45 : 0.43;
  const anchors = [
    point(centerX - span, midY), point(centerX, highY),
    point(centerX, lowY), point(centerX + span, midY)
  ];
  const labelAnchors = [
    point(centerX - span, midY - 0.98), point(centerX + (P ? 1.45 : 1.58), highY + 0.36),
    point(centerX + (P ? 1.45 : 1.58), lowY - 0.33), point(centerX + span, midY - 0.98)
  ];
  const positions = Object.fromEntries(names.map((name, index) => [name, anchors[index]]));
  const nodes = Object.fromEntries(names.map((name, index) => {
    const [x, y] = anchors[index];
    const color = index === 0 ? C.cyan : index === 3 ? C.pink : C.ink;
    return [name, group(circle(x, y, radius + 0.10, color, color, 0.07, 0),
      circle(x, y, radius, color, C.card), text(name, 35, color, x, y + 0.035, 0.59))];
  }));

  function edgeGeometry(key) {
    const [start, end] = [...key].map(name => positions[name]);
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const distance = Math.hypot(dx, dy);
    const ux = dx / distance;
    const uy = dy / distance;
    const a = point(start[0] + ux * (radius + 0.13), start[1] + uy * (radius + 0.13));
    const b = point(end[0] - ux * (radius + 0.13), end[1] - uy * (radius + 0.13));
    return { a, b, ux, uy };
  }

  function arrow(key, color, width = 3) {
    const { a, b, ux, uy } = edgeGeometry(key);
    const x = b[0] - 0.29 * ux;
    const y = b[1] - 0.29 * uy;
    const base = point(x, y);
    const head = new M.Polygon({ vertices: [b, point(x - 0.125 * uy, y + 0.125 * ux),
      point(x + 0.125 * uy, y - 0.125 * ux)], color, strokeWidth: 0 });
    head.setFill(color, 1);
    return group(line(a, base, color, width), head);
  }

  const roads = Object.fromEntries(Object.keys(weights).map(key => [key, arrow(key, C.cyan)]));
  function timeTag(key, value) {
    const { a, b, ux, uy } = edgeGeometry(key);
    const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const [tx, ty] = ux === 0 ? [x - 0.65, y] : [x - 0.44 * uy, y + 0.44 * ux];
    return group(box(tx, ty, 0.72, 0.48, C.grid, C.bg, 1, 0.12),
      text(value, 24, C.cyan, tx, ty + 0.025, 0.46, 0.32));
  }

  for (const [key, value] of Object.entries(weights)) travelTimes[key] = timeTag(key, value);
  const mapParts = [...Object.values(roads), ...Object.values(travelTimes), ...Object.values(nodes)];

  function notePanel(value, color) {
    const y = P ? -4.42 : -2.70;
    const width = P ? 6.88 : sideCard ? 8.30 : 9.50;
    return group(box(centerX, y, width, P ? 1.33 : 0.94, color),
      text(value, P ? 35 : 33, color, centerX, y + 0.035, width - 0.60, 0.60));
  }

  async function say(value, color = C.amber, fraction = 1) {
    const next = notePanel(value, color);
    await change([note], [next], fraction);
    note = next;
  }

  function junctionLabel(name, value, predecessor, final) {
    const [x, y] = labelAnchors[names.indexOf(name)];
    const [nx, ny] = positions[name];
    const color = final ? C.green : C.amber;
    const marker = final
      ? group(box(x + 0.48, y + 0.11, 0.18, 0.15, color, C.card, 1, 0.035),
        box(x + 0.48, y + 0.04, 0.25, 0.17, color, C.card, 1, 0.04))
      : line(point(x + 0.38, y + 0.01), point(x + 0.58, y + 0.19), color, 3);
    return group(
      ...(final ? [circle(nx, ny, radius + 0.15, color, C.bg, 0, 3)] : []),
      box(x, y, 1.41, 0.83, color),
      text(value, 31, color, x - 0.12, y + 0.15, 0.56, 0.34), marker,
      ...(predecessor ? [text('via ' + predecessor, 18, C.ink, x, y - 0.20, 1.13, 0.22)] : [])
    );
  }

  async function label(name, value, predecessor = '', final = false, fraction = 1) {
    const object = junctionLabel(name, value, predecessor, final);
    await change([labels[name]?.object], [object], fraction);
    labels[name] = { object, value, predecessor, final };
  }

  async function labelSet(entries, fraction = 1) {
    const old = Object.values(labels).map(item => item.object);
    Object.keys(labels).forEach(name => delete labels[name]);
    entries.forEach(([name, value, predecessor = '', final = false]) => {
      labels[name] = { object: junctionLabel(name, value, predecessor, final), value, predecessor, final };
    });
    await change(old, Object.values(labels).map(item => item.object), fraction);
  }


  let route = [];
  async function highlightRoute(keys, fraction = 1) {
    const next = keys.split(' ').filter(Boolean).map(key => arrow(key, C.amber, 5));
    await change(route, next, fraction);
    route = next;
  }

  async function traceBack(key) {
    const { a, b, ux, uy } = edgeGeometry(key);
    const dots = Array.from({ length: 8 }, (_, index) => {
      const t = (index + 1) / 9;
      const offset = ux === 0 ? -0.19 * uy : 0.19;
      return circle(b[0] + (a[0] - b[0]) * t + offset * uy,
        b[1] + (a[1] - b[1]) * t - offset * ux, 0.055, C.violet, C.violet, 1, 0);
    });
    await play(new M.LaggedStart(dots.map(dot => fadeIn(dot, 0.12)), { lagRatio: 0.48, runTime: duration * 0.65 }));
    dots.forEach(dot => live.add(dot));
    await change(dots, [], 0.35);
  }

  function vehicle(x, y, robot) {
    return group(
      box(x, y, 0.38, 0.25, C.ink, robot ? C.cyan : C.amber, 1, 0.05),
      circle(x - 0.11, y - 0.13, 0.048, C.ink, C.bg),
      circle(x + 0.11, y - 0.13, 0.048, C.ink, C.bg),
      box(x + 0.01, y + 0.085, 0.17, 0.13, C.ink, robot ? '#bb8551' : C.bg, 1, 0.035)
    );
  }

  async function drive(keys, robot = false, fraction = 1) {
    const roadsToDrive = keys.split(' ');
    const segmentTime = duration * fraction / roadsToDrive.length;
    for (const key of roadsToDrive) {
      const { a, b } = edgeGeometry(key);
      const car = vehicle(a[0], a[1], robot);
      const finish = vehicle(b[0], b[1], robot);
      await play(fadeIn(car, segmentTime * 0.16));
      await play(new M.Transform(car, finish, { runTime: segmentTime * 0.68 }));
      await play(fadeOut(car, segmentTime * 0.16));
    }
  }

  function comparisonRows(entries) {
    const max = Math.max(...entries.map(([, value]) => value));
    const w = P ? 5.45 : 8.50;
    const spread = P ? 2.32 : 1.42;
    return entries.map(([routeName, value, color], index) => {
      const y = (entries.length - 1) * spread / 2 - index * spread - 0.08;
      const barWidth = w * value / max;
      return group(
        text(routeName, 33, C.ink, -w * 0.23, y + 0.35, w * 0.52, 0.42),
        text(value + ' min', 30, color, w * 0.36, y + 0.35, w * 0.28, 0.42),
        box(0, y - 0.19, w, 0.28, C.grid, C.card, 1, 0.09),
        box(-w / 2 + barWidth / 2, y - 0.19, barWidth, 0.28, color, color, 0.70, 0.09)
      );
    });
  }

  let savedMap;
  let bars;
  async function compare(entries, visible = 1) {
    savedMap = [...live].filter(object => object !== note);
    bars = comparisonRows(entries);
    await change([...live], bars.slice(0, visible));
    note = undefined;
  }

  async function restoreMap(value, routeKeys = '') {
    const next = notePanel(value, C.green);
    const keep = routeKeys ? savedMap.filter(object => !route.includes(object)) : savedMap;
    if (routeKeys) route = routeKeys.split(' ').map(key => arrow(key, C.amber, 5));
    await change([...live], [...keep, ...(routeKeys ? route : []), next]);
    note = next;
  }

  async function flash(objects, color = C.ink) {
    await play(...objects.map(object => new M.Indicate(object, { color, scaleFactor: 1.045, runTime: duration })));
  }


  // Each entry follows the sentence with the same zero-based index.
  const beats = [
    async () => { await change([], mapParts, 0.50); await labelSet([['S', 0, '', true], ['A', 2, 'S', true], ['B', 3, 'A', true], ['T', 5, 'B', true]], 0.50); },
    () => pulseLabels('T', C.green),
    () => pulse('S T'),
    () => pulseLabels('A B T', C.violet),
    () => pulse('T', C.pink),
    () => pulseLabels('T', C.green),
    () => traceBack('BT'),
    () => pulse('B', C.violet),
    () => pulseLabels('B', C.violet),
    () => traceBack('AB'),
    () => pulse('A B', C.violet),
    () => pulse('A', C.violet),
    () => traceBack('SA'),
    () => pulse('S', C.cyan),
    () => pulseLabels('T B A S', C.violet),
    () => say('Predecessors: T, B, A, S', C.violet),
    () => pulseLabels('T B A S', C.violet),
    () => say('Reverse the order', C.ink),
    async () => { await highlightRoute('SA AB BT', 0.34); await say('Drive: S → A → B → T', C.amber, 0.66); },
    () => drive('SA AB BT'),
    () => pulse('SA AB BT', C.amber),
    () => say('2 minutes'),
    () => say('2 + 1'),
    () => say('2 + 1 = 3 minutes'),
    () => say('3 + 2'),
    () => say('3 + 2 = 5 minutes'),
    () => pulseLabels('T', C.green),
    () => pulse('SA AB BT', C.amber),
    () => pulse('SA SB AT BT'),
    async () => { await highlightRoute('SA AT', 0.50); await say('S → A → T   ·   2 + 6', C.amber, 0.50); },
    () => say('2 + 6 = 8 minutes'),
    () => highlightRoute('SB BT'),
    () => say('S → B → T   ·   5 + 2'),
    () => say('5 + 2 = 7 minutes'),
    () => compare([['S → A → T', 8, C.cyan], ['S → B → T', 7, C.violet], ['S → A → B → T', 5, C.amber]], 3),
    () => flash(bars),
    () => flash([bars[2]], C.amber),
    () => restoreMap('S → A → B → T  ·  5 minutes', 'SA AB BT'),
    () => say('8 − 5 = 3 minutes saved'),
    () => pulseLabels('T', C.green),
    () => pulseLabels('T B A', C.violet),
    () => pulse('SA AB BT', C.amber)
  ];
  for (const [i, beat] of beats.entries()) {
    await until(S(i));
    duration = Math.min(1.55, (E(i) - S(i)) * 0.78);
    await beat(i);
  }
  const finalBeat = beats.length - 1;
  duration = Math.min(0.55, (E(finalBeat) - S(finalBeat)) * 0.18);
  await until(E(finalBeat) - duration);
  await change([...live], []);
}
