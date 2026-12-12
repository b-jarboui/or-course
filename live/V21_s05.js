// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 37;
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

  // cells stay fixed while the dummy shop column is added (supply column moves right)
  const G = makeGeo({ minC: 3, maxC: 4 });
  const COST = [[3, 5, 2], [4, 1, 6]];
  const COL = [BLUE, PURPLE];
  const boxA = G.box(2, 3), hA = G.hLines(2, 3), vA = G.vLines(2, 3);
  const names = [G.name(0, 'Depot A', BLUE), G.name(1, 'Depot B', PURPLE)];
  const heads = [0, 1, 2].map(c => G.head(c, `Shop ${c + 1}`));
  const costs = COST.map((row, r) => row.map((v, c) => G.cost(r, c, v)));
  const q = [[4, 1, 0], [0, 2, 5]].map((row, r) => row.map((v, c) => G.qty(r, c, v, COL[r])));
  const supHeadA = G.supHead(3), supA5 = G.sup(0, 3, 5, BLUE), supB7 = G.sup(1, 3, 7, PURPLE);
  const demHead = G.demHead(2), dems = [4, 3, 5].map((v, c) => G.dem(c, 2, v));

  await until(S(0));
  await annotate('Supply 12  ·  Demand 12', GREEN, duration(0, 1.8),
    appear(boxA, hA, vA, ...names, ...heads, ...costs.flat(), ...q.flat(), supHeadA, supA5, supB7, demHead, ...dems), 0.005);

  await until(S(1));
  await annotate("Supply = demand → balanced", GREEN, duration(1, 1.3), glow([supA5, supB7, ...dems], GREEN), 0.08);

  await until(S(2));
  await run(glow([supA5, supB7, ...dems], GREEN), duration(2, 0.85), 0.1);

  const ticks1 = [G.supTick(0, 3), G.supTick(1, 3), ...[0, 1, 2].map(c => G.demTick(c, 2))];
  await until(S(3));
  await annotate('Every row and column can match', GREEN, duration(3, 1.6), appear(...ticks1), 0.12);

  const extra = G.crates(0, 1, BLUE);
  await pulse(4, [supA5, supB7, ...dems], AMBER);

  await until(S(5));
  await annotate("Plan 1 costs 49 coins", GOLD, duration(5, 1.45), glow(q.flat(), GOLD));

  await until(S(6));
  await annotate('Depot A gets 1 more crate', BLUE, duration(6, 1.6), [...remove(...ticks1), ...appear(...extra), ...glow(extra, GOLD)]);

  const supA6 = G.sup(0, 3, 6, BLUE);
  await until(S(7));
  await annotate('Depot A: 6   ·   Depot B: 7', BLUE, duration(7, 1.8), [...remove(supA5), ...appear(supA6), ...glow([supB7], PURPLE)]);

  await until(S(8));
  await annotate('6 + 7 = 13', C.ink, duration(8, 1.3));

  await until(S(9));
  await annotate("Demand: 4 + 3 + 5 = 12", C.cyan, duration(9, 1.4), glow(dems, C.cyan), 0.18);

  await until(S(10));
  await annotate('13 − 12 = 1 extra crate', AMBER, duration(10, 1.5), glow(extra, AMBER));

  await until(S(11));
  await annotate("Depot A: 4 + 1 + 0 = 5 < 6", AMBER, duration(11, 1.45), glow([...q[0], supA6], AMBER));

  await until(S(12));
  await annotate('Where does the extra crate go?', AMBER, duration(12, 1.5));

  // the dummy shop column
  const boxB = G.box(2, 4), hB = G.hLines(2, 4), vB = G.vLines(2, 4), shade = G.shadeCol(3, 2);
  const dHead = G.head(3, 'Dummy shop', GHOST);
  const supHeadB = G.supHead(4), supA6b = G.sup(0, 4, 6, BLUE), supB7b = G.sup(1, 4, 7, PURPLE);
  await until(S(13));
  await annotate("Supply 13 ≠ demand 12", AMBER, duration(13, 1.45), glow([supA6, supB7, ...dems], AMBER));

  await until(S(14));
  await annotate('Dummy shop = a pretend shop', GHOST, duration(14, 2.0),
    [...remove(boxA, hA, vA, supHeadA, supA6, supB7), ...appear(boxB, hB, vB, shade, dHead, supHeadB, supA6b, supB7b)]);

  await until(S(15));
  await annotate('No crate really travels there', GHOST, duration(15, 1.4), glow([dHead], GHOST));

  await until(S(16));
  await annotate('It stands for unused or stored crates', GHOST, duration(16, 1.8));

  const dDem = G.dem(3, 2, 1, GHOST);
  await until(S(17));
  await annotate('Dummy demand = 1', GHOST, duration(17, 1.3), appear(dDem));

  await pulse(18, [extra[0], dDem], AMBER);

  await until(S(19));
  await annotate('12 + 1 = 13', C.ink, duration(19, 1.4));

  await until(S(20));
  await annotate('Storing 1 crate costs 2 coins', GOLD, duration(20, 1.6));

  const dCosts = [G.cost(0, 3, 2), G.cost(1, 3, 2)];
  await until(S(21));
  await annotate('Each dummy route: 2 coins per crate', GOLD, duration(21, 1.8), appear(...dCosts), 0.3);

  await until(S(22));
  await run(glow(q.flat(), BLUE), duration(22, 0.86), 0.1);

  const dqA = G.qty(0, 3, 1, BLUE), dqB = G.qty(1, 3, 0, PURPLE);
  await until(S(23));
  {
    const t = duration(23, 2.6);
    await annotate('Extra crate → dummy shop', BLUE, t * 0.3);
    await G.send(extra, 0, 3, BLUE, t * 0.4);
    await run([...remove(...extra), ...appear(dqA)], t * 0.3, 0.3);
  }

  const bandA = G.rowBand(0, 4, BLUE), tA = G.supTick(0, 4);
  await until(S(24));
  await run(appear(dqB), duration(24, 0.8));

  await until(S(25));
  await annotate('4 + 1 + 0 + 1 = 6', BLUE, duration(25, 1.8), appear(bandA, tA));

  const bandB = G.rowBand(1, 4, PURPLE), tB = G.supTick(1, 4);
  await until(S(26));
  await annotate('0 + 2 + 5 = 7', PURPLE, duration(26, 1.8), [...remove(bandA), ...appear(bandB, tB)]);

  const bandD = G.colBand(3, 2, GHOST), tD = G.demTick(3, 2);
  await until(S(27));
  await annotate('Dummy shop: 1 + 0 = 1', GHOST, duration(27, 1.8), [...remove(bandB), ...appear(bandD, tD)]);

  const tDem = [0, 1, 2].map(c => G.demTick(c, 2));
  await until(S(28));
  await run([...remove(bandD), ...appear(...tDem), ...glow([dqA, dCosts[0]], GOLD)], duration(28, 0.9), 0.1);

  const mark = G.cell(0, 3, GOLD);
  await prompt(29, "1 crate goes to storage at 2 coins", "Add the storage cost to 49 coins");
  await countdown(turn, 30);

  await until(S(31));
  await closeTurn(31);
  await annotate("Storage: 1 × 2 = 2 coins", GOLD, duration(31, 0.8), appear(mark));

  await until(S(32));
  await annotate('49 + 2 = 51 coins', GOLD, duration(32, 1.6), remove(mark));

  await until(S(33));
  await annotate("12 delivered  ·  1 stored  ·  51 coins", GOLD, duration(33, 1.45), glow([dqA], GOLD));

  await until(S(34));
  await annotate('Balanced, but not proven cheapest', AMBER, duration(34, 1.8));

  await pulse(35, [tA, tB, tD, ...tDem], GREEN);

  await pulse(36, [dHead, dDem], AMBER);

  await pulse(37, [supHeadB, demHead], C.cyan);

  await finish();
}
