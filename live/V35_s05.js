// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const GOLD = '#FFC83D', BLUE = '#4FA3FF', GREEN = '#5BD16A', PURPLE = '#B48CFF', RED = '#FF5A5A', WHITE = '#FFFFFF', GREY = '#9AA0A6', DIM = '#6B7280';
  const on = new Set();
  const txt = (s, fs, col, x, y) => { const t = new M.Text({ text: s, fontSize: fs, color: col }); t.moveTo([x, y, 0]); return t; };
  const rect = (w, h, col, x, y, op) => { const r = new M.Rectangle({ width: w, height: h, color: col }); if (op) r.setFill(col, op); r.moveTo([x, y, 0]); return r; };
  const fin = (...a) => a.map(o => { on.add(o); return new M.FadeIn(o); });
  const wr = (o) => { on.add(o); return new M.Write(o); };
  const fout = (...a) => a.map(o => { on.delete(o); return new M.FadeOut(o); });
  const ind = (...a) => a.map(o => new M.Indicate(o));

  // ---------- geometry ----------
  const G = P ? {
    L: { x: -2.9, y: 3.5, w: 1.7 }, W: { x: 0, y: 4.5, w: 2.2 }, B: { x: 0, y: 2.5, w: 2.2 }, I: { x: 2.9, y: 3.5, w: 1.5 }
  } : {
    L: { x: -4.8, y: 1.3, w: 2.2 }, W: { x: -0.9, y: 2.1, w: 2.6 }, B: { x: -0.9, y: 0.5, w: 2.6 }, I: { x: 2.6, y: 1.3, w: 2.0 }
  };
  const H = P ? 1.1 : 1.2, NF = P ? 20 : 24, TF = P ? 16 : 18, BS = 0.26, BP = 0.34;
  const blocksAt = (n, col, x, y) => { const out = []; for (let k = 0; k < n; k++) out.push(rect(BS, BS, col, x + (k - (n - 1) / 2) * BP, y, 0.65)); return out; };
  const job = (name, n, tag, tagCol, col, g) => {
    const box = rect(g.w, H, col, g.x, g.y, 0.12);
    const nm = txt(name, NF, col, g.x, g.y + H * 0.27);
    const bl = blocksAt(n, col, g.x, g.y - 0.03);
    const tg = txt(tag, TF, tagCol, g.x, g.y - H * 0.31);
    return { box, nm, bl, tg, all: [box, nm, ...bl, tg] };
  };
  const jL = job('Layout', 2, '9 / day', GOLD, GOLD, G.L);
  const jW = job('Wiring', 3, '6 / day', GOLD, BLUE, G.W);
  const jB = job('Benches', 3, '4 / day', GOLD, GREEN, G.B);
  const jI = job('Inspection', 1, 'no crash', GREY, PURPLE, G.I);

  const ar = (a, b) => new M.Arrow({ start: [a[0], a[1], 0], end: [b[0], b[1], 0], color: RED });
  const aLW = ar([G.L.x + G.L.w / 2, G.L.y + 0.25], [G.W.x - G.W.w / 2, G.W.y]);
  const aLB = ar([G.L.x + G.L.w / 2, G.L.y - 0.25], [G.B.x - G.B.w / 2, G.B.y]);
  const aWI = ar([G.W.x + G.W.w / 2, G.W.y], [G.I.x - G.I.w / 2, G.I.y + 0.25]);
  const aBI = ar([G.B.x + G.B.w / 2, G.B.y], [G.I.x - G.I.w / 2, G.I.y - 0.25]);

  // path sums
  const SF = P ? 26 : 30;
  const sWpos = P ? [0, 1.35] : [5.4, G.W.y], sBpos = P ? [0, 0.8] : [5.4, G.B.y];
  const pW = P ? 'Wiring: ' : '', pB = P ? 'Benches: ' : '';
  const sW = txt(pW + '2 + 3 + 1 = 6', SF, BLUE, sWpos[0], sWpos[1]);
  const sB = txt(pB + '2 + 3 + 1 = 6', SF, GREEN, sBpos[0], sBpos[1]);

  // day ruler
  const RX0 = P ? -3.5 : -5.6, RP = P ? 1.0 : 1.4, RY = P ? -0.15 : -0.6, NY = RY - 0.32;
  const dx = d => RX0 + d * RP;
  const rParts = [new M.Line({ start: [dx(0), RY, 0], end: [dx(7), RY, 0], color: GREY })];
  for (let d = 0; d <= 7; d++) {
    rParts.push(new M.Line({ start: [dx(d), RY - 0.08, 0], end: [dx(d), RY + 0.08, 0], color: GREY }));
    rParts.push(txt(String(d), 20, GREY, dx(d), NY));
  }
  if (!P) rParts.push(txt('day', 18, GREY, dx(0) - 0.55, NY));
  const ruler = new M.VGroup(...rParts);
  const flagAt = d => { const x = dx(d); const pole = new M.Line({ start: [x, RY, 0], end: [x, RY + 0.5, 0], color: WHITE }); const cloth = rect(0.38, 0.22, GOLD, x + 0.19, RY + 0.39, 0.9); return [pole, cloth]; };
  const [pole, cloth] = flagAt(6);
  const goal = new M.Circle({ radius: 0.22, color: GOLD }); goal.moveTo([dx(5), NY, 0]);

  // option cards
  const CW = P ? 3.7 : 4.4, CH = 1.6, CY = P ? -1.9 : -2.05, C1X = P ? -1.95 : -4.5, C2X = P ? 1.95 : 4.5;
  const CTF = P ? 22 : 24, CLF = P ? 20 : 22;
  const card1 = rect(CW, CH, WHITE, C1X, CY, 0.06), card2 = rect(CW, CH, WHITE, C2X, CY, 0.06);
  const t1 = txt('WAY 1', CTF, WHITE, C1X, CY + 0.5), t2 = txt('WAY 2', CTF, WHITE, C2X, CY + 0.5);
  const w1a = txt('Wiring + Benches', CLF, WHITE, C1X, CY);
  const w1b = txt('6 + 4 = 10 coins', CLF + 2, GOLD, C1X, CY - 0.5);
  const w2a = txt('One shared job', CLF, WHITE, C2X, CY);
  const w2b = txt('9 coins', CLF + 2, GOLD, C2X, CY - 0.5);

  // ---------- 0: the owner wants day five ----------
  await until(S(0));
  await play(...fin(...jL.all, ...jW.all, ...jB.all, ...jI.all, aLW, aLB, aWI, aBI));
  await play(...fin(ruler, sW, sB, pole, cloth), new M.Create(goal));
  on.add(goal);

  // ---------- 1: both paths critical ----------
  await until(S(1));
  await play(...ind(sW, sB, aLW, aLB, aWI, aBI));

  // ---------- 2: two ways ----------
  await until(S(2));
  await play(...fin(card1, t1, card2, t2));

  // ---------- 3: way one ----------
  await until(S(3));
  await play(...fin(w1a), ...ind(jW.box, jB.box));

  // ---------- 4: 6 + 4 = 10 ----------
  await until(S(4));
  await play(wr(w1b), ...ind(jW.tg, jB.tg));

  // ---------- 5: way two ----------
  await until(S(5));
  await play(...fin(w2a));

  // ---------- 6: layout belongs to both ----------
  await until(S(6));
  await play(new M.Indicate(jL.box), new M.Transform(w2a, txt('Layout (both paths)', CLF, GOLD, C2X, CY)));

  // ---------- 7: both lose one day ----------
  await until(S(7));
  await play(...ind(aLW, aLB));

  // ---------- 8: nine coins ----------
  await until(S(8));
  await play(wr(w2b), new M.Indicate(jL.tg));

  // ---------- 9: your turn task ----------
  await until(S(9));
  await play(...ind(w1b, w2b));

  // ---------- 10: YOUR TURN pause ----------
  const YY = P ? -4.0 : -2.05, YW = P ? 6.4 : 4.2, YH = P ? 2.0 : 1.6;
  const ycard = rect(YW, YH, GOLD, 0, YY, 0.08);
  const ytitle = txt('YOUR TURN', P ? 30 : 26, GOLD, P ? -0.6 : -0.4, YY + (P ? 0.62 : 0.5));
  const yl1 = txt('10 coins or 9 coins?', P ? 30 : 24, WHITE, 0, YY);
  const yl2 = txt('Cheaper? By how much?', P ? 24 : 20, GREY, 0, YY - (P ? 0.6 : 0.5));
  const RC = P ? [2.3, YY + 0.62] : [1.5, YY + 0.5], RR = P ? 0.3 : 0.2;
  const dots = [];
  for (let k = 0; k < 12; k++) {
    const a = Math.PI / 2 - k * 2 * Math.PI / 12;
    dots.push(new M.Dot({ point: [RC[0] + RR * Math.cos(a), RC[1] + RR * Math.sin(a), 0], radius: P ? 0.045 : 0.035, color: GOLD }));
  }
  await until(S(10));
  await play(...fin(ycard, ytitle, yl1, yl2, ...dots));
  {
    const t0 = S(10), dur = E(10) - S(10);
    for (let k = 0; k < 6; k++) {
      await until(t0 + dur * (k + 1) / 6 - 0.9);
      await play(...fout(dots[2 * k], dots[2 * k + 1]));
    }
  }

  // ---------- 11: reveal ----------
  await until(S(11));
  const rv1 = txt('9 < 10', P ? 40 : 36, GOLD, 0, YY + 0.25);
  const rv2 = txt('Way 2 is 1 coin cheaper', P ? 24 : 20, WHITE, 0, YY - 0.4);
  await play(...fout(ycard, ytitle, yl1, yl2), ...fin(rv1, rv2));
  const ring2 = rect(CW + 0.2, CH + 0.2, GOLD, C2X, CY, 0);
  on.add(ring2);
  await play(new M.Create(ring2));

  // ---------- 12: layout looked expensive ----------
  await until(S(12));
  await play(new M.Indicate(jL.tg));

  // ---------- 13: helps two paths ----------
  await until(S(13));
  await play(...ind(aLW, aLB, ring2));

  // ---------- 14: crash layout ----------
  await until(S(14));
  await play(...fout(card1, t1, w1a, w1b, card2, t2, w2a, w2b, ring2, rv1, rv2));
  {
    const nLw = P ? 1.1 : 1.2, nLx = G.L.x + G.L.w / 2 - nLw / 2;
    await play(
      new M.Transform(jL.box, rect(nLw, H, GOLD, nLx, G.L.y, 0.12)),
      new M.Transform(jL.bl[0], rect(BS, BS, GOLD, nLx, G.L.y - 0.03, 0.65)),
      ...fout(jL.bl[1]),
      new M.Transform(jL.nm, txt('Layout', NF, GOLD, nLx, G.L.y + H * 0.27)),
      new M.Transform(jL.tg, txt('no more', TF, GREY, nLx, G.L.y - H * 0.31))
    );
  }

  // ---------- 15: wiring path = 5 ----------
  await until(S(15));
  await play(new M.Transform(sW, txt(pW + '1 + 3 + 1 = 5', SF, BLUE, sWpos[0], sWpos[1])));

  // ---------- 16: bench path = 5 ----------
  await until(S(16));
  await play(new M.Transform(sB, txt(pB + '1 + 3 + 1 = 5', SF, GREEN, sBpos[0], sBpos[1])));

  // ---------- 17: lab opens on day five ----------
  await until(S(17));
  {
    const [np, nc] = flagAt(5);
    await play(new M.Transform(pole, np), new M.Transform(cloth, nc));
    await play(new M.Indicate(goal));
  }

  // ---------- 18: total extra cost ----------
  await until(S(18));
  const KY = P ? -1.9 : -1.75;
  const costBox = rect(7.2, 0.85, GOLD, 0, KY, 0.08);
  const costT = txt('Extra cost: 6 + 9 = 15 coins', P ? 26 : 30, GOLD, 0, KY);
  await play(...fin(costBox), wr(costT));

  // ---------- 19: read in real words ----------
  await until(S(19));
  await play(new M.Indicate(costT));

  // ---------- 20: the answer ----------
  await until(S(20));
  const ans = txt('Day 7 → Day 5: two days earlier', P ? 24 : 26, WHITE, 0, P ? -2.9 : -2.6);
  await play(...fin(ans));

  // ---------- 21: price of each day ----------
  const SB = P ? -4.6 : -2.6, XS = P ? [-1.8, 0, 1.8] : [-1.4, 0, 1.4], BW = P ? 1.0 : 0.9, K = P ? 0.18 : 0.12;
  const bar = (i, v, col, op) => rect(BW, v * K, col, XS[i], SB + v * K / 2, op);
  const bar1 = bar(0, 6, BLUE, 0.6), bar2 = bar(1, 9, GOLD, 0.6), bar3 = bar(2, 10, DIM, 0.3);
  const lab = (i, s, v, col) => txt(s, 22, col, XS[i], SB + v * K + 0.22);
  const lab1 = lab(0, '6', 6, BLUE), lab2 = lab(1, '9', 9, GOLD), lab3 = lab(2, '10?', 10, GREY);
  const cap = (i, s) => txt(s, 18, GREY, XS[i], SB - (P ? 0.25 : 0.22));
  const cap1 = cap(0, '1st day'), cap2 = cap(1, '2nd day'), cap3 = cap(2, 'day 4?');
  const sTitle = txt('Price of each day', 24, WHITE, P ? 0 : -4.6, P ? -1.55 : -1.7);
  await until(S(21));
  await play(...fout(costBox, costT, ans));
  await play(new M.LaggedStart(fin(sTitle, bar1, lab1, cap1, bar2, lab2, cap2)));

  // ---------- 22: each day costs more ----------
  await until(S(22));
  const top1 = SB + 6 * K, top2 = SB + 9 * K;
  const rise = new M.Arrow({ start: [XS[0] + BW / 2 + 0.05, top1 + 0.1, 0], end: [XS[1] - BW / 2 - 0.05, top2 + 0.1, 0], color: RED });
  const note = txt('Each new day costs more', P ? 20 : 22, RED, P ? 0 : 4.6, P ? -2.05 : -1.9);
  await play(...fin(rise, note));

  // ---------- 23: day four? ----------
  await until(S(23));
  await play(new M.Indicate(jL.box), new M.Indicate(jL.tg));
  await play(...ind(jW.box, jB.box));

  // ---------- 24: ten more coins ----------
  await until(S(24));
  await play(...fin(bar3, lab3, cap3));

  // ---------- 25: recap ----------
  await until(S(25));
  await play(...fout(sTitle, bar1, lab1, cap1, bar2, lab2, cap2, bar3, lab3, cap3, rise, note));
  let recap;
  if (P) {
    recap = [rect(7.4, 1.6, GOLD, 0, -2.9, 0.08),
      txt('Several critical paths:', 24, GOLD, 0, -2.6),
      txt('cut all of them, the cheapest way', 24, WHITE, 0, -3.2)];
  } else {
    recap = [rect(11, 1.2, GOLD, 0, -2.0, 0.08),
      txt('Several critical paths: cut all of them, the cheapest way', 26, GOLD, 0, -2.0)];
  }
  await play(...fin(...recap));
  await play(...ind(aLW, aLB, aWI, aBI, sW, sB));
  await until(E(25) - 1.2);
  await play(...fout(...Array.from(on)));
}
