// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 53;
  const BLUE = '#60a5fa', PURPLE = '#a78bfa', GOLD = '#fcd78a', GREEN = '#86efac', RED = '#fb7185';
  const TEAL = '#5eead4', ROSE = '#f9a8d4', AMBER = C.amber;
  const PANEL = '#111a30', EDGE = '#415173', MUTED = '#b4c2db', SOFT = '#18223f', GHOST = '#94a3b8';
  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const foot = P ? -4.93 : -2.53;

  function box(w, h, x, y, fill, { color = fill, strokeWidth = 0, opacity = 1, radius = 0.12, z = 0 } = {}) {
    const s = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth });
    s.setFill(fill, opacity);
    return s.moveTo(pos(x, y, z));
  }
  function line(x1, y1, x2, y2, color, strokeWidth = 2, opacity = 1, z = 0) {
    const s = new M.Line({ start: pos(x1, y1, z), end: pos(x2, y2, z), color, strokeWidth });
    s.setStrokeOpacity(opacity);
    return s;
  }
  function circle(r, x, y, fill, opacity = 1, color = fill, strokeWidth = 0) {
    const s = new M.Circle({ radius: r, color, strokeWidth });
    s.setFill(fill, opacity);
    return s.moveTo(pos(x, y));
  }
  function fit(o, w) {
    if (o.getWidth() > w) o.scale(w / o.getWidth());
    return o;
  }
  function label(value, x, y, size, color, maxW, maxH = 9, mono = false) {
    const t = T(String(value), size, color, mono, true);
    const k = Math.min(1, maxW / t.getWidth(), maxH / t.getHeight());
    if (k < 1) t.scale(k);
    return t.moveTo(pos(x, y));
  }
  function tick(x, y, s = 0.15, color = GREEN) {
    return group(
      line(x - s, y + 0.05 * s, x - 0.3 * s, y - 0.7 * s, color, 4.5),
      line(x - 0.3 * s, y - 0.7 * s, x + s, y + 0.85 * s, color, 4.5));
  }
  function crate(x, y, color, s = P ? 0.23 : 0.26) {
    return group(
      box(s, s, x, y, color, { color: '#e2e8f0', strokeWidth: 1.2, opacity: 0.9, radius: 0.04 }),
      line(x - s / 2 + 0.03, y, x + s / 2 - 0.03, y, C.bg, 1.6, 0.6));
  }

  function duration(i, seconds) {
    const end = i < LAST ? Math.min(E(i), S(i + 1)) : E(i);
    return Math.min(seconds, Math.max(0.04, (end - S(i)) * 0.85));
  }
  const mid = (i, f = 0.5) => S(i) + (E(i) - S(i)) * f;
  function appear(...objects) {
    return objects.map(o => { live.add(o); return new M.FadeIn(o); });
  }
  function remove(...objects) {
    return objects.flatMap(o => (o && live.delete(o)) ? [new M.FadeOut(o)] : []);
  }
  const glow = (objects, color = GREEN) => objects.map(o => new M.Indicate(o, { color, scaleFactor: 1.045 }));
  async function run(animations, seconds, lagRatio = 0) {
    if (!animations.length) return;
    await play(new M.LaggedStart(animations, { runTime: seconds, lagRatio }));
  }
  let note = null;
  async function annotate(value, color, seconds, animations = [], lagRatio = 0) {
    await run(remove(note), seconds * 0.23);
    note = value ? fit(pill(value, color, P ? 25 : 23), FW - 0.65).moveTo(pos(0, foot)) : null;
    await run(note ? [...animations, ...appear(note)] : animations, seconds * 0.77, lagRatio);
  }
  async function pulse(i, objects, color = GOLD) {
    await until(S(i));
    await run(glow(objects, color), duration(i, 0.85), 0.12);
  }
  async function finish() {
    const fade = Math.min(0.75, Math.max(0.04, (E(LAST) - S(LAST)) * 0.22));
    await until(Math.max(S(LAST), E(LAST) - fade));
    await run(remove(...live), fade);
    note = null;
    await until(E(LAST));
  }

  // Transportation table geometry. Rows = depots, columns = shops, supply column on the right,
  // demand row at the bottom. minR/maxR and minC/maxC keep cells fixed when a dummy row or column is added.
  function makeGeo({ minR = 2, maxR = 2, minC = 3, maxC = 3, cy = P ? -0.1 : 0 } = {}) {
    const lw = P ? 1.5 : 2.05, sw = P ? 1.2 : 1.6, hh = P ? 0.95 : 0.62;
    const cw = Math.min(P ? 1.6 : 1.95, (FW - (P ? 0.4 : 1.6) - lw - sw) / maxC);
    const rh = P ? (maxR > 2 ? 1.88 : 2.75) : (maxR > 2 ? 1.03 : 1.45);
    const Wof = (n, sup = true) => lw + n * cw + (sup ? sw : 0);
    const Hof = (n, dem = true) => hh + n * rh + (dem ? hh : 0);
    const x0 = -(Wof(minC) + Wof(maxC)) / 4, y0 = cy + (Hof(minR) + Hof(maxR)) / 4;
    const g = { lw, sw, hh, cw, rh, x0, y0, Wof, Hof };
    g.colX = c => x0 + lw + (c + 0.5) * cw;
    g.rowY = r => y0 - hh - (r + 0.5) * rh;
    g.labX = x0 + lw / 2;
    g.headY = y0 - hh / 2;
    g.supX = nC => x0 + lw + nC * cw + sw / 2;
    g.demY = nR => y0 - hh - nR * rh - hh / 2;
    g.box = (nR, nC, sup = true, dem = true) => {
      const W = Wof(nC, sup), H = Hof(nR, dem);
      return box(W, H, x0 + W / 2, y0 - H / 2, PANEL, { color: EDGE, strokeWidth: 2, radius: 0.16, opacity: 0.97, z: -0.012 });
    };
    g.hLines = (nR, nC, sup = true, dem = true) => {
      const W = Wof(nC, sup), out = [];
      for (let r = 0; r <= nR; r++) if (r < nR || dem) {
        const y = y0 - hh - r * rh;
        out.push(line(x0, y, x0 + W, y, EDGE, r === 0 || r === nR ? 2.2 : 1.5, 0.95, -0.006));
      }
      return group(...out);
    };
    g.vLines = (nR, nC, sup = true, dem = true) => {
      const H = Hof(nR, dem), out = [];
      for (let c = 0; c <= nC; c++) if (c < nC || sup) {
        const x = x0 + lw + c * cw;
        out.push(line(x, y0, x, y0 - H, EDGE, c === 0 || c === nC ? 2.2 : 1.5, 0.95, -0.006));
      }
      return group(...out);
    };
    g.shadeCol = (c, nR) => { const H = Hof(nR); return box(cw - 0.06, H - 0.06, g.colX(c), y0 - H / 2, GHOST, { opacity: 0.1, radius: 0.08, z: -0.004 }); };
    g.shadeRow = (r, nC) => { const W = Wof(nC); return box(W - 0.06, rh - 0.06, x0 + W / 2, g.rowY(r), GHOST, { opacity: 0.1, radius: 0.08, z: -0.004 }); };
    const big = P ? 36 : 40;
    g.qty = (r, c, v, color) => label(v, g.colX(c) - cw * 0.14, g.rowY(r) - (P ? 0.12 : rh * 0.1), big, color, cw * 0.5, rh * 0.75, true);
    g.cost = (r, c, v) => {
      const tw = P ? 0.4 : 0.44, th = P ? 0.32 : 0.34;
      const tx = g.colX(c) + cw / 2 - tw / 2 - 0.08, ty = g.rowY(r) + rh / 2 - th / 2 - 0.08;
      return group(box(tw, th, tx, ty, SOFT, { color: GOLD, strokeWidth: 1.4, radius: 0.07 }),
        label(v, tx, ty, 19, GOLD, tw - 0.1, th + 0.1, true));
    };
    g.cell = (r, c, color) => box(cw - 0.14, rh - 0.14, g.colX(c), g.rowY(r), color, { color, strokeWidth: 3, opacity: 0.1, radius: 0.08, z: -0.004 });
    g.rowBand = (r, nC, color, sup = true) => {
      const W = Wof(nC, sup);
      return box(W - 0.1, rh - 0.1, x0 + W / 2, g.rowY(r), color, { color, strokeWidth: 2.5, opacity: 0.08, radius: 0.1, z: -0.004 });
    };
    g.colBand = (c, nR, color, dem = true) => {
      const H = Hof(nR, dem);
      return box(cw - 0.1, H - 0.1, g.colX(c), y0 - H / 2, color, { color, strokeWidth: 2.5, opacity: 0.08, radius: 0.1, z: -0.004 });
    };
    g.head = (c, s, color = C.ink) => label(s, g.colX(c), g.headY, P ? 22 : 26, color, cw - 0.16, hh * 0.8);
    g.name = (r, s, color) => label(s, g.labX, g.rowY(r) + (P ? 0.32 : rh * 0.18), P ? 22 : 27, color, lw - 0.2, rh * 0.5);
    g.supHead = nC => label('Supply', g.supX(nC), g.headY, P ? 21 : 25, GREEN, sw - 0.16, hh * 0.8);
    g.demHead = nR => label('Demand', g.labX, g.demY(nR), P ? 21 : 25, GREEN, lw - 0.2, hh * 0.8);
    g.sup = (r, nC, v, color) => label(v, g.supX(nC) - 0.16, g.rowY(r), P ? 32 : 34, color, sw * 0.45, rh * 0.7, true);
    g.supTick = (r, nC) => tick(g.supX(nC) + sw / 2 - 0.3, g.rowY(r), P ? 0.13 : 0.15);
    g.dem = (c, nR, v, color = C.ink) => label(v, g.colX(c) - 0.18, g.demY(nR), P ? 28 : 30, color, cw * 0.4, hh * 0.95, true);
    g.demTick = (c, nR) => tick(g.colX(c) + 0.3, g.demY(nR), P ? 0.12 : 0.13);
    const sp = P ? 0.27 : 0.31;
    g.crates = (r, n, color) => Array.from({ length: n }, (_, k) => crate(g.labX + (k - (n - 1) / 2) * sp, g.rowY(r) - (P ? 0.33 : rh * 0.24), color));
    g.send = (list, r, c, color, seconds) => run(list.map((cr, k) =>
      new M.Transform(cr, crate(g.colX(c) + (k - (list.length - 1) / 2) * sp * 0.9, g.rowY(r) - rh * 0.14, color))), seconds, 0.12);
    return g;
  }

  // ---- the map: two depots, three shops, six routes ----
  const DEP = P ? [[-1.9, 2.3], [1.9, 2.3]] : [[-4.1, 1.0], [-4.1, -1.2]];
  const SHOP = P ? [[-2.65, -2.0], [0, -2.0], [2.65, -2.0]] : [[4.3, 1.35], [4.3, 0.05], [4.3, -1.25]];
  const DCOL = [BLUE, PURPLE], DN = [5, 7], NEED = [4, 3, 5];
  const DBW = 1.7, DBH = 0.95, SBW = P ? 1.22 : 1.3, SBH = 0.72;

  function depot(k) {
    const [x, y] = DEP[k], c = DCOL[k];
    const roof = new M.Polygon({
      vertices: [pos(x - 0.98, y + DBH / 2), pos(x + 0.98, y + DBH / 2), pos(x, y + DBH / 2 + 0.42)],
      color: c, strokeWidth: 2.5
    });
    roof.setFill(c, 0.3);
    return group(box(DBW, DBH, x, y, PANEL, { color: c, strokeWidth: 2.5, radius: 0.06 }), roof);
  }
  const depotCrates = k => Array.from({ length: DN[k] }, (_, i) => {
    const [x, y] = DEP[k];
    return crate(x + ((i % 4) - 1.5) * 0.36, y + 0.19 - Math.floor(i / 4) * 0.38, DCOL[k], 0.26);
  });
  function shop(k) {
    const [x, y] = SHOP[k], aw = SBW * 1.08;
    const stripes = [0, 1, 2, 3, 4].map(i => box(aw / 5, 0.24, x - aw / 2 + (i + 0.5) * aw / 5, y + SBH / 2 + 0.12,
      i % 2 ? C.ink : RED, { radius: 0.02, opacity: 0.9 }));
    return group(
      box(SBW, SBH, x, y, PANEL, { color: MUTED, strokeWidth: 2, radius: 0.05 }),
      box(0.26, 0.4, x, y - SBH / 2 + 0.21, '#334155', { radius: 0.03 }),
      box(0.26, 0.2, x - SBW * 0.3, y + 0.06, '#7dd3fc', { opacity: 0.35, radius: 0.03 }),
      box(0.26, 0.2, x + SBW * 0.3, y + 0.06, '#7dd3fc', { opacity: 0.35, radius: 0.03 }),
      ...stripes);
  }
  const depotName = k => P
    ? label(`Depot ${'AB'[k]}`, DEP[k][0], 3.98, 24, DCOL[k], 2.2, 0.45)
    : label(`Depot ${'AB'[k]}`, -6.05, DEP[k][1] + 0.2, 27, DCOL[k], 1.55, 0.45);
  function mapLimit(copy, x, y, w, color) {
    return group(
      box(w, 0.31, x, y, SOFT, { color, strokeWidth: 1.4, radius: 0.08 }),
      label(copy, x, y, 21, color, w - 0.15, 0.30)
    );
  }
  const depotCount = k => P
    ? mapLimit(`${DN[k]} crates`, DEP[k][0], 3.6, 1.57, DCOL[k])
    : mapLimit(`${DN[k]} crates`, -6.05, DEP[k][1] - 0.2, 1.55, DCOL[k]);
  const shopName = k => P
    ? label(`Shop ${k + 1}`, SHOP[k][0], -2.72, 22, C.ink, 1.5, 0.42)
    : label(`Shop ${k + 1}`, 6.05, SHOP[k][1] + 0.18, 25, C.ink, 1.4, 0.42);
  const shopNeed = k => P
    ? mapLimit(`needs ${NEED[k]}`, SHOP[k][0], -3.08, 1.5, GOLD)
    : mapLimit(`needs ${NEED[k]}`, 6.05, SHOP[k][1] - 0.2, 1.52, GOLD);
  function route(d, s) {
    const [dx, dy] = DEP[d], [sx, sy] = SHOP[s];
    return P ? line(dx, dy - DBH / 2, sx, sy + SBH / 2 + 0.24, DCOL[d], 2.4, 0.55, -0.006)
      : line(dx + DBW / 2, dy, sx - SBW / 2, sy, DCOL[d], 2.4, 0.55, -0.006);
  }

  const depots = [0, 1].map(depot), shops = [0, 1, 2].map(shop);
  const dCrates = [depotCrates(0), depotCrates(1)];
  const dNames = [0, 1].map(depotName), dCounts = [0, 1].map(depotCount);
  const sNames = [0, 1, 2].map(shopName), sNeeds = [0, 1, 2].map(shopNeed);
  const routes = [];
  for (let d = 0; d < 2; d++) for (let s = 0; s < 3; s++) routes.push(route(d, s));
  const mapParts = [...depots, ...shops, ...dCrates[0], ...dCrates[1], ...dNames, ...dCounts, ...sNames, ...sNeeds, ...routes];

