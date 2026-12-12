// STEP 06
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
  const lines = [route('A', 3), route('B', 1), route('B', 2), route('B', 3, CYAN, 2)];
  const gaps = [dash('A', 1), dash('A', 2)];
  const q = [qty('A', 3, 5), qty('B', 1, 4), qty('B', 2, 3), badge(qpos('B', 3), '0', CYAN, 0.22, 20)];

  await until(S(0));
  await play(lag([...nodes, ...lines, ...gaps].map(o => enter(o)), 1.2, 0.06));
  await play(...q.map(o => enter(o, 0.5)), ...sayA([['Improved twice', INK, 36, false]]));
  await until(S(1));
  await say([['First change', MUTED, 30, false], ['49 − 8 = 41', GREEN, 44]]);
  await until(S(2));
  await say([['Second change', MUTED, 30, false], ['41 − 12 = 29', GREEN, 44]]);
  await until(S(3));
  await say([['Is 29 the lowest?', AMBER, 36, false]]);
  
  // Final potentials, one basic route at a time.
  const pots = {};
  let pz = null;
  async function step(k1, k2, k, v, lines2) {
    const r = ray(k1, k2, '#ffffff', 8), a = pz ? [exit(pz, 0.3)] : [];
    pz = r; pots[k] = pot(k, v);
    await play(draw(r, 0.8), ...a);
    await play(enter(pots[k]), ...sayA(lines2));
  }

  await until(S(4));
  pots.A = pot('A', '0');
  await say([['uA = 0', BLUE, 46]], enter(pots.A));
  await until(S(5));
  await step('A', 3, 3, '2', [['A3 costs 2', GOLD, 34], ['v3 = 2 − 0 = 2', PURPLE, 40]]);
  await until(S(6));
  await step(3, 'B', 'B', '4', [['B3 costs 6', GOLD, 34], ['uB = 6 − 2 = 4', BLUE, 40]]);
  await until(S(7));
  await play(glowI(q[3], CYAN));

  await until(S(8));
  await step('B', 1, 1, '0', [['B1 costs 4', GOLD, 34], ['v1 = 4 − 4 = 0', PURPLE, 40]]);
  await until(S(9));
  await step('B', 2, 2, '−3', [['B2 costs 1', GOLD, 34], ['v2 = 1 − 4 = −3', PURPLE, 38]]);
  
  // Reduced costs of the two unused routes.
  const gold = [dash('A', 1, GOLD, 4), dash('A', 2, GOLD, 4)];
  await until(S(10));
  await say([["uA = 0   uB = 4", BLUE, 40], ["v1 = 0   v2 = −3   v3 = 2", PURPLE, 40]]);
  await until(S(11));
  await play(exit(pz, 0.3), ...gaps.map(g => exit(g, 0.3)), ...gold.map(g => draw(g, 0.8)),
    ...sayA([['Test the', INK, 30, false], ['unused routes', GOLD, 34, false]]));
  pz = null;
  const cA1 = coin('A', 1, 3), cA2 = coin('A', 2, 5);

  await until(S(12));
  await say([['A1 costs 3', GOLD, 40]], enter(cA1));
  const rA1 = badge(qpos('A', 1), '+3', GREEN, 0.3, 22);
  await say([['3 − 0 − 0 = 3', GREEN, 44]], enter(rA1));
  await until(S(13));
  await play(enter(cA2), glowI(gold[1], GOLD));
  await prepareTurn('Route A2 costs 5', '5 − 0 − (−3)');
  await until(S(14));
  await countdown(activeTurn, 14);
  await until(S(15));
  await say([["5 − 0 = 5", INK, 40]], ...closeTurn());
  const rA2 = badge(qpos('A', 2), '+8', GREEN, 0.3, 22);

  await until(S(16));
  await say([['5 + 3 = 8', GREEN, 46]], enter(rA2));
  await until(S(17));
  await say([['Both positive', GREEN, 40, false]], glowI(rA1, GREEN), glowI(rA2, GREEN));
  await until(S(18));
  await say([["Each loop would add cost", ORANGE, 32, false]]);
  await until(S(19));
  await say([["No cheaper single move", GREEN, 32, false]]);

  await until(S(20));
  await say([["Stop when all reduced costs ≥ 0", GREEN, 32, false]]);
  await until(S(21));
  await say([["Could many changes save more?", AMBER, 32, false]]);
  await until(S(22));
  await say([["Prove a lower bound", VIOLET, 32, false]]);
  await until(S(23));
  await say([["A floor for every feasible bill", VIOLET, 32, false]]);

  await until(S(24));
  await say([['cost ≥ u + v', INK, 46], ['on every route', MUTED, 28, false]]);
  await until(S(25));
  await say([["Basic: c = u + v", INK, 40], ["Empty: c ≥ u + v", INK, 40]], ...lines.map(o => glowI(o, CYAN)), ...gold.map(o => glowI(o, GOLD)));
  await until(S(26));
  await say([["Each crate costs at least u + v", INK, 32, false]]);
  await until(S(27));
  await play(...nodes.map(o => glowI(o, CYAN)));

  await until(S(28));
  await say([["Supply × depot potential", BLUE, 32, false], ["+ demand × shop potential", PURPLE, 32, false]]);
  await until(S(29));
  await say([['Supply 12', TEAL, 40], ['= demand 12', GOLD, 40]]);
  await until(S(30));
  // The proof: lower bound, then the actual bill.
  let bx = 0, hy = P ? 3.6 : 2.05, y0 = P ? 2.6 : 1.0, BW = P ? 7.2 : 8.0;
  const RS = P ? 0.9 : 0.85;
  let head = null, rows = [];
  function setHead(s, color) {
    const a = head ? [exit(head, 0.3)] : [];
    head = label(s, pos(bx, hy), 36, color, BW, 0.72, false);
    a.push(enter(head, 0.5));
    return a;
  }
  function addRow(s, color = INK, size = 42, mono = true) {
    const r = label(s, pos(bx, y0 - rows.length * RS), size, color, BW, 0, mono);
    rows.push(r);
    return [enter(r, 0.5)];
  }
  function clearRows() { const a = rows.map(r => exit(r, 0.3)); rows = []; return a; }
  {
    const all = [...live];
    card = [];
    await play(...all.map(o => exit(o, 0.5)));
  }
  await play(...setHead('Lower bound', VIOLET), ...addRow('No plan can cost less', INK, 32, false));
  await play(...setHead('Depots: supply × potential', VIOLET), ...clearRows());
  await until(S(31));
  await play(...addRow('A: 5 × 0 = 0', TEAL));

  await until(S(32));
  await play(...addRow('B: 7 × 4 = 28', INDIGO));
  await until(S(33));
  await play(...addRow('Depot total = 28', AMBER));
  await until(S(34));
  await play(...setHead('Shops: demand × potential', VIOLET), ...clearRows());
  await until(S(35));
  await play(...addRow('1: 4 × 0 = 0', GOLD));

  await until(S(36));
  await play(...addRow('2: 3 × (−3) = −9', GOLD));
  await until(S(37));
  await play(...addRow('3: 5 × 2 = 10', GOLD));
  await until(S(38));
  await play(...addRow('0 − 9 + 10 = 1', AMBER));
  await until(S(39));
  await play(...setHead('Lower bound', VIOLET), ...clearRows());
  await play(...addRow('28 + 1 = 29', AMBER, 56));
  
  function chip(title, value, p, color) {
    const w = P ? 5.2 : 3.7, hgt = 1.45;
    const box = new M.RoundedRectangle({ width: w, height: hgt, cornerRadius: 0.2, color, strokeWidth: 3 });
    box.setFill(C.card, 1); box.moveTo(p);
    return group(box, label(title, pos(p[0], p[1] + 0.34), 24, color, w - 0.4, 0.45, false),
      label(value, pos(p[0], p[1] - 0.24), 40, INK, w - 0.4, 0.72));
  }
  const LBP = P ? pos(0, 3.45) : pos(4.6, 0.3), ACP = P ? pos(0, 0.95) : pos(-4.6, 0.3);
  const lb = chip('Minimum possible bill', '29 coins', LBP, VIOLET);

  await until(S(40));
  await play(glowI(rows[0], AMBER));
  await until(S(41));
  await play(...clearRows(), exit(head, 0.3), enter(lb));
  head = null;
  bx = P ? 0 : -2.6; hy = P ? 2.2 : 1.75; y0 = P ? 1.3 : 0.85; BW = P ? 7.2 : 5.6;
  await play(...setHead('Actual shipping bill', CYAN));
  await until(S(42));
  await play(...addRow('A3: 5 × 2 = 10'));
  await until(S(43));
  await play(...addRow('B1: 4 × 4 = 16'));

  await until(S(44));
  await play(...addRow('B2: 3 × 1 = 3'));
  await until(S(45));
  await play(...addRow('B3: 0 × 6 = 0', MUTED));
  await until(S(46));
  await play(...clearRows());
  await play(...addRow('10 + 16 + 3 = 29', AMBER));
  
  const ac = chip('Actual shipping bill', '29 coins', ACP, CYAN);
  const eq = label('=', P ? pos(0, 2.2) : pos(0, 0.3), 80, GOLD, 1.2, P ? 0.8 : 1.3);
  await until(S(47));
  await play(...clearRows(), exit(head, 0.3));
  head = null;
  await play(enter(ac), enter(eq), glowI(lb, GOLD));
  const note = label('No plan can cost less than 29', P ? pos(0, -0.6) : pos(0, -1.25), 32, INK, P ? 7.2 : 9, 0, false);

  await until(S(48));
  await play(enter(note));
  const done = pill('Optimal: lowest cost proved', GREEN, P ? 24 : 26);
  done.moveTo(P ? pos(0, -1.7) : pos(0, -2.05));
  await until(S(49));
  await play(enter(done), glowI(eq, GREEN));
  await until(S(50));
  await say([["A3: 5   B1: 4   B2: 3", CYAN, 40]], ...nodes.map(o => enter(o)), ...lines.map(o => draw(o)), ...q.map(o => enter(o)), exit(ac), exit(lb), exit(eq), exit(note), exit(done));
  await until(S(51));
  await say([["49 − 29 = 20 saved", GREEN, 40]]);

  await until(S(52));
  await say([["Next: a smaller example", VIOLET, 32, false]]);
  await finish(52);
}
