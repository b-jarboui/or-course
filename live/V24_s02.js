// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const TEAL = '#46e2be', INDIGO = '#818cf8', GOLD = '#fcd34d', ORANGE = '#fb923c', GREEN = C.green;
  const BLUE = '#60a5fa', PURPLE = '#c084fc', CYAN = C.cyan, INK = C.ink, AMBER = C.amber, VIOLET = C.violet;
  const MUTED = '#a3b1d0', FAINT = '#56618a', WOOD = '#d6a15a';
  const pos = (x, y) => [x, y, 0];
  const group = (...objects) => new M.VGroup(...objects);

  // Everything on stage is tracked, so the step can end on an empty stage.
  const live = new Set();
  const enter = (o, runTime = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime }); };
  const exit = (o, runTime = 0.4) => { live.delete(o); return new M.FadeOut(o, { runTime }); };
  const draw = (o, runTime = 0.7) => { live.add(o); return new M.Create(o, { runTime }); };
  const lag = (animations, runTime, lagRatio = 0.2) => new M.LaggedStart(animations, { runTime, lagRatio });
  const glowI = (o, color) => new M.Indicate(o, { color, scaleFactor: 1.045, runTime: 0.7 });

  function label(s, p, size, color, w, h, mono = true) {
    const t = T(s, size, color, mono, true);
    const hh = h || size * 0.019;
    t.scale(Math.min(1, w / t.getWidth(), hh / t.getHeight()));
    return t.moveTo(p);
  }

  // Freight map: depots A, B on the left, shops 1, 2, 3 on the right.
  const DX = P ? -2.6 : -4.4, SX = P ? 2.0 : 0.5;
  const NODE = {
    A: pos(DX, P ? 3.6 : 1.05), B: pos(DX, P ? -0.1 : -1.55),
    1: pos(SX, P ? 4.55 : 1.80), 2: pos(SX, P ? 1.9 : -0.25), 3: pos(SX, P ? -0.8 : -2.05)
  };
  const LBL = {};
  const isDepot = k => k === 'A' || k === 'B';
  const DCOL = { A: TEAL, B: INDIGO };

  function node(k) {
    const p = NODE[k], text = LBL[k] || String(k);
    if (isDepot(k)) {
      const base = new M.RoundedRectangle({ width: 0.92, height: 0.92, cornerRadius: 0.16, color: DCOL[k], strokeWidth: 3.2 });
      base.setFill(C.bg, 1); base.moveTo(p);
      const tint = new M.RoundedRectangle({ width: 0.92, height: 0.92, cornerRadius: 0.16, color: DCOL[k], strokeWidth: 0 });
      tint.setFill(DCOL[k], 0.24); tint.moveTo(p);
      return group(base, tint, label(text, p, 34, INK, 0.66, 0.62, false));
    }
    const base = new M.Circle({ radius: 0.46, color: GOLD, strokeWidth: 3.2 });
    base.setFill(C.bg, 1); base.moveTo(p);
    const tint = new M.Circle({ radius: 0.46, color: GOLD, strokeWidth: 0 });
    tint.setFill(GOLD, 0.2); tint.moveTo(p);
    return group(base, tint, label(text, p, 34, INK, 0.62, 0.62, false));
  }

  // Routes start and end at the node edges, so no line crosses a node.
  function ends(d, s) {
    const a = NODE[d], b = NODE[s], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy);
    const ux = dx / n, uy = dy / n;
    return [pos(a[0] + ux * 0.54, a[1] + uy * 0.54), pos(b[0] - ux * 0.52, b[1] - uy * 0.52)];
  }
  const at = (d, s, t) => { const a = NODE[d], b = NODE[s]; return pos(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); };
  const QT = { A1: 0.8, A2: 0.74, A3: 0.72, B1: 0.72, B2: 0.84, B3: 0.85 };
  const qpos = (d, s) => at(d, s, QT[d + s]);

  function route(d, s, color = CYAN, w = 4.5) {
    const [a, b] = ends(d, s);
    return new M.Line({ start: a, end: b, color, strokeWidth: w });
  }
  function dash(d, s, color = FAINT, w = 2.6) {
    const [a, b] = ends(d, s);
    return new M.DashedLine({ start: a, end: b, color, strokeWidth: w });
  }
  function halo(d, s, color) {
    const l = route(d, s, color, 13);
    l.setStrokeOpacity(0.38);
    return l;
  }
  // A bright pulse drawn from site k1 to site k2.
  function ray(k1, k2, color = '#ffffff', w = 7) {
    const d = isDepot(k1) ? k1 : k2, s = isDepot(k1) ? k2 : k1;
    let [a, b] = ends(d, s);
    if (!isDepot(k1)) [a, b] = [b, a];
    const l = new M.Line({ start: a, end: b, color, strokeWidth: w });
    l.setStrokeOpacity(0.85);
    return l;
  }

  function badge(p, s, color, r = 0.21, size = 20, fill = C.bg) {
    const c = new M.Circle({ radius: r, color, strokeWidth: 2.6 });
    c.setFill(fill, 1); c.moveTo(p);
    return group(c, label(s, p, size, color, r * 1.55, r * 1.5));
  }
  const qty = (d, s, n, color = INK) => badge(qpos(d, s), String(n), color);
  function coin(d, s, c, t = 0.25, color = GOLD) {
    const p = at(d, s, t);
    const o = new M.Circle({ radius: 0.2, color, strokeWidth: 2 });
    o.setFill(color, 0.95); o.moveTo(p);
    return group(o, label(String(c), p, 18, C.bg, 0.3, 0.3));
  }
  function crate(p) {
    const b = new M.RoundedRectangle({ width: 0.34, height: 0.34, cornerRadius: 0.05, color: WOOD, strokeWidth: 2 });
    b.setFill(WOOD, 0.9);
    return b.moveTo(p);
  }

  function potPos(k) {
    const p = NODE[k];
    return isDepot(k) ? pos(p[0] - (P ? 0.88 : 0.98), p[1]) : pos(p[0] + (P ? 0.87 : 0.96), p[1]);
  }
  function pot(k, v, name) {
    const p = potPos(k), color = isDepot(k) ? BLUE : PURPLE, r = P ? 0.33 : 0.37;
    const ring = new M.Circle({ radius: r, color, strokeWidth: 3 });
    ring.setFill(C.bg, 1); ring.moveTo(p);
    const tint = new M.Circle({ radius: r, color, strokeWidth: 0 });
    tint.setFill(color, 0.22); tint.moveTo(p);
    const nm = name || (isDepot(k) ? 'u' : 'v') + k;
    const cp = P ? pos(p[0], p[1] - r - 0.2) : pos(p[0] + (isDepot(k) ? -1 : 1) * (r + 0.3), p[1]);
    return group(ring, tint, label(v, p, 24, INK, r * 1.6, r * 1.2), label(nm, cp, 18, color, 0.5, 0.36));
  }

  function tag(s, p, color, w) {
    const o = pill(s, color, P ? 20 : 19);
    o.scale(Math.min(1, w / o.getWidth()));
    return o.moveTo(p);
  }
  const supPos = k => P ? pos(NODE[k][0], NODE[k][1] + (k === 'A' ? 0.8 : -0.8)) : pos(NODE[k][0] - 1.6, NODE[k][1]);
  const demPos = k => P ? pos(NODE[k][0] + 1.22, NODE[k][1]) : pos(NODE[k][0] + 1.4, NODE[k][1]);

  // Readout: one short idea at a time, beside the map (below it on a phone).
  const RX = P ? 0 : 4.65, RY = P ? -3.25 : 0.05, RW = P ? 7.2 : 3.95, LH = P ? 0.82 : 0.76;
  let card = [];
  function sayA(lines) {
    const a = [];
    a.push(...card.map(o => exit(o, 0.3)));
    card = [];
    if (lines && lines.length) {
      const n = lines.length;
      card = lines.map((ln, i) => {
        const [s, color = INK, size = 36, mono = true] = ln;
        return label(s, pos(RX, RY + ((n - 1) / 2 - i) * LH), size, color, RW, 0, mono);
      });
      a.push(...card.map(o => enter(o, 0.5)));
    }
    return a;
  }
  const say = (lines, ...extra) => play(...sayA(lines), ...extra);

  async function finish(last) {
    await until(Math.max(S(last), E(last) - 0.7));
    const all = [...live];
    live.clear();
    card = [];
    if (all.length) await play(...all.map(o => new M.FadeOut(o, { runTime: 0.6 })));
  }

  const KEYS = ['A', 'B', 1, 2, 3];
  const BASIC = [['A', 1], ['A', 2], ['B', 2], ['B', 3]];
  const nodes = KEYS.map(k => node(k));
  const lines = BASIC.map(([d, s]) => route(d, s));
  const path = [ray(1, 'A'), ray('A', 2), ray(2, 'B'), ray('B', 3)];
  const q = BASIC.map(([d, s], i) => qty(d, s, [4, 1, 2, 5][i]));
  const fifth = dash('A', 3, ORANGE, 4);
  const visit = (i, k) => play(draw(path[i], 0.75), glowI(nodes[k], CYAN));

  await until(S(0));
  await play(...nodes.map(o => enter(o)), ...lines.map(o => draw(o)), ...q.map(o => enter(o)), ...sayA([['Used routes', CYAN, 34, false]]));
  await until(S(1));
  await play(...q.map(o => exit(o)), ...lines.map(o => glowI(o, CYAN)));
  await until(S(2));
  await play(...lines.map(o => glowI(o, CYAN)));
  await until(S(3));
  await play(glowI(nodes[2], GOLD));

  await until(S(4));
  await visit(0, 0);
  await until(S(5));
  await visit(1, 3);
  await until(S(6));
  await visit(2, 1);
  await until(S(7));
  await visit(3, 4);

  await until(S(8));
  await say([["Shop 1 → A → Shop 2", CYAN, 32, false], ["→ B → Shop 3", CYAN, 32, false]]);
  await until(S(9));
  await play(...nodes.map(o => glowI(o, GREEN)));
  await until(S(10));
  await play(glowI(nodes[2], GOLD));
  await until(S(11));
  await say([["No closed path", GREEN, 32, false]]);

  await until(S(12));
  await say([["Tree", GREEN, 32, false]]);
  await until(S(13));
  await play(...path.map(o => glowI(o, CYAN)));
  await until(S(14));
  await say([["Connected", GREEN, 32, false], ["No closed path", GREEN, 32, false]]);
  await until(S(15));
  await say([["Basic routes", CYAN, 32, false]]);

  await until(S(16));
  await say([["A1 · A2 · B2 · B3", CYAN, 40]]);
  await until(S(17));
  await say([["2 + 3 = 5 sites", GOLD, 40]], lag(nodes.map(o => glowI(o, GOLD)), 1.1, 0.25));
  await until(S(18));
  await say([["4 links", CYAN, 40]], lag(path.map(o => glowI(o, CYAN)), 1.1, 0.35));
  await until(S(19));
  await play(...path.map(o => exit(o)), ...sayA([['How many links?', AMBER, 34, false]]));

  await until(S(20));
  await play(lag(path.map(o => draw(o)), 1.8, 0.9), ...sayA([['One new site per link', INK, 30, false]]));
  await until(S(21));
  await say([["2 sites → 1 link", INK, 40], ["3 sites → 2 links", INK, 40], ["5 sites → 4 links", CYAN, 40]]);
  await until(S(22));
  await say([["A fifth link closes a loop", ORANGE, 32, false]], draw(fifth), glowI(path[1], ORANGE), glowI(path[2], ORANGE), glowI(path[3], ORANGE));
  await until(S(23));
  await say([["m = 2 depots", TEAL, 40], ["n = 3 shops", GOLD, 40]], exit(fifth));

  await until(S(24));
  await say([["m + n − 1", CYAN, 40]]);
  await until(S(25));
  await say([["2 + 3 − 1 = 4", CYAN, 40]]);
  await until(S(26));
  await play(...path.map(o => glowI(o, CYAN)));
  await until(S(27));
  await say([["Basic routes = sites − 1", CYAN, 32, false]]);

  await until(S(28));
  await say([["3 depots · 4 shops", AMBER, 32, false], ["How many basic routes?", INK, 32, false]]);
  await until(S(29));
  await say([["3 + 4 − 1 = 6", GREEN, 40]]);
  await until(S(30));
  await say([["5 connected sites", GREEN, 32, false], ["4 basic routes", CYAN, 32, false]]);
  await until(S(31));
  await play(...nodes.map(o => glowI(o, VIOLET)));

  await finish(31);
}
