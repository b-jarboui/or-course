// STEP 06
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 74;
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

  // YOUR TURN card: the task written big + a countdown ring of dots
  // that empties over the silent pause sentence.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const line = (s, y, color = C.ink) => {
      const m = T(s, 44, color, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const a = line(line1, cy + 0.38);
    const b = line(line2, cy - 0.34);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { bg, head, a, b, track, dots, line, y2: cy - 0.34 };
  }

  let turn = null;
  let covered = [];
  async function prompt(i, line1, line2) {
    await until(S(i));
    covered = [...live].filter(o => o !== note);
    turn = turnCard(0, P ? 0.05 : -0.05, P ? 7.15 : 9.6, P ? 4.8 : 3.7, line1, line2);
    const t = duration(i, 1.05);
    await run(remove(...live), t * 0.4);
    note = null;
    await run(appear(turn.bg, turn.head, turn.a, turn.b, turn.track, ...turn.dots), t * 0.6);
  }

  async function closeTurn(i) {
    const t = duration(i, 0.72);
    await run(remove(turn.bg, turn.head, turn.a, turn.b, turn.track), t * 0.46);
    await run(appear(...covered), t * 0.54);
    covered = [];
    turn = null;
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = Math.max(0.5, E(i) - S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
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

  // cells stay fixed while the dummy depot row is added (demand row moves down)
  const G = makeGeo({ minR: 2, maxR: 3 });
  const COST = [[3, 5, 2], [4, 1, 6]];
  const COL = [BLUE, PURPLE];
  const boxA = G.box(2, 3), hA = G.hLines(2, 3), vA = G.vLines(2, 3);
  const names = [G.name(0, 'Depot A', BLUE), G.name(1, 'Depot B', PURPLE)];
  const heads = [0, 1, 2].map(c => G.head(c, `Shop ${c + 1}`));
  const costs = COST.map((row, r) => row.map((v, c) => G.cost(r, c, v)));
  const q = [[4, 1, 0], [0, 2, 5]].map((row, r) => row.map((v, c) => G.qty(r, c, v, COL[r])));
  const supHead = G.supHead(3), sups = [G.sup(0, 3, 5, BLUE), G.sup(1, 3, 7, PURPLE)];
  const demHeadA = G.demHead(2), demsA = [4, 3, 5].map((v, c) => G.dem(c, 2, v));
  const table = [boxA, hA, vA, ...names, ...heads, ...costs.flat(), ...q.flat(), supHead, ...sups, demHeadA, ...demsA];

  await until(S(0));
  await annotate('Original table: plan 1, 49 coins', GOLD, duration(0, 2.0), appear(...table), 0.005);

  await until(S(1));
  await annotate('12 real crates', GREEN, duration(1, 1.4), glow(sups, GREEN), 0.2);

  const dem6 = G.dem(2, 2, 6, AMBER);
  await until(S(2));
  await annotate('Shop 3 now needs 6', AMBER, duration(2, 1.8), [...remove(demsA[2]), ...appear(dem6), ...glow([heads[2]], AMBER)]);
  demsA[2] = dem6;

  await pulse(3, [supHead, demHeadA], AMBER);

  await until(S(4));
  await annotate('Supply: 5 + 7 = 12', GREEN, duration(4, 1.6));

  await until(S(5));
  await annotate('Demand: 4 + 3 + 6 = 13', C.cyan, duration(5, 1.6));

  await until(S(6));
  await annotate('13 − 12 = 1 missing crate', AMBER, duration(6, 1.5));

  await until(S(7));
  await annotate('The real depots cannot send it', AMBER, duration(7, 1.5));

  // the dummy depot row
  const boxB = G.box(3, 3), hB = G.hLines(3, 3), vB = G.vLines(3, 3), shade = G.shadeRow(2, 3);
  const dName = G.name(2, 'Dummy depot', GHOST);
  const demHeadB = G.demHead(3), demsB = [4, 3, 6].map((v, c) => G.dem(c, 3, v, c === 2 ? AMBER : C.ink));
  await until(S(8));
  await annotate('Dummy depot = a pretend depot', GHOST, duration(8, 2.0),
    [...remove(boxA, hA, vA, demHeadA, ...demsA), ...appear(boxB, hB, vB, shade, dName, demHeadB, ...demsB)]);

  const dSup = G.sup(2, 3, 1, GHOST);
  await until(S(9));
  await annotate('Dummy supply = 1', GHOST, duration(9, 1.3), appear(dSup));

  await until(S(10));
  await annotate("Dummy supply represents unmet demand", GHOST, duration(10, 1.45), glow([dName, dSup], GHOST));

  await until(S(11));
  await annotate("Extra supply → column   ·   Extra demand → row", GHOST, duration(11, 1.45), glow([dName], GHOST));

  await pulse(12, [heads[2], demsB[2]], AMBER);

  await until(S(13));
  await annotate('Penalty: 9 coins per missing crate', GOLD, duration(13, 1.8));

  const dCosts = [0, 1, 2].map(c => G.cost(2, c, 9));
  await pulse(14, [note], GOLD);

  await until(S(15));
  await annotate('Each dummy cell costs 9', GOLD, duration(15, 1.6), appear(...dCosts), 0.25);

  await until(S(16));
  await annotate('Real deliveries stay the same', C.ink, duration(16, 1.8), glow(q.flat(), GOLD), 0.06);

  const dq = [0, 0, 1].map((v, c) => G.qty(2, c, v, GHOST));
  await until(S(17));
  await annotate("Count the missing crate under shop 3", GHOST, duration(17, 1.3), appear(dq[2]));

  const band3 = G.colBand(2, 3, C.cyan), t3 = G.demTick(2, 3);
  await until(S(18));
  await run([...appear(dq[0], dq[1]), ...glow([dq[2]], GHOST)], duration(18, 0.95), 0.17);

  await until(S(19));
  await annotate('Shop 3: 0 + 5 + 1 = 6', C.cyan, duration(19, 1.8), appear(band3, t3));

  await until(S(20));
  await annotate('Only 5 real crates arrive', PURPLE, duration(20, 1.4), glow([q[1][2]], PURPLE));

  await until(S(21));
  await annotate('1 crate was not delivered', GHOST, duration(21, 1.6), glow([dq[2]], GHOST));

  const demTicks = [0, 1].map(c => G.demTick(c, 3));
  const supTicks = [0, 1, 2].map(r => G.supTick(r, 3));
  await until(S(22));
  await annotate("Supply: 12 + 1 = 13  ·  Demand: 13", GREEN, duration(22, 1.4), [...remove(band3), ...appear(...supTicks, ...demTicks)], 0.15);


  const mark = G.cell(2, 2, GOLD);
  await until(S(23));
  await annotate('Penalty: 1 × 9 = 9 coins', GOLD, duration(23, 1.6), appear(mark));

  await until(S(24));
  await annotate('49 + 9 = 58 coins', GOLD, duration(24, 1.6), remove(mark));

  await until(S(25));
  await annotate("58 coins  ·  shop 3 is 1 crate short", GOLD, duration(25, 1.45), glow([dq[2]], AMBER));

  await until(S(26));
  await annotate('Balanced, but not proven cheapest', AMBER, duration(26, 1.8));

  await until(S(27));
  await annotate("Extra demand → dummy depot for the missing crates", GHOST, duration(27, 1.35), glow([dName, dSup, dq[2]], GHOST), 0.12);

// Draw the school and the meal deliveries before building its table.
  const schoolY = P ? 3.96 : 1.72;
  const schoolW = P ? 3.50 : 4.6;
  const school = group(
    box(schoolW, 0.77, 0, schoolY, SOFT, { color: EDGE, strokeWidth: 2, radius: 0.08 }),
    box(schoolW * 0.42, 0.85, 0, schoolY + 0.10, PANEL, { color: TEAL, strokeWidth: 2, radius: 0.08 }),
    box(0.32, 0.30, -schoolW * 0.33, schoolY, TEAL, { opacity: 0.36 }),
    box(0.32, 0.30, schoolW * 0.33, schoolY, TEAL, { opacity: 0.36 }),
    label('SCHOOL', 0, schoolY + 0.10, 25, C.ink, schoolW * 0.34, 0.36)
  );
  const KITCHENS = P ? [[-1.9, 2.05], [1.9, 2.05]] : [[-4.67, 0.85], [-4.67, -1.38]];
  const ROOMS = P ? [[-1.9, -2.43], [1.9, -2.43]] : [[4.67, 0.85], [4.67, -1.38]];
  const KC = [TEAL, ROSE], schoolPrices = [[2, 4], [5, 1]];
  function meal(x, y, color) {
    return group(
      circle(0.18, x, y, SOFT, 1, color, 2),
      circle(0.10, x, y, GOLD, 0.76),
      line(x - 0.13, y + 0.09, x + 0.13, y + 0.09, color, 1.2)
    );
  }
  const kitchens = KITCHENS.map(([x, y], k) => group(
    box(2.14, 0.84, x, y, PANEL, { color: KC[k], strokeWidth: 2, radius: 0.1 }),
    box(1.48, 0.07, x, y - 0.20, KC[k], { opacity: 0.70 }),
    label('Kitchen ' + (k + 1), x, y + 0.21, 23, KC[k], 1.8, 0.27)
  ));
  const rooms = ROOMS.map(([x, y], k) => group(
    box(2.23, 0.84, x, y, PANEL, { color: C.cyan, strokeWidth: 2, radius: 0.1 }),
    label('Classroom ' + (k + 1), x, y + 0.13, 23, C.ink, 1.96, 0.29),
    ...[-0.51, 0, 0.51].map(dx => box(0.29, 0.14, x + dx, y - 0.19, C.cyan, { opacity: 0.45 }))
  ));
  const meals = KITCHENS.flatMap(([x, y], k) =>
    Array.from({ length: k + 2 }, (_, j) => meal(x + (j - (k + 1) / 2) * 0.43, y - 0.07, KC[k])));
  function schoolLimit(copy, x, y, color) {
    return group(
      box(2.24, 0.35, x, y, SOFT, { color, strokeWidth: 1.4, radius: 0.08 }),
      label(copy, x, y, 22, color, 2.04, 0.30)
    );
  }
  const schoolSup = KITCHENS.map(([x, y], k) =>
    schoolLimit(`${k + 2} meals available`, x, y + 0.71, KC[k]));
  const schoolDem = ROOMS.map(([x, y], k) =>
    schoolLimit(k === 0 ? 'Needs 1 meal' : 'Needs 4 meals', x, y - 0.69, C.cyan));

  const cartY = P ? -4.15 : -1.97;
  const cart = group(
    meal(-0.27, cartY + 0.19, TEAL), meal(0.20, cartY + 0.19, TEAL),
    box(1.15, 0.14, 0, cartY - 0.05, TEAL, { radius: 0.05 }),
    line(0.55, cartY - 0.05, 0.78, cartY + 0.33, TEAL, 3),
    circle(0.13, -0.38, cartY - 0.26, PANEL, 1, C.ink, 2),
    circle(0.13, 0.38, cartY - 0.26, PANEL, 1, C.ink, 2)
  );
  function schoolRoute(k, c) {
    const [kx, ky] = KITCHENS[k], [rx, ry] = ROOMS[c];
    const [x0, y0, x1, y1] = P ? [kx, ky - 0.42, rx, ry + 0.42] : [kx + 1.07, ky, rx - 1.115, ry];
    const f = k === 0 ? 0.29 : 0.73;
    const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f;
    const color = KC[k];
    const track = line(x0, y0, x1, y1, color, 2.65, 0.70, -0.006);
    const tag = group(
      box(0.99, 0.36, x, y, SOFT, { color: GOLD, strokeWidth: 1.5, radius: 0.06 }),
      label(schoolPrices[k][c] + ' coins', x, y, 19, GOLD, 0.85, 0.28)
    );
    return { track, tag };
  }
  const schoolRoutes = [schoolRoute(0, 0), schoolRoute(0, 1), schoolRoute(1, 0), schoolRoute(1, 1)];
  const tracks = schoolRoutes.map(r => r.track);

  await until(S(28));
  await run(remove(...live), duration(28, 0.8));
  note = null;

  await until(S(29));
  await run(appear(school), duration(29, 1.0));

  await until(S(30));
  await run(appear(...kitchens, ...rooms), duration(30, 1.3), 0.14);

  await until(S(31));
  await run(appear(cart), duration(31, 1.0));

  await until(S(32));
  await run(appear(...meals, ...schoolSup), duration(32, 1.25), 0.16);

  await pulse(33, schoolSup, TEAL);

  await until(S(34));
  await run(appear(...schoolDem), duration(34, 1.1), 0.30);

  await pulse(35, schoolDem, C.cyan);

  await until(S(36));
  tracks.forEach(track => live.add(track));
  await run(tracks.map(track => new M.Create(track)), duration(36, 1.35), 0.16);

  await pulse(37, [cart, ...tracks], GOLD);

  for (const [i, j] of [[38, 0], [39, 1], [40, 3], [41, 2]]) {
    await until(S(i));
    const { track, tag } = schoolRoutes[j];
    await run([...glow([track], GOLD), ...appear(tag)], duration(i, 1.0));
  }

  await pulse(42, [cart, ...meals], TEAL);
  await pulse(43, schoolRoutes.map(r => r.tag));

  // The same transportation table geometry now represents kitchens and classrooms.
  const K = makeGeo({ minC: 2, maxC: 2 });
  const kBox = K.box(2, 2), kH = K.hLines(2, 2), kV = K.vLines(2, 2);
  const kNames = [K.name(0, 'Kitchen 1', TEAL), K.name(1, 'Kitchen 2', ROSE)];
  const kHeads = [0, 1].map(c => K.head(c, 'Classroom ' + (c + 1)));
  const kSupHead = K.supHead(2), kDemHead = K.demHead(2);
  const kSups = [2, 3].map((v, r) => K.sup(r, 2, v, KC[r]));
  const kDems = [1, 4].map((v, c) => K.dem(c, 2, v));
  const kCosts = schoolPrices.map((row, r) => row.map((v, c) => K.cost(r, c, v)));
  const kQ = [[1, 1], [0, 3]].map((row, r) => row.map((v, c) => K.qty(r, c, v, KC[r])));

  await until(S(44));
  {
    const t = duration(44, 1.65);
    await run(remove(...live), t * 0.45);
    await run(appear(kBox), t * 0.55);
  }

  await until(S(45));
  await run(appear(kH, ...kNames), duration(45, 1.1), 0.17);

  await until(S(46));
  await run(appear(kV, ...kHeads), duration(46, 1.1), 0.17);

  const kMarks = schoolPrices.flatMap((row, r) => row.map((_, c) => K.cell(r, c, C.cyan)));
  await until(S(47));
  await run(appear(...kMarks), duration(47, 1.15), 0.22);

  await pulse(48, kMarks, TEAL);

  await until(S(49));
  await annotate('4 choices  ·  each is 0 or more', GREEN, duration(49, 1.25), remove(...kMarks));

  await until(S(50));
  await annotate('Supplies: 2 and 3 meals', GREEN, duration(50, 1.3), appear(kSupHead, ...kSups), 0.22);

  await until(S(51));
  await annotate('Demands: 1 and 4 meals', GREEN, duration(51, 1.3), appear(kDemHead, ...kDems), 0.22);

  await until(S(52));
  await annotate('2 + 3 = 5  ·  1 + 4 = 5', GREEN, duration(52, 1.45), glow([...kSups, ...kDems], GREEN), 0.18);

  await pulse(53, [kSupHead, kDemHead], GREEN);

  await until(S(54));
  await annotate('Gold = coins per meal', GOLD, duration(54, 1.25));

  await until(S(55));
  await run(appear(...kCosts[0]), duration(55, 1.18), 0.30);

  await until(S(56));
  await run(appear(...kCosts[1]), duration(56, 1.18), 0.30);

  await until(S(57));
  await annotate('Kitchen 1 sends 1 and 1', TEAL, duration(57, 1.3), appear(...kQ[0]), 0.25);

  await until(S(58));
  await annotate('Kitchen 2 sends 0 and 3', ROSE, duration(58, 1.3), appear(...kQ[1]), 0.25);

  const kSupTicks = [0, 1].map(r => K.supTick(r, 2)), kDemTicks = [0, 1].map(c => K.demTick(c, 2));
  await until(S(59));
  await annotate('1 + 1 = 2  ·  0 + 3 = 3', GREEN, duration(59, 1.6), appear(...kSupTicks), 0.26);

  await until(S(60));
  await annotate('1 + 0 = 1  ·  1 + 3 = 4', GREEN, duration(60, 1.6), appear(...kDemTicks), 0.26);

  await prompt(61, 'What does this lunch plan cost?', '1 × 2  ·  1 × 4  ·  0 × 5  ·  3 × 1');
  await countdown(turn, 62);

  await until(S(63));
  await closeTurn(63);
  await annotate('1 × 2 = 2  ·  1 × 4 = 4', GOLD, duration(63, 0.85), glow([...kQ[0], ...kCosts[0]], GOLD), 0.17);

  await until(S(64));
  await annotate('0 × 5 = 0  ·  3 × 1 = 3', GOLD, duration(64, 1.3), glow([...kQ[1], ...kCosts[1]], GOLD), 0.17);

  await until(S(65));
  await annotate('2 + 4 + 0 + 3 = 9 coins', GOLD, duration(65, 1.45));

  await pulse(66, [note], GOLD);

  // ---- recap: one big card at a time ----
  const cardY = P ? 0.2 : 0.0;
  let card = null;
  function makeCard(copy, color) {
    const lines = Array.isArray(copy) ? copy : [copy];
    const labels = lines.map((s, i) => label(s, 0, cardY + (lines.length - 1 - 2 * i) * 0.38,
      P ? 40 : 46, color, FW - (P ? 1.3 : 2.4), 0.67));
    const w = Math.min(FW - 0.6, Math.max(...labels.map(t => t.getWidth())) + 1.2);
    return group(box(w, P ? 2.35 : 2.05, 0, cardY, PANEL, { color, strokeWidth: 2.5, radius: 0.24 }), ...labels);
  }
  async function showCard(s, color, seconds) {
    const next = makeCard(s, color);
    await run([...remove(card), ...appear(next)], seconds);
    card = next;
  }

  await pulse(67, [...kNames, ...kHeads], TEAL);

  await until(S(68));
  {
    const t = duration(68, 1.55);
    await run(remove(...live), t * 0.4);
    note = null;
    await showCard(['Rows: depots  ·  Columns: shops', 'Each cell is one route'], C.cyan, t * 0.6);
  }

  await until(S(69));
  await showCard("Row totals = supply  ·  Column totals = demand", GREEN, duration(69, 1.05));

  await until(S(70));
  await showCard("Add crates × cost per crate over all routes", GOLD, duration(70, 1.05));

  await until(S(71));
  {
    const t = duration(71, 1.7);
    await showCard("Extra supply → dummy shop", GHOST, t * 0.45);
    await until(mid(71, 0.52));
    await showCard("Extra demand → dummy depot", GHOST, t * 0.55);
  }

  await until(S(72));
  await showCard("29 coins < 49 coins", GOLD, duration(72, 1.1));

  await until(S(73));
  await showCard("Balance the table before finding the lowest cost", GREEN, duration(73, 1.1));

  // ---- the practice application ----
  function appMock() {
    const w = P ? 7.2 : 8.8, h = P ? 5.8 : 4.0, cy = P ? 0.3 : 0.0;
    const top = cy + h / 2, bar = top - 0.42;
    const parts = [
      box(w, h, 0, cy, PANEL, { color: C.cyan, strokeWidth: 2.5, radius: 0.2 }),
      line(-w / 2, bar - 0.2, w / 2, bar - 0.2, EDGE, 1.6),
      circle(0.07, -w / 2 + 0.3, bar, RED), circle(0.07, -w / 2 + 0.52, bar, AMBER), circle(0.07, -w / 2 + 0.74, bar, GREEN),
      label('Transportation table', 0, bar, 20, MUTED, w - 2.2, 0.36)
    ];
    // a small live table on the left (landscape) or top (portrait)
    const cw = P ? 1.0 : 0.95, rh = P ? 0.6 : 0.55;
    const gx = P ? -1.0 : -1.75, gy = P ? cy + 1.15 : cy + 0.35;
    const cx = c => gx + (c - 1) * cw, ry = r => gy + (0.5 - r) * rh;
    const vals = [[4, 1, 0], [0, 2, 5]];
    for (let r = 0; r < 2; r++) {
      parts.push(label(`${'AB'[r]}`, cx(-1) + 0.15, ry(r), 22, COL[r], 0.5, 0.4));
      for (let c = 0; c < 3; c++) {
        parts.push(box(cw - 0.08, rh - 0.08, cx(c), ry(r), SOFT, { color: EDGE, strokeWidth: 1.4, radius: 0.06 }));
        parts.push(label(vals[r][c], cx(c), ry(r), 24, COL[r], cw - 0.3, rh - 0.05, true));
      }
      parts.push(label(String([5, 7][r]), cx(3) - 0.05, ry(r), 22, GREEN, 0.4, 0.4, true));
      parts.push(tick(cx(3) + 0.35, ry(r), 0.11));
    }
    [4, 3, 5].forEach((v, c) => {
      parts.push(label(String(v), cx(c) - 0.12, ry(2), 22, GREEN, 0.4, 0.4, true));
      parts.push(tick(cx(c) + 0.25, ry(2), 0.1));
    });
    const tx = P ? 0 : 2.95, ty = P ? cy - 1.55 : cy - 0.1;
    parts.push(box(P ? 3.6 : 2.4, 1.3, tx, ty, SOFT, { color: GOLD, strokeWidth: 2, radius: 0.16 }));
    parts.push(label('Total cost', tx, ty + 0.3, 20, MUTED, 2.0, 0.36));
    parts.push(label('49 coins', tx, ty - 0.2, 30, GOLD, 2.0, 0.55, true));
    return group(...parts);
  }

  const app = appMock();
  await until(S(74));
  {
    const t = duration(74, 2.0);
    await run([...remove(card), ...appear(app)], t * 0.55);
    card = null;
    await annotate('Practise: link in the description', C.cyan, t * 0.45);
  }

  await finish();
}
