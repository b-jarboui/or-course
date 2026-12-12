// STEP 01
export default async function (L) {
  const names = ['S', 'A', 'B', 'T'];
  const weights = { SA: 2, SB: 5, AB: 1, AT: 6, BT: 2 };
  const sideCard = false;
  const { M, S, E, until, play, T, P, C } = L;
  const point = (x, y) => [x, y, 0];
  const group = (...parts) => new M.VGroup(...parts);
  const live = new Set();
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

  let route = [];
  async function highlightRoute(keys, fraction = 1) {
    const next = keys.split(' ').filter(Boolean).map(key => arrow(key, C.amber, 5));
    await change(route, next, fraction);
    route = next;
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

  function floor(warehouse) {
    const y = P ? 0.73 : 0.24;
    const w = P ? 7.37 : 13.22;
    const h = P ? 7.31 : 4.64;
    const boundary = box(0, y, w, h, C.grid, warehouse ? '#172336' : '#12283a', 1, 0.28);
    const floorLines = [-0.25, 0, 0.25].map(offset =>
      line(point(offset * w, y - h / 2 + 0.15), point(offset * w, y + h / 2 - 0.15), C.grid, 1));
    return group(boundary, ...floorLines);
  }


  function island(x, y) {
    return group(box(x, y, 1.26, 0.60, '#326659', '#1f403a', 1, 0.20),
      ...[-0.38, 0, 0.38].map(dx => circle(x + dx, y, 0.11, '#6c9d74')));
  }
  const setting = floor(false);
  const park = island(P ? -2.30 : -3.76, P ? 2.93 : 1.74);
  const block = island(P ? 2.37 : 3.76, P ? 2.93 : 1.74);
  const car = vehicle(positions.S[0], P ? 1.68 : 1.15, false);

  // Each entry follows the sentence with the same zero-based index.
  const beats = [
    () => enter(setting, park, block),
    () => enter(car),
    () => enter(nodes.S, nodes.T),
    () => enter(nodes.A, nodes.B),
    () => enter(...Object.values(roads)),
    () => pulse('SA'),
    () => pulse('AB'),
    () => pulse('SA AT'),
    () => say('Road times in minutes', C.cyan),
    () => pulse('SB AT'),
    () => enter(travelTimes.SA),
    () => enter(travelTimes.SB),
    () => enter(travelTimes.AB),
    () => enter(travelTimes.AT),
    () => enter(travelTimes.BT),
    () => say('S → A → T'),
    async () => { await highlightRoute('SA AT', 0.36); await drive('SA AT', false, 0.64); },
    () => pulse('SA AT', C.amber),
    () => say('2 minutes'),
    () => say('2 + 6'),
    () => say('2 + 6 = 8 minutes'),
    () => pulse('S T', C.amber),
    () => pulse('T'),
    () => pulse('B SB AB BT', C.cyan),
    () => pulse('SA SB AB AT BT'),
    () => say('Find the quickest route', C.ink),
    () => say('Dijkstra’s algorithm', C.violet),
    () => pulse('S A B T', C.violet),
    () => say('Road times ≥ 0', C.violet),
    () => pulse('SA SB AB AT BT', C.cyan),
    () => pulse('AB AT', C.cyan),
    () => say('Smallest total time from S to T'),
    () => exit(setting, park, block, car)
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
