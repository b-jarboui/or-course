// STEP 01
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

  function place(k, name, kind) {
    const [x, y] = NODE[k], color = isDepot(k) ? DCOL[k] : GOLD;
    const wall = new M.RoundedRectangle({ width: 1.22, height: 0.82, cornerRadius: 0.1, color, strokeWidth: 3 });
    wall.setFill(C.card, 1); wall.moveTo(pos(x, y));
    const roof = new M.RoundedRectangle({ width: 1.36, height: 0.20, cornerRadius: 0.05, color, strokeWidth: 0 });
    roof.setFill(color, 1); roof.moveTo(pos(x, y + 0.43));
    const icon = kind === "book" ? book(pos(x - 0.33, y)) : crate(pos(x - 0.33, y));
    return group(wall, roof, icon, label(name, pos(x + 0.19, y), 21, INK, 0.66, 0.38, false));
  }
  function book(p) {
    const [x, y] = p;
    const cover = new M.RoundedRectangle({ width: 0.35, height: 0.43, cornerRadius: 0.04, color: GOLD, strokeWidth: 2 });
    cover.setFill(INDIGO, 1); cover.moveTo(p);
    const spine = new M.Line({ start: pos(x - 0.09, y - 0.16), end: pos(x - 0.09, y + 0.16), color: INK, strokeWidth: 2 });
    return group(cover, spine);
  }

  const KEYS = ['A', 'B', 1, 2, 3];
  const BASIC = [['A', 1], ['A', 2], ['B', 2], ['B', 3]];
  const nodes = KEYS.map(k => node(k));
  const lines = BASIC.map(([d, s]) => route(d, s));
  const sites = KEYS.map(k => place(k, typeof k === 'number' ? 'Shop ' + k : 'Depot ' + k, 'crate'));
  const supply = ['A', 'B'].map((k, i) => tag([5, 7][i] + ' crates', supPos(k), DCOL[k], P ? 1.9 : 1.5));
  const needs = [1, 2, 3].map((k, i) => tag('need ' + [4, 3, 5][i], demPos(k), GOLD, 1.3));
  const options = [['A', 1, 3], ['A', 2, 5], ['A', 3, 2], ['B', 1, 4], ['B', 2, 1], ['B', 3, 6]];
  const routes = options.map(([d, s]) => dash(d, s));
  const coins = options.map(([d, s, c], i) => coin(d, s, c, [0.52, 0.30, 0.44, 0.44, 0.30, 0.52][i]));
  const q = BASIC.map(([d, s], i) => qty(d, s, [4, 1, 2, 5][i]));
  const slots = [0, 1, 4, 5];
  const countRoutes = (indices, color) => indices.map(i => glowI(lines[i], color));

  await until(S(0));
  await say([["Cheapest shipping plan?", AMBER, 32, false]]);
  await until(S(1));
  await say([["Transportation · Part 4", VIOLET, 32, false]]);
  await until(S(2));
  await say([["Daily deliveries", CYAN, 32, false]]);
  await until(S(3));
  await play(lag(sites.map(o => enter(o)), 1.3, 0.2), ...sayA([['Depots → shops', CYAN, 32, false]]));

  await until(S(4));
  await play(lag(routes.map(o => draw(o)), 1.2, 0.12), ...sayA([['Crate deliveries', INK, 32, false]]));
  await until(S(5));
  await say([["Cost per crate", GOLD, 32, false]]);
  await until(S(6));
  await play(...sites.map(o => glowI(o, CYAN)));
  await until(S(7));
  await play(lag(supply.map(o => enter(o)), 1.0, 0.5), ...sayA([['Depot supply', TEAL, 32, false]]));

  await until(S(8));
  await play(enter(needs[0]), ...sayA([['Shop demand', GOLD, 32, false]]));
  await until(S(9));
  await play(lag(needs.slice(1).map(o => enter(o)), 1.0, 0.5));
  await until(S(10));
  await say([["5 + 7 = 12", TEAL, 40], ["4 + 3 + 5 = 12", GOLD, 40]]);
  await until(S(11));
  await play(...[...supply, ...needs].map(o => glowI(o, GREEN)));

  await until(S(12));
  await say([['Coins per crate', GOLD, 34, false]], ...routes.map(o => glowI(o, GOLD)));
  await until(S(13));
  await play(...card.map(o => glowI(o, AMBER)));
  await until(S(14));
  await play(lag(coins.slice(0, 3).map(o => enter(o)), 1.35, 0.6), ...sayA([['From depot A', TEAL, 32, false]]));
  await until(S(15));
  await play(lag(coins.slice(3).map(o => enter(o)), 1.35, 0.6), ...sayA([['From depot B', INDIGO, 32, false]]));

  await until(S(16));
  await say([["Crates on each route", CYAN, 32, false]]);
  await until(S(17));
  await say([['Send all supply', TEAL, 34, false]], ...supply.map(o => glowI(o, TEAL)));
  await until(S(18));
  await say([['Meet each demand', GOLD, 34, false]], ...needs.map(o => glowI(o, GOLD)));
  await until(S(19));
  await say([["Zero or more crates", INK, 32, false]]);

  await until(S(20));
  await say([["Route bill", GOLD, 32, false], ["crates × cost", INK, 40]]);
  await until(S(21));
  await say([["Minimize the total bill", AMBER, 32, false]]);
  await until(S(22));
  await play(...sites.map(o => exit(o)), ...nodes.map(o => enter(o)), ...sayA([['Shipping model', VIOLET, 38, false]]));
  await until(S(23));
  await say([["Route amounts", CYAN, 32, false], ["xA₁, xA₂, xA₃", CYAN, 40], ["xB₁, xB₂, xB₃", CYAN, 40]]);

  await until(S(24));
  await say([["Minimize", AMBER, 32, false], ["3xA₁ + 5xA₂ + 2xA₃", CYAN, 40], ["+ 4xB₁ + xB₂ + 6xB₃", CYAN, 40]]);
  await until(S(25));
  await say([["Depot totals", TEAL, 32, false], ["xA₁ + xA₂ + xA₃ = 5", CYAN, 40], ["xB₁ + xB₂ + xB₃ = 7", CYAN, 40]]);
  await until(S(26));
  await say([["xA₁ + xB₁ = 4", CYAN, 40], ["xA₂ + xB₂ = 3", CYAN, 40], ["xA₃ + xB₃ = 5", CYAN, 40]]);
  await until(S(27));
  await say([["Each x ≥ 0", CYAN, 40]]);

  await until(S(28));
  await play(...coins.map(o => glowI(o, GOLD)));
  await until(S(29));
  await say([["MODI needs a first plan", VIOLET, 32, false]]);
  await until(S(30));
  await play(...slots.map(i => exit(routes[i])), ...lines.map(o => draw(o)), ...sayA([['Starting plan', CYAN, 38, false]]));
  await until(S(31));
  await say([["A1 carries 4", CYAN, 40]], enter(q[0]), glowI(lines[0], CYAN));

  await until(S(32));
  await say([["A2 carries 1", CYAN, 40]], enter(q[1]), glowI(lines[1], CYAN));
  await until(S(33));
  await say([["B2 carries 2", CYAN, 40], ["B3 carries 5", CYAN, 40]], enter(q[2]), enter(q[3]));
  await until(S(34));
  await say([["A3 and B1 carry 0", MUTED, 32, false]], glowI(routes[2], MUTED), glowI(routes[3], MUTED));
  await until(S(35));
  await say([["Depot A", TEAL, 32, false], ["4 + 1 = 5", TEAL, 40]], glowI(supply[0], TEAL), ...countRoutes([0, 1], TEAL));

  await until(S(36));
  await say([["Depot B", INDIGO, 32, false], ["2 + 5 = 7", INDIGO, 40]], glowI(supply[1], INDIGO), ...countRoutes([2, 3], INDIGO));
  await until(S(37));
  await say([["Shop 1 gets 4", GOLD, 40]], glowI(needs[0], GOLD));
  await until(S(38));
  await say([["Shop 2: 1 + 2 = 3", GOLD, 40], ["Shop 3: 5", GOLD, 40]], glowI(needs[1], GOLD), glowI(needs[2], GOLD));
  await until(S(39));
  await play(...needs.map(o => glowI(o, GREEN)));

  await until(S(40));
  await say([["Feasible plan", GREEN, 32, false], ["All supply and demand met", INK, 32, false]]);
  await until(S(41));
  await say([["Starting bill", GOLD, 32, false]]);
  await until(S(42));
  await say([["A1: 4 × 3 = 12", GOLD, 40]], glowI(q[0], CYAN), glowI(coins[0], GOLD));
  await until(S(43));
  await say([["A2: 1 × 5 = 5", GOLD, 40]], glowI(q[1], CYAN), glowI(coins[1], GOLD));

  await until(S(44));
  await say([["B2: 2 × 1 = 2", GOLD, 40]], glowI(q[2], CYAN), glowI(coins[4], GOLD));
  await until(S(45));
  await say([["B3: 5 × 6 = 30", GOLD, 40]], glowI(q[3], CYAN), glowI(coins[5], GOLD));
  await until(S(46));
  await say([["12 + 5 = 17", GOLD, 40], ["17 + 2 = 19", GOLD, 40], ["19 + 30 = 49", GOLD, 40]]);
  await until(S(47));
  await say([["49 coins", AMBER, 40]]);

  await until(S(48));
  await play(...card.map(o => glowI(o, AMBER)));
  await until(S(49));
  await say([["Can we beat 49 coins?", AMBER, 32, false]]);
  await until(S(50));
  await play(...routes.filter(o => live.has(o)).map(o => glowI(o, MUTED)));
  await until(S(51));
  await say([["MODI", VIOLET, 32, false]]);

  await until(S(52));
  await say([["Test → improve → prove", GREEN, 32, false]]);
  await until(S(53));
  await say([["2 depots · 3 shops", INK, 32, false], ["12 crates · 49 coins", GOLD, 32, false]]);
  await until(S(54));
  await play(...lines.map(o => glowI(o, CYAN)));
  await finish(54);
}
