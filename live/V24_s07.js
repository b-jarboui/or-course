// STEP 07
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

  // Book example: classrooms C1, C2 (left) send to reading rooms R1, R2 (right).
  NODE.A = pos(DX, P ? 3.75 : 1.45); NODE.B = pos(DX, P ? -0.8 : -1.8);
  NODE[1] = pos(SX, P ? 3.75 : 1.45); NODE[2] = pos(SX, P ? -0.8 : -1.8);
  delete NODE[3];
  Object.assign(LBL, { A: 'C1', B: 'C2', 1: 'R1', 2: 'R2' });
  const KEYS = ['A', 'B', 1, 2];
  const nodes = KEYS.map(k => node(k));
  const sup = ['A', 'B'].map(k => tag('1 book', supPos(k), DCOL[k], P ? 2.0 : 1.4));
  const dem = [1, 2].map(k => tag('need 1', demPos(k), GOLD, 1.3));
  const direct = [route('A', 1), route('B', 2)];
  let crossed = [dash('A', 2, MUTED, 3), dash('B', 1, MUTED, 3)];
  const dCoins = [coin('A', 1, 2, 0.22), coin('B', 2, 2, 0.22)];
  let xCoins = [coin('A', 2, 3, 0.32), coin('B', 1, 3, 0.32)];
  const sites = KEYS.map(k => place(k, LBL[k], 'book'));
  const schoolSign = tag('School', pos(P ? 0 : -1.95, P ? 1.95 : 0.15), GOLD, 2.25);
  const hot = route('A', 2, ORANGE, 4.5);
  const cheap = coin('A', 2, 1, 0.32, ORANGE);
  const neg = badge(at('A', 2, 0.75), '−1', ORANGE, 0.28, 22);
  const loop = [['A', 2, GREEN, '+'], ['B', 2, ORANGE, '−'], ['B', 1, GREEN, '+'], ['A', 1, ORANGE, '−']];
  const shines = loop.map(([d, s, c]) => halo(d, s, c));
  const signs = loop.map(([d, s, c, g]) => badge(at(d, s, d === 'A' && s === 2 ? 0.62 : d === 'B' && s === 1 ? 0.62 : 0.54), g, c, 0.23, 24));
  const zeroRoute = route('A', 2, CYAN, 2);
  const zero = badge(at('A', 2, 0.75), '0', CYAN, 0.23, 22);
  const u2 = pot('B', '1', 'u2'), v2 = pot(2, '1', 'v2');
  const otherZero = badge(at('B', 1, 0.75), '0', GREEN, 0.26, 22);

  await until(S(0));
  await say([["A smaller example", VIOLET, 32, false]]);
  await until(S(1));
  await play(enter(schoolSign));
  await until(S(2));
  await play(enter(sites[0]), enter(sites[1]), lag(sup.map(o => enter(o)), 0.95, 0.45), ...sayA([['Two classrooms', TEAL, 34, false]]));
  await until(S(3));
  await play(enter(sites[2]), enter(sites[3]), ...sayA([['Two reading rooms', GOLD, 34, false]]));

  await until(S(4));
  await play(lag(dem.map(o => enter(o)), 1.0, 0.55));
  await until(S(5));
  await say([["Supply: 1 + 1", TEAL, 40], ["Demand: 1 + 1", GOLD, 40]]);
  await until(S(6));
  await say([["2 books = 2 books needed", GREEN, 40]]);
  await until(S(7));
  await say([["Cost per book carried", GOLD, 32, false]]);

  await until(S(8));
  await say([["4 possible routes", CYAN, 32, false]], exit(schoolSign));
  await until(S(9));
  await say([["Direct routes", CYAN, 32, false]], ...direct.map(o => draw(o)));
  await until(S(10));
  await say([["2 coins per book", GOLD, 40]], ...dCoins.map(o => enter(o)));
  await until(S(11));
  await say([["Crossed routes", MUTED, 32, false]], ...crossed.map(o => draw(o)));

  await until(S(12));
  await say([["3 coins per book", GOLD, 40]], ...xCoins.map(o => enter(o)));
  await until(S(13));
  await say([["Books on each route", CYAN, 32, false]]);
  await until(S(14));
  await say([["Minimize the total bill", AMBER, 32, false]]);
  await until(S(15));
  await play(...sites.map(o => exit(o)), ...nodes.map(o => enter(o)), ...sayA([['Book delivery model', VIOLET, 36, false]]));

  await until(S(16));
  await say([["x₁₁, x₁₂, x₂₁, x₂₂", CYAN, 40], ["Books sent on each route", INK, 32, false]]);
  await until(S(17));
  await say([["Direct shipping bill", GOLD, 32, false], ["2x₁₁ + 2x₂₂", CYAN, 40]]);
  await until(S(18));
  await say([["Minimize", AMBER, 32, false], ["2x₁₁ + 2x₂₂", CYAN, 40], ["+ 3x₁₂ + 3x₂₁", CYAN, 40]]);
  await until(S(19));
  await say([["x₁₁ + x₁₂ = 1", CYAN, 40]], glowI(sup[0], TEAL));

  await until(S(20));
  await say([["x₂₁ + x₂₂ = 1", CYAN, 40]], glowI(sup[1], INDIGO));
  await until(S(21));
  await say([["x₁₁ + x₂₁ = 1", CYAN, 40], ["x₁₂ + x₂₂ = 1", CYAN, 40]], ...dem.map(o => glowI(o, GOLD)));
  await until(S(22));
  await say([["Each x ≥ 0", CYAN, 40]]);
  await until(S(23));
  await say([["4 routes · 2 books", INK, 32, false], ["2 or 3 coins per book", GOLD, 32, false]]);

  await until(S(24));
  await say([["Send the books", AMBER, 32, false]]);
  await until(S(25));
  const books = [book(NODE.A), book(NODE.B)];
  await play(...books.map(b => enter(b, 0.3)), ...sayA([['Send each book', INK, 32, false], ['on a direct route', CYAN, 30, false]]));
  await play(new M.Transform(books[0], book(NODE[1]), { runTime: 1.0 }), new M.Transform(books[1], book(NODE[2]), { runTime: 1.0 }));
  const q = [qty('A', 1, 1), qty('B', 2, 1)];
  await play(...books.map(b => exit(b, 0.3)), ...q.map(o => enter(o, 0.5)));
  await until(S(26));
  await say([["C1 → R1: 1 × 2 = 2", CYAN, 40], ["C2 → R2: 1 × 2 = 2", CYAN, 40]], ...q.map(o => glowI(o, CYAN)));
  await until(S(27));
  await say([['2 + 2 = 4 coins', AMBER, 42]]);
  
  // Potentials and reduced costs.

  await until(S(28));
  await say([["Is 4 the lowest?", AMBER, 32, false]]);
  await until(S(29));
  await say([["Choose potentials", VIOLET, 32, false]]);
  const pots = [pot('A', '0', 'u1'), pot('B', '0', 'u2'), pot(1, '2', 'v1'), pot(2, '2', 'v2')];
  await until(S(30));
  await play(...sup.map(o => exit(o)), ...dem.map(o => exit(o)), ...pots.map(o => enter(o)), ...sayA([['u1 = u2 = 0', BLUE, 38], ['v1 = v2 = 2', PURPLE, 38]]));
  const dRed = [badge(at('A', 1, 0.5), '0', GREEN, 0.26, 22), badge(at('B', 2, 0.5), '0', GREEN, 0.26, 22)];
  await until(S(31));
  await say([["0 + 2 = 2", GREEN, 40]], ...dCoins.map(o => glowI(o, GOLD)));

  await until(S(32));
  await say([['Direct:', CYAN, 30, false], ['2 − 0 − 2 = 0', GREEN, 42]], ...dRed.map(o => enter(o)));
  let xRed = [badge(at('A', 2, 0.75), '+1', GREEN, 0.28, 22), badge(at('B', 1, 0.75), '+1', GREEN, 0.28, 22)];
  await until(S(33));
  await say([['Crossed:', MUTED, 30, false], ['3 − 0 − 2 = 1', GREEN, 42]], ...xRed.map(o => enter(o)));
  await until(S(34));
  await say([['No negative', GREEN, 36, false], ['reduced cost', GREEN, 36, false]], lag([...dRed, ...xRed].map(o => glowI(o, GREEN)), 1.2, 0.2));
  await until(S(35));
  await say([["1 × 0 + 1 × 0", BLUE, 40], ["+ 1 × 2 + 1 × 2", PURPLE, 40]]);

  await until(S(36));
  await say([["0 + 0 + 2 + 2 = 4", VIOLET, 40]]);
  await until(S(37));
  await say([['4 = 4', AMBER, 50], ['lowest cost', GREEN, 34, false]]);
  await until(S(38));
  await play(exit(crossed[0], 0.3), exit(xCoins[0], 0.3), exit(xRed[0], 0.3), draw(hot, 0.8), enter(cheap),
    ...sayA([['C1 → R2', ORANGE, 34, false], ['now costs 1', ORANGE, 34, false]]));
  await until(S(39));
  await say([['1 − 0 − 2 = −1', ORANGE, 42]], enter(neg));

  await until(S(40));
  await say([["The lower-bound test fails", ORANGE, 32, false]], glowI(neg, ORANGE));
  await until(S(41));
  await say([['First build', INK, 30, false], ['a balanced loop', AMBER, 32, false]], glowI(q[0], AMBER), glowI(q[1], AMBER));
  await until(S(42));
  await say([["C1 → R2: +1 book", GREEN, 32, false]], ...dRed.map(o => exit(o)), exit(xRed[1]), draw(shines[0]), enter(signs[0]));
  await until(S(43));
  await say([["C2 → R2: −1 book", ORANGE, 32, false]], draw(shines[1]), enter(signs[1]));

  await until(S(44));
  await say([["C2 → R1: +1 book", GREEN, 32, false]], draw(shines[2]), enter(signs[2]));
  await until(S(45));
  await say([["C1 → R1: −1 book", ORANGE, 32, false]], draw(shines[3]), enter(signs[3]));
  await until(S(46));
  await prepareTurn('Change in the bill?', '1 − 2 + 3 − 2');
  await until(S(47));
  await countdown(activeTurn, 47);

  await until(S(48));
  await say([["1 − 2 = −1", INK, 40], ["−1 + 3 = 2", INK, 40], ["2 − 2 = 0", GREEN, 40]], ...closeTurn());
  await until(S(49));
  await say([["Change = 0", GREEN, 40], ["Bill = 4 coins", GOLD, 40]]);
  await until(S(50));
  await say([["Only two routes carry books", CYAN, 32, false]], ...q.map(o => glowI(o, CYAN)));
  await until(S(51));
  await say([["2 + 2 − 1 = 3 basic routes", CYAN, 40]]);

  await until(S(52));
  await say([["The tree needs one more link", AMBER, 32, false]]);
  await until(S(53));
  await play(exit(neg), exit(hot), ...shines.map(o => exit(o)), ...signs.map(o => exit(o)), draw(zeroRoute), enter(zero), ...sayA([['C1 → R2: basic, 0 books', CYAN, 34, false]]));
  await until(S(54));
  await say([["u1 = 0", BLUE, 40], ["v1 = 2 − 0 = 2", PURPLE, 40]], glowI(pots[0], BLUE), glowI(pots[2], PURPLE));
  await until(S(55));
  await say([["v2 = 1 − 0 = 1", PURPLE, 40]], exit(pots[3]), enter(v2), glowI(cheap, GOLD));

  await until(S(56));
  await say([["u2 = 2 − 1 = 1", BLUE, 40]], exit(pots[1]), enter(u2));
  await until(S(57));
  await say([["3 − 1 − 2 = 0", GREEN, 40]], enter(otherZero), glowI(xCoins[1], GOLD));
  await until(S(58));
  await say([["No negative reduced cost", GREEN, 32, false], ["0 + 1 + 2 + 1 = 4", VIOLET, 40]]);
  await until(S(59));
  await say([["Lower bound = bill = 4", GREEN, 40]]);

  await until(S(60));
  await say([["A zero-book route completes the tree", CYAN, 32, false]], glowI(zeroRoute, CYAN));
  await until(S(61));
  // Recap: one idea at a time.
  let big = null;
  function bigCard(lines, color) {
    const w = P ? 7.2 : 9.4, hgt = P ? 2.6 : 2.3, cy = P ? 0.6 : 0.0;
    const box = new M.RoundedRectangle({ width: w, height: hgt, cornerRadius: 0.24, color, strokeWidth: 3 });
    box.setFill(C.card, 1); box.moveTo(pos(0, cy));
    const texts = lines.map((s, i) => label(s, pos(0, cy + ((lines.length - 1) / 2 - i) * 0.85),
      i === 0 ? 40 : 34, i === 0 ? color : INK, w - 0.7, 0, false));
    return group(box, ...texts);
  }
  async function showBig(lines, color, extra = []) {
    const a = big ? [exit(big, 0.35)] : [];
    big = bigCard(lines, color);
    await play(...a, enter(big, 0.6), ...extra);
  }
  {
    const all = [...live];
    card = [];
    await play(...all.map(o => exit(o, 0.5)));
  }
  await showBig(['Remember: MODI'], VIOLET);
  await until(S(62));
  await showBig(['Step 1', 'Basic routes give the potentials'], CYAN);
  await until(S(63));
  await showBig(['Step 2', 'Reduced costs of unused routes'], AMBER);

  await until(S(64));
  await showBig(['Build the loop', 'Move crates and reprice'], AMBER);
  await until(S(65));
  await showBig(['No negative reduced cost', 'The lower bound proves optimality'], GREEN);
  await until(S(66));
  await showBig(['A basic route', 'may carry 0 crates'], CYAN);
  await until(S(67));
  await showBig(['Shipping bill', '49 → 41 → 29 coins'], GREEN);

  await until(S(68));
  await showBig(['Try new supplies, demands and costs'], CYAN);
  await until(S(69));
  await showBig(['Practise it yourself', 'link in the description'], VIOLET);
  await finish(69);
}
