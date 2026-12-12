// STEP 06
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

  const bg = stage();
  const docks = [dock(east, 'East dock', BLUE), dock(west, 'West dock', ORANGE)];
  const swapArrows = P
    ? [arrow([[-0.39, Y + 1.16], [-0.39, Y - 0.68]], BLUE),
      arrow([[0.39, Y - 0.68], [0.39, Y + 1.16]], ORANGE)]
    : [arrow([[1.23, Y + 0.54], [-1.23, Y + 0.54]], BLUE),
      arrow([[-1.23, Y - 0.25], [1.23, Y - 0.25]], ORANGE)];
  const eastRows = [0, 1].map(r => fleet(east, r, BLUE));
  const westRows = [0, 1].map(r => fleet(west, r, ORANGE));
  const labels = (a, b) => [count(east, a, BLUE), count(west, b, ORANGE)];
  let counts = labels('20 bikes', '20 bikes');
  let note = null;

  function kitchen([x, y], label, color) {
    const stoveY = y + 0.25;
    const appliances = [
      box(x - 0.77, stoveY, 1.28, 0.45, '#8094b1', '#283854'),
      box(x + 0.77, stoveY, 1.28, 0.45, '#8094b1', '#283854'),
      ...[-1.03, -0.54].map(dx => dot(x + dx, stoveY, 0.107, '#c9d8ed', 0)),
      line(x + 0.46, stoveY, x + 1.07, stoveY, '#c9d8ed', 2)
    ];
    return group(dock([x, y], label, color), ...appliances);
  }

  function cart(x, y, color) {
    return group(
      box(x, y, 0.64, 0.32, color, '#24334c'),
      line(x - 0.24, y + 0.16, x + 0.21, y + 0.16, color, 2),
      line(x + 0.29, y + 0.08, x + 0.40, y + 0.18, color, 2),
      dot(x - 0.19, y - 0.19, 0.053, color), dot(x + 0.19, y - 0.19, 0.053, color)
    );
  }

  const kitchens = [kitchen(east, 'Hospital kitchen A', BLUE), kitchen(west, 'Hospital kitchen B', ORANGE)];
  function carts([x, y], color) {
    return group(cart(x - 0.52, y - 0.47, color), cart(x + 0.52, y - 0.47, color));
  }
  const cartA = carts(east, BLUE), cartB = carts(west, ORANGE);

  async function updateCounts(a, b) {
    await leave(counts, 0.27);
    counts = labels(a, b);
    await enter(counts, 0.45);
  }

  const xControl = P ? 0 : 2.75, xReadout = P ? 0 : -3.0;
  const readoutW = P ? 6.15 : 5.2, controlW = P ? 6.15 : 4.92;
  const readoutY = Y + (P ? 1.95 : 0.02);
  const yControls = P ? [Y - 0.15, Y - 1.15] : [Y + 0.70, Y - 0.25];
  const buttonY = Y - (P ? 2.42 : 1.31);
  const switchControls = (a, b) => [
    tag(`East → West      ${a}`, BLUE, xControl, yControls[0], controlW, 28, 0.73),
    tag(`West → East      ${b}`, ORANGE, xControl, yControls[1], controlW, 28, 0.73)
  ];
  const stepControl = tag('Step one night  ›', GREEN, xControl, buttonY, controlW, 28, 0.68);
  const appTitle = text('Bike dock simulator', 34, INK, 0, Y + (P ? 3.62 : 1.68), W - 0.68, 0.61);
  function readout(night, eastValue, westValue) {
    return group(
      box(xReadout, readoutY, readoutW, 2.10, GRID, '#16253c'),
      text(night, 28, INK, xReadout, readoutY + 0.58, readoutW - 0.38, 0.46),
      text(eastValue, 30, BLUE, xReadout - readoutW / 4, readoutY - 0.22, readoutW / 2 - 0.25, 0.56),
      text(westValue, 30, ORANGE, xReadout + readoutW / 4, readoutY - 0.22, readoutW / 2 - 0.25, 0.56)
    );
  }

  await until(S(0));
  note = notice('Every bike switches each night');
  await enter([bg, ...docks, ...swapArrows, note], 1.21, 0.085);
  await until(S(1));
  await pulse(swapArrows, GOLD);
  await until(S(2));
  await enter([...eastRows, ...westRows, ...counts], 0.92, 0.07);
  await play(
    ...eastRows.map((m, r) => moveTo(m, fleet(west, r, BLUE), 1.3, 0.32)),
    ...westRows.map((m, r) => moveTo(m, fleet(east, r, ORANGE), 1.3, 0.32))
  );
  await until(S(3));
  note = await replace(note, notice('20 − 20 + 20 = 20 at each dock', GREEN));
  await pulse(counts, GREEN);
  await until(S(4));
  await leave([...westRows, ...eastRows, note, ...counts]);
  const all = [0, 1, 2, 3].map(r => fleet(east, r, BLUE));
  counts = labels('40 bikes', '0 bikes');
  note = notice('Night 0  ·  All at East', BLUE);
  await enter([...all, ...counts, note], 0.67);
  await play(...all.map((m, r) => moveTo(m, fleet(west, r, BLUE), 1.10, 0.20)));
  await updateCounts('0 bikes', '40 bikes');
  note = await replace(note, notice('Night 1  ·  All at West', ORANGE));
  await until(S(5));
  await play(...all.map((m, r) => moveTo(m, fleet(east, r, BLUE), 1.12, 0.20)));
  await updateCounts('40 bikes', '0 bikes');
  note = await replace(note, notice('Night 2  ·  All at East', BLUE));
  await until(S(6));
  await leave([...docks, ...swapArrows, ...all, ...counts, note], 0.46);
  counts = labels('2 carts', '2 carts');
  await enter(kitchens, 0.77, 0.17);
  await enter([cartA, cartB], 0.63, 0.17);
  await enter(counts, 0.48);
  await play(moveTo(cartA, carts(west, BLUE), 1.17, 0.37), moveTo(cartB, carts(east, ORANGE), 1.17, 0.37));
  await until(S(7));
  note = notice('2 − 2 + 2 = 2 in each kitchen', GREEN);
  await enter([note]);
  await until(S(8));
  await pulse(counts, GREEN);
  note = await replace(note, notice('Same counts after the swap', GREEN));
  await until(S(9));
  await leave([...kitchens, cartA, cartB, ...counts, note], 0.43);
  const history = P
    ? [[0, Y + 2.52], [0, Y + 0.04], [0, Y - 2.44]]
    : [[-4.06, Y], [0, Y], [4.06, Y]];
  const alternating = history.map(([x, y], j) => group(
    box(x, y, P ? 5.75 : 3.54, P ? 1.73 : 2.47, j === 1 ? ORANGE : BLUE),
    text(`Night ${j}`, 29, MUTED, x, y + 0.47, 2.63, 0.50),
    text(j === 1 ? '40 West' : '40 East', 36, j === 1 ? ORANGE : BLUE, x, y - 0.32, 2.65, 0.61)
  ));
  await enter(alternating, 1.12, 0.30);
  await until(S(10));
  await leave(alternating, 0.33);
  let screen = readout('Night 0 · All East', '40 East', '0 West');
  const original = switchControls('1', '1'), controls = switchControls('1/4', '1/2');
  await enter([appTitle, screen, ...original, stepControl], 0.70, 0.08);
  await leave(original, 0.27);
  await enter(controls, 0.46);
  await pulse([stepControl], GREEN, 0.57);
  screen = await replace(screen, readout('Night 1 · Expected counts', '30 East', '10 West'));
  await until(S(11));
  await pulse([...controls, stepControl], GREEN);
  await finish(11);
}
