// STEP 07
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
  const P43 = Q(4, 3, 0.03);
  let mark = marker(P43);
  let markLab = text('(4, 3)', 25, GOLD, Q(4.55, 3.45, 0.03), 1.2);

  // a row of the plan's 7 trays; the mixer outline holds only the first 5
  const TY = ROWS[0], PITCH = 0.7;
  const tx = i => MX + (i - 3) * PITCH;
  const trays = [0, 1, 2, 3, 4, 5, 6].map(i => rect(0.56, 0.5, v(tx(i), TY, 0.01), i < 4 ? CYAN : PINK, i < 4 ? CYAN : PINK, 0.72, 1.5));
  const outline = rect(5 * PITCH + 0.14, 0.74, v(tx(2), TY), PURPLE, CARD, 0.0, 2.6);
  const outlineLab = text('MIXER: 5 TRAYS', 17, PURPLE, v(tx(2), TY + 0.6), 3.4);
  const extraBox = rect(2 * PITCH + 0.06, 0.66, v((tx(5) + tx(6)) / 2, TY), RED, CARD, 0.0, 2.4);
  const extraLab = text('2 TOO MANY', 17, RED, v((tx(5) + tx(6)) / 2, TY + 0.6), 1.6);


  // ---- sentence beats (re-synced to script.v5)

  // 0 — Where the blue line meets the orange line.
  await until(S(0));
  await go(inA(G.base, 0.8), inA(G.region, 0.8), inA(mx), inA(sd), inA(rc));
  await go(new M.Indicate(sd, { color: CYAN, runTime: 0.7 }), new M.Indicate(rc, { color: PINK, runTime: 0.7 }));
  await go(inA(mark, 0.5));

  // 1 — Here x = 4 and y = 3: the point (4, 3).
  await until(S(1));
  await go(inA(markLab, 0.5), ...setRow(1, 'MEETING POINT', [['x = 4', CYAN], '   ', ['y = 3', PINK]], GOLD, 30));

  // 2 — Four standard trays and three rich trays.
  await until(S(2));
  await go(...setRow(1, 'PLAN', [['4', CYAN], 'standard +', ['3', PINK], 'rich'], GOLD, 28));

  // 3 — All the blue dough and all the orange dough.
  await until(S(3));
  await go(...setRow(1, 'BOTH DOUGH LIMITS', [['4 ≤ 4', CYAN], '   ', ['3 ≤ 3', PINK]], GREEN, 30),
    new M.Indicate(sd, { color: CYAN }), new M.Indicate(rc, { color: PINK }));

  // 4 — It may look very good: nothing is wasted.
  await until(S(4));
  await go(new M.Indicate(mark, { color: GOLD, runTime: 0.8 }));

  // 5 — Careful: many people check the dough and forget the mixer.
  await until(S(5));
  await go(...setRow(2, 'CAREFUL', [['Do not forget the mixer', PURPLE]], PURPLE, 24));
  await go(new M.Indicate(mx, { color: PURPLE, runTime: 0.9 }));

  // 6 — So let us check the mixer too.
  await until(S(6));
  await go(inA(outline, 0.5), inA(outlineLab, 0.5),
    new M.LaggedStart(trays.map(t => { visible.add(t); return fadeIn(t, 0.4); }), { lagRatio: 0.15, runTime: 1.2 }),
    ...setRow(2, 'MIXER', [['x', CYAN], '+', ['y', PINK], '≤', '5'], PURPLE, 30));

  // 7 — Four plus three equals seven trays.
  await until(S(7));
  await go(...setRow(2, 'MIXER', [['4', CYAN], '+', ['3', PINK], '=', ['7', GOLD]], PURPLE, 32));

  // 8 — The mixer can prepare only five.
  await until(S(8));
  await go(...setRow(2, 'MIXER', [['7', GOLD], '>', ['5', PURPLE]], RED, 34), new M.Indicate(outline, { color: PURPLE }));

  // 9 — Seven minus five: two trays too many.
  await until(S(9));
  await go(inA(extraBox, 0.5), inA(extraLab, 0.5), ...setRow(2, 'TOO MANY', [['7', GOLD], '−', '5', '=', ['2', RED]], RED, 34));

  // 10 — Impossible with our mixer.
  await until(S(10));
  const redMark = marker(P43, RED), redLab = text('(4, 3)', 25, RED, Q(4.55, 3.45, 0.03), 1.2);
  await go(outA(mark, 0.4), inA(redMark, 0.5), outA(markLab, 0.4), inA(redLab, 0.5),
    ...setRow(1, 'THIS PLAN IS', [['IMPOSSIBLE', RED]], RED, 32));
  mark = redMark; markLab = redLab;

  // 11 — A plan that breaks even one constraint: infeasible.
  await until(S(11));
  await go(...setRow(1, 'BREAKS EVEN ONE RULE', [['INFEASIBLE', RED]], RED, 34));

  // 12 — Infeasible = not allowed, the opposite of feasible.
  await until(S(12));
  await go(...setRow(1, 'INFEASIBLE', [['= not allowed', RED]], RED, 32));

  // 13 — The red point (4, 3) is outside the green region.
  await until(S(13));
  await go(new M.Indicate(G.region, { color: GREEN, runTime: 0.8 }), new M.Indicate(mark, { color: RED, scaleFactor: 1.3, runTime: 0.8 }));

  // 14 — Obeys both dough limits, breaks the mixer limit.
  await until(S(14));
  await go(new M.Indicate(sd, { color: GREEN }), new M.Indicate(rc, { color: GREEN }));
  await go(new M.Indicate(mx, { color: RED, runTime: 0.9 }));

  // 15 — One broken rule is enough to reject a plan.
  await until(S(15));
  await go(...setRow(1, 'ONE BROKEN RULE', [['REJECT THE PLAN', RED]], RED, 30));

  // 16 — Ask yourself: is (5, 0) feasible?
  const P50 = Q(5, 0, 0.03);
  const greyMark = marker(P50, MUTED);
  const greyLab = text('(5, 0) ?', 23, INK, Q(5.55, 0.55, 0.03), 1.4);
  await until(S(16));
  // a new question: the (4, 3) tray row and its "too many" card leave first
  await go(...trays.map(t => outA(t, 0.4)), outA(outline, 0.4), outA(outlineLab, 0.4), outA(extraBox, 0.4), outA(extraLab, 0.4),
    outA(rowCards[2], 0.4));
  rowCards[2] = null;
  await go(inA(greyMark, 0.5), inA(greyLab, 0.5), ...setRow(1, 'ASK YOURSELF', [['(5, 0)', GOLD], 'feasible?'], GOLD, 30));

  // 17 — No: it fits the mixer, but five standard trays need more than four portions.
  await until(S(17));
  const red50 = marker(P50, RED);
  await go(outA(greyMark, 0.4), inA(red50, 0.5),
    ...setRow(2, 'STANDARD DOUGH', [['5', CYAN], '>', ['4', CYAN]], RED, 34));
  await go(new M.Indicate(sd, { color: RED, runTime: 0.8 }));
  await go(...setRow(1, '(5, 0)', [['5 + 0 = 5', PURPLE], ' fits, ', ['but 5 > 4', RED]], RED, 26));

  // 18 — Remember: a plan must obey every rule at the same time.
  await until(S(18));
  await go(...setRow(1, 'CHECK EVERY RULE', [['all at the same time', GREEN]], GREEN, 28));
  await go(new M.Indicate(mx, { color: GREEN }), new M.Indicate(sd, { color: GREEN }), new M.Indicate(rc, { color: GREEN }));

  // 19 — Now we know which plans are possible. Next: money.
  await until(S(19));
  await go(new M.Indicate(G.region, { color: GREEN, runTime: 0.8 }));

  await until(Math.max(S(19) + 1.0, E(19) - 0.55));
  await clear(0.5);
}
