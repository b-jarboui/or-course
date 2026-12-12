// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 36;

  // ---------- layout ----------
  const MSG = P ? [0, -4.4, 0] : [0, -2.62, 0], MSGW = P ? FW - 0.6 : 6.6;
  const CALC = P ? [0, -2.65] : [3.45, 0.25], CW = P ? FW - 0.8 : 5.2, CS = P ? 36 : 40, LH = P ? 0.62 : 0.7;
  const cell = P ? 0.34 : 0.3, BX = P ? 0.75 : -2.3, BY = P ? 1.0 : 0.0, GAP = 0.32;
  const half = 5 * cell;
  const labX = BX - half - (P ? 1.2 : 1.25), labW = P ? 1.9 : 2.0;

  // ---------- helpers ----------
  const pos = (x, y) => [x, y, 0];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const BLUE = '#60a5fa', ORANGE = '#fb923c', GOLD = '#fcd34d', PANEL = '#111a30', EDGE = '#415173';
  const A_P = '#2563eb', A_O = '#bfdbfe', B_P = '#ea580c', B_O = '#fed7aa';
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
  function rect(w, h, x, y, fill, opacity = 1) {
    const r = new M.Rectangle({ width: w, height: h, color: fill, strokeWidth: 0 });
    r.setFill(fill, opacity);
    return r.moveTo(pos(x, y));
  }
  function line(x1, y1, x2, y2, color, sw = 2, op = 1) {
    const l = new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth: sw });
    if (op < 1) l.setStrokeOpacity(op);
    return l;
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
    const p = fit(pill(s, color, P ? 21 : 20), MSGW).moveTo(MSG);
    const a = appear(p);
    if (note) a.push(...remove(note));
    note = p;
    return a;
  }
  let calcNow = null;
  function calc(lines, color = C.ink, at = CALC, w = CW) {
    const rows = lines.map(l => Array.isArray(l) ? l : [l, color]);
    const items = rows.map(([s, c], i) => eq(s, CS, c, at[0], at[1] + ((rows.length - 1) / 2 - i) * LH, w));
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

  // ---------- a 3 kg block = 100 equal small parts ----------
  function flour(cx, cy, c, dark, pale, rowsP, gap) {
    const prot = [], other = [];
    for (let r = 0; r < 10; r++) for (let k = 0; k < 10; k++) {
      const isP = r < rowsP;
      const sq = rect(c * 0.84, c * 0.84, cx + (k - 4.5) * c, cy + (4.5 - r) * c + (isP ? gap : 0), isP ? dark : pale, isP ? 1 : 0.5);
      (isP ? prot : other).push(sq);
    }
    return { prot: group(...prot), other: group(...other) };
  }
  function splitLabels(cx, cy, c, rowsP, gap, pBig, oBig, pColor, oColor, lx, lw) {
    const yP = cy + (4.5 - (rowsP - 1) / 2) * c + gap;
    const yO = cy + (4.5 - (rowsP + 9) / 2) * c;
    return [
      group(text(pBig, 30, pColor, lx, yP + 0.17, lw, true), text('protein', 18, C.ink, lx, yP - 0.25, lw)),
      group(text(oBig, 30, oColor, lx, yO + 0.17, lw, true), text('other material', 18, C.ink, lx, yO - 0.25, lw))
    ];
  }

  const plate = line(BX - half - 0.2, BY - half - 0.1, BX + half + 0.2, BY - half - 0.1, EDGE, 4);
  const body = box(2 * half + 0.4, 0.5, BX, BY - half - 0.45, PANEL, { color: EDGE, strokeWidth: 2, radius: 0.1 });
  const disp = s => text(s, 22, C.green, BX, BY - half - 0.45, 2 * half + 0.1, true);
  let display = disp('0 kg');

  // 0 the trap: flour weight is not protein weight
  await until(S(0));
  await play(...appear(plate, body, display), ...say('FLOUR WEIGHT vs PROTEIN WEIGHT', C.violet));

  // 1 why it matters
  await until(S(1));
  await play(...say('THE RULE IS ABOUT PROTEIN, NOT FLOUR', GOLD));

  // 2 Flour A on the scale
  await until(S(2));
  const A = flour(BX, BY, cell, A_P, A_O, 1, 0);
  let d = disp('Flour A: 3 kg');
  await play(...appear(A.other, A.prot), ...remove(display), ...appear(d), ...say('3 kg OF FLOUR A', BLUE));
  display = d;

  // 3 dark = protein, pale = rest
  await until(S(3));
  await play(new M.Indicate(A.prot, { color: BLUE, scaleFactor: 1.04 }),
    ...calc([['dark blue = protein', BLUE], ['pale blue = other', A_O]]));

  // 4 ten percent
  await until(S(4));
  await play(...calc([['Flour A: 10% protein', BLUE]]), ...say('WHAT DOES 10% MEAN?', BLUE));

  // 5 ten of every hundred
  await until(S(5));
  await play(...calc(['10 of every 100 parts', 'are protein'], BLUE));

  // 6 the block: 100 squares, 10 dark
  await until(S(6));
  await play(new M.Indicate(A.prot, { color: BLUE, scaleFactor: 1.06 }), ...say('100 SQUARES · 10 DARK BLUE', BLUE));

  // 7 10 ÷ 100
  await until(S(7));
  await play(...calc(['10 ÷ 100 = 0.1']));

  // 8 3 × 0.1 = ?
  await until(S(8));
  await play(...calc(['10 ÷ 100 = 0.1', '3 × 0.1 = ?']));

  // 9 result
  await until(S(9));
  await play(...calc(['3 × 0.1 = 0.3 kg', ['of protein', BLUE]]));

  // 10 split: other material
  await until(S(10));
  const A2 = flour(BX, BY, cell, A_P, A_O, 1, GAP);
  const labA = splitLabels(BX, BY, cell, 1, GAP, '0.3 kg', '2.7 kg', BLUE, A_O, labX, labW);
  await play(new M.Transform(A.prot, A2.prot), ...appear(...labA), ...calc(['3 − 0.3 = 2.7 kg', ['other material', A_O]]));

  // 11 check total
  await until(S(11));
  await play(...calc([['0.3 + 2.7 = 3 kg ✓', C.green]]));

  // 12 only 0.3 kg
  await until(S(12));
  await play(new M.Indicate(labA[0], { color: BLUE, scaleFactor: 1.1 }), ...say('3 kg OF A → ONLY 0.3 kg PROTEIN', BLUE));

  // 13 part, not extra
  await until(S(13));
  await play(new M.Indicate(display, { color: C.green, scaleFactor: 1.1 }), ...say('PROTEIN IS PART OF THE 3 kg', C.green));

  // 14 Flour B on the same scale
  await until(S(14));
  await play(...remove(A.prot, A.other, ...labA, display), ...clearCalc());
  const B = flour(BX, BY, cell, B_P, B_O, 3, 0);
  display = disp('Flour B: 3 kg');
  await play(...appear(B.other, B.prot, display), ...say('SAME SCALE, NOW FLOUR B', ORANGE));

  // 15 30 ÷ 100
  await until(S(15));
  await play(new M.Indicate(B.prot, { color: ORANGE, scaleFactor: 1.04 }),
    ...calc([['Flour B: 30% protein', ORANGE], '30 ÷ 100 = 0.3']));

  // 16 3 × 0.3
  await until(S(16));
  await play(...calc(['3 × 0.3 = 0.9 kg', ['of protein', ORANGE]]));

  // 17 split
  await until(S(17));
  const B2 = flour(BX, BY, cell, B_P, B_O, 3, GAP);
  const labB = splitLabels(BX, BY, cell, 3, GAP, '0.9 kg', '2.1 kg', ORANGE, B_O, labX, labW);
  await play(new M.Transform(B.prot, B2.prot), ...appear(...labB), ...calc(['3 − 0.9 = 2.1 kg', ['other material', B_O]]));

  // 18 check total
  await until(S(18));
  await play(...calc([['0.9 + 2.1 = 3 kg ✓', C.green]]));

  // 19 side by side
  await until(S(19));
  await play(...remove(B.prot, B.other, ...labB, display, plate, body), ...clearCalc());
  const c2 = P ? 0.3 : 0.24, cmpX = P ? 1.9 : 2.6, cmpY = P ? 1.2 : 0.45, g2 = 0.25;
  const yL = cmpY - 5 * c2 - 0.4, lw = P ? 3.5 : 4.2;
  const cA = flour(-cmpX, cmpY, c2, A_P, A_O, 1, g2), cB = flour(cmpX, cmpY, c2, B_P, B_O, 3, g2);
  const capA = group(text('A: 0.3 kg protein', 26, BLUE, -cmpX, yL, lw, true), text('in 3 kg of flour', 18, C.muted, -cmpX, yL - 0.4, lw));
  const capB = group(text('B: 0.9 kg protein', 26, ORANGE, cmpX, yL, lw, true), text('in 3 kg of flour', 18, C.muted, cmpX, yL - 0.4, lw));
  await play(...appear(cA.other, cA.prot, cB.other, cB.prot, capA, capB), ...say('BOTH BLOCKS WEIGH 3 kg', C.green));

  // 20 0.9 vs 0.3
  await until(S(20));
  await play(new M.Indicate(cB.prot, { color: ORANGE, scaleFactor: 1.06 }),
    new M.Indicate(cA.prot, { color: BLUE, scaleFactor: 1.06 }), ...say('0.9 kg vs 0.3 kg OF PROTEIN', ORANGE));

  // 21 three times
  await until(S(21));
  const yArr = cmpY + 4 * c2 + g2, ax = P ? 0.3 : 1.1;
  const arr = [
    line(-ax, yArr, ax, yArr, GOLD, 3),
    line(ax, yArr, ax - 0.15, yArr + 0.12, GOLD, 3),
    line(ax, yArr, ax - 0.15, yArr - 0.12, GOLD, 3),
    text('× 3', P ? 24 : 28, GOLD, 0, yArr + 0.4, P ? 0.75 : 2, true)
  ];
  await play(...appear(...arr), ...say('0.9 = 3 × 0.3 → 3 TIMES AS MUCH', ORANGE));

  // 22 why we mix
  await until(S(22));
  const prA = fit(pill('2 coins/kg', BLUE, 19), lw).moveTo(pos(-cmpX, yL - 0.85));
  const prB = fit(pill('4 coins/kg', ORANGE, 19), lw).moveTo(pos(cmpX, yL - 0.85));
  await play(...appear(prA, prB), ...say('B GIVES PROTEIN · A IS CHEAPER', GOLD));

  // 23 a good blend
  await until(S(23));
  await play(new M.Indicate(cB.prot, { color: ORANGE, scaleFactor: 1.04 }), ...say('JUST ENOUGH B, THE REST WITH A', C.green));

  // 24 your turn: set the task
  await until(S(24));
  // the same 100 parts now stand for 5 kg of Flour B (30 dark parts = 30%)
  const b5Head = text('Flour B: 5 kg', 26, ORANGE, cmpX, yL, lw, true);
  let b5Sub = text('protein = ? kg', 20, C.ink, cmpX, yL - 0.42, lw, true);
  await play(...remove(cA.other, cA.prot, capA, prA, capB, prB, ...arr), ...appear(b5Head, b5Sub),
    ...say('YOUR TURN: 5 kg OF FLOUR B', GOLD));

  // 25 ⏸ YOUR TURN card + countdown ring
  await until(S(25));
  const cx = P ? 0 : -2.6, cy = P ? -2.85 : 0.45, cw = P ? FW - 0.8 : 4.6, ch = P ? 2.1 : 3.6;
  const tx = P ? -1.0 : cx, tw = P ? 4.4 : cw - 0.4;
  const card = box(cw, ch, cx, cy, PANEL, { color: GOLD, strokeWidth: 2, radius: 0.16 });
  const cT = text('YOUR TURN', P ? 26 : 30, GOLD, tx, cy + (P ? 0.62 : 1.35), tw, true);
  const c1 = eq('5 kg of Flour B', P ? 26 : 30, ORANGE, tx, cy + (P ? 0.0 : 0.65), tw);
  const cQ = eq('protein = 5 × 0.3 = ?', P ? 28 : 32, C.ink, tx, cy - (P ? 0.62 : 0.05), tw);
  const rx = P ? 2.55 : cx, ry = P ? cy : cy - 1.0, rr = P ? 0.6 : 0.45, ND = 10;
  const dots = [];
  for (let k = 0; k < ND; k++) {
    const a = Math.PI / 2 - (2 * Math.PI * k) / ND;
    dots.push(box(0.16, 0.16, rx + rr * Math.cos(a), ry + rr * Math.sin(a), GOLD, { radius: 0.08 }));
  }
  await play(...appear(card, cT, c1, cQ, ...dots));
  for (let k = 0; k < ND; k++) {
    await until(S(25) + (E(25) - S(25)) * (k + 1) / (ND + 1));
    if (live.delete(dots[k])) await play(new M.FadeOut(dots[k], { runTime: 0.3 }));
  }

  // 26 check together: 30% → 0.3
  await until(S(26));
  const AT = [cx, cy], AW = P ? FW - 0.8 : 4.4;
  await play(...remove(card, cT, c1, cQ, ...dots), ...calc(['30 ÷ 100 = 0.3'], C.ink, AT, AW),
    ...say('LET US CHECK TOGETHER', C.green));

  // 27 5 × 0.3 = 1.5
  await until(S(27));
  await play(...calc(['30 ÷ 100 = 0.3', '5 × 0.3 = 1.5'], C.ink, AT, AW));

  // 28 1.5 kg of protein
  await until(S(28));
  const b5Ans = text('protein = 1.5 kg', 20, C.green, cmpX, yL - 0.42, lw, true);
  await play(...calc(['30 ÷ 100 = 0.3', '5 × 0.3 = 1.5', ['1.5 kg of protein ✓', C.green]], C.ink, AT, AW),
    ...remove(b5Sub), ...appear(b5Ans), ...say('5 kg OF B → 1.5 kg PROTEIN', ORANGE));
  b5Sub = b5Ans;

  // 29 letters
  await until(S(29));
  await play(...remove(cB.other, cB.prot, b5Head, b5Sub), ...clearCalc(), ...say('NOW THE SAME IDEA WITH LETTERS', C.violet));

  // 30 formula A
  await until(S(30));
  const fs = P ? 30 : 42, fw = P ? FW - 0.8 : 9.5;
  const fy = P ? [1.6, 0.4, -1.0] : [1.0, -0.15, -1.45];
  const fA = eq('Protein from A = 0.1x kg', fs, BLUE, 0, fy[0], fw);
  await play(...appear(fA), ...say('x kg OF FLOUR A', C.cyan));

  // 31 formula B
  await until(S(31));
  const fB = eq('Protein from B = 0.3y kg', fs, ORANGE, 0, fy[1], fw);
  await play(...appear(fB), ...say('y kg OF FLOUR B', C.pink));

  // 32 point at both
  await until(S(32));
  await play(new M.Indicate(fA, { color: BLUE, scaleFactor: 1.05 }), new M.Indicate(fB, { color: ORANGE, scaleFactor: 1.05 }),
    ...say('ONE BLUE, ONE ORANGE', GOLD));

  // 33 total
  await until(S(33));
  const sep = line(P ? -3.4 : -4.2, (fy[1] + fy[2]) / 2, P ? 3.4 : 4.2, (fy[1] + fy[2]) / 2, EDGE, 2);
  const fT = eq('Total protein = 0.1x + 0.3y', fs, C.green, 0, fy[2], fw);
  await play(...appear(sep, fT), ...say('ADD THE TWO PROTEIN WEIGHTS', C.green));

  // 34 recap rule
  await until(S(34));
  await play(...remove(fA, fB, sep, fT));
  const rs = P ? 28 : 38, rw = P ? FW - 1.0 : 11;
  const ry1 = P ? 1.0 : 0.6, ry2 = P ? -0.2 : -0.5;
  const rPanel = box(P ? FW - 0.6 : 12, P ? 3.0 : 2.9, 0, (ry1 + ry2) / 2, PANEL, { color: EDGE, strokeWidth: 2, radius: 0.16 });
  const r1 = eq('protein weight = flour weight × share', rs, C.ink, 0, ry1, rw);
  await play(...appear(rPanel, r1), ...say('REMEMBER THE RULE', GOLD));

  // 35 in other words
  await until(S(35));
  const r2 = eq('share = percent ÷ 100', rs, GOLD, 0, ry2, rw);
  await play(...appear(r2), ...say('KILOGRAMS × (PERCENT ÷ 100)', GOLD));

  // 36 next
  await until(S(36));
  await play(new M.Indicate(r1, { color: C.green, scaleFactor: 1.04 }), ...say('NEXT: THE CUSTOMER\'S PROTEIN RULE', GOLD));
  await finish();
}
