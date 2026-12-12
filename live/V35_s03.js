// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const cc = (k, d) => (C && C[k]) || d;
  const GOLD = cc('gold', '#f5c542'), BLUE = cc('blue', '#4da3ff'), GREEN = cc('green', '#4fd18b');
  const PURPLE = cc('purple', '#b48cff'), RED = cc('red', '#ff5a5a'), WHITE = cc('white', '#f2f2f2'), GREY = cc('grey', '#9aa3ad');

  const on = [];
  const add = (...a) => { a.forEach(o => { if (on.indexOf(o) < 0) on.push(o); }); };
  const rm = (...a) => { a.forEach(o => { const i = on.indexOf(o); if (i >= 0) on.splice(i, 1); }); };
  const fin = arr => arr.map(o => new M.FadeIn(o));
  const tx = (s, size, color, x, y) => { const t = new M.Text({ text: s, fontSize: size, color: color || WHITE }); t.moveTo([x, y, 0]); return t; };
  const rect = (w, h, color, x, y, fo = 0.12, sw = 3) => { const r = new M.Rectangle({ width: w, height: h, color: color, strokeWidth: sw }); r.setFill(color, fo); r.moveTo([x, y, 0]); return r; };
  const ln = (x1, y1, x2, y2, color, sw = 3) => new M.Line({ start: [x1, y1, 0], end: [x2, y2, 0], color: color, strokeWidth: sw });
  const mid = i => S(i) + 0.5 * (E(i) - S(i));

  // ---------- PRICE CARDS ----------
  const CW = P ? 6.6 : 3.9, CH = P ? 3.0 : 4.0;
  const cX = i => (P ? 0 : [-4.5, 0, 4.5][i]);
  const cY = i => (P ? [2.9, -0.4, -3.7][i] : -0.45);
  const off = P ? { t: 1.05, q1: 0.45, q2: 0.45, d: -0.25, r: -0.95 } : { t: 1.5, q1: 0.95, q2: 0.5, d: -0.35, r: -1.25 };
  const fz = P ? { t: 34, q: 26, d: 40, r: 28 } : { t: 38, q: 28, d: 44, r: 30 };
  function card(i, name, color, coins, days) {
    const x = cX(i), y = cY(i);
    const r = rect(CW, CH, color, x, y, 0.08, 4);
    const t = tx(name, fz.t, color, x, y + off.t);
    const q = P ? [tx(coins + '  ·  ' + days, fz.q, WHITE, x, y + off.q1)]
                : [tx(coins, fz.q, WHITE, x, y + off.q1), tx(days, fz.q, WHITE, x, y + off.q2)];
    return { r, t, q, all: [r, t, ...q] };
  }
  const div = (i, s) => tx(s, fz.d, WHITE, cX(i), cY(i) + off.d);
  const res = (i, s, color) => tx(s, fz.r, color, cX(i), cY(i) + off.r);

  const cW = card(0, 'Wiring', BLUE, '12 coins', '2 days saved');
  const cL = card(1, 'Layout', GOLD, '9 coins', '1 day saved');
  const cB = card(2, 'Benches', GREEN, '4 coins', '1 day saved');

  // 0: wiring offer
  await until(S(0));
  add(...cW.all);
  await play(...fin(cW.all));
  await play(new M.Indicate(cW.q[0]));

  // 1: layout saves only one day
  await until(S(1));
  add(...cL.all);
  await play(...fin(cL.all));
  await play(new M.Indicate(cL.q[cL.q.length - 1]));

  // 2: 12 and 9 buy different amounts of time
  await until(S(2));
  await play(new M.LaggedStart([new M.Indicate(cW.q[0]), new M.Indicate(cL.q[0])]));

  // 3: what does one day cost?
  await until(S(3));
  const qW = res(0, '? coins per day', GREY), qL = res(1, '? coins per day', GREY);
  add(qW, qL);
  await play(new M.FadeIn(qW), new M.FadeIn(qL));

  // 4: the formula
  await until(S(4));
  const formula = P
    ? [tx('Cost per day =', 28, GOLD, 0, 5.25), tx('extra cost ÷ days saved', 28, GOLD, 0, 4.75)]
    : [tx('Cost per day = extra cost ÷ days saved', 34, GOLD, 0, 2.3)];
  add(...formula);
  await play(...formula.map(o => new M.Write(o)));

  // 5: wiring 12 ÷ 2
  await until(S(5));
  await play(new M.Indicate(cW.q[0]));
  const dW = div(0, '12 ÷ 2');
  add(dW);
  await play(new M.Write(dW));

  // 6: = 6
  await until(S(6));
  await play(new M.Transform(dW, div(0, '12 ÷ 2 = 6')), new M.Transform(qW, res(0, '6 coins per day', BLUE)));
  await play(new M.Indicate(qW));

  // 7: your turn, layout
  await until(S(7));
  await play(new M.Indicate(cL.r), new M.Indicate(cL.q[0]));

  // 8: ⏸ YOUR TURN card in the free third slot + countdown ring
  await until(S(8));
  const yx = cX(2), yy = cY(2);
  const yCard = rect(CW, CH, GOLD, yx, yy, 0.1, 4);
  const yTitle = tx('YOUR TURN', P ? 34 : 38, GOLD, yx, yy + (P ? 1.05 : 1.5));
  const yTask = tx('9 ÷ 1 = ?', P ? 44 : 48, WHITE, P ? yx - 0.9 : yx, yy + (P ? 0.1 : 0.6));
  const ySub = tx('Layout: coins per day', P ? 22 : 24, GREY, P ? yx - 0.9 : yx, yy + (P ? -0.75 : 0.0));
  const rc = P ? [yx + 2.2, yy - 0.25] : [yx, yy - 1.05], rr = P ? 0.55 : 0.55;
  const dots = [];
  for (let k = 0; k < 7; k++) {
    const a = Math.PI / 2 - (2 * Math.PI * k) / 7;
    dots.push(new M.Dot({ point: [rc[0] + rr * Math.cos(a), rc[1] + rr * Math.sin(a), 0], radius: 0.09, color: GOLD }));
  }
  add(yCard, yTitle, yTask, ySub, ...dots);
  await play(...fin([yCard, yTitle, yTask, ySub, ...dots]));
  const t0 = S(8), t1 = E(8);
  for (let k = 0; k < 7; k++) {
    await until(t0 + ((k + 1) * (t1 - t0)) / 8);
    rm(dots[k]);
    await play(new M.FadeOut(dots[k]));
  }

  // 9: check: 9 ÷ 1 = 9
  await until(S(9));
  rm(yCard, yTitle, yTask, ySub);
  await play(new M.FadeOut(new M.VGroup(yCard, yTitle, yTask, ySub)));
  const dL = div(1, '9 ÷ 1 = 9');
  add(dL);
  await play(new M.Write(dL), new M.Transform(qL, res(1, '9 coins per day', GOLD)));

  // 10: benches 4 ÷ 1 = 4
  await until(S(10));
  add(...cB.all);
  await play(...fin(cB.all));
  const dB = div(2, '4 ÷ 1 = 4'), qB = res(2, '4 coins per day', GREEN);
  add(dB, qB);
  await play(new M.Write(dB), new M.FadeIn(qB));

  // 11: three price tags
  await until(S(11));
  await play(new M.LaggedStart([new M.Indicate(qW), new M.Indicate(qL), new M.Indicate(qB)]));

  // 12: many students say benches
  await until(S(12));
  const ask = tx('Crash benches first?', P ? 30 : 34, GREEN, 0, P ? 5.0 : 2.3);
  rm(...formula); add(ask);
  await play(new M.FadeOut(new M.VGroup(...formula)), new M.FadeIn(ask), new M.Indicate(qB));

  // 13: common mistake -> back to the project picture
  await until(S(13));
  const warn = rect(CW + 0.2, CH + 0.2, RED, cX(2), cY(2), 0, 5);
  add(warn);
  await play(new M.Create(warn), new M.Indicate(ask));
  await until(S(13) + 0.45 * (E(13) - S(13)));
  const old = on.splice(0, on.length);
  await play(new M.FadeOut(new M.VGroup(...old)));

  // ---------- PROJECT DIAGRAM (Gantt on a day ruler) ----------
  const u = P ? 0.95 : 1.5, x0 = P ? -3.325 : -5.25;
  const dx = d => x0 + d * u;
  const yT = P ? 1.6 : 0.95, yB = P ? -0.4 : -0.65, rh = P ? 1.6 : 1.2;
  const yS = (yT + yB) / 2, sh = (yT - yB) + rh;
  const yR = P ? -2.0 : -1.85;
  const o = P ? { n: 0.45, d: 0.0, g: -0.45 } : { n: 0.33, d: -0.05, g: -0.4 };
  const fb = P ? 0.78 : 1;
  const bx = (d0, d1) => (dx(d0) + dx(d1)) / 2;
  const jr = (d0, d1, yc, h, color) => rect((d1 - d0) * u - 0.08, h, color, bx(d0, d1), yc, 0.18, 3);
  const jt = (s, d0, d1, yc, k, color, size) => tx(s, size * fb, color, bx(d0, d1), yc + o[k]);

  const lR = jr(0, 2, yS, sh, GOLD), lN = jt('Layout', 0, 2, yS, 'n', GOLD, 26), lD = jt('2 days', 0, 2, yS, 'd', WHITE, 22), lG = jt('9 /day', 0, 2, yS, 'g', GOLD, 22);
  const wR = jr(2, 6, yT, rh, BLUE), wN = jt('Wiring', 2, 6, yT, 'n', BLUE, 26), wD = jt('4 days', 2, 6, yT, 'd', WHITE, 22), wG = jt('6 /day', 2, 6, yT, 'g', GOLD, 22);
  const bR = jr(2, 5, yB, rh, GREEN), bN = jt('Benches', 2, 5, yB, 'n', GREEN, 26), bD = jt('3 days', 2, 5, yB, 'd', WHITE, 22), bG = jt('4 /day', 2, 5, yB, 'g', GOLD, 22);
  const iR = jr(6, 7, yS, sh, PURPLE), iN = jt(P ? 'Insp.' : 'Inspect', 6, 7, yS, 'n', PURPLE, 22), iD = jt('1 day', 6, 7, yS, 'd', WHITE, 20), iG = jt('no crash', 6, 7, yS, 'g', GREY, P ? 20 : 20);

  const ruler = [ln(dx(0), yR, dx(7), yR, GREY, 3)];
  const nums = [];
  for (let d = 0; d <= 7; d++) {
    ruler.push(ln(dx(d), yR - 0.08, dx(d), yR + 0.08, GREY, 3));
    nums.push(tx(String(d), 22 * fb + 2, WHITE, dx(d), yR - 0.35));
  }
  const pole = ln(dx(7), yR, dx(7), yR + 0.55, GOLD, 4);
  const flag = rect(0.35, 0.22, GOLD, dx(7) + 0.18, yR + 0.43, 0.9, 2);

  const boxes = [lR, wR, bR, iR];
  const labels = [lN, lD, lG, wN, wD, wG, bN, bD, bG, iN, iD, iG];
  add(...boxes, ...ruler, ...nums, pole, flag, ...labels);
  await play(...boxes.map(b => new M.Create(b)), ...fin([...ruler, ...nums, pole, flag]));
  await play(...fin(labels));

  // 14: green bench path ends on day six
  await until(S(14));
  const sumG = tx('Bench path: 2 + 3 + 1 = 6', P ? 26 : 28, GREEN, P ? 0 : -3.4, P ? 3.6 : 2.35);
  const dotG = new M.Dot({ point: [dx(6), yR, 0], radius: 0.12, color: GREEN });
  add(sumG, dotG);
  await play(new M.FadeIn(sumG), new M.FadeIn(dotG), new M.Indicate(bR));

  // 15: crash benches -> bench path 5, wiring path still 7
  await until(S(15));
  await play(
    new M.Transform(bR, jr(2, 4, yB, rh, GREEN)),
    new M.Transform(bN, jt('Benches', 2, 4, yB, 'n', GREEN, 26)),
    new M.Transform(bD, jt('2 days', 2, 4, yB, 'd', WHITE, 22)),
    new M.Transform(bG, jt('4 /day', 2, 4, yB, 'g', GOLD, 22)),
    new M.Transform(sumG, tx('Bench path: 2 + 2 + 1 = 5', P ? 26 : 28, GREEN, P ? 0 : -3.4, P ? 3.6 : 2.35)),
    new M.Transform(dotG, new M.Dot({ point: [dx(5), yR, 0], radius: 0.12, color: GREEN }))
  );
  const sumB = tx('Wiring path: 2 + 4 + 1 = 7', P ? 26 : 28, BLUE, P ? 0 : 3.4, P ? 3.0 : 2.35);
  add(sumB);
  await play(new M.FadeIn(sumB), new M.Indicate(wR));

  // 16: still day seven, 4 coins wasted
  await until(S(16));
  await play(new M.Indicate(flag), new M.Indicate(nums[7]));
  const cx = bx(2, 4), cy = yB + o.g, hw = 0.5 * fb, hh = 0.2;
  const x1 = ln(cx - hw, cy - hh, cx + hw, cy + hh, RED, 5), x2 = ln(cx - hw, cy + hh, cx + hw, cy - hh, RED, 5);
  add(x1, x2);
  await play(new M.Create(x1), new M.Create(x2));

  // 17: the important rule (undo the useless crash first)
  await until(S(17));
  rm(sumG, sumB, dotG, x1, x2);
  await play(
    new M.FadeOut(new M.VGroup(sumG, sumB, dotG, x1, x2)),
    new M.Transform(bR, jr(2, 5, yB, rh, GREEN)),
    new M.Transform(bN, jt('Benches', 2, 5, yB, 'n', GREEN, 26)),
    new M.Transform(bD, jt('3 days', 2, 5, yB, 'd', WHITE, 22)),
    new M.Transform(bG, jt('4 /day', 2, 5, yB, 'g', GOLD, 22))
  );
  const ruleBox = P ? rect(7.6, 1.45, GOLD, 0, 4.3, 0.08, 3) : rect(12.8, 1.05, GOLD, 0, 2.35, 0.08, 3);
  const ruleT = P ? tx('RULE', 24, GOLD, 0, 4.72) : tx('RULE', 28, GOLD, -5.6, 2.35);
  add(ruleBox, ruleT);
  await play(new M.FadeIn(ruleBox), new M.FadeIn(ruleT));

  // 18: crash only critical jobs, cheapest day there
  await until(S(18));
  const r1 = P ? tx('Crash only jobs on the critical path.', 22, WHITE, 0, 4.28) : tx('Crash only jobs on the critical path.', 26, WHITE, 0.7, 2.56);
  const r2 = P ? tx('Buy the cheapest day there.', 22, WHITE, 0, 3.88) : tx('Buy the cheapest day there.', 26, WHITE, 0.7, 2.14);
  add(r1, r2);
  await play(new M.Write(r1), new M.Write(r2));
  const oL = rect(2 * u + 0.04, sh + 0.12, RED, bx(0, 2), yS, 0, 5);
  const oW = rect(4 * u + 0.04, rh + 0.12, RED, bx(2, 6), yT, 0, 5);
  const oI = rect(1 * u + 0.04, sh + 0.12, RED, bx(6, 7), yS, 0, 5);
  const dim = new M.Rectangle({ width: 3 * u - 0.04, height: rh + 0.04, color: '#000000', strokeWidth: 0 });
  dim.setFill('#000000', 0.55); dim.moveTo([bx(2, 5), yB, 0]);
  add(oL, oW, oI, dim);
  await play(new M.Create(oL), new M.Create(oW), new M.Create(oI), new M.FadeIn(dim));

  // 19: shorten only the longest road
  await until(S(19));
  await play(new M.LaggedStart([new M.Indicate(oL), new M.Indicate(oW), new M.Indicate(oI)]));

  // 20: layout 9, wiring 6, inspection no crash
  await until(S(20));
  await play(new M.LaggedStart([new M.Indicate(lG), new M.Indicate(wG), new M.Indicate(iG)]));

  // 21: six is less than nine -> wiring first
  await until(S(21));
  const ring = rect(1.5 * fb, 0.46, GOLD, bx(2, 6), yT + o.g, 0, 5);
  const cmp = P ? tx('6 < 9: wiring first', 26, GOLD, 0, 3.15) : tx('6 < 9: first!', 24, GOLD, 2.7, yT);
  add(ring, cmp);
  await play(new M.Create(ring), new M.FadeIn(cmp));
  await play(new M.Indicate(wG));

  // 22: recap
  await until(S(22));
  await play(new M.LaggedStart([new M.Indicate(r1), new M.Indicate(r2), new M.Indicate(ring)]));

  // 23: next, buy the first day
  await until(S(23));
  await play(new M.Indicate(wR));
  await until(Math.max(S(23), mid(23)));
  await play(new M.FadeOut(new M.VGroup(...on.splice(0, on.length))));
}
