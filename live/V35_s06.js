// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // ---------- colours ----------
  const COL = {
    shop: '#FFB347', soup: '#FF6B6B', cake: '#FF8FD8', serve: '#2EC4B6',
    gold: '#FFD166', crit: '#FF3B3B', grey: '#9AA5B1', white: '#FFFFFF',
    green: '#7BE07B', dark: '#1B1B1B', strike: '#C0C6CE',
  };

  // ---------- bookkeeping (what is on screen) ----------
  const live = new Set();
  const on = (...ms) => { ms.forEach((m) => live.add(m)); return ms; };
  const off = (...ms) => { ms.forEach((m) => live.delete(m)); return ms; };
  const fin = (...ms) => on(...ms).map((m) => new M.FadeIn(m));
  const fout = (...ms) => off(...ms).map((m) => new M.FadeOut(m));
  const ind = (...ms) => ms.map((m) => new M.Indicate(m));

  // ---------- small builders ----------
  const txt = (s, fs, col, x, y) => {
    const t = new M.Text({ text: s, fontSize: fs, color: col || COL.white });
    t.moveTo([x, y, 0]);
    return t;
  };
  const rect = (w, h, col, x, y, fo = 0, sw = 3) => {
    const r = new M.Rectangle({ width: w, height: h, color: col, strokeWidth: sw });
    r.setFill(col, fo);
    r.moveTo([x, y, 0]);
    return r;
  };
  const circ = (r, col, sw, x, y, fo = 0) => {
    const c = new M.Circle({ radius: r, color: col, strokeWidth: sw });
    c.setFill(col, fo);
    c.moveTo([x, y, 0]);
    return c;
  };
  const line = (x1, y1, x2, y2, col, sw) =>
    new M.Line({ start: [x1, y1, 0], end: [x2, y2, 0], color: col, strokeWidth: sw });

  // ---------- layout (landscape / portrait) ----------
  const G = P ? {
    bw: 1.6, bh: 1.3, fsBox: 26, fsH: 24,
    box: { shop: [-2.8, 3.6], soup: [0, 4.9], cake: [0, 2.3], serve: [2.8, 3.6] },
    tag: { shop: [-2.8, 2.45], soup: [2.6, 5.35], cake: [2.6, 1.85] }, tw: 2.1,
    lock: [2.8, 2.65], jar: [-2.5, 5.2], fsJar: 24,
    ruler: { y: 0.9, x0: -3.6, u: 1.2 },
    px: 0, ySum: [0.0, -0.55], yInfo: -1.2, yDec: [-1.85, -2.45, -3.05],
    card: { y: -2.7, w: 3.5, h: 1.6, x: [-1.9, 1.9] },
    turn: { x: 0, y: -4.6, w: 7.0, h: 1.8, rx: -2.8, tx: 0.7 },
    yCmp: -4.25, yLine: [-4.85, -5.4], fsP: 24,
    plate: [0, -2.3],
  } : {
    bw: 2.1, bh: 1.4, fsBox: 30, fsH: 26,
    box: { shop: [-5.3, 0.35], soup: [-2.35, 1.75], cake: [-2.35, -0.95], serve: [0.55, 0.35] },
    tag: { shop: [-5.3, -0.85], soup: [-0.05, 2.3], cake: [-0.05, -1.35] }, tw: 2.3,
    lock: [0.55, -0.6], jar: [-5.4, 2.15], fsJar: 28,
    ruler: { y: -2.3, x0: -6.3, u: 1.25 },
    px: 4.55, ySum: [2.45, 1.95], yInfo: 1.35, yDec: [0.75, 0.2, -0.35],
    card: { y: 0.1, w: 2.15, h: 1.5, x: [3.4, 5.7] },
    turn: { x: 4.6, y: -1.75, w: 4.5, h: 1.6, rx: 2.9, tx: 5.15 },
    yCmp: -1.2, yLine: [-1.8, -2.35], fsP: 22,
    plate: [4.55, 0.35],
  };

  // ---------- kitchen boxes ----------
  const B = {};
  const mkBox = (k, name, h, col) => {
    const [x, y] = G.box[k];
    const r = rect(G.bw, G.bh, col, x, y, 0.16, 4);
    const nm = txt(name, G.fsBox, COL.white, x, y + G.bh * 0.22);
    const hx = x - G.bw * 0.27;
    const by = y - G.bh * 0.2;
    const hrs = txt(h + ' h', G.fsH, col, hx, by);
    const bs = 0.22, gap = 0.05, bx0 = x - G.bw * 0.08;
    const blocks = [];
    for (let i = 0; i < h; i++) {
      blocks.push(rect(bs, bs, col, bx0 + i * (bs + gap) + bs / 2, by, 0.85, 2));
    }
    B[k] = { x, y, r, nm, hrs, blocks, col, h, hx, by };
    return [r, nm, hrs, ...blocks];
  };
  const crash = (k) => {
    const b = B[k];
    const blk = b.blocks.pop();
    b.h -= 1;
    const nh = txt(b.h + ' h', G.fsH, b.col, b.hx, b.by);
    const old = b.hrs;
    b.hrs = nh;
    return [...fout(blk, old), ...fin(nh)];
  };
  const edge = (a, b, col, sw) => {
    const A = B[a], Z = B[b];
    return new M.Arrow({
      start: [A.x + G.bw / 2 + 0.05, A.y, 0],
      end: [Z.x - G.bw / 2 - 0.05, Z.y, 0],
      color: col, strokeWidth: sw, tipLength: 0.2,
    });
  };
  const mkTag = (k, l1, l2) => {
    const [x, y] = G.tag[k];
    const r = rect(G.tw, 0.72, COL.gold, x, y, 0.12, 2.5);
    const a = txt(l1, 20, COL.gold, x, y + 0.16);
    const b = txt(l2, 19, COL.white, x, y - 0.17);
    return new M.VGroup(r, a, b);
  };

  // ---------- hour ruler and ready flag ----------
  const R = G.ruler;
  const rulerParts = [line(R.x0, R.y, R.x0 + 6 * R.u, R.y, COL.grey, 3)];
  for (let i = 0; i <= 6; i++) {
    const x = R.x0 + i * R.u;
    rulerParts.push(line(x, R.y - 0.08, x, R.y + 0.08, COL.grey, 2));
    rulerParts.push(txt(String(i), 20, COL.grey, x, R.y - 0.3));
  }
  const ruler = new M.VGroup(...rulerParts);
  const mkFlag = (h) => {
    const x = R.x0 + h * R.u, y = R.y;
    const pole = line(x, y, x, y + 0.52, COL.gold, 3);
    const ban = rect(0.8, 0.28, COL.gold, x - 0.42, y + 0.37, 0.9, 2);
    const tx = txt('ready', 18, COL.dark, x - 0.42, y + 0.37);
    return new M.VGroup(pole, ban, tx);
  };

  // ---------- panel texts ----------
  const sumT = (p, s) => txt(s, G.fsP + 4, p === 'soup' ? COL.soup : COL.cake, G.px, p === 'soup' ? G.ySum[0] : G.ySum[1]);
  const pt = (s, y, col, fs) => txt(s, fs || G.fsP + 2, col || COL.white, G.px, y);

  // ================= BEAT 0: the place =================
  const [pcx, pcy] = G.plate;
  const plateG = new M.VGroup(
    txt('RESTAURANT KITCHEN', 30, COL.gold, pcx, pcy + 1.6),
    circ(1.0, COL.white, 4, pcx, pcy),
    circ(0.66, COL.grey, 2, pcx, pcy),
    line(pcx - 1.4, pcy - 0.75, pcx - 1.4, pcy + 0.45, COL.grey, 4),
    line(pcx - 1.52, pcy + 0.45, pcx - 1.52, pcy + 0.8, COL.grey, 3),
    line(pcx - 1.4, pcy + 0.45, pcx - 1.4, pcy + 0.8, COL.grey, 3),
    line(pcx - 1.28, pcy + 0.45, pcx - 1.28, pcy + 0.8, COL.grey, 3),
    line(pcx + 1.4, pcy - 0.75, pcx + 1.4, pcy + 0.8, COL.grey, 6),
  );
  await until(S(0));
  await play(...fin(plateG));

  // ================= BEAT 1: party meal, guests =================
  const mealT = txt('party meal for the guests', 24, COL.white, pcx, pcy - 1.4);
  const guests = [];
  for (let i = 0; i < 6; i++) guests.push(circ(0.17, COL.gold, 3, pcx + (i - 2.5) * 0.55, pcy - 1.95, 0.35));
  const guestsG = new M.VGroup(...guests);
  await until(S(1));
  await play(...fin(mealT, guestsG));

  // ================= BEAT 2: shopping =================
  const shopParts = mkBox('shop', 'Shopping', 2, COL.shop);
  await until(S(2));
  await play(...fin(...shopParts));

  // ================= BEAT 3: soup =================
  const aShopSoup = edge('shop', 'soup', COL.grey, 4);
  const soupParts = mkBox('soup', 'Soup', 3, COL.soup);
  await until(S(3));
  await play(new M.Create(on(aShopSoup)[0]), ...fin(...soupParts));

  // ================= BEAT 4: cake =================
  const aShopCake = edge('shop', 'cake', COL.grey, 4);
  const cakeParts = mkBox('cake', 'Cake', 2, COL.cake);
  await until(S(4));
  await play(new M.Create(on(aShopCake)[0]), ...fin(...cakeParts));

  // ================= BEAT 5: serving + hour ruler =================
  const serveParts = mkBox('serve', 'Serving', 1, COL.serve);
  const aSoupServe = edge('soup', 'serve', COL.grey, 4);
  const aCakeServe = edge('cake', 'serve', COL.grey, 4);
  await until(S(5));
  await play(...fin(...serveParts), new M.Create(on(aSoupServe)[0]), new M.Create(on(aCakeServe)[0]), ...fin(ruler));

  // ================= BEAT 6: soup path sum =================
  let sumSoup = sumT('soup', 'Soup path: 2 + 3 + 1 = 6');
  await until(S(6));
  await play(...fout(plateG, mealT, guestsG), new M.Write(on(sumSoup)[0]), ...ind(B.shop.r, B.soup.r, B.serve.r));

  // ================= BEAT 7: cake path sum =================
  let sumCake = sumT('cake', 'Cake path: 2 + 2 + 1 = 5');
  await until(S(7));
  await play(new M.Write(on(sumCake)[0]), ...ind(B.shop.r, B.cake.r, B.serve.r));

  // ================= BEAT 8: critical path, ready at 6 =================
  const cShopSoup = edge('shop', 'soup', COL.crit, 7);
  const cSoupServe = edge('soup', 'serve', COL.crit, 7);
  let flag = mkFlag(6);
  const info1 = pt('Ready after 6 h: soup path critical', G.yInfo, COL.crit, G.fsP + 2);
  await until(S(8));
  await play(...fin(cShopSoup, cSoupServe, flag, info1));

  // ================= BEATS 9-12: rush quotes =================
  const tagTaxi = mkTag('shop', 'Taxi', '1 h for 8 coins');
  await until(S(9));
  await play(...fin(tagTaxi), ...ind(B.shop.r));

  const tagHelp = mkTag('soup', 'Helper', '5 coins/h, max 2 h');
  await until(S(10));
  await play(...fin(tagHelp), ...ind(B.soup.r));

  const tagOven = mkTag('cake', 'Second oven', '1 h for 2 coins');
  await until(S(11));
  await play(...fin(tagOven), ...ind(B.cake.r));

  const lockT = txt('cannot crash', 20, COL.grey, G.lock[0], G.lock[1]);
  await until(S(12));
  await play(...fin(lockT), ...ind(B.serve.r));

  // ================= BEAT 13: goal one hour earlier =================
  const goal1 = pt('Goal: ready 1 hour earlier', G.yInfo, COL.gold);
  await until(S(13));
  await play(...fout(info1), ...fin(goal1));

  // ================= BEAT 14: cake cheapest but not critical =================
  const [ox, oy] = G.tag.cake;
  const crossA = line(ox - G.tw / 2 + 0.1, oy - 0.3, ox + G.tw / 2 - 0.1, oy + 0.3, COL.strike, 4);
  const crossB = line(ox - G.tw / 2 + 0.1, oy + 0.3, ox + G.tw / 2 - 0.1, oy - 0.3, COL.strike, 4);
  const dec0 = pt('Cake 2: cheapest, not critical', G.yDec[0], COL.cake, G.fsP);
  await until(S(14));
  await play(...ind(tagOven), ...fin(dec0, crossA, crossB));

  // ================= BEAT 15: only the soup path =================
  const dec1 = pt('Soup path: taxi 8 or helper 5', G.yDec[1], COL.white, G.fsP);
  await until(S(15));
  await play(...ind(tagTaxi, tagHelp), ...fin(dec1));

  // ================= BEAT 16: crash soup, 5 coins =================
  const dec2 = pt('5 < 8: crash soup 1 h, 5 coins', G.yDec[2], COL.gold, G.fsP);
  const [jx, jy] = G.jar;
  const jarBody = rect(0.7, 0.75, COL.gold, jx - 1.1, jy, 0.15, 3);
  const jarLid = rect(0.84, 0.12, COL.gold, jx - 1.1, jy + 0.44, 0.9, 2);
  const jarCoin = circ(0.15, COL.gold, 2, jx - 1.1, jy - 0.15, 0.8);
  const jarLab = txt('extra cost', 20, COL.grey, jx + 0.45, jy + 0.22);
  let jarVal = txt('5 coins', G.fsJar, COL.gold, jx + 0.45, jy - 0.2);
  await until(S(16));
  await play(...fin(dec2, jarBody, jarLid, jarCoin, jarLab, jarVal), ...crash('soup'));

  // ================= BEAT 17: recalculate, both 5 =================
  const sumSoup2 = sumT('soup', 'Soup path: 2 + 2 + 1 = 5');
  const sumCake2 = sumT('cake', 'Cake path: 2 + 2 + 1 = 5');
  const flag5 = mkFlag(5);
  await until(S(17));
  await play(...fout(goal1, dec0, dec1, dec2, sumSoup, sumCake, flag), ...fin(sumSoup2, sumCake2, flag5));
  sumSoup = sumSoup2; sumCake = sumCake2; flag = flag5;

  // ================= BEAT 18: both critical =================
  const cShopCake = edge('shop', 'cake', COL.crit, 7);
  const cCakeServe = edge('cake', 'serve', COL.crit, 7);
  const info2 = pt('Both paths critical: 5 h', G.yInfo, COL.crit);
  await until(S(18));
  await play(...fout(crossA, crossB), ...fin(cShopCake, cCakeServe, info2));

  // ================= BEAT 19: one more hour =================
  const goal2 = pt('Goal: one more hour earlier', G.yInfo, COL.gold);
  await until(S(19));
  await play(...fout(info2), ...fin(goal2));

  // ================= BEAT 20: two ways =================
  const K = G.card;
  const w1Box = rect(K.w, K.h, COL.white, K.x[0], K.y, 0.06, 3);
  const w1Head = txt('Way 1', G.fsP, COL.gold, K.x[0], K.y + 0.48);
  const w1L2 = txt('Soup 5 + Cake 2', G.fsP, COL.white, K.x[0], K.y + 0.05);
  const w2Box = rect(K.w, K.h, COL.white, K.x[1], K.y, 0.06, 3);
  const w2Head = txt('Way 2', G.fsP, COL.gold, K.x[1], K.y + 0.48);
  const w2L2 = txt('Taxi 8', G.fsP, COL.shop, K.x[1], K.y + 0.05);
  const w2L3 = txt('helps both paths', G.fsP - 2, COL.grey, K.x[1], K.y - 0.4);
  await until(S(20));
  await play(...fin(w1Box, w1Head, w1L2, w2Box, w2Head, w2L2, w2L3), ...ind(B.shop.r));

  // ================= BEAT 21: your turn announced =================
  await until(S(21));
  await play(...ind(w1Box, w2Box));

  // ================= BEAT 22: YOUR TURN card + countdown =================
  const U = G.turn;
  const tCard = rect(U.w, U.h, COL.gold, U.x, U.y, 0.1, 3);
  const tHead = txt('YOUR TURN', 26, COL.gold, U.tx, U.y + 0.4);
  const tTask = txt('5 + 2 = ?  vs  8', 30, COL.white, U.tx, U.y - 0.25);
  const dots = [];
  for (let k = 0; k < 8; k++) {
    const a = Math.PI / 2 - (k * 2 * Math.PI) / 8;
    const d = new M.Dot({ radius: 0.08, color: COL.gold });
    d.moveTo([U.rx + 0.4 * Math.cos(a), U.y + 0.4 * Math.sin(a), 0]);
    dots.push(d);
  }
  await until(S(22));
  await play(...fin(tCard, tHead, tTask, ...dots));
  const dt = (E(22) - S(22)) / dots.length;
  for (let k = 0; k < dots.length; k++) {
    await until(S(22) + (k + 1) * dt - 0.45);
    await play(new M.FadeOut(off(dots[k])[0], { runTime: 0.4, duration: 0.4 }));
  }

  // ================= BEAT 23: 5 + 2 = 7 =================
  const w1L3 = txt('= 7 coins', G.fsP + 2, COL.gold, K.x[0], K.y - 0.4);
  await until(S(23));
  await play(...fout(tCard, tHead, tTask), ...fin(w1L3));

  // ================= BEAT 24: 7 < 8 =================
  const cmp = txt('7 < 8', 40, COL.gold, G.px, G.yCmp);
  await until(S(24));
  await play(...ind(w2L2), ...fin(cmp));

  // ================= BEAT 25: choose way 1 =================
  const ring = rect(K.w + 0.2, K.h + 0.2, COL.gold, K.x[0], K.y, 0, 6);
  const ln1 = pt('Crash one job on each path', G.yLine[0], COL.white, G.fsP);
  await until(S(25));
  await play(...fin(ring, ln1));

  // ================= BEAT 26: crash soup and cake, both 4 =================
  const sumSoup3 = sumT('soup', 'Soup path: 2 + 1 + 1 = 4');
  const sumCake3 = sumT('cake', 'Cake path: 2 + 1 + 1 = 4');
  await until(S(26));
  await play(...crash('soup'), ...crash('cake'), ...fout(sumSoup, sumCake), ...fin(sumSoup3, sumCake3));
  sumSoup = sumSoup3; sumCake = sumCake3;

  // ================= BEAT 27: ready at 4, 12 coins =================
  const flag4 = mkFlag(4);
  const jarVal2 = txt('5 + 7 = 12 coins', G.fsJar, COL.gold, jx + 0.45, jy - 0.2);
  const ln2 = pt('Ready at 4 h instead of 6', G.yLine[1], COL.gold, G.fsP);
  await until(S(27));
  await play(...fout(flag, jarVal), ...fin(flag4, jarVal2, ln2));
  flag = flag4; jarVal = jarVal2;

  // ================= BEAT 28: contrast lab vs kitchen =================
  const cLabBox = rect(K.w, K.h, COL.white, K.x[0], K.y, 0.06, 3);
  const cLabHead = txt('LAB', G.fsP, COL.gold, K.x[0], K.y + 0.48);
  const cLabL2 = txt('layout 9 < 10', G.fsP, COL.white, K.x[0], K.y + 0.05);
  const cLabL3 = txt('cheaper', G.fsP, COL.green, K.x[0], K.y - 0.4);
  const cKitBox = rect(K.w, K.h, COL.white, K.x[1], K.y, 0.06, 3);
  const cKitHead = txt('KITCHEN', G.fsP, COL.gold, K.x[1], K.y + 0.48);
  const cKitL2 = txt('taxi 8 > 7', G.fsP, COL.white, K.x[1], K.y + 0.05);
  const cKitL3 = txt('not cheaper', G.fsP, COL.crit, K.x[1], K.y - 0.4);
  await until(S(28));
  await play(
    ...fout(goal2, w1Box, w1Head, w1L2, w1L3, w2Box, w2Head, w2L2, w2L3, ring, cmp, ln1, ln2),
    ...fin(cLabBox, cLabHead, cLabL2, cLabL3, cKitBox, cKitHead, cKitL2, cKitL3),
  );

  // ================= BEAT 29: always compare prices =================
  const rule1 = txt('Always compare the prices', G.fsP + 4, COL.gold, G.px, G.yCmp);
  const rule1Box = rect(P ? 6.4 : 4.4, 0.65, COL.gold, G.px, G.yCmp, 0.08, 3);
  await until(S(29));
  await play(...fin(rule1Box, rule1));

  // ================= BEAT 30: same rule everywhere =================
  const rule2 = pt('Same rule for every project', G.yLine[0], COL.white, G.fsP + 2);
  await until(S(30));
  await play(...fin(rule2), ...ind(cLabBox, cKitBox));

  // ---------- fade out everything ----------
  await until(Math.max(S(30) + 2.2, E(30) - 1.0));
  await play(new M.FadeOut(new M.VGroup(...live)));
  live.clear();
}
