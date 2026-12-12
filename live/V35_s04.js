// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = '#42A5F5', GREEN = '#66BB6A', GOLD = '#FFC107', PURPLE = '#AB47BC';
  const RED = '#EF5350', GREY = '#9E9E9E', WHITE = '#FFFFFF', COIN = '#FFD54F', SOFT = '#CFD8DC';

  const txt = (s, fs, col = WHITE) => new M.Text({ text: s, fontSize: fs, color: col });
  const at = (m, x, y) => { m.moveTo([x, y, 0]); return m; };
  const rect = (w, h, col, fill = 0, sw = 3) => {
    const r = new M.Rectangle({ width: w, height: h, color: col, strokeWidth: sw });
    if (fill > 0) r.setFill(col, fill);
    return r;
  };
  const seg = (a, b, col, sw = 4) => new M.Line({ start: [a[0], a[1], 0], end: [b[0], b[1], 0], color: col, strokeWidth: sw });
  const circ = (r, col, fill, x, y) => {
    const c = new M.Circle({ radius: r, color: col, strokeWidth: 2 });
    c.setFill(col, fill);
    return at(c, x, y);
  };

  const on = new Set();
  const add = (...ms) => ms.forEach(m => on.add(m));
  const rm = (...ms) => ms.forEach(m => on.delete(m));
  const fin = ms => ms.map(m => new M.FadeIn(m));
  const fout = ms => ms.map(m => new M.FadeOut(m));

  const G = P ? {
    bp: 0.48, bs: 0.38, pad: 0.3, h: 1.0, minW: 1.45, fsName: 20, fsDay: 18,
    lay: [-3.75, 3.0], wir: [-1.5, 4.4], ben: [-1.5, 1.6], ins: [2.2, 3.0],
    tag: [-2.75, 4.85, 2.0, 18],
    px: 0, yW: -0.15, yPill: -0.95, yB: -1.95, fsEq: 34, fsHead: 22, pillW: 4.2,
    x0: -3.3, u: 0.95, yR: -3.4,
    jar: [0.9, -4.65], jarW: 1.4, jarH: 0.9, jarLbl: [-1.3, -4.65], ghost: [2.6, -4.65],
    card: [0, -1.0, 6.4, 3.0], fsTask: 40
  } : {
    bp: 0.6, bs: 0.45, pad: 0.4, h: 1.1, minW: 1.7, fsName: 24, fsDay: 20,
    lay: [-5.9, 0.9], wir: [-2.9, 2.0], ben: [-2.9, -0.2], ins: [1.2, 0.9],
    tag: [-4.6, 2.3, 2.5, 22],
    px: 4.95, yW: 1.85, yPill: 0.95, yB: -0.35, fsEq: 34, fsHead: 24, pillW: 3.4,
    x0: -5.6, u: 1.2, yR: -1.9,
    jar: [4.95, -1.8], jarW: 1.6, jarH: 1.0, jarLbl: [4.95, -1.05], ghost: [6.35, -1.8],
    card: [4.95, 0.9, 3.6, 3.0], fsTask: 34
  };

  // ---------- project diagram ----------
  function box(name, days, col, xL, y) {
    const w = Math.max(days * G.bp + G.pad, G.minW);
    const r = at(rect(w, G.h, col, 0.12, 3), xL + w / 2, y);
    const nm = at(txt(name, G.fsName, col), xL + w / 2, y + G.h * 0.24);
    const off = (w - days * G.bp) / 2;
    const blocks = [];
    for (let i = 0; i < days; i++) {
      blocks.push(at(rect(G.bs, G.bs, col, 0.8, 2), xL + off + G.bp * (i + 0.5), y - G.h * 0.17));
    }
    const dlY = y - G.h / 2 - 0.25;
    const dl = at(txt(days + (days === 1 ? ' day' : ' days'), G.fsDay, SOFT), xL + w / 2, dlY);
    return { r, nm, blocks, dl, dlY, w, xL, y, left: [xL, y], right: [xL + w, y] };
  }
  const lay = box('Layout', 2, GOLD, G.lay[0], G.lay[1]);
  const wir = box('Wiring', 4, BLUE, G.wir[0], G.wir[1]);
  const ben = box('Benches', 3, GREEN, G.ben[0], G.ben[1]);
  const ins = box('Inspection', 1, PURPLE, G.ins[0], G.ins[1]);

  const cW1 = seg(lay.right, wir.left, RED, 5);
  const cW2 = seg(wir.right, ins.left, RED, 5);
  const cB1 = seg(lay.right, ben.left, GREY, 4);
  const cB2 = seg(ben.right, ins.left, GREY, 4);

  const boxParts = b => [b.r, b.nm, ...b.blocks, b.dl];
  const diagram = [cW1, cW2, cB1, cB2, ...boxParts(lay), ...boxParts(wir), ...boxParts(ben), ...boxParts(ins)];

  // ---------- day ruler + flag ----------
  const xd = d => G.x0 + d * G.u;
  const ruler = [seg([xd(0), G.yR], [xd(7), G.yR], GREY, 3)];
  const dayLbl = [];
  for (let d = 0; d <= 7; d++) {
    ruler.push(seg([xd(d), G.yR - 0.08], [xd(d), G.yR + 0.08], GREY, 2));
    const l = at(txt(String(d), G.fsDay, SOFT), xd(d), G.yR - 0.32);
    dayLbl.push(l); ruler.push(l);
  }
  const flag = d => {
    const x = xd(d);
    const pole = seg([x, G.yR], [x, G.yR + 0.75], WHITE, 3);
    const f = at(rect(0.48, 0.3, COIN, 0.9, 2), x + 0.24, G.yR + 0.6);
    const o = at(txt('open', 18, COIN), x + 0.24, G.yR + 0.95);
    return new M.VGroup(pole, f, o);
  };
  const flag7 = flag(7);
  const flag6 = flag(6);

  // ---------- rush tag, sums, jar ----------
  const tagR = at(rect(G.tag[2], 0.55, GOLD, 0.15, 2), G.tag[0], G.tag[1]);
  const tagT = at(txt('1 day = 6 coins', G.tag[3], COIN), G.tag[0], G.tag[1]);

  const sumWH = at(txt('Wiring path', G.fsHead, BLUE), G.px, G.yW + 0.5);
  const eqW7 = at(txt('2 + 4 + 1 = 7', G.fsEq, WHITE), G.px, G.yW);
  const sumBH = at(txt('Bench path', G.fsHead, GREEN), G.px, G.yB + 0.5);
  const eqB6old = at(txt('2 + 3 + 1 = 6', G.fsEq, WHITE), G.px, G.yB);

  const jarR = at(rect(G.jarW, G.jarH, GREY, 0.08, 3), G.jar[0], G.jar[1]);
  const jarL = at(txt('extra cost', 22, SOFT), G.jarLbl[0], G.jarLbl[1]);
  const coin = circ(0.28, COIN, 0.95, G.jar[0], G.jar[1]);
  const coinT = at(txt('6', 24, '#3E2723'), G.jar[0], G.jar[1]);

  // ================= BEATS =================
  // 0: buy one wiring day, six coins
  await until(S(0));
  await play(...fin(diagram), ...fin(ruler), new M.FadeIn(flag7));
  add(...diagram, ...ruler, flag7);
  await play(new M.FadeIn(tagR), new M.FadeIn(tagT), ...fin([sumWH, eqW7, sumBH, eqB6old, jarR, jarL]));
  add(tagR, tagT, sumWH, eqW7, sumBH, eqB6old, jarR, jarL);

  // 1: why only one day? purchase can change the critical path
  await until(S(1));
  await play(new M.Indicate(wir.blocks[2]), new M.Indicate(wir.blocks[3]));
  await play(new M.Indicate(cW1), new M.Indicate(cW2));

  // 2: buy one day, stop, recalculate both paths
  await until(S(2));
  await play(new M.FadeIn(coin), new M.FadeIn(coinT));
  add(coin, coinT);
  await play(new M.Indicate(sumWH), new M.Indicate(sumBH));

  // 3: wiring now takes three days
  await until(S(3));
  const w3 = 3 * G.bp + G.pad;
  const r3 = at(rect(w3, G.h, BLUE, 0.12, 3), wir.xL + w3 / 2, wir.y);
  const cW2b = seg([wir.xL + w3, wir.y], ins.left, RED, 5);
  const nm3 = at(txt('Wiring', G.fsName, BLUE), wir.xL + w3 / 2, wir.y + G.h * 0.24);
  const dl3 = at(txt('3 days', G.fsDay, SOFT), wir.xL + w3 / 2, wir.dlY);
  await play(new M.FadeOut(wir.blocks[3]), new M.Transform(wir.r, r3), new M.Transform(cW2, cW2b),
    new M.FadeOut(wir.nm), new M.FadeIn(nm3), new M.FadeOut(wir.dl), new M.FadeIn(dl3));
  rm(wir.blocks[3], wir.nm, wir.dl); add(nm3, dl3);
  await play(new M.Indicate(dl3));

  // 4: your turn - new wiring path length
  await until(S(4));
  const [cx, cy, cw, ch] = G.card;
  const cardR = at(rect(cw, ch, GOLD, 0.1, 3), cx, cy);
  const cardTitle = at(txt('YOUR TURN', 32, GOLD), cx, cy + 1.15);
  const cardSub = at(txt('wiring path:', 22, BLUE), cx, cy + 0.65);
  const cardTask = at(txt('2 + 3 + 1 = ?', G.fsTask, WHITE), cx, cy + 0.1);
  const dots = [];
  for (let k = 0; k < 12; k++) {
    const a = Math.PI / 2 - (2 * Math.PI * k) / 12;
    dots.push(circ(0.07, COIN, 1, cx + 0.42 * Math.cos(a), cy - 0.85 + 0.42 * Math.sin(a)));
  }
  await play(...fout([sumWH, eqW7, sumBH, eqB6old]), ...fin([cardR, cardTitle, cardSub, cardTask, ...dots]));
  rm(sumWH, eqW7, sumBH, eqB6old); add(cardR, cardTitle, cardSub, cardTask, ...dots);
  await play(new M.Indicate(lay.r), new M.Indicate(wir.r), new M.Indicate(ins.r));

  // 5: pause - countdown ring empties
  await until(S(5));
  const dur = Math.max(1.2, E(5) - S(5));
  for (let k = 0; k < 6; k++) {
    await until(S(5) + (k * dur) / 6);
    await play(new M.FadeOut(dots[2 * k]), new M.FadeOut(dots[2 * k + 1]));
    rm(dots[2 * k], dots[2 * k + 1]);
  }

  // 6: two plus three is five
  await until(S(6));
  const eqA = at(txt('2 + 3 = 5', G.fsEq, WHITE), G.px, G.yW);
  await play(new M.Indicate(lay.dl), new M.Indicate(dl3));
  await play(...fout([cardR, cardTitle, cardSub, cardTask]), new M.FadeIn(sumWH), new M.FadeIn(eqA));
  rm(cardR, cardTitle, cardSub, cardTask); add(sumWH, eqA);

  // 7: five plus one is six, wiring path ends on day six
  await until(S(7));
  const eqW6 = at(txt('2 + 3 + 1 = 6', G.fsEq, WHITE), G.px, G.yW);
  await play(new M.FadeOut(eqA), new M.FadeIn(eqW6));
  rm(eqA); add(eqW6);
  await play(new M.Indicate(ins.dl), new M.Indicate(dayLbl[6]));

  // 8: bench path untouched, still six
  await until(S(8));
  const eqB6 = at(txt('2 + 3 + 1 = 6', G.fsEq, WHITE), G.px, G.yB);
  await play(new M.FadeIn(sumBH), new M.FadeIn(eqB6));
  add(sumBH, eqB6);
  await play(new M.Indicate(ben.r));

  // 9: six days and six days
  await until(S(9));
  await play(new M.Indicate(eqW6), new M.Indicate(eqB6));

  // 10: lab opens on day six, one day earlier for six coins
  await until(S(10));
  await play(new M.FadeOut(flag7), new M.FadeIn(flag6));
  rm(flag7); add(flag6);
  await play(new M.Indicate(coin), new M.Indicate(coinT));

  // 11: both paths are now the longest
  await until(S(11));
  const rB1 = seg(lay.right, ben.left, RED, 5);
  const rB2 = seg(ben.right, ins.left, RED, 5);
  await play(new M.FadeOut(cB1), new M.FadeOut(cB2), new M.Create(rB1), new M.Create(rB2));
  rm(cB1, cB2); add(rB1, rB2);

  // 12: both critical, no free day
  await until(S(12));
  const pillR = at(rect(G.pillW, 0.5, RED, 0.2, 2), G.px, G.yPill);
  const pillT = at(txt('BOTH PATHS CRITICAL', 20, WHITE), G.px, G.yPill);
  await play(new M.FadeIn(pillR), new M.FadeIn(pillT));
  add(pillR, pillT);
  await play(new M.Indicate(wir.r), new M.Indicate(ben.r));

  // 13: what if we buy the second wiring day?
  await until(S(13));
  const b2 = wir.blocks[2];
  const gx = wir.xL + G.pad / 2 + G.bp * 2.5, gy = wir.y - G.h * 0.17;
  const ghostOut = at(rect(G.bs + 0.14, G.bs + 0.14, RED, 0, 3), gx, gy);
  await play(new M.Create(ghostOut));
  add(ghostOut);
  await play(new M.Indicate(b2), new M.Indicate(tagT));

  // 14: wiring would drop to five, bench stays six
  await until(S(14));
  const eqGhost = at(txt('2 + 2 + 1 = 5', G.fsEq, '#90CAF9'), G.px, G.yW);
  await play(new M.FadeOut(eqW6), new M.FadeIn(eqGhost));
  rm(eqW6); add(eqGhost);
  await play(new M.Indicate(eqB6));

  // 15: still day six, six coins wasted
  await until(S(15));
  await play(new M.Indicate(flag6));
  const coin2 = circ(0.28, COIN, 0.3, G.ghost[0], G.ghost[1]);
  const coin2T = at(txt('6', 24, SOFT), G.ghost[0], G.ghost[1]);
  const x1 = seg([G.ghost[0] - 0.32, G.ghost[1] - 0.32], [G.ghost[0] + 0.32, G.ghost[1] + 0.32], RED, 5);
  const x2 = seg([G.ghost[0] - 0.32, G.ghost[1] + 0.32], [G.ghost[0] + 0.32, G.ghost[1] - 0.32], RED, 5);
  await play(new M.FadeIn(coin2), new M.FadeIn(coin2T), new M.Create(x1), new M.Create(x2));
  add(coin2, coin2T, x1, x2);

  // 16: one day at a time, then check again
  await until(S(16));
  await play(...fout([ghostOut, eqGhost, coin2, coin2T, x1, x2]), new M.FadeIn(eqW6));
  rm(ghostOut, eqGhost, coin2, coin2T, x1, x2); add(eqW6);
  await play(new M.Indicate(tagR), new M.Indicate(tagT));

  // 17: after each day, recalculate every path
  await until(S(17));
  const ruleR = at(rect(G.pillW, 0.5, GOLD, 0.2, 2), G.px, G.yPill);
  const ruleT = at(txt('buy 1 day, then recheck', 20, COIN), G.px, G.yPill);
  await play(new M.FadeOut(pillR), new M.FadeOut(pillT), new M.FadeIn(ruleR), new M.FadeIn(ruleT));
  rm(pillR, pillT); add(ruleR, ruleT);
  await play(new M.Indicate(eqW6), new M.Indicate(eqB6));

  // 18: opens on day six - can we reach day five?
  await until(S(18));
  await play(new M.Indicate(flag6));
  const q5 = at(txt('day 5?', 22, COIN), xd(5), G.yR + 0.45);
  await play(new M.FadeIn(q5));
  add(q5);

  await until(E(18) - 1.0);
  await play(new M.FadeOut(new M.VGroup(...on)));
  on.clear();
}
