// STEP 11
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  // Why corners matter: profit along an edge lies between the profits of its two corner ends.
  const CYAN = C.cyan, PINK = '#FB923C', GOLD = C.amber, MINT = '#6EE7B7', PURPLE = C.violet;
  const INK = C.ink, SOFT = '#b4c2db', GRID = '#26374B', CARD = C.card, RED = '#ff827f';
  const LAST = 20;

  const U = P ? 0.91 : 0.78;
  const OX = P ? -2.65 : -5.55;
  const OY = P ? -0.85 : -2.0;
  const PANEL = P ? [0, -3.45, 0] : [3.65, 0.05, 0];
  const PW = P ? 6.45 : 5.1, PH = P ? 2.9 : 3.4;
  const q = (x, y) => [OX + x * U, OY + y * U, 0];
  const pos = (x, y, z = 0) => [x, y, z];

  const live = new Set();
  const on = (...os) => os.flat().filter(Boolean).map(o => { live.add(o); return new M.FadeIn(o, { runTime: 0.55 }); });
  const off = (...os) => os.flat().filter(o => o && live.has(o)).map(o => { live.delete(o); return new M.FadeOut(o, { runTime: 0.45 }); });
  async function go(...a) { const x = a.flat(Infinity).filter(Boolean); if (x.length) await play(...x); }

  function fit(o, w, h) { let k = 1; if (w && o.getWidth() > w) k = w / o.getWidth(); if (h && o.getHeight() * k > h) k = h / o.getHeight(); if (k < 1) o.scale(k); return o; }
  const txt = (s, size, color, p, w, mono = false, bold = true, h) => fit(T(String(s), size, color, mono, bold), w, h).moveTo(p);
  const line = (a, b, color, w = 2) => new M.Line({ start: a, end: b, color, strokeWidth: w });

  // ---- graph ----
  const N = 5.4;
  const gridParts = [];
  for (let n = 1; n <= 5; n++) gridParts.push(line(q(n, 0), q(n, N - 0.1), GRID, 0.9), line(q(0, n), q(N - 0.1, n), GRID, 0.9));
  const axisParts = [line(q(0, 0), q(N, 0), CYAN, 2.8), line(q(0, 0), q(0, N), PINK, 2.8),
    line(q(N, 0), q(N - 0.18, 0.12), CYAN, 2.8), line(q(N, 0), q(N - 0.18, -0.12), CYAN, 2.8),
    line(q(0, N), q(-0.12, N - 0.18), PINK, 2.8), line(q(0, N), q(0.12, N - 0.18), PINK, 2.8),
    txt('0', 17, SOFT, [OX - 0.25, OY - 0.27, 0], 0.4, true)];
  for (let n = 1; n <= 5; n++) {
    axisParts.push(line(q(n, -0.06), q(n, 0.06), CYAN, 1.5), line(q(-0.06, n), q(0.06, n), PINK, 1.5),
      txt(n, 17, CYAN, [OX + n * U, OY - 0.27, 0], 0.4, true), txt(n, 17, PINK, [OX - 0.27, OY + n * U, 0], 0.4, true));
  }
  axisParts.push(txt('x = Standard trays / day', P ? 20 : 18, CYAN, q(2.75, P ? -0.85 : -0.92), 5.2 * U));
  const yTitle = txt('y = Rich trays / day', P ? 20 : 18, PINK, q(0, 0), 5.0 * U);
  yTitle.rotate(Math.PI / 2); yTitle.moveTo(q(-0.9, 2.7));
  axisParts.push(yTitle);
  const graph = new M.VGroup(...gridParts, ...axisParts);

  const region = new M.Polygon({ vertices: [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]].map(([x, y]) => q(x, y)), color: MINT, strokeWidth: 2 });
  region.setFill(MINT, 0.2);
  const ruleLines = [line(q(0, 5), q(5, 0), PURPLE, 2.6), line(q(4, 0), q(4, 5.1), CYAN, 2.2), line(q(0, 3), q(5.1, 3), PINK, 2.2)];
  ruleLines.forEach(l => l.setStrokeOpacity(0.55));
  const rules = new M.VGroup(...ruleLines);
  function dot(x, y, color = GOLD, r = 0.1) {
    const halo = new M.Dot({ point: q(x, y), radius: r * 2.1, color }); halo.setFill(color, 0.2);
    return new M.VGroup(halo, new M.Dot({ point: q(x, y), radius: r, color }));
  }
  const CORNERS = [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]];
  const cornerDots = CORNERS.map(([x, y]) => dot(x, y, INK, 0.085));
  function tag(s, color, x, y) { return fit(pill(s, color, P ? 18 : 17), 2.2).moveTo(q(x, y)); }
  const edge = (a, b, color = GOLD) => line(q(a[0], a[1]), q(b[0], b[1]), color, 7);

  // ---- explanation card: one equation at a time ----
  const frame = new M.RoundedRectangle({ width: PW, height: PH, cornerRadius: 0.22, color: '#34455E', strokeWidth: 2 });
  frame.setFill(CARD, 0.95); frame.moveTo(pos(PANEL[0], PANEL[1], -0.02));
  let sayNow = null;
  function say(main, sub = '', color = INK) {
    const a = off(sayNow); sayNow = null;
    if (main) {
      const parts = [txt(main, P ? 40 : 38, color, [PANEL[0], PANEL[1] + (sub ? 0.38 : 0), 0], PW - 0.6, true, true, 0.8)];
      if (sub) parts.push(txt(sub, P ? 24 : 22, SOFT, [PANEL[0], PANEL[1] - 0.48, 0], PW - 0.6, false, false, 0.5));
      sayNow = new M.VGroup(...parts);
      a.push(...on(sayNow));
    }
    return a;
  }


  // ---- sentence beats (re-synced to script.v5)
  const LASTI = 30;

  // 0 — Why does the best plan sit at a corner? Look at the edges.
  await until(S(0));
  await go(on(graph, region, rules, frame));
  await play(new M.LaggedStart(on(...cornerDots), { lagRatio: 0.25, runTime: 1.3 }), ...say('Why a corner?', 'look closely at the edges', MINT));

  // 1 — Straight edges join the corners.
  await until(S(1));
  await go(say('5 straight edges', 'they join the corners', MINT), new M.Indicate(region, { color: MINT, scaleFactor: 1.02, runTime: 0.9 }));

  // 2 — Compare the two corners on the sloping purple edge.
  await until(S(2));
  const slope = edge([4, 1], [2, 3]);
  await go(on(slope), say('The sloping edge', 'from (4, 1) to (2, 3)', GOLD));

  // 3 — First corner (4,1): fourteen coins.
  await until(S(3));
  const t41 = tag('14 coins', GOLD, 4.95, 1.35);
  await go(on(t41), say('3×4 + 2×1 = 14', 'corner (4, 1)', GOLD));

  // 4 — Second corner (2,3): 3×2 = 6, 2×3 = 6.
  await until(S(4));
  await go(say('3×2 = 6    2×3 = 6', 'corner (2, 3)', GOLD));

  // 5 — Six plus six: twelve coins.
  await until(S(5));
  const t23 = tag('12 coins', GOLD, 1.75, 3.55);
  await go(on(t23), say('6 + 6 = 12', 'coins at (2, 3)', GOLD));

  // 6 — The point halfway between them: (3,2).
  await until(S(6));
  const mid32 = dot(3, 2, CYAN, 0.1);
  const p32 = tag('(3, 2)', CYAN, 2.35, 1.6);
  await go(on(mid32, p32), say('Halfway: (3, 2)', '3 standard, 2 rich', CYAN));

  // 7 — 3 × 3 = 9.
  await until(S(7));
  await go(say('3 × 3 = 9', 'standard trays: 9 coins', CYAN));

  // 8 — 2 × 2 = 4.
  await until(S(8));
  await go(say('2 × 2 = 4', 'rich trays: 4 coins', PINK));

  // 9 — 9 + 4 = 13.
  await until(S(9));
  const t32 = tag('13 coins', GOLD, 2.35, 1.6);
  await go(off(p32), on(t32), say('9 + 4 = 13', 'coins at (3, 2)', GOLD));

  // 10 — Thirteen sits exactly halfway between twelve and fourteen.
  await until(S(10));
  await go(say('12 · 13 · 14', '13 is halfway', GOLD));

  // 11 — 12 + 14 = 26.
  await until(S(11));
  await go(say('12 + 14 = 26', 'add the two corner profits', INK));

  // 12 — 26 ÷ 2 = 13: exactly halfway.
  await until(S(12));
  await go(say('26 ÷ 2 = 13', 'exactly halfway', GOLD));

  // 13 — The halfway point earns the halfway profit; it cannot beat the better end.
  await until(S(13));
  await go(say('Halfway point', 'earns the halfway profit', GOLD));
  await play(new M.Indicate(t41, { color: GOLD, scaleFactor: 1.15, runTime: 0.8 }));

  // 14 — Again on the bottom edge, from (0,0) to (4,0).
  await until(S(14));
  const bottom = edge([0, 0], [4, 0]);
  await go(off(slope, t41, t23, mid32, t32), on(bottom), say('The bottom edge', 'from (0, 0) to (4, 0)', GOLD));

  // 15 — Halfway along it: (2,0).
  await until(S(15));
  const mid20 = dot(2, 0, CYAN, 0.1);
  const p20 = tag('(2, 0)', CYAN, 2, 0.55);
  await go(on(mid20, p20), say('Halfway: (2, 0)', '2 standard, 0 rich', CYAN));

  // 16 — Its profit: 2 × 3 = 6 coins.
  await until(S(16));
  const t20 = tag('6 coins', GOLD, 2, 0.55);
  await go(off(p20), on(t20), say('2 × 3 = 6', 'coins at (2, 0)', GOLD));

  // 17 — The ends earn 0 and 12: (0 + 12) ÷ 2 = 6.
  await until(S(17));
  const t00 = tag('0', GOLD, 0.45, 0.5), t40 = tag('12', GOLD, 3.55, 0.5);
  await go(on(t00, t40), say('(0 + 12) ÷ 2 = 6', 'the two ends', INK));

  // 18 — Again, halfway point = halfway profit.
  await until(S(18));
  await go(say('Halfway point', 'earns the halfway profit', GOLD));
  await play(new M.Indicate(t20, { color: GOLD, scaleFactor: 1.15, runTime: 0.8 }));

  // 19 — Along a straight edge, profit changes evenly from corner to corner.
  await until(S(19));
  await go(say('Changes evenly', 'from one corner to the other', GOLD));
  await play(new M.Indicate(bottom, { color: GOLD, scaleFactor: 1.02, runTime: 0.9 }));

  // 20 — Between two corners: never more than the bigger corner profit.
  await until(S(20));
  await go(off(bottom, mid20, t20, t00, t40), say('Never above', 'the bigger corner profit', GOLD));

  // 21 — A special case: both tray types earn two coins.
  await until(S(21));
  await go(say('New prices', '2 coins for every tray', PURPLE));

  // 22 — Every plan on the purple edge earns the same.
  await until(S(22));
  const best = edge([4, 1], [2, 3], MINT);
  await go(on(best), say('Same profit', 'all along this edge', MINT));

  // 23 — (4,1): 4 + 1 = 5 trays, 5 × 2 = 10 coins.
  await until(S(23));
  const a41 = tag('10 coins', MINT, 4.95, 1.35);
  await go(on(a41), say('4 + 1 = 5 trays', '5 × 2 = 10 coins', MINT));

  // 24 — (2,3): 2 + 3 = 5 trays, 5 × 2 = 10 coins.
  await until(S(24));
  const a23 = tag('10 coins', MINT, 1.75, 3.55);
  await go(on(a23), say('2 + 3 = 5 trays', '5 × 2 = 10 coins', MINT));

  // 25 — The whole edge is best, with ten coins.
  await until(S(25));
  const a32 = tag('10 coins', MINT, 2.35, 1.6);
  await go(on(a32), say('Whole edge is best', '10 coins', MINT));

  // 26 — The two corners are still among the best plans.
  await until(S(26));
  await play(
    new M.Indicate(a41, { color: GOLD, scaleFactor: 1.15, runTime: 0.8 }),
    new M.Indicate(a23, { color: GOLD, scaleFactor: 1.15, runTime: 0.8 }),
    ...say('Corners are among the best', '', GOLD)
  );

  // 27 — Back to the real earnings: three coins and two coins.
  await until(S(27));
  await go(off(best, a41, a23, a32), say('Real prices', '3 coins and 2 coins', INK));

  // 28 — Remember: the best plan is always found at a corner.
  await until(S(28));
  await play(new M.LaggedStart(cornerDots.map(d => new M.Indicate(d, { color: GOLD, scaleFactor: 1.4, runTime: 0.7 })), { lagRatio: 0.25, runTime: 1.6 }),
    ...say('Best plan: at a corner', '', GOLD));

  // 29 — Sometimes a whole edge is equally good, but a corner is never worse.
  await until(S(29));
  await go(say('A corner is never worse', 'sometimes a whole edge ties', MINT));

  // 30 — Next: check every corner, one by one.
  await until(S(30));
  await go(say('Next: check every corner', 'one by one', MINT));

  await until(Math.max(S(LASTI), E(LASTI) - 0.7));
  await go(off(...live));
}
