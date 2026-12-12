// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 47;

  // ---------- layout ----------
  const GL = P ? -2.75 : -6.0, GB = P ? -1.55 : -2.0, U = P ? 0.52 : 0.4;
  const p = (x, y) => [GL + x * U, GB + y * U];
  const MSG = P ? [0, -4.85, 0] : [2.85, -2.3, 0], MSGW = P ? FW - 0.6 : 6.4;
  const CALC = P ? [0, -3.55] : [2.85, 0.3], CW = P ? FW - 0.8 : 6.4, CS = P ? 32 : 38, LH = P ? 0.56 : 0.7;
  const COSTC = P ? [0, 4.3] : [2.85, 1.9];
  const SX = P ? 0 : -4.0, SY = P ? 1.2 : -0.1;
  const YC = P ? [0, -3.7] : [2.85, 0.1], YH = P ? 2.2 : 2.4, YW = P ? FW - 0.8 : 6.0;

  // ---------- helpers ----------
  const pos = (x, y) => [x, y, 0];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const BLUE = '#60a5fa', ORANGE = '#fb923c', GOLD = '#fcd34d', RED = '#f87171', GREY = '#9ca3af', PANEL = '#111a30', EDGE = '#415173';
  const z = (m, n) => { if (typeof m.setZIndex === 'function') m.setZIndex(n); return m; };
  function fit(o, w, h) {
    let f = 1;
    if (w && o.getWidth() > w) f = Math.min(f, w / o.getWidth());
    if (h && o.getHeight() > h) f = Math.min(f, h / o.getHeight());
    if (f < 1) o.scale(f);
    return o;
  }
  function text(s, size, color, x, y, maxW = FW - 1, mono = false) {
    return fit(T(s, size, color, mono, true), maxW).moveTo(pos(x, y));
  }
  function box(w, h, x, y, fill, { color = fill, strokeWidth = 0, opacity = 1, radius = 0.12 } = {}) {
    const b = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth });
    b.setFill(fill, opacity);
    return b.moveTo(pos(x, y));
  }
  function line(x1, y1, x2, y2, color, sw = 2, op = 1) {
    const l = new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth: sw });
    if (op < 1) l.setStrokeOpacity(op);
    return l;
  }
  function glow(x, y, color, r = 0.11) {
    const halo = new M.Dot({ point: pos(x, y), radius: r * 2.2, color });
    halo.setFill(color, 0.2);
    halo.setStrokeOpacity(0);
    const core = new M.Dot({ point: pos(x, y), radius: r, color });
    return group(halo, core);
  }
  function cross(x, y, color, s = 0.17) {
    return group(line(x - s, y - s, x + s, y + s, color, 5), line(x - s, y + s, x + s, y - s, color, 5));
  }
  function tag(s, color, x, y, size = 18) {
    return fit(pill(s, color, size), 2.4).moveTo(pos(x, y));
  }
  const W0 = {};
  function adv(s, size) {
    if (!s) return 0;
    if (W0[size] == null) W0[size] = T('0', size, C.ink, true, true).getWidth();
    return T(s + '0', size, C.ink, true, true).getWidth() - W0[size];
  }
  const isVar = (s, i) => (s[i] === 'x' || s[i] === 'y') && !/[A-Za-z]/.test(s[i - 1] || '') && !/[A-Za-z]/.test(s[i + 1] || '');
  function eq(s, size, color, x, y, maxW = FW - 1) {
    const parts = [];
    let i = 0;
    while (i < s.length) {
      if (s[i] === ' ') { i++; continue; }
      if (isVar(s, i)) { parts.push([i, s[i], s[i] === 'x' ? C.cyan : C.pink]); i++; continue; }
      let j = i;
      while (j < s.length && s[j] !== ' ' && !isVar(s, j)) j++;
      parts.push([i, s.slice(i, j), color]);
      i = j;
    }
    const total = adv(s, size);
    const items = parts.map(([k, t, c]) =>
      T(t, size, c, true, true).moveTo(pos(-total / 2 + adv(s.slice(0, k), size) + adv(t, size) / 2, 0)));
    const g = group(...items);
    fit(g, maxW);
    return g.moveTo(pos(x, y));
  }
  function appear(...objs) {
    return objs.filter(Boolean).map(o => { live.add(o); return new M.FadeIn(o, { runTime: 0.7 }); });
  }
  function remove(...objs) {
    return objs.filter(o => o && live.delete(o)).map(o => new M.FadeOut(o, { runTime: 0.5 }));
  }
  let note = null;
  function say(s, color = C.cyan) {
    const q = fit(pill(s, color, P ? 21 : 20), MSGW).moveTo(MSG);
    const a = appear(q);
    if (note) a.push(...remove(note));
    note = q;
    return a;
  }
  function unsay() { const a = remove(note); note = null; return a; }
  let calcNow = null;
  function calc(lines, color = C.ink) {
    const rows = lines.map(l => Array.isArray(l) ? l : [l, color]);
    const items = rows.map(([s, c], i) => eq(s, CS, c, CALC[0], CALC[1] + ((rows.length - 1) / 2 - i) * LH, CW));
    const g = group(...items);
    const a = appear(g);
    if (calcNow) a.push(...remove(calcNow));
    calcNow = g;
    return a;
  }
  function clearCalc() { const a = remove(calcNow); calcNow = null; return a; }
  async function finish() {
    const fade = Math.min(0.8, Math.max(0.2, (E(LAST) - S(LAST)) * 0.25));
    await until(Math.max(S(LAST), E(LAST) - fade));
    const all = [...live];
    live.clear();
    if (all.length) await play(...all.map(o => new M.FadeOut(o, { runTime: fade })));
  }

  // ---------- the sack (6 kg A + 4 kg B) ----------
  const sackBox = box(2.4, 3.6, SX, SY, PANEL, { color: EDGE, strokeWidth: 2.5, opacity: 0.95, radius: 0.3 });
  const blocks = [];
  for (let k = 0; k < 10; k++) {
    const r = Math.floor(k / 2), c = k % 2;
    const col = k < 6 ? BLUE : ORANGE;
    blocks.push(box(0.9, 0.55, SX + (c - 0.5) * 1.0, SY - 1.35 + r * 0.66, col, { opacity: 0.9, radius: 0.08 }));
  }
  const sack10 = tag('sack: 10 kg', C.ink, SX, SY + 2.15, 20);
  const sackA = fit(pill('A: 6 kg', BLUE, 18), 1.5).moveTo(pos(SX - 2.0, SY - 0.7));
  const sackB = fit(pill('B: 4 kg', ORANGE, 18), 1.5).moveTo(pos(SX - 2.0, SY + 0.95));
  const sackG = group(sackBox, ...blocks, sack10, sackA, sackB);

  // ---------- the graph ----------
  const gridL = [];
  for (let n = 1; n <= 10; n++) {
    gridL.push(line(...p(n, 0), ...p(n, 10), C.grid, 1, 0.6), line(...p(0, n), ...p(10, n), C.grid, 1, 0.6));
  }
  const nums = [];
  for (const n of [0, 2, 4, 6, 8, 10]) {
    nums.push(line(p(n, 0)[0], GB - 0.08, p(n, 0)[0], GB + 0.08, C.cyan, 2));
    nums.push(line(GL - 0.08, p(0, n)[1], GL + 0.08, p(0, n)[1], C.pink, 2));
    nums.push(text(String(n), 18, C.cyan, p(n, 0)[0], GB - 0.3, 0.5, true));
    if (n > 0) nums.push(text(String(n), 18, C.pink, GL - 0.3, p(0, n)[1], 0.5, true));
  }
  const axes = group(...gridL, line(...p(0, 0), ...p(10.4, 0), C.cyan, 3), line(...p(0, 0), ...p(0, 10.4), C.pink, 3), ...nums);
  const xT = text('x = Flour A (kg)', 22, C.cyan, GL + 5 * U, GB - 0.72, 10 * U);
  const yT = text('y = Flour B (kg)', 22, C.pink, 0, 0, 10 * U);
  yT.rotate(Math.PI / 2);
  yT.moveTo(pos(GL - 0.78, GB + 5 * U));

  const diag = line(...p(0, 10), ...p(10, 0), BLUE, 3, 0.85);
  const diagTag = tag('x + y = 10', BLUE, ...p(4.8, 8.9));
  const greenSeg = z(line(...p(0, 10), ...p(6, 4), C.green, 7), 1);
  const P73 = p(7, 3), P64 = p(6, 4), P55 = p(5, 5), P33 = p(3, 3);
  const dot73 = z(glow(...P73, C.ink, 0.09), 3);
  const tag73 = tag('(7, 3)', C.ink, P73[0] - 0.85, P73[1] - 0.45);
  const no73 = z(cross(...P73, RED), 4);
  const dot64 = z(glow(...P64, C.green, 0.1), 3);
  const gold = z(glow(...P64, GOLD, 0.13), 4);
  const tag64 = tag('(6, 4)', GOLD, P64[0] + 0.95, P64[1] + 0.42);
  const grey = z(glow(...P55, GREY, 0.12), 4);
  const tag55 = tag('(5, 5)', GREY, P55[0] + 0.95, P55[1] + 0.42);
  const offDot = z(glow(...P33, GREY, 0.09), 3);
  const offTag = tag('≠ 10 kg', RED, P33[0], P33[1] - 0.45, 16);
  const ringAt = ([x, y]) => z(new M.Circle({ radius: 0.2, color: C.ink, strokeWidth: 3 }).moveTo(pos(x, y)), 5);
  const plusAt = (a, b, s = '+2 coins') => { const m = p(a - 0.5, b + 0.5); return tag(s, GOLD, m[0] - 0.75, m[1] - 0.6, 16); };

  // ---------- cost card ----------
  const costBox = box(P ? 4.2 : 4.4, 0.8, COSTC[0], COSTC[1], PANEL, { color: GOLD, strokeWidth: 2.5, opacity: 0.96, radius: 0.2 });
  const costEq = eq('C = 2x + 4y', P ? 32 : 34, GOLD, COSTC[0], COSTC[1], (P ? 4.2 : 4.4) - 0.5);
  const costG = group(costBox, costEq);

  // 0-1 the sack, many blends pass
  await until(S(0));
  await play(...appear(sackG), ...calc([['y ≥ 4', C.pink], 'many blends still pass']), ...say('AT LEAST 4 kg OF FLOUR B', ORANGE));
  await until(S(1));
  await play(...calc([['y = 5,  y = 6,  y = 10', C.pink], 'all pass the protein rule']), ...say('WHICH BLEND IS CHEAPEST?', GOLD));

  // 2-5 the graph and the 10 kg line
  await until(S(2));
  await play(...remove(sackG), ...clearCalc(), ...appear(axes), ...say('A GRAPH OF ALL BLENDS', C.violet));
  await until(S(3));
  await play(...appear(xT, yT), ...say('ACROSS: FLOUR A.  UP: FLOUR B', C.ink));
  await until(S(4));
  live.add(diag);
  await play(new M.Create(diag, { runTime: 1.2 }), ...appear(diagTag), ...say('FROM 10 UP TO 10 ACROSS', BLUE));
  await until(S(5));
  await play(new M.Indicate(diag, { color: BLUE, scaleFactor: 1.02 }), ...calc([['x + y = 10', BLUE]]), ...say('EVERY POINT HERE: 10 kg', BLUE));

  // 6-9 two blends on the line
  await until(S(6));
  await play(...appear(dot73, tag73), ...calc(['(7, 3): 7 kg A, 3 kg B', '7 + 3 = 10 kg']));
  await until(S(7));
  await play(...calc(['(7, 3): 1.6 kg protein', ['1.6 kg: not enough', RED]]));
  await until(S(8));
  await play(...appear(no73), ...say('NOT ENOUGH PROTEIN', RED));
  await until(S(9));
  await play(...remove(tag73), ...appear(dot64, tag64), ...calc(['(6, 4): 1.8 kg protein', ['1.8 kg: enough ✓', C.green]]),
    ...say('(6, 4) MEETS THE RULE', C.green));

  // 10-13 the green part
  await until(S(10));
  live.add(greenSeg);
  await play(new M.Create(greenSeg, { runTime: 1.2 }), ...say('GREEN: FROM (6, 4) UP TO (0, 10)', C.green));
  await until(S(11));
  await play(...calc([['10 kg ✓', C.green], ['enough protein ✓', C.green]]), ...say('GREEN: 10 kg AND ENOUGH PROTEIN', C.green));
  await until(S(12));
  await play(new M.Indicate(greenSeg, { color: C.green, scaleFactor: 1.02 }), ...say('ONLY POINTS ON THE GREEN LINE', C.green));
  await until(S(13));
  await play(...appear(offDot, offTag), ...calc(['(3, 3): 3 + 3 = 6 kg', ['not 10 kg', RED]]), ...say('OFF THE LINE: NOT 10 kg', RED));

  // 14-19 the cost and its name
  await until(S(14));
  await play(...remove(offDot, offTag), ...clearCalc(), ...say('NOW COMPARE THE PRICES', GOLD));
  await until(S(15));
  await play(...calc([['A: 2 coins per kg', BLUE], ['B: 4 coins per kg', ORANGE]]));
  await until(S(16));
  await play(...calc([['cost = 2 × x + 4 × y', GOLD]]));
  await until(S(17));
  await play(...clearCalc(), ...appear(costG), ...say('THE COST RULE', GOLD));
  await until(S(18));
  await play(new M.Indicate(costG, { color: GOLD, scaleFactor: 1.08 }), ...calc([['the objective function', GOLD]]), ...say('OBJECTIVE FUNCTION', GOLD));
  await until(S(19));
  await play(...calc([['objective = goal', C.ink], ['make C as small as possible', GOLD]]), ...say('GOAL: THE LOWEST COST', GOLD));

  // 20-24 one swap costs 2 coins more
  await until(S(20));
  const ring = ringAt(P64);
  await play(...clearCalc(), ...appear(ring), ...say('WALK UP THE GREEN LINE', C.green));
  await until(S(21));
  await play(new M.Transform(ring, ringAt(P55), { runTime: 1.0 }), ...calc([['−1 kg of A', BLUE], ['+1 kg of B', ORANGE]]),
    ...say('ONE SWAP: 1 kg OF A FOR 1 kg OF B', ORANGE));
  await until(S(22));
  await play(...calc([['save 2 coins on A', BLUE], ['pay 4 coins for B', ORANGE]]));
  await until(S(23));
  const plus1 = plusAt(6, 4);
  await play(...appear(plus1), ...calc([['4 − 2 = 2', GOLD], 'each swap: +2 coins']));
  await until(S(24));
  const plus2 = plusAt(5, 5);
  await play(new M.Transform(ring, ringAt(p(4, 6)), { runTime: 0.9 }), ...appear(plus2), ...say('MORE FLOUR B = HIGHER COST', RED));

  // 25-31 the gold point and its price
  await until(S(25));
  await play(...remove(ring, plus1, plus2), new M.Indicate(dot64, { color: GOLD, scaleFactor: 1.4 }),
    ...calc([['smallest y with enough protein', C.ink]]), ...say('USE THE SMALLEST AMOUNT OF B', GOLD));
  await until(S(26));
  await play(...calc([['y = 4 kg', C.pink], '10 − 4 = 6 kg of A']));
  await until(S(27));
  await play(...remove(dot64), ...appear(gold), new M.Flash(gold.submobjects[1], { color: GOLD }), ...say('THE GOLD POINT (6, 4)', GOLD));
  await until(S(28));
  await play(...calc([['6 × 2 = 12 coins', BLUE]]));
  await until(S(29));
  await play(...calc([['6 × 2 = 12 coins', BLUE], ['4 × 4 = 16 coins', ORANGE]]));
  await until(S(30));
  await play(...calc([['6 × 2 = 12 coins', BLUE], ['4 × 4 = 16 coins', ORANGE], ['12 + 16 = 28 coins', GOLD]]));
  await until(S(31));
  const t28 = tag('28 coins', GOLD, P64[0] + 1.15, P64[1]);
  await play(...remove(tag64), ...appear(t28), ...say('(6, 4) COSTS 28 COINS', GOLD));

  // 32-35 another good blend: (5, 5)
  await until(S(32));
  await play(...appear(grey, tag55), ...calc([['another good blend: (5, 5)', GREY]]), ...say('COMPARE WITH (5, 5)', GREY));
  await until(S(33));
  await play(...calc(['protein:', '5 × 0.1 + 5 × 0.3']));
  await until(S(34));
  await play(...calc(['5 × 0.1 + 5 × 0.3', '= 0.5 + 1.5 = 2 kg']));
  await until(S(35));
  await play(...calc(['2 ÷ 10 × 100 = 20%', ['20% ≥ 18%  ✓', C.green]]), ...say('(5, 5) HAS ENOUGH PROTEIN', C.green));

  // 36-40 your turn: the cost of (5, 5)
  await until(S(36));
  await play(new M.Indicate(costG, { color: GOLD, scaleFactor: 1.08 }), ...calc(['cost of (5, 5)?', ['C = 2x + 4y', GOLD]]),
    ...say('YOUR TURN: TAKE A PEN', GOLD));
  await until(S(37));
  const ycard = box(YW, YH, YC[0], YC[1], PANEL, { color: GOLD, strokeWidth: 2.5, opacity: 0.96, radius: 0.22 });
  const ypill = tag('YOUR TURN', GOLD, YC[0], YC[1] + (P ? 0.72 : 0.8), 22);
  const ytask = eq('2 × 5 + 4 × 5 = ?', P ? 34 : 40, C.ink, YC[0], YC[1] + 0.05, YW - 0.6);
  const rc = [YC[0], YC[1] - (P ? 0.62 : 0.68)], RR = P ? 0.26 : 0.3, ND = 12;
  const dots = [];
  for (let k = 0; k < ND; k++) {
    const a = Math.PI / 2 - (2 * Math.PI * k) / ND;
    dots.push(z(new M.Dot({ point: pos(rc[0] + RR * Math.cos(a), rc[1] + RR * Math.sin(a)), radius: 0.06, color: GOLD }), 6));
  }
  await play(...clearCalc(), ...unsay(), ...appear(ycard, ypill, ytask, ...dots));
  const dur = E(37) - S(37);
  for (let k = 0; k < ND; k++) {
    await until(S(37) + (dur * (k + 1)) / (ND + 1));
    await play(...remove(dots[k]));
  }
  await until(S(38));
  await play(...remove(ycard, ypill, ytask, ...dots), ...calc([['2 × 5 = 10 coins', BLUE]]), ...say('LET US CHECK TOGETHER', C.cyan));
  await until(S(39));
  await play(...calc([['2 × 5 = 10 coins', BLUE], ['4 × 5 = 20 coins', ORANGE]]));
  await until(S(40));
  const t30 = tag('30 coins', GREY, P55[0] + 1.0, P55[1] + 0.42);
  await play(...remove(tag55), ...appear(t30),
    ...calc([['2 × 5 = 10 coins', BLUE], ['4 × 5 = 20 coins', ORANGE], ['10 + 20 = 30 coins', GREY]]));

  // 41-43 compare
  await until(S(41));
  const diffTag = plusAt(6, 4);
  await play(...appear(diffTag), ...calc([['30 − 28 = 2 coins', C.ink]]), ...say('28 IS CHEAPER, BY 2 COINS', GOLD));
  await until(S(42));
  await play(new M.Indicate(diffTag, { color: GOLD, scaleFactor: 1.15 }), ...calc(['1 more kg of B', ['= 2 more coins', GOLD]]),
    ...say('1 MORE kg OF B = +2 COINS', ORANGE));
  await until(S(43));
  await play(new M.Indicate(greenSeg, { color: ORANGE, scaleFactor: 1.02 }), ...say('HIGHER ON THE GREEN LINE = MORE COST', RED));

  // 44-47 the answer and the recap
  await until(S(44));
  const [rx, ry] = CALC;
  const card = box(CW, P ? 1.3 : 1.5, rx, ry, PANEL, { color: GOLD, strokeWidth: 2.5, opacity: 0.96, radius: 0.22 });
  const ans = eq('6 kg A + 4 kg B = 28 coins', P ? 32 : 36, GOLD, rx, ry, CW - 0.5);
  const ansG = group(card, ans);
  await play(...clearCalc(), ...remove(diffTag, t30, grey), ...appear(ansG), new M.Flash(gold.submobjects[1], { color: GOLD }),
    ...say('THE CHEAPEST GOOD BLEND', GOLD));
  await until(S(45));
  await play(new M.Indicate(ansG, { color: GOLD, scaleFactor: 1.05 }), ...say('6 kg A, 4 kg B, 28 COINS', GOLD));
  await until(S(46));
  await play(new M.Indicate(gold, { color: GOLD, scaleFactor: 1.3 }), ...say('JUST ENOUGH OF THE EXPENSIVE FLOUR', ORANGE));
  await until(S(47));
  await play(...say('NEXT: CHECK THE ANSWER', C.violet));
  await finish();
}