const COST = [[3, 5, 2], [4, 1, 6]];
  const company = label('Fruit deliveries', 0, P ? 4.15 : 1.88, 29, C.ink, P ? 2.25 : 4.0, 0.48);
  const truckY = P ? 0.05 : -0.32;
  const truck = group(
    box(1.16, 0.63, -0.3, truckY, BLUE, { color: BLUE, strokeWidth: 2, opacity: 0.30 }),
    box(0.56, 0.43, 0.54, truckY - 0.10, BLUE, { color: BLUE, strokeWidth: 2, opacity: 0.75 }),
    box(0.23, 0.16, 0.60, truckY - 0.06, C.ink, { radius: 0.02 }),
    circle(0.15, -0.55, truckY - 0.38, PANEL, 1, C.ink, 2),
    circle(0.15, 0.56, truckY - 0.38, PANEL, 1, C.ink, 2),
    crate(-0.56, truckY, GOLD), crate(-0.23, truckY, GOLD), crate(0.10, truckY, GOLD)
  );

  function routeTag(d, s) {
    const [dx, dy] = DEP[d], [sx, sy] = SHOP[s];
    const t = P ? (d === 0 ? 0.56 : 0.81) : (d === 0 ? 0.26 : 0.75);
    const x = P ? dx + (sx - dx) * t : dx + DBW / 2 + (sx - SBW / 2 - dx - DBW / 2) * t;
    const y = P ? dy - DBH / 2 + (sy + SBH / 2 + 0.24 - dy + DBH / 2) * t : dy + (sy - dy) * t;
    return group(
      box(0.54, P ? 0.32 : 0.27, x, y, SOFT, { color: GOLD, strokeWidth: 1.5, radius: 0.06 }),
      label(COST[d][s], x, y, 18, GOLD, 0.32, 0.24, true)
    );
  }
  const tags = COST.flatMap((row, d) => row.map((_, s) => routeTag(d, s)));

  await until(S(0));
  await run(appear(...depots, ...shops), duration(0, 1.3), 0.10);

  await until(S(1));
  await run(appear(company, truck), duration(1, 1.0), 0.10);

  await until(S(2));
  await run([...appear(...dNames), ...glow(depots, BLUE)], duration(2, 1.0), 0.08);

  await pulse(3, [company]);
  await pulse(4, [...depots, ...shops], C.cyan);
  await pulse(5, depots, GREEN);

  await until(S(6));
  await run(appear(...dCrates[0], dCounts[0]), duration(6, 1.3), 0.10);

  await until(S(7));
  await run(appear(...dCrates[1], dCounts[1]), duration(7, 1.3), 0.10);

  await until(S(8));
  await run(appear(...sNames), duration(8, 0.85), 0.17);

  await until(S(9));
  await run(appear(...sNeeds), duration(9, 1.3), 0.26);

  await until(S(10));
  {
    const t = duration(10, 1.4);
    await run(remove(truck), t * 0.30);
    routes.forEach(r => live.add(r));
    await run(routes.map(r => new M.Create(r)), t * 0.70, 0.12);
  }

  await pulse(11, routes, C.cyan);
  await pulse(12, [routes[0]], GOLD);
  await pulse(13, [routes[2], routes[3]], GOLD);
  await pulse(14, routes, GOLD);
  await pulse(15, [routes[0], routes[3]], GOLD);

  for (const [i, first, last] of [[16, 0, 1], [17, 1, 3], [18, 3, 4], [19, 4, 6]]) {
    await until(S(i));
    await run(appear(...tags.slice(first, last)), duration(i, 1.05), 0.35);
  }

  await pulse(20, [dNames[0], tags[0], sNames[0]], GOLD);
  await pulse(21, [tags[0], dCrates[0][0]], GOLD);
  await pulse(22, [routes[0], tags[0]], C.cyan);

  await until(S(23));
  await annotate('How many crates on each route?', C.cyan, duration(23, 1.2), glow(routes, C.cyan));

  await until(S(24));
  await annotate('Keep the total delivery cost low', GOLD, duration(24, 1.2), glow(tags, GOLD));

  await pulse(25, [company, ...depots]);
  await pulse(26, routes, C.cyan);

  // The picture gives way to the same six routes in a table.
  const G = makeGeo({cy: P ? -0.12 : -0.10});
  const tBox = G.box(2, 3, false, false), tH = G.hLines(2, 3, false, false), tV = G.vLines(2, 3, false, false);
  const names = [G.name(0, 'Depot A', BLUE), G.name(1, 'Depot B', PURPLE)];
  const heads = [0, 1, 2].map(c => G.head(c, 'Shop ' + (c + 1)));

  await until(S(27));
  {
    const t = duration(27, 1.85);
    await run(remove(company, ...mapParts, ...tags), t * 0.43);
    await annotate('Transportation table', C.cyan, t * 0.57, appear(tBox));
  }
  await until(S(28));
  await annotate('Two rows: one for each depot', C.ink, duration(28, 1.4), appear(tH, ...names), 0.2);

  await until(S(29));
  await annotate('Three columns: one for each shop', C.ink, duration(29, 1.4), appear(tV, ...heads), 0.15);

  const cells = COST.flatMap((row, r) => row.map((_, c) => G.cell(r, c, C.cyan)));
  await until(S(30));
  await run(appear(cells[0]), duration(30, 0.85));

  await pulse(31, [cells[0]], C.cyan);

  await until(S(32));
  await annotate('A1: depot A → shop 1', BLUE, duration(32, 1.35), glow([names[0], heads[0]], BLUE));

  await until(S(33));
  await annotate('B3: depot B → shop 3', PURPLE, duration(33, 1.35),
    [...remove(cells[0]), ...appear(cells[5]), ...glow([names[1], heads[2]], PURPLE)]);

  await pulse(34, [names[1], heads[1]], C.cyan);

  await until(S(35));
  await annotate('B2: depot B → shop 2', PURPLE, duration(35, 1.35),
    [...remove(cells[5]), ...appear(cells[4]), ...glow([names[1], heads[1]], PURPLE)]);

  const four = G.crates(0, 4, BLUE);
  await until(S(36));
  {
    const t = duration(36, 2.15);
    await annotate('4 crates: depot A → shop 1', BLUE, t * 0.38,
      [...remove(cells[4]), ...appear(cells[0], ...four)], 0.10);
    await G.send(four, 0, 0, BLUE, t * 0.62);
  }

  const qA1 = G.qty(0, 0, 4, BLUE);
  await until(S(37));
  await annotate('A1 = 4', BLUE, duration(37, 1.2), [...remove(...four, cells[0]), ...appear(qA1)]);

  await until(S(38));
  await annotate('Decision variable = an amount we choose', C.cyan, duration(38, 1.4), glow([qA1], C.cyan));

  await pulse(39, [qA1], C.cyan);

  await until(S(40));
  await run(appear(...cells), duration(40, 1.0), 0.14);

  await until(S(41));
  await annotate('No negative crates', RED, duration(41, 1.1), remove(...cells));

  await until(S(42));
  await annotate('Every amount is 0 or more', GREEN, duration(42, 1.15), glow([qA1], GREEN));

  const costs = COST.map((row, r) => row.map((v, c) => G.cost(r, c, v)));
  await until(S(43));
  await run(appear(costs[0][0]), duration(43, 0.75));

  await pulse(44, [costs[0][0]], GOLD);

  await until(S(45));
  await annotate('Small gold number = cost per crate', GOLD, duration(45, 1.3), glow([costs[0][0]], GOLD));

  await until(S(46));
  await run([...glow([costs[0][0]], GOLD), ...appear(...costs[0].slice(1))], duration(46, 1.35), 0.27);

  await until(S(47));
  await run(appear(...costs[1]), duration(47, 1.35), 0.27);

  await pulse(48, [costs[1][1]], GREEN);
  await pulse(49, [costs[1][2]], RED);
  await pulse(50, [qA1, costs[0][0]], GOLD);

  await until(S(51));
  {
    const t = duration(51, 1.55);
    await run(glow([qA1], BLUE), t * 0.48);
    await run(glow(costs.flat(), GOLD), t * 0.52, 0.08);
  }

  await pulse(52, [...names, ...heads], C.cyan);
  await pulse(53, [names[0], qA1], BLUE);

  await finish();
}
