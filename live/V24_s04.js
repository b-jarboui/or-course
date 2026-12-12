// STEP 04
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
  const BASIC = [['A', 1], ['A', 2], ['B', 2], ['B', 3]];
  const lines = BASIC.map(([d, s]) => route(d, s));
  const POT = { A: '0', B: '−4', 1: '3', 2: '5', 3: '10' };
  const pots = {};
  KEYS.forEach(k => { pots[k] = pot(k, POT[k]); });
  const LOOP = [['A', 3, GREEN, '+'], ['B', 3, ORANGE, '−'], ['B', 2, GREEN, '+'], ['A', 2, ORANGE, '−']];
  const halos = LOOP.map(([d, s, c]) => halo(d, s, c));
  const signs = LOOP.map(([d, s, c, g]) => badge(qpos(d, s), g, c, 0.23, 24));
  const dA3 = dash('A', 3, GOLD, 4), dB1 = dash('B', 1, ORANGE, 4);
  const cA3 = coin('A', 3, 2), cB1 = coin('B', 1, 4);
  const rA3 = badge(qpos('A', 3), '−8', GREEN, 0.3, 22);
  const rB1 = badge(qpos('B', 1), '+5', ORANGE, 0.3, 22);
  const cost = [coin('A', 3, 2), coin('B', 3, 6), coin('B', 2, 1), coin('A', 2, 5)];

  await until(S(0));
  await play(lag([...nodes, ...lines].map(o => enter(o)), 1.2, 0.08));
  await play(lag(KEYS.map(k => enter(pots[k])), 0.9, 0.15), ...sayA([['Test an', INK, 30, false], ['empty route', AMBER, 34, false]]));
  await until(S(1));
  await say([["Empty: A3 and B1", GOLD, 32, false]], draw(dA3), draw(dB1));
  await until(S(2));
  await say([["Test A3", GOLD, 32, false]], glowI(dA3, GOLD));
  await until(S(3));
  await say([['A3 costs 2', GOLD, 38], ['per crate', MUTED, 28, false]], enter(cA3));

  await until(S(4));
  await say([['cost − u − v', INK, 42]]);
  await until(S(5));
  await say([["2 − 0 = 2", INK, 40]], glowI(pots.A, BLUE));
  await until(S(6));
  await say([["2 − 10 = −8", GREEN, 40]], glowI(pots[3], PURPLE));
  await until(S(7));
  await say([['Reduced cost', GREEN, 36, false], ['of A3: −8', GREEN, 36]], enter(rA3));

  await until(S(8));
  await say([['Reduced cost =', INK, 30, false], ['change of the whole bill', INK, 28, false]]);
  await until(S(9));
  await say([["Keep all site totals fixed", CYAN, 32, false]]);
  await until(S(10));
  await say([['A3 still costs 2', GOLD, 36, false]], glowI(cA3, GOLD));
  await until(S(11));
  await say([['The plan saves 8', GREEN, 36, false], ['per crate', MUTED, 28, false]], glowI(rA3, GREEN));

  await until(S(12));
  await say([["Negative → saving", GREEN, 32, false], ["Positive → extra cost", ORANGE, 32, false]]);
  await until(S(13));
  await say([["B1 costs 4", GOLD, 40]], enter(cB1), glowI(dB1, ORANGE));
  await until(S(14));
  await prepareTurn('Route B1', '4 − (−4) − 3');
  await until(S(15));
  await countdown(activeTurn, 15);

  await until(S(16));
  await say([["uB = −4", BLUE, 40]], ...closeTurn(), glowI(pots.B, BLUE));
  await until(S(17));
  await say([["4 − (−4) = 4 + 4 = 8", INK, 40]]);
  await until(S(18));
  await say([["8 − 3 = 5", ORANGE, 40]], glowI(pots[1], PURPLE));
  await until(S(19));
  await say([['B1 adds 5', ORANGE, 38, false], ['per crate', MUTED, 28, false]], enter(rB1));

  await until(S(20));
  await say([['A3 saves 8', GREEN, 38, false], ['choose A3', GREEN, 38, false]], exit(dB1), exit(cB1), exit(rB1), glowI(rA3, GREEN));
  await until(S(21));
  await play(glowI(dA3, GREEN));
  await until(S(22));
  await play(exit(rA3), exit(cA3), lag(halos.map(o => draw(o)), 1.35, 0.55), ...sayA([['One closed loop', AMBER, 36, false]]));
  await until(S(23));
  await play(...halos.map(o => glowI(o, AMBER)));

  await until(S(24));
  await say([["A3: +1 crate", GREEN, 40]], enter(signs[0]), glowI(halos[0], GREEN));
  await until(S(25));
  await say([["B3: −1 crate", ORANGE, 40]], enter(signs[1]), glowI(halos[1], ORANGE));
  await until(S(26));
  await say([["B2: +1 crate", GREEN, 40]], enter(signs[2]), glowI(halos[2], GREEN));
  await until(S(27));
  await say([["A2: −1 crate", ORANGE, 40]], enter(signs[3]), glowI(halos[3], ORANGE));

  await until(S(28));
  await play(glowI(nodes[0], GREEN));
  await until(S(29));
  await say([["+   −   +   −", INK, 40]]);
  await until(S(30));
  await play(...nodes.map(o => glowI(o, CYAN)));
  await until(S(31));
  await say([["Every site stays balanced", GREEN, 32, false]]);

  await until(S(32));
  await say([['+ routes', GREEN, 30, false], ['2 + 1 = 3', GREEN, 44]], enter(cost[0]), enter(cost[2]));
  await until(S(33));
  await say([['− routes', ORANGE, 30, false], ['6 + 5 = 11', ORANGE, 44]], enter(cost[1]), enter(cost[3]));
  await until(S(34));
  await say([['3 − 11 = −8', INK, 46]]);
  await until(S(35));
  await say([['The loop', INK, 30, false], ['confirms −8', GREEN, 38]], lag(halos.map(h => glowI(h, GREEN)), 1.4, 0.3));

  await until(S(36));
  await say([["Reduced cost = loop change", VIOLET, 32, false]]);
  await until(S(37));
  await say([['1 crate', INK, 34, false], ['saves 8 coins', GREEN, 38, false]]);
  await until(S(38));
  await say([["How many crates can move?", AMBER, 32, false]]);
  await finish(38);
}
