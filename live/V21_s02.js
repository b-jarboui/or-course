// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 27;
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

  const G = makeGeo();
  const COST = [[3, 5, 2], [4, 1, 6]];
  const box0 = G.box(2, 3, false, false), h0 = G.hLines(2, 3, false, false), v0 = G.vLines(2, 3, false, false);
  const box1 = G.box(2, 3, true, false), h1 = G.hLines(2, 3, true, false), v1 = G.vLines(2, 3, true, false);
  const names = [G.name(0, 'Depot A', BLUE), G.name(1, 'Depot B', PURPLE)];
  const heads = [0, 1, 2].map(c => G.head(c, `Shop ${c + 1}`));
  const costs = COST.map((row, r) => row.map((v, c) => G.cost(r, c, v)));
  const qA1 = G.qty(0, 0, 4, BLUE), qA2 = G.qty(0, 1, 1, BLUE), qA3 = G.qty(0, 2, 0, BLUE);
  const supHead = G.supHead(3), supA = G.sup(0, 3, 5, BLUE), supB = G.sup(1, 3, 7, PURPLE);

  await until(S(0));
  await annotate('First delivery: A1 = 4', BLUE, duration(0, 1.8),
    appear(box0, h0, v0, ...names, ...heads, ...costs.flat(), qA1), 0.01);

  const bandA0 = G.rowBand(0, 3, BLUE, false);
  await until(S(1));
  await annotate('How many crates are left at depot A?', BLUE, duration(1, 1.5), appear(bandA0));

  await pulse(2, [qA1, names[0]], BLUE);

  await until(S(3));
  await annotate('Supply = the crates a depot has', GREEN, duration(3, 1.8),
    [...remove(bandA0, box0, h0, v0), ...appear(box1, h1, v1, supHead)]);

  await pulse(4, [supHead], GREEN);

  await until(S(5));
  await annotate('Supply goes at the end of each row', GREEN, duration(5, 1.6), appear(supA, supB), 0.3);

  await until(S(6));
  await annotate('Depot A starts with 5 crates', BLUE, duration(6, 1.4), glow([supA], BLUE));

  await until(S(7));
  await annotate('Already sent: 4 crates to shop 1', BLUE, duration(7, 1.4), glow([qA1], BLUE));

  await until(S(8));
  await annotate('5 − 4 = 1', C.ink, duration(8, 1.2));

  const one = G.crates(0, 1, BLUE);
  await until(S(9));
  await annotate('1 crate is left', BLUE, duration(9, 1.4), [...appear(...one), ...glow(one, GOLD)]);

  await until(S(10));
  {
    const t = duration(10, 1.8);
    await annotate("Send it to shop 2", BLUE, t * 0.25);
    await G.send(one, 0, 1, BLUE, t * 0.48);
    await run([...remove(...one), ...appear(qA2)], t * 0.27);
  }

  const cellA3 = G.cell(0, 2, BLUE);
  await until(S(11));
  await annotate("No crates left for shop 3", C.ink, duration(11, 1.3), appear(cellA3));

  await until(S(12));
  await annotate('A3 = 0', BLUE, duration(12, 1.2), [...remove(cellA3), ...appear(qA3)]);

  const bandA = G.rowBand(0, 3, BLUE);
  await until(S(13));
  await annotate('Read across row A', BLUE, duration(13, 1.3), appear(bandA));

  await until(S(14));
  await annotate('4, 1 and 0', BLUE, duration(14, 1.8), glow([qA1, qA2, qA3], BLUE), 0.3);

  await until(S(15));
  await annotate("4 + 1 + 0 = 5", C.ink, duration(15, 1.25), glow([qA1, qA2, qA3], BLUE), 0.16);

  const tickA = G.supTick(0, 3);
  await pulse(16, [supA], GREEN);

  await until(S(17));
  await annotate('Row A total 5 = supply 5', GREEN, duration(17, 1.4), [...appear(tickA), ...glow([supA], GREEN)]);

  await until(S(18));
  await annotate('Supply rule: row total = supply', BLUE, duration(18, 1.6));

  await until(S(19));
  await run(glow([qA1, qA2, qA3, supA], GREEN), duration(19, 0.85), 0.1);

  await until(S(20));
  await annotate('When we send all the crates', GREEN, duration(20, 1.4));

  await until(S(21));
  await annotate("6 > 5  ·  one crate too many", RED, duration(21, 1.45), glow([supA], RED));

  await until(S(22));
  await annotate("4 < 5  ·  one crate with no route", AMBER, duration(22, 1.45), glow([supA], AMBER));

  await until(S(23));
  await annotate('Mistake: adding the gold cost numbers', RED, duration(23, 1.8), glow(costs[0], RED), 0.15);

  await until(S(24));
  await annotate('Add crates, not costs', GREEN, duration(24, 1.6), glow([qA1, qA2, qA3], GREEN), 0.15);

  await pulse(25, costs[0], GOLD);

  await until(S(26));
  await run(glow([qA1, qA2, qA3, supA], GREEN), duration(26, 0.85), 0.1);

  await until(S(27));
  await annotate('Next: what each shop receives', C.cyan, duration(27, 1.4), [...remove(bandA), ...glow(heads, C.cyan)]);

  await finish();
}
