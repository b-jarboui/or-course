// STEP 08
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, FH, C } = L;
  const CYAN = C.cyan || '#38D9F5';
  const PINK = '#FB923C'; // orange: the narration says orange
  const PURPLE = C.violet || '#A78BFA';
  const GREEN = C.green || '#58E6B3';
  const GOLD = C.amber || '#FFD166';
  const INK = C.ink || '#F1F5F9';
  const MUTED = C.muted || '#8190A8';
  const CARD = C.card || '#142033';
  const RED = '#FF707D';
  const v = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const fadeIn = (m, rt = 0.6) => new M.FadeIn(m, { runTime: rt });
  const fadeOut = (m, rt = 0.4) => new M.FadeOut(m, { runTime: rt });

  // everything shown is tracked, so the step always ends on an empty stage
  const visible = new Set();
  const inA = (m, d = 0.6) => { if (!m) return null; visible.add(m); return fadeIn(m, d); };
  const outA = (m, d = 0.4) => { if (!m || !visible.has(m)) return null; visible.delete(m); return fadeOut(m, d); };
  const drawA = (m, d = 0.8) => { visible.add(m); return new M.Create(m, { runTime: d }); };
  async function go(...anims) { const a = anims.flat().filter(Boolean); if (a.length) await play(...a); }
  async function clear(d = 0.5) { const all = [...visible]; visible.clear(); if (all.length) await play(...all.map(m => fadeOut(m, d))); }

  function text(s, size, color, pos, maxWidth = Infinity, bold = false) {
    const t = T(s, size, color, true, bold);
    if (t.getWidth() > maxWidth) t.scale(maxWidth / t.getWidth());
    return t.moveTo(pos);
  }
  function line(a, b, color, width = 2) { return new M.Line({ start: a, end: b, color, strokeWidth: width }); }
  function rect(w, h, pos, color, fill, opacity = 1, sw = 1.5) {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.12, color, strokeWidth: sw });
    r.setFill(fill, opacity);
    return r.moveTo(pos);
  }
  function dot(pos, radius, color, opacity = 1) {
    const d = new M.Dot({ point: pos, radius, color });
    d.setFill(color, opacity);
    return d;
  }
  function tokenRow(tokens, center, size = 28, maxWidth = 4.45) {
    const parts = tokens.map(item => { const [s, color] = Array.isArray(item) ? item : [item, INK]; return T(s, size, color, true); });
    // scale and place each part on its own: a VGroup scale/moveTo misplaces text in the browser
    const gap = 0.13, raw = parts.reduce((a, t) => a + t.getWidth(), 0) + gap * (parts.length - 1);
    const k = Math.min(1, maxWidth / raw);
    if (k < 1) parts.forEach(t => t.scale(k));
    const widths = parts.map(t => t.getWidth());
    const total = widths.reduce((a, b) => a + b, 0) + gap * k * (parts.length - 1);
    let cursor = center[0] - total / 2;
    parts.forEach((t, i) => { t.moveTo(v(cursor + widths[i] / 2, center[1])); cursor += widths[i] + gap * k; });
    return group(...parts);
  }

  // ---- the same graph as step 06 (same origin, unit and colours)
  // landscape: a little smaller and lower, so the axis tip and the x = 4 label stay out of the title band
  const O = P ? v(-2.80, -0.35) : v(-5.60, -2.30);
  const U = P ? 0.98 : 0.88;
  const Q = (x, y, z = 0) => v(O[0] + x * U, O[1] + y * U, z);
  function makeGraph() {
    const o = [];
    for (let i = 1; i <= 5; i++) o.push(line(Q(i, 0), Q(i, 5.2), CARD, 1), line(Q(0, i), Q(5.2, i), CARD, 1));
    const region = new M.Polygon({ vertices: [Q(0, 0, -0.005), Q(4, 0, -0.005), Q(4, 1, -0.005), Q(2, 3, -0.005), Q(0, 3, -0.005)], color: GREEN, strokeWidth: 2 });
    region.setFill(GREEN, 0.20); // region stays a separate top-level object (it gets highlighted)
    o.push(line(Q(0, 0), Q(5.3, 0), CYAN, 2.8), line(Q(0, 0), Q(0, 5.3), PINK, 2.8),
      line(Q(5.3, 0), Q(5.15, 0.09), CYAN, 2.8), line(Q(5.3, 0), Q(5.15, -0.09), CYAN, 2.8),
      line(Q(0, 5.3), Q(-0.09, 5.15), PINK, 2.8), line(Q(0, 5.3), Q(0.09, 5.15), PINK, 2.8));
    for (let i = 1; i <= 5; i++) {
      o.push(line(Q(i, -0.065), Q(i, 0.065), CYAN, 1.8), line(Q(-0.065, i), Q(0.065, i), PINK, 1.8),
        text(String(i), 17, CYAN, Q(i, -0.28)), text(String(i), 17, PINK, Q(-0.28, i)));
    }
    o.push(text('0', 16, MUTED, Q(-0.22, -0.27)),
      text('x = Standard trays/day', 18, CYAN, Q(2.65, -0.78), 4.8),
      // y title beside the y axis (rotated): the title band stays empty
      (() => { const t = text('y = Rich trays/day', 18, PINK, Q(0, 0), 4.6 * U); t.rotate(Math.PI / 2); t.moveTo(Q(-0.78, 2.6)); return t; })());
    return { base: group(...o), region };
  }
  const mixerLine = () => group(line(Q(0, 5), Q(5, 0), PURPLE, 3.5), text('x + y = 5', 19, PURPLE, Q(1.38, 4.48), 2.0));
  const standardLine = () => group(line(Q(4, 0), Q(4, 5.2), CYAN, 3.2), text('x = 4', 18, CYAN, Q(4.62, 4.95), 1.25));
  const richLine = () => group(line(Q(0, 3), Q(5.2, 3), PINK, 2.8), text('y ≤ 3', 18, PINK, Q(5.62, 3), 0.95));
  function marker(pos, color = GOLD) {
    return group(dot(pos, 0.32, color, 0.075), dot(pos, 0.24, color, 0.13), dot(pos, 0.16, color, 0.30), dot(pos, 0.105, color, 1));
  }

  // ---- right side panel (under the graph on a phone)
  const MX = P ? 0 : 3.65;
  const ROWS = P ? [-2.45, -3.75, -5.05] : [1.3, 0.0, -1.3];
  function card(heading, tokens, color, y, size = 30) {
    return group(rect(5.10, 1.16, v(MX, y), color, CARD, 0.96, 2),
      text(heading, 17, color, v(MX, y + 0.33), 4.5),
      tokenRow(tokens, v(MX, y - 0.16), size, 4.5));
  }
  const rowCards = [null, null, null];
  function setRow(k, heading, tokens, color, size) {
    const g = card(heading, tokens, color, ROWS[k], size), a = [outA(rowCards[k], 0.25), inA(g, 0.45)];
    rowCards[k] = g;
    return a;
  }

  const G = makeGraph();
  const mx = mixerLine(), sd = standardLine(), rc = richLine();


  // ---- sentence beats (re-synced to script.v5)

  // 0 — The green region shows every plan we can make.
  await until(S(0));
  await go(inA(G.base, 0.8), inA(G.region, 0.8), inA(mx), inA(sd), inA(rc));
  await go(new M.Indicate(G.region, { color: GREEN, runTime: 0.8 }));

  // 1 — Which of these plans earns the most coins?
  await until(S(1));
  await go(...setRow(0, 'WHICH PLAN EARNS THE MOST?', [['? coins', GOLD]], GOLD, 32));

  // 2 — Too many points to test one by one: we need a better idea.
  await until(S(2));
  await go(...setRow(0, 'TOO MANY POINTS TO TEST', [['A better idea?', GOLD]], GOLD, 32));
  await go(new M.Indicate(G.region, { color: GOLD, scaleFactor: 1.02, runTime: 0.8 }));

  // 3 — Each standard tray earns three coins.
  await until(S(3));
  await go(...setRow(1, 'STANDARD TRAY', [['3', GOLD], 'coins'], CYAN, 32));

  // 4 — Each rich tray earns two coins.
  await until(S(4));
  await go(...setRow(2, 'RICH TRAY', [['2', GOLD], 'coins'], PINK, 32));

  // 5 — The coins a plan earns: its profit.
  await until(S(5));
  await go(...setRow(0, 'COINS A PLAN EARNS', [['PROFIT', GOLD]], GOLD, 34));

  // 6 — Plans with a profit of exactly six coins.
  await until(S(6));
  await go(...setRow(0, 'FIND PLANS THAT EARN', [['6', GOLD], 'coins'], GOLD, 34));

  // 7 — Two standard trays: 2 × 3 = 6.
  await until(S(7));
  await go(...setRow(1, 'STANDARD TRAYS ONLY', [['2', CYAN], '×', '3', '=', ['6', GOLD]], CYAN, 32));

  // 8 — No rich trays: the point (2, 0).
  const A = Q(2, 0, 0.03), B = Q(0, 3, 0.03);
  const mA = marker(A), labA = text('(2, 0)', 24, GOLD, Q(2.5, 0.38, 0.03), 1.2);
  await until(S(8));
  await go(inA(mA, 0.5), inA(labA, 0.5));

  // 9 — Three rich trays: 3 × 2 = 6.
  await until(S(9));
  await go(...setRow(2, 'RICH TRAYS ONLY', [['3', PINK], '×', '2', '=', ['6', GOLD]], PINK, 32));

  // 10 — No standard trays: the point (0, 3).
  const mB = marker(B), labB = text('(0, 3)', 24, GOLD, Q(0.62, 3.42, 0.03), 1.2);
  await until(S(10));
  await go(inA(mB, 0.5), inA(labB, 0.5));

  // 11 — The two gold points.
  await until(S(11));
  await go(new M.Indicate(mA, { color: GOLD, scaleFactor: 1.3 }), new M.Indicate(mB, { color: GOLD, scaleFactor: 1.3 }));

  // 12 — Connect them: the gold dashed line.
  await until(S(12));
  const profit = new M.DashedLine({ start: Q(0, 3, 0.02), end: Q(2, 0, 0.02), color: GOLD, strokeWidth: 4, dashLength: 0.14 });
  await go(drawA(profit, 1.2));

  // 13 — Every point on this line earns exactly six coins.
  await until(S(13));
  await go(...setRow(0, 'EVERY POINT ON THE LINE', [['6', GOLD], 'coins'], GOLD, 34), new M.Indicate(profit, { color: GOLD }));

  // 14 — A small point slides along the line; the counter stays at six.
  await until(S(14));
  const slider = marker(Q(0, 3, 0.04), INK);
  await go(inA(slider, 0.4), ...setRow(2, 'COIN COUNTER', [['6', GOLD], 'coins'], GOLD, 34));
  {
    const stops = [[0.5, 2.25], [1, 1.5], [1.5, 0.75], [2, 0]];
    const step = Math.max(0.35, Math.min(0.8, (E(14) - S(14) - 1.6) / stops.length));
    for (const [x, y] of stops) {
      await go(new M.Transform(slider, marker(Q(x, y, 0.04), INK), { runTime: step }));
    }
  }

  // 15 — A profit line: all its plans earn the same profit.
  await until(S(15));
  await go(outA(slider, 0.4), ...setRow(0, 'THE DASHED LINE IS A', [['PROFIT LINE', GOLD]], GOLD, 34),
    new M.Indicate(profit, { color: GOLD }));

  // 16 — Profit = three times x plus two times y.
  await until(S(16));
  await go(...setRow(1, 'PROFIT FORMULA', ['Profit', '=', ['3', GOLD], '×', ['x', CYAN], '+', ['2', GOLD], '×', ['y', PINK]], GOLD, 28));

  // 17 — We write it as 3x + 2y.
  await until(S(17));
  await go(...setRow(1, 'WE WRITE', ['Profit', '=', ['3', GOLD], ['x', CYAN], '+', ['2', GOLD], ['y', PINK]], GOLD, 30));

  // 18 — For this line, 3x + 2y = 6.
  await until(S(18));
  await go(...setRow(2, 'THIS LINE', [['3', GOLD], ['x', CYAN], '+', ['2', GOLD], ['y', PINK], '=', ['6', GOLD]], GOLD, 32));

  // 19 — The profit formula: our objective function.
  await until(S(19));
  await go(...setRow(0, 'THE PROFIT FORMULA IS THE', [['OBJECTIVE FUNCTION', GREEN]], GREEN, 30));

  // 20 — Objective = goal: make this number as large as possible.
  await until(S(20));
  const dir = (() => {
    const a = Q(1, 1.5, 0.04), b = Q(1.75, 2.0, 0.04);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), tip = 0.18;
    const w = o => v(b[0] - tip * Math.cos(ang + o), b[1] - tip * Math.sin(ang + o), 0.04);
    return group(line(a, b, GREEN, 3.4), line(w(0.6), b, GREEN, 3.4), line(w(-0.6), b, GREEN, 3.4));
  })();
  await go(inA(dir, 0.6), ...setRow(1, 'OBJECTIVE = GOAL', ['make', ['3x + 2y', GOLD], 'as large as possible'], GREEN, 26));

  // 21 — Ask yourself: is (0, 0) on the six-coin line?
  const O0 = Q(0, 0, 0.03);
  const m0 = marker(O0, MUTED), lab0 = text('(0, 0) ?', 22, INK, Q(0.85, 0.42, 0.03), 1.4);
  await until(S(21));
  await go(inA(m0, 0.5), inA(lab0, 0.5), ...setRow(2, 'ASK YOURSELF', [['(0, 0)', GOLD], 'on the 6-coin line?'], GOLD, 26));

  // 22 — No: 3 × 0 + 2 × 0 = 0. Zero coins, not six.
  await until(S(22));
  await go(...setRow(2, 'NOT ON THE LINE', ['3 × 0 + 2 × 0', '=', ['0', RED], ['not 6', RED]], RED, 28));
  await go(new M.Indicate(m0, { color: RED, scaleFactor: 1.3, runTime: 0.7 }));

  // 23 — Remember: a profit line joins all plans with the same profit.
  await until(S(23));
  await go(outA(m0, 0.4), outA(lab0, 0.4), ...setRow(0, 'PROFIT LINE', [['same profit everywhere', GOLD]], GOLD, 28),
    new M.Indicate(profit, { color: GOLD }));

  // 24 — Next: a second profit line, and which way profit grows.
  await until(S(24));
  await go(new M.Indicate(dir, { color: GREEN, scaleFactor: 1.2, runTime: 0.8 }));

  await until(Math.max(S(24) + 1.0, E(24) - 0.55));
  await clear(0.5);
}
