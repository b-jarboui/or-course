// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const BLUE = '#5ec5ff', ORANGE = '#ffad66', GOLD = C.amber;
  const INK = C.ink, MUTED = '#a7b7d0', GRID = '#394861', CARD = '#101b31';
  const GREEN = '#8de8ba';
  const W = FW - (P ? 0.8 : 1.4), H = P ? 8.6 : 4.7, Y = P ? -0.06 : -0.18;
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const options = t => ({ duration: t, runTime: t });

  function box(x, y, w, h, stroke, fill = CARD, opacity = 1) {
    const m = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: Math.min(0.19, h * 0.18),
      color: stroke, strokeWidth: 1.6
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function text(value, size, color, x, y, maxW = W - 0.6, maxH = 0.68) {
    const m = T(value, size, color, false, true);
    const scale = Math.min(1, maxW / m.getWidth(), maxH / m.getHeight());
    if (scale < 1) m.scale(scale);
    m.moveTo(pt(x, y));
    return m;
  }

  function tag(value, color, x, y, w, size = 25, h = 0.58) {
    return group(box(x, y, w, h, color), text(value, size, color, x, y + 0.025, w - 0.26, h - 0.13));
  }

  function dot(x, y, radius, color, opacity = 1, weight = 1) {
    const m = new M.Circle({ radius, color, strokeWidth: weight });
    m.setFill(color, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  const line = (x1, y1, x2, y2, color, strokeWidth = 2) =>
    new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth });

  function polygon(points, color, opacity = 1) {
    const m = new M.Polygon({ vertices: points.map(([x, y]) => pt(x, y)), color, strokeWidth: 1 });
    m.setFill(color, opacity);
    return m;
  }

  function arrow(points, color, weight = 3) {
    const [x, y] = points.at(-1);
    const [px, py] = points.at(-2);
    const length = Math.hypot(x - px, y - py);
    const ux = (x - px) / length, uy = (y - py) / length;
    const tip = polygon([
      [x, y], [x - 0.18 * ux - 0.09 * uy, y - 0.18 * uy + 0.09 * ux],
      [x - 0.18 * ux + 0.09 * uy, y - 0.18 * uy - 0.09 * ux]
    ], color);
    return group(...points.slice(1).map(([ex, ey], i) =>
      line(...points[i], ex, ey, color, weight)), tip);
  }

  const stage = () => box(0, Y, W, H, GRID, '#10192c');
  const foot = Y - H / 2 + (P ? 0.53 : 0.43);
  const notice = (s, c = GOLD) => tag(s, c, 0, foot, Math.min(W - 0.65, 7.7), P ? 25 : 27, 0.63);
  const live = new Set();

  async function enter(items, t = 0.65, lag = 0) {
    const animations = items.map(m => new M.FadeIn(m, options(t)));
    if (lag) await play(new M.LaggedStart(animations, { ...options(t), lagRatio: lag }));
    else await play(...animations);
    items.forEach(m => live.add(m));
  }

  async function leave(items, t = 0.45) {
    const visible = items.filter(m => live.has(m));
    if (visible.length) await play(...visible.map(m => new M.FadeOut(m, options(t))));
    visible.forEach(m => live.delete(m));
  }

  async function replace(old, next) {
    await leave([old], 0.26);
    await enter([next], 0.43);
    return next;
  }

  async function pulse(items, color = GOLD, t = 0.85) {
    await play(...items.map(m => new M.Indicate(m, { ...options(t), color, scaleFactor: 1.025 })));
  }

  async function finish(i) {
    const fade = Math.min(0.52, (E(i) - S(i)) * 0.18);
    await until(E(i) - fade);
    await leave([...live], fade);
  }

  function bike(x, y, s, color) {
    const a = [x - 0.55 * s, y - 0.19 * s], b = [x + 0.55 * s, y - 0.19 * s];
    const hub = [x - 0.04 * s, y - 0.19 * s], seat = [x - 0.26 * s, y + 0.28 * s];
    const fork = [x + 0.32 * s, y + 0.26 * s];
    return group(
      ...[a, b].map(([wx, wy]) => dot(wx, wy, 0.25 * s, color, 0, 1.5)),
      line(...a, ...seat, color, 1.25), line(...seat, ...hub, color, 1.25),
      line(...a, ...hub, color, 1.25), line(...hub, ...fork, color, 1.25),
      line(...seat, ...fork, color, 1.25), line(...fork, ...b, color, 1.25),
      line(x - 0.43 * s, seat[1], x - 0.16 * s, seat[1], color, 1.25),
      line(...fork, x + 0.23 * s, y + 0.45 * s, color, 1.25),
      line(x + 0.23 * s, y + 0.45 * s, x + 0.46 * s, y + 0.45 * s, color, 1.25)
    );
  }

  const dockW = P ? 5.35 : 4.65, dockH = P ? 2.52 : 2.82;
  const east = P ? [0, Y + 2.46] : [3.62, Y + 0.25];
  const west = P ? [0, Y - 1.98] : [-3.62, Y + 0.25];

  function dock([x, y], name, color) {
    const roofY = y + dockH / 2 - 0.38;
    return group(
      box(x, y, dockW, dockH, color, '#17243a'),
      line(x - dockW / 2 + 0.26, roofY - 0.3, x + dockW / 2 - 0.26, roofY - 0.3, color, 1.5),
      text(name, 32, color, x, roofY, dockW - 0.38, 0.51)
    );
  }

  const rowY = (y, row) => y + 0.24 - row * (P ? 0.30 : 0.34);

  function fleet([x, y], row, color) {
    return group(...Array.from({ length: 10 }, (_, k) =>
      bike(x + (k - 4.5) * 0.38, rowY(y, row), 0.185, color)));
  }

  function count([x, y], value, color) {
    return text(value, 26, color, x, y - dockH / 2 + 0.25, dockW - 0.35, 0.40);
  }

  function moveTo(m, target, runTime, pathArc = 0) {
    return new M.Transform(m, target, { ...options(runTime), pathArc });
  }

  const land = stage();
  const eastDock = dock(east, 'East dock', BLUE), westDock = dock(west, 'West dock', ORANGE);
  const route = P
    ? box(0, Y + 0.23, 1.35, 2.4, '#253652', '#192740')
    : box(0, Y + 0.25, 3.0, 1.68, '#253652', '#192740');
  function trees(x, y) {
    return group(...[-0.29, 0.02, 0.31].map((dx, i) => {
      const ty = y + (i % 2) * 0.15;
      return group(line(x + dx, ty - 0.15, x + dx, ty + 0.04, '#527c88', 2),
        dot(x + dx, ty + 0.13, 0.12, '#335d66'));
    }));
  }
  const scenery = P ? [trees(-2.5, Y), trees(2.5, Y)] : [trees(-5.47, Y - 1.56), trees(5.45, Y - 1.53)];
  const eastToWest = P
    ? arrow([[-0.38, Y + 1.15], [-0.38, Y - 0.67]], BLUE)
    : arrow([[1.22, Y + 0.65], [-1.22, Y + 0.65]], BLUE);
  const westToEast = P
    ? arrow([[0.38, Y - 0.67], [0.38, Y + 1.15]], ORANGE)
    : arrow([[-1.22, Y - 0.27], [1.22, Y - 0.27]], ORANGE);
  const eastMove = tag('1/4', BLUE, P ? -1.25 : 0, P ? Y + 0.29 : Y + 1.12, 0.91, 23, 0.45);
  const westMove = tag('1/2', ORANGE, P ? 1.25 : 0, P ? Y + 0.29 : Y - 0.74, 0.91, 23, 0.45);

  function loop([x, y], color, chance) {
    if (P) {
      const stem = x + dockW / 2;
      return [
        arrow([[stem, y + 0.43], [stem + 0.15, y + 0.62], [stem + 0.60, y + 0.51],
          [stem + 0.68, y - 0.28], [stem + 0.45, y - 0.58], [stem, y - 0.42]], color, 2.3),
        tag(chance, color, stem + 0.34, y - 0.93, 0.79, 21, 0.41)
      ];
    }
    const stem = y + dockH / 2;
    return [
      arrow([[x - 0.85, stem], [x - 0.7, stem + 0.31], [x - 0.3, stem + 0.47],
        [x + 0.3, stem + 0.47], [x + 0.7, stem + 0.31], [x + 0.85, stem]], color, 2.3),
      text(chance, 22, color, x, stem + 0.23, 0.65, 0.34)
    ];
  }

  const eastLoop = loop(east, BLUE, '3/4'), westLoop = loop(west, ORANGE, '1/2');
  const trackedStart = [east[0] - 4.5 * 0.38, east[1] + 0.24];
  const trackedEnd = [west[0], west[1] + 0.21];
  const trackedBike = bike(...trackedStart, 0.185, GOLD);
  const bikes = [
    group(...Array.from({ length: 9 }, (_, k) =>
      bike(east[0] + (k - 3.5) * 0.38, east[1] + 0.24, 0.185, BLUE))),
    ...[1, 2, 3].map(row => fleet(east, row, BLUE)), trackedBike
  ];
  const eastCount = count(east, '40 bikes', BLUE), westCount = count(west, '0 bikes', ORANGE);

  await until(S(0));
  await enter([land, route, ...scenery, eastDock, westDock], 1.15, 0.10);
  await until(S(1));
  await pulse([eastDock, westDock], INK);
  await until(S(2));
  await enter([...bikes, eastCount, westCount], 1.32, 0.10);
  await until(S(3));
  await enter([eastToWest, eastMove], 0.85);
  await until(S(4));
  await enter([westToEast, westMove], 0.85);
  await until(S(5));
  await enter([...eastLoop, ...westLoop], 1.02, 0.10);
  await until(S(6));
  await leave([eastCount, westCount]);
  await pulse([trackedBike], GOLD);
  await play(moveTo(trackedBike, bike(...trackedEnd, 0.185, GOLD), 1.23, P ? 0.48 : -0.23));
  await until(S(7));
  await pulse([westToEast, westMove, ...westLoop], ORANGE);
  await until(S(8));
  let message = notice('Two states: East and West', INK);
  await enter([message]);
  await until(S(9));
  message = await replace(message, notice('Markov chain · Use the current state'));
  await pulse([trackedBike], GOLD);
  await until(S(10));
  await pulse([westToEast, ...westLoop], ORANGE);
  await until(S(11));
  await pulse([eastMove, westMove], INK);
  await finish(11);
}
