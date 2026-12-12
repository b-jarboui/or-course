// STEP 05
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

  // YOUR TURN card: the task written big + a countdown ring of dots
  // that empties over the silent pause sentence.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: AMBER, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo(pos(cx, cy));
    const head = T('YOUR TURN', 30, AMBER);
    head.moveTo(pos(cx, cy + h / 2 - 0.42));
    const lineAt = (s, y, color = INK) => label(s, pos(cx, y), 44, color, w - 0.5, 0.78);
    const y2 = cy - 0.34;
    const a = lineAt(line1, cy + 0.38);
    const b = lineAt(line2, y2);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(pos(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: AMBER, strokeWidth: 0 });
      d.setFill(AMBER, 1);
      d.moveTo(pos(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, track], b, dots, lineAt, y2 };
  }

  async function countdown(card, i) {
    const t = Math.max(0.5, E(i) - S(i) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }
  let activeTurn = null;
  async function prepareTurn(line1, line2) {
    activeTurn = turnCard(RX, RY, P ? 7.0 : 3.95, 3.40, line1, line2);
    await play(...sayA([]), ...[...activeTurn.parts, activeTurn.b, ...activeTurn.dots].map(o => enter(o, 0.45)));
  }
  const closeTurn = () => [...activeTurn.parts, activeTurn.b].map(o => exit(o, 0.35));

  const KEYS = ['A', 'B', 1, 2, 3];
  const nodes = KEYS.map(k => node(k));
  const ln = { A1: route('A', 1), A2: route('A', 2), B2: route('B', 2), B3: route('B', 3) };
  const dA3 = dash('A', 3, GOLD, 4);
  let dB1 = dash('B', 1);
  const q = { A1: qty('A', 1, 4), A2: qty('A', 2, 1, ORANGE), B2: qty('B', 2, 2, GREEN), B3: qty('B', 3, 5, ORANGE), A3: qty('A', 3, 0, GREEN) };
  const h = { A3: halo('A', 3, GREEN), B3: halo('B', 3, ORANGE), B2: halo('B', 2, GREEN), A2: halo('A', 2, ORANGE) };
  function setQ(key, n, color = INK) {
    const old = q[key];
    q[key] = qty(key[0], Number(key[1]), n, color);
    return [...(old ? [exit(old, 0.3)] : []), enter(q[key], 0.5)];
  }
  
  // Movement 1: shift along the A3 loop.

  await until(S(0));
  await play(lag([...nodes, ...Object.values(ln), dA3, dB1].map(o => enter(o)), 1.2, 0.06));
  await play(...Object.values(h).map(o => enter(o, 0.5)), ...Object.values(q).map(o => enter(o, 0.5)),
    ...sayA([['8 coins saved per crate', ORANGE, 34, false]]));
  await until(S(1));
  await say([['Cannot remove more', INK, 30, false], ['than a route carries', INK, 30, false]]);
  await until(S(2));
  await say([['B3: 5   A2: 1', ORANGE, 40]], glowI(q.B3, ORANGE), glowI(q.A2, ORANGE));
  await until(S(3));
  await say([['min(5, 1) = 1', INK, 42], ['shift 1 crate', GREEN, 32, false]]);

  await until(S(4));
  await say([["A2: 1 − 2 = −1", ORANGE, 40]]);
  await until(S(5));
  await play(...Object.values(h).filter(o => live.has(o)).map(o => glowI(o, AMBER)));
  await until(S(6));
  await say([['A3: 0 + 1 = 1', GREEN, 40]], ...setQ('A3', 1, GREEN));
  await until(S(7));
  await say([['B3: 5 − 1 = 4', ORANGE, 40]], ...setQ('B3', 4, ORANGE));

  await until(S(8));
  await say([['B2: 2 + 1 = 3', GREEN, 40]], ...setQ('B2', 3, GREEN));
  await until(S(9));
  await say([['A2: 1 − 1 = 0', ORANGE, 40]], ...setQ('A2', 0, ORANGE));
  
  // Pivot: A2 leaves the tree, A3 joins.
  const dA2 = dash('A', 2);
  ln.A3 = route('A', 3);
  await until(S(10));
  await play(exit(ln.A2), exit(q.A2), exit(dA3), ...Object.values(h).map(o => exit(o)), enter(dA2), draw(ln.A3, 0.8),
    ...sayA([['A2 leaves', ORANGE, 36, false], ['A3 joins', GREEN, 36, false]]));
  delete q.A2;
  await play(...setQ('A3', 1), ...setQ('B3', 4), ...setQ('B2', 3));
  await until(S(11));
  await say([['Pivot', VIOLET, 50, false], ['one basic route swapped', INK, 26, false]], glowI(ln.A3, VIOLET));

  await until(S(12));
  await say([["A1 · A3 · B2 · B3", CYAN, 40]], ...["A1", "A3", "B2", "B3"].map(k => glowI(ln[k], CYAN)));
  await until(S(13));
  await say([["49 − 8 = 41 coins", GREEN, 40]]);
  await until(S(14));
  await say([['New potentials', PURPLE, 36, false]]);
  
  const pots = {};
  let pz = null;
  async function step(k1, k2, k, v, lines2) {
    const r = ray(k1, k2, '#ffffff', 8), a = pz ? [exit(pz, 0.3)] : [];
    pz = r; pots[k] = pot(k, v);
    await play(draw(r, 0.8), ...a);
    await play(enter(pots[k]), ...sayA(lines2));
  }
  await until(S(15));
  pots.A = pot('A', '0');
  await say([['uA = 0', BLUE, 46]], enter(pots.A));

  await until(S(16));
  await step('A', 1, 1, '3', [['v1 = 3 − 0 = 3', PURPLE, 40]]);
  await until(S(17));
  await step('A', 3, 3, '2', [['v3 = 2 − 0 = 2', PURPLE, 40]]);
  await until(S(18));
  await say([["B3 costs 6", GOLD, 32, false]], glowI(ln.B3, GOLD), glowI(pots[3], PURPLE));
  await until(S(19));
  await prepareTurn('Find uB', '6 − 2');

  await until(S(20));
  await countdown(activeTurn, 20);
  await until(S(21));
  await play(...closeTurn());
  await step(3, 'B', 'B', '4', [['B3 costs 6', GOLD, 34], ['uB = 6 − 2 = 4', BLUE, 40]]);
  await until(S(22));
  await step('B', 2, 2, '−3', [['B2 costs 1', GOLD, 34], ['v2 = 1 − 4 = −3', PURPLE, 38]]);
  await until(S(23));
  await say([["Test A2", GOLD, 32, false], ["5 − 0 − (−3)", INK, 40]], glowI(dA2, GOLD), glowI(pots[2], PURPLE));

  await until(S(24));
  await say([["5 + 3 = +8", ORANGE, 40]]);
  const gB1 = dash('B', 1, GOLD, 4);
  const cB1 = coin('B', 1, 4);
  await until(S(25));
  await play(exit(pz, 0.3), exit(dB1, 0.3), draw(gB1, 0.8), ...sayA([['Test B1', GOLD, 40, false]]));
  pz = null;
  await say([['4 − 4', INK, 48]], enter(cB1), glowI(pots.B, BLUE));
  await until(S(26));
  await say([["0 − 3 = −3", GREEN, 40]]);
  await until(S(27));
  await say([['Saves 3', GREEN, 40, false], ['per crate', MUTED, 28, false]]);
  const h2 = { B1: halo('B', 1, GREEN), A3: halo('A', 3, GREEN), B3: halo('B', 3, ORANGE), A1: halo('A', 1, ORANGE) };

  await until(S(28));
  await play(exit(cB1), draw(h2.B1), ...setQ('B1', 0, GREEN), ...sayA([['B1: +', GREEN, 44]]));
  await until(S(29));
  await play(draw(h2.A1), ...setQ('A1', 4, ORANGE), ...sayA([['A1: −', ORANGE, 44]]));
  await until(S(30));
  await play(draw(h2.A3), ...setQ('A3', 1, GREEN), ...sayA([['A3: +', GREEN, 44]]));
  await until(S(31));
  await play(draw(h2.B3), ...setQ('B3', 4, ORANGE), ...sayA([['B3: −', ORANGE, 44]]));

  await until(S(32));
  await play(glowI(h2.A1, ORANGE), glowI(h2.B3, ORANGE));
  await until(S(33));
  await say([['A1: 4   B3: 4', ORANGE, 40]], glowI(q.A1, ORANGE), glowI(q.B3, ORANGE));
  await until(S(34));
  await say([['min(4, 4) = 4', INK, 42], ['shift 4 crates', GREEN, 32, false]]);
  await until(S(35));
  await say([['B1: 0 → 4', GREEN, 40], ['A3: 1 → 5', GREEN, 40]], ...setQ('B1', 4, GREEN), ...setQ('A3', 5, GREEN));

  await until(S(36));
  await say([['A1: 4 − 4 = 0', ORANGE, 40], ['B3: 4 − 4 = 0', ORANGE, 40]]);
  await play(...setQ('A1', 0, ORANGE), ...setQ('B3', 0, ORANGE));
  await until(S(37));
  await say([["41 − (4 × 3) = 29", GREEN, 40]]);
  await until(S(38));
  await say([['Both reach 0', ORANGE, 36, false], ['a tie', AMBER, 40, false]], glowI(h2.A1, ORANGE), glowI(h2.B3, ORANGE));
  await until(S(39));
  await say([['Which route', AMBER, 34, false], ['leaves?', AMBER, 34, false]]);
  
  // A1 leaves; B3 stays as a basic route with 0 crates.
  const dA1 = dash('A', 1);
  ln.B1 = route('B', 1);

  await until(S(40));
  await say([["2 + 3 − 1 = 4", CYAN, 40]]);
  await until(S(41));
  await say([["B1 joins", GREEN, 32, false], ["Removing both leaves 3", ORANGE, 32, false]], glowI(h2.B1, GREEN), glowI(h2.A1, ORANGE), glowI(h2.B3, ORANGE));
  await until(S(42));
  await say([["A break leaves sites unpriced", ORANGE, 32, false]]);
  await until(S(43));
  await play(exit(ln.A1), exit(q.A1), exit(h2.A1), exit(gB1, 0.3), enter(dA1), draw(ln.B1, 0.8),
    ...KEYS.map(k => exit(pots[k])), ...sayA([['A1 leaves', ORANGE, 40, false]]));
  delete q.A1;
  const thinB3 = route('B', 3, CYAN, 2);

  await until(S(44));
  await play(exit(ln.B3), exit(h2.B3), exit(q.B3, 0.3), enter(thinB3),
    ...sayA([['B3 stays basic', CYAN, 34, false], ['with 0 crates', MUTED, 30, false]]));
  q.B3 = badge(qpos('B', 3), '0', CYAN, 0.22, 20);
  await play(enter(q.B3), glowI(thinB3, CYAN));
  await until(S(45));
  const tree = [ray('A', 3, '#e8fbff', 7), ray(3, 'B', '#e8fbff', 7), ray('B', 1, '#e8fbff', 7), ray('B', 2, '#e8fbff', 7)];
  await play(exit(h2.B1), exit(h2.A3), ...setQ('A3', 5), ...setQ('B1', 4), ...sayA([['It still connects', INK, 30, false], ['all 5 sites', INK, 30, false]]));
  await play(lag(tree.map(r => draw(r, 0.6)), 2.2, 1));
  await until(S(46));
  await say([["A basic route can carry 0", CYAN, 32, false]], glowI(thinB3, CYAN));
  await until(S(47));
  await say([['A → Shop 3: 5', TEAL, 38]], ...tree.map(r => exit(r)), glowI(q.A3, TEAL));

  await until(S(48));
  await say([['B → Shop 1: 4', INDIGO, 36], ['B → Shop 2: 3', INDIGO, 36]], glowI(q.B1, INDIGO), glowI(q.B2, INDIGO));
  await until(S(49));
  await say([["A: 5    B: 4 + 3 = 7", TEAL, 40]]);
  await until(S(50));
  await say([["Shop totals: 4 · 3 · 5", GOLD, 40]], ...nodes.slice(2).map(o => glowI(o, GOLD)));
  await until(S(51));
  await say([["49 → 41 → 29 coins", GREEN, 40]]);

  await until(S(52));
  await say([["Is 29 the lowest?", AMBER, 32, false]]);
  await finish(52);
}
