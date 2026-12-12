// STEP 07
export default async function (L) {
  const names = ['P', 'R', 'Q', 'D'];
  const weights = { PQ: 4, PR: 2, RQ: 1, RD: 6, QD: 2 };
  const sideCard = true;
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
  const exit = (...objects) => change(objects, []);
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

  async function settle(name) {
    const { value, predecessor } = labels[name];
    await label(name, value, predecessor, true);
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

  // The card and its twelve-dot ring use the approved V1 exercise layout.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo(point(cx, cy));
    const head = text('YOUR TURN', 30, C.amber, cx, cy + h / 2 - 0.42, w - 0.50);
    const lineAt = (s, y) => text(s, 44, C.ink, cx, y, w - 0.50);
    const y2 = cy - 0.34;
    const a = lineAt(line1, cy + 0.38);
    const b = lineAt(line2, y2);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(point(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo(point(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, track, b], dots };
  }

  let card;
  async function ask(line1, line2) {
    card = turnCard(P ? 0 : 4.44, P ? -4.45 : -0.09, P ? 6.30 : 3.83, 3.40, line1, line2);
    await change([note], [...card.parts, ...card.dots]);
    note = undefined;
  }

  async function countdown(i) {
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)),
      { lagRatio: 1, runTime: Math.max(0.5, E(i) - S(i) - 0.15) }));
    card.dots.forEach(d => live.delete(d));
  }

  async function closeCard() {
    await exit(...card.parts);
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
  const warningX = P ? 1.10 : centerX + 1.05;
  const repair = group(box(warningX, midY + 0.16, 0.72, 0.29, C.amber, C.card, 1, 0.06),
    ...[-0.20, 0, 0.20].map(dx => line(point(warningX + dx - 0.065, midY + 0.06),
      point(warningX + dx + 0.065, midY + 0.26), C.amber, 2)));

  // Each entry follows the sentence with the same zero-based index.
  const beats = [
    async () => { await change([], mapParts, 0.50); await labelSet([['P', 0, '', true], ['R', 2, 'P', true], ['Q', 3, 'R', true], ['D', 5, 'Q', true]], 0.50); },
    () => enter(repair),
    () => pulse('RQ', C.amber),
    () => pulse('RQ', C.cyan),
    () => change([travelTimes.RQ], [travelTimes.RQ = timeTag('RQ', 5)]),
    () => pulse('PR PQ RD QD', C.cyan),
    () => highlightRoute('PR RQ QD'),
    () => pulseLabels('D', C.green),
    () => exit(repair, ...route),
    () => labelSet([]),
    () => labelSet([['P', 0, '', true], ['Q', '∞'], ['R', '∞'], ['D', '∞']]),
    async () => { await say('0 + 4 = 4', C.amber, 0.50); await label('Q', 4, '', false, 0.50); },
    async () => { await say('0 + 2 = 2', C.amber, 0.50); await label('R', 2, '', false, 0.50); },
    () => labelSet([['P', 0, '', true], ['Q', 4, 'P'], ['R', 2, 'P'], ['D', '∞']]),
    () => settle('R'),
    () => highlightRoute('RQ'),
    () => pulse('RQ'),
    () => ask('2 + 5 = ?', 'Beat Q’s 4?'),
    i => countdown(i),
    () => closeCard(),
    () => say('2 + 5 = 7 minutes'),
    () => say('7 > 4'),
    () => pulseLabels('Q'),
    () => pulseLabels('Q'),
    () => highlightRoute('RD'),
    () => say('2 + 6 = 8'),
    () => label('D', 8, 'R'),
    () => pulseLabels('Q D'),
    () => pulseLabels('Q D'),
    () => settle('Q'),
    () => highlightRoute('QD'),
    () => say('4 + 2 = 6'),
    () => label('D', 6, 'R'),
    () => label('D', 6, 'Q'),
    () => settle('D'),
    () => pulseLabels('D Q', C.violet),
    () => traceBack('QD'),
    () => traceBack('PQ'),
    async () => { await highlightRoute('PQ QD', 0.28); await drive('PQ QD', true, 0.72); },
    () => say('4 + 2 = 6 minutes', C.green),
    async () => { await highlightRoute('PR RQ QD', 0.50); await say('Old route: 2 + 5 + 2', C.amber, 0.50); },
    () => say('2 + 5 = 7, then 7 + 2 = 9'),
    () => compare([['Old: P → R → Q → D', 9, C.violet], ['New: P → Q → D', 6, C.green]], 2),
    () => restoreMap('9 − 6 = 3 minutes saved', 'PQ QD'),
    () => say('Compare the new and current times', C.ink),
    () => say('Update only for a smaller time', C.ink),
    () => pulseLabels('Q', C.green),
    () => say('Dijkstra’s algorithm', C.violet),
    () => say('Start at 0  ·  elsewhere ∞', C.ink),
    () => say('Settle the smallest tentative label', C.green),
    () => pulse('RQ RD', C.cyan),
    () => say('Final label + road time', C.amber),
    () => say('Smaller? Update label and predecessor', C.ink),
    () => say('Repeat until settled or unreachable', C.ink),
    () => say('Destination at ∞  ·  no directed route', C.ink),
    () => pulseLabels('D', C.green),
    () => say('Trace predecessors back, then reverse', C.violet),
    () => say('Road times ≥ 0', C.violet),
    () => pulse('P R Q D'),
    () => pulse('RQ', C.cyan),
    () => pulseLabels('D Q P', C.green),
    () => say('Practise in the app · link in description', C.ink)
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
