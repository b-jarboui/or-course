// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const GOLD = '#f5c542', BLUE = '#4aa3ff', GREEN = '#4cd07d', PURPLE = '#b07cff';
  const RED = '#ff5a5a', TEAL = '#3fd0c9', ORANGE = '#ff9f43', WHITE = '#f2f2f2', GREY = '#8a93a6', DARK = '#1b2230';

  const pt = (x, y) => [x, y, 0];
  const at = (lx, ly, px, py) => (P ? pt(px, py) : pt(lx, ly));
  const txt = (s, size, color, p) => {
    const t = new M.Text({ text: s, fontSize: size, color: color || WHITE });
    if (p) t.moveTo(p);
    return t;
  };
  const box = (w, h, color, p, fill, op) => {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.15, color: color, strokeWidth: 3 });
    r.setFill(fill || DARK, op === undefined ? 0.9 : op);
    r.moveTo(p);
    return r;
  };
  const line = (a, b, color, w) => new M.Line({ start: a, end: b, color: color, strokeWidth: w || 4 });
  const arrow = (a, b, color, tip) => new M.Arrow({ start: a, end: b, color: color, buff: 0, tipLength: tip || 0.25 });
  const dot = (p, color, r) => new M.Dot({ point: p, radius: r || 0.09, color: color });

  // ---------- the lab diagram (centre) ----------
  const gx = 0, gy = 0, bw = 1.5, bh = 0.8;
  const jobs = [
    ['Layout', '2 days', GOLD, gx - 2.1, gy],
    ['Wiring', '4 days', BLUE, gx, gy + 0.85],
    ['Benches', '3 days', GREEN, gx, gy - 0.85],
    ['Inspection', '1 day', PURPLE, gx + 2.1, gy],
  ];
  const boxes = [];
  const parts = [];
  for (const [n, d, c, x, y] of jobs) {
    const b = box(bw, bh, c, pt(x, y), c, 0.18);
    const t1 = txt(n, 20, WHITE, pt(x, y + 0.15));
    const t2 = txt(d, 18, c, pt(x, y - 0.18));
    boxes.push(b);
    parts.push(b, t1, t2);
  }
  const Lr = pt(gx - 1.35, gy), Wl = pt(gx - 0.75, gy + 0.85), Wr = pt(gx + 0.75, gy + 0.85);
  const Bl = pt(gx - 0.75, gy - 0.85), Br = pt(gx + 0.75, gy - 0.85), Il = pt(gx + 1.35, gy);
  const c1 = line(Lr, Wl, GREY, 3), c2 = line(Wr, Il, GREY, 3), c3 = line(Lr, Bl, GREY, 3), c4 = line(Br, Il, GREY, 3);
  const diag = new M.VGroup(c1, c2, c3, c4, ...parts);

  const rw1 = line(Lr, Wl, RED, 8), rw2 = line(Wr, Il, RED, 8);
  const redOutW = box(bw + 0.16, bh + 0.16, RED, pt(gx, gy + 0.85), RED, 0);
  const rb1 = line(Lr, Bl, RED, 8), rb2 = line(Br, Il, RED, 8);
  const redOutB = box(bw + 0.16, bh + 0.16, RED, pt(gx, gy - 0.85), RED, 0);

  const tagBox = box(0.9, 0.4, GOLD, pt(gx + 1.3, gy + 1.05), GOLD, 0.25);
  const tagTxt = txt('6 /day', 18, GOLD, pt(gx + 1.3, gy + 1.05));
  const tag = new M.VGroup(tagBox, tagTxt);

  // ---------- four rule cards around the diagram ----------
  const cx = P ? 2.1 : 5.2, cy = P ? 4.2 : 1.7, cw = P ? 3.3 : 3.4, ch = P ? 2.0 : 1.9;
  const cpos = [pt(-cx, cy), pt(cx, cy), pt(cx, -cy), pt(-cx, -cy)];
  const card = (i, title, sub, col, icon) => {
    const x = cpos[i][0], y = cpos[i][1];
    const b = box(cw, ch, col, pt(x, y), DARK, 0.92);
    const t1 = txt(title, 26, col, pt(x, y - 0.25));
    const t2 = txt(sub, 20, WHITE, pt(x, y - 0.62));
    return new M.VGroup(b, ...icon(x, y + 0.45), t1, t2);
  };
  const icon1 = (x, y) => [line(pt(x - 0.8, y), pt(x + 0.8, y), RED, 8), dot(pt(x - 0.8, y), RED, 0.11), dot(pt(x, y), RED, 0.11), dot(pt(x + 0.8, y), RED, 0.11)];
  const icon2 = (x, y) => [box(1.2, 0.45, GOLD, pt(x, y), GOLD, 0.2), txt('6 coins', 18, GOLD, pt(x, y))];
  const icon3 = (x, y) => {
    const sq = new M.Rectangle({ width: 0.45, height: 0.45, color: BLUE });
    sq.setFill(BLUE, 0.5);
    sq.moveTo(pt(x - 0.35, y));
    const coin = new M.Circle({ radius: 0.22, color: GOLD });
    coin.setFill(GOLD, 0.85);
    coin.moveTo(pt(x + 0.35, y));
    return [sq, coin];
  };
  const icon4 = (x, y) => {
    const ring = new M.Circle({ radius: 0.25, color: TEAL });
    ring.setFill(TEAL, 0);
    ring.moveTo(pt(x, y));
    return [ring, arrow(pt(x + 0.25, y + 0.08), pt(x + 0.25, y - 0.14), TEAL, 0.14)];
  };
  const card1 = card(0, '1. Critical path', 'the longest road', RED, icon1);
  const card2 = card(1, '2. Cheapest day', 'on that path only', GOLD, icon2);
  const card3 = card(2, '3. Buy ONE day', 'not two at once', BLUE, icon3);
  const card4 = card(3, '4. Recalculate', 'every path again', TEAL, icon4);

  const sx = P ? 3.5 : cx;
  const a12 = arrow(pt(-cx + cw / 2, cy), pt(cx - cw / 2, cy), GREY);
  const a23 = arrow(pt(sx, cy - ch / 2), pt(sx, -cy + ch / 2), GREY);
  const a34 = arrow(pt(cx - cw / 2, -cy), pt(-cx + cw / 2, -cy), GREY);
  const a41 = arrow(pt(-sx, -cy + ch / 2), pt(-sx, cy - ch / 2), GREY);

  const rep = new M.VGroup(
    txt('Repeat while the earlier date', 24, TEAL, pt(0, -2.1)),
    txt('is worth the price', 24, TEAL, pt(0, -2.45))
  );
  const rule = new M.VGroup(
    txt('Shorten only the longest road,', 26, GOLD, pt(0, -2.1)),
    txt('and buy its cheapest day.', 26, GOLD, pt(0, -2.48))
  );

  // ---------- beat 0: the lab diagram ----------
  await until(S(0));
  await play(new M.FadeIn(diag));

  // ---------- beat 1: find the critical path ----------
  await until(S(1));
  await play(new M.FadeIn(card1), new M.Create(rw1), new M.Create(rw2), new M.Create(redOutW));

  // ---------- beat 2: cheapest day on it ----------
  await until(S(2));
  await play(new M.FadeIn(card2), new M.FadeIn(tag));
  await play(new M.Indicate(tagBox));

  // ---------- beat 3: buy one day, recalculate ----------
  await until(S(3));
  await play(new M.FadeIn(card3));
  await play(new M.FadeIn(card4));

  // ---------- beat 4: several critical paths ----------
  await until(S(4));
  await play(new M.Create(rb1), new M.Create(rb2), new M.Create(redOutB));
  await play(new M.Indicate(boxes[0]));

  // ---------- beat 5: repeat ----------
  await until(S(5));
  await play(new M.LaggedStart([new M.Create(a12), new M.Create(a23), new M.Create(a34), new M.Create(a41)], { lagRatio: 0.3 }));
  await play(new M.FadeIn(rep));

  // ---------- beat 6: say it once more ----------
  await until(S(6));
  await play(new M.Indicate(card1), new M.Indicate(card2));

  // ---------- beat 7: the key rule in simple words ----------
  await until(S(7));
  await play(new M.FadeOut(rep), new M.FadeIn(rule));
  await play(new M.Indicate(rw1), new M.Indicate(rw2), new M.Indicate(tagBox));

  // ---------- beat 8: recap the lab, day 7 ----------
  await until(S(8));
  await play(new M.FadeOut(new M.VGroup(diag, rw1, rw2, redOutW, rb1, rb2, redOutB, tag, card1, card2, card3, card4, a12, a23, a34, a41, rule)));

  const ry = P ? 0.8 : -0.2, rx0 = P ? -3.3 : -5, rx1 = P ? 3.3 : 5;
  const dx = (d) => rx0 + ((rx1 - rx0) * d) / 7;
  const rparts = [line(pt(rx0, ry), pt(rx1, ry), GREY, 4)];
  for (let d = 0; d <= 7; d++) {
    rparts.push(line(pt(dx(d), ry - 0.12), pt(dx(d), ry + 0.12), GREY, 3));
    rparts.push(txt(String(d), 22, WHITE, pt(dx(d), ry - 0.42)));
  }
  const rulerG = new M.VGroup(...rparts);
  const rtitle = txt('Lab opening day', 30, WHITE, at(0, 2.4, 0, 4.4));
  const mkFlag = (d) => {
    const pole = line(pt(dx(d), ry), pt(dx(d), ry + 1.3), WHITE, 4);
    const f = new M.Rectangle({ width: 0.6, height: 0.36, color: RED });
    f.setFill(RED, 0.9);
    f.moveTo(pt(dx(d) - 0.3, ry + 1.12));
    return new M.VGroup(pole, f);
  };
  const flag = mkFlag(7), flag6 = mkFlag(6), flag5 = mkFlag(5);
  const mkCoin = (d, v) => {
    const c = new M.Circle({ radius: 0.32, color: GOLD });
    c.setFill(GOLD, 0.85);
    c.moveTo(pt(dx(d), ry + 1.9));
    return new M.VGroup(c, txt(v, 24, DARK, pt(dx(d), ry + 1.9)));
  };
  const coin6 = mkCoin(6.5, '6'), coin9 = mkCoin(5.5, '9');
  const costPos = at(-3.2, -2.0, 0, -1.7);
  const costBox = box(P ? 5.6 : 4.6, 0.8, TEAL, costPos, DARK, 0.9);
  const costTxt = txt('Extra cost: 0 coins', 24, WHITE, costPos);
  const cost1 = txt('Extra cost: 6 coins', 24, WHITE, costPos);
  const cost2 = txt('Extra cost: 6 + 9 coins', 24, WHITE, costPos);
  const cost3 = txt('Extra cost: 6 + 9 = 15 coins', 24, GOLD, costPos);
  const greenSeg = line(pt(dx(5), ry), pt(dx(7), ry), GREEN, 10);
  const earlyTxt = txt('2 days earlier', 22, GREEN, pt(dx(6), ry - 0.85));
  const kPos = at(3.2, -2.0, 0, -3.4);
  const kitchen = new M.VGroup(
    box(P ? 5.6 : 4.6, 1.0, ORANGE, kPos, DARK, 0.9),
    txt('Kitchen: 6 hours to 4 hours', 22, WHITE, pt(kPos[0], kPos[1] + 0.2)),
    txt('2 hours earlier, 12 coins', 22, ORANGE, pt(kPos[0], kPos[1] - 0.2))
  );

  await play(new M.FadeIn(rtitle), new M.Create(rulerG));
  await play(new M.FadeIn(flag), new M.FadeIn(costBox), new M.FadeIn(costTxt));

  // ---------- beat 9: one wiring day, 6 coins -> day 6 ----------
  await until(S(9));
  await play(new M.FadeIn(coin6));
  await play(new M.Transform(flag, flag6), new M.Transform(costTxt, cost1));

  // ---------- beat 10: one layout day, 9 coins -> day 5 ----------
  await until(S(10));
  await play(new M.FadeIn(coin9));
  await play(new M.Transform(flag, flag5), new M.Transform(costTxt, cost2));

  // ---------- beat 11: two days earlier, 15 coins ----------
  await until(S(11));
  await play(new M.Create(greenSeg), new M.FadeIn(earlyTxt), new M.Transform(costTxt, cost3));
  await play(new M.Indicate(costTxt));

  // ---------- beat 12: the kitchen ----------
  await until(S(12));
  await play(new M.FadeIn(kitchen));

  // ---------- beat 13: the application ----------
  await until(S(13));
  await play(new M.FadeOut(new M.VGroup(rtitle, rulerG, flag, coin6, coin9, greenSeg, earlyTxt, costBox, costTxt, kitchen)));

  const AW = P ? 7.2 : 10, AH = P ? 9 : 5.2;
  const win = box(AW, AH, GREY, pt(0, 0), '#11161f', 0.95);
  const bar = new M.Rectangle({ width: AW, height: 0.6, color: GREY });
  bar.setFill('#2a3344', 1);
  bar.moveTo(pt(0, AH / 2 - 0.3));
  const head = txt('Crashing app: lab project', 24, WHITE, pt(0, AH / 2 - 0.3));
  const winG = new M.VGroup(win, bar, head);

  const qNames = ['Wiring', 'Layout', 'Benches'], qVals = ['6 coins / day', '9 coins / day', '4 coins / day'], qCols = [BLUE, GOLD, GREEN];
  const qY = P ? [2.4, 1.6, 0.8] : [0.8, 0.05, -0.7];
  const qBoxes = [];
  const leftParts = [txt('Rush quotes', 24, GOLD, at(-2.5, 1.5, 0, 3.2))];
  for (let i = 0; i < 3; i++) {
    const np = at(-3.7, qY[i], -1.8, qY[i]);
    const bp = at(-1.7, qY[i], 1.4, qY[i]);
    const qb = box(P ? 2.6 : 2.2, 0.55, qCols[i], bp, DARK, 0.9);
    qBoxes.push(qb);
    leftParts.push(txt(qNames[i], 22, qCols[i], np), qb, txt(qVals[i], 20, WHITE, bp));
  }
  const btnPos = at(-2.5, -1.7, 0, -0.2);
  const btn = box(2.8, 0.6, GOLD, btnPos, GOLD, 0.3);
  leftParts.push(btn, txt('Buy one day', 24, WHITE, btnPos));
  const leftG = new M.VGroup(...leftParts);

  const pNames = ['Wiring path', 'Bench path', 'Opening day'], pVals = ['7 days', '6 days', 'day 7'], pCols = [BLUE, GREEN, RED];
  const pY = P ? [-2.0, -2.8, -3.6] : [0.8, 0.05, -0.7];
  const pBoxes = [], pTxt = [], pPos = [];
  const rightParts = [txt('Path lengths', 24, TEAL, at(2.5, 1.5, 0, -1.2))];
  for (let i = 0; i < 3; i++) {
    const np = at(1.9, pY[i], -1.6, pY[i]);
    const bp = at(3.8, pY[i], 1.6, pY[i]);
    pPos.push(bp);
    const pb = box(P ? 2.2 : 1.6, 0.55, pCols[i], bp, DARK, 0.9);
    const pt0 = txt(pVals[i], 22, WHITE, bp);
    pBoxes.push(pb);
    pTxt.push(pt0);
    rightParts.push(txt(pNames[i], 22, pCols[i], np), pb, pt0);
  }
  const rightG = new M.VGroup(...rightParts);
  const wNew = txt('6 days', 22, WHITE, pPos[0]);
  const oNew = txt('day 6', 22, WHITE, pPos[2]);

  await play(new M.LaggedStart([new M.FadeIn(winG), new M.FadeIn(leftG), new M.FadeIn(rightG)], { lagRatio: 0.35 }));
  await play(new M.Indicate(qBoxes[0]));
  await play(new M.Indicate(btn));
  await play(new M.Transform(pTxt[0], wNew), new M.Transform(pTxt[2], oNew));
  await play(new M.Indicate(pBoxes[0]), new M.Indicate(pBoxes[1]));

  // ---------- beat 14: practise in the application ----------
  await until(S(14));
  await play(new M.Indicate(head), new M.Indicate(btn));

  await until(E(14) - 1);
  await play(new M.FadeOut(new M.VGroup(winG, leftG, rightG)));
}
