// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // ---------- palette ----------
  const W = '#FFFFFF', GREY = '#9AA4B2', GOLD = '#F5C542', BLUE = '#4DA3FF',
    GREEN = '#4CD07D', PURPLE = '#B27CFF', RED = '#FF5A5A', BROWN = '#C9A27A';
  const f = P ? 0.8 : 1;

  // ---------- helpers ----------
  const F = (s, size, color, x, y) => {
    const t = new M.Text({ text: s, fontSize: Math.round(size * f), color: color || W });
    t.moveTo([x, y, 0]);
    return t;
  };
  const R = (w, h, color, x, y, op) => {
    const r = new M.Rectangle({ width: w, height: h, color: color });
    r.setFill(color, op === undefined ? 0 : op);
    r.moveTo([x, y, 0]);
    return r;
  };
  const Ln = (a, b, color) => new M.Line({ start: [a[0], a[1], 0], end: [b[0], b[1], 0], color: color });
  const Ar = (a, b, color) => new M.Arrow({ start: [a[0], a[1], 0], end: [b[0], b[1], 0], color: color, buff: 0 });

  // ---------- layout of the diagram ----------
  const bw = P ? 1.55 : 2.1, bh = 0.9;
  const lx = P ? -2.95 : -4.9, mx = P ? -0.75 : -1.4, ix = P ? 1.45 : 2.1;
  const ly = P ? 3.5 : 1.15, wy = P ? 4.6 : 1.9, by = P ? 2.4 : 0.4;
  const labX = P ? 3.3 : 5.3, labW = P ? 0.95 : 1.4, labH = 0.8;
  const critY = P ? 5.35 : 2.65;

  // ruler
  const x0 = P ? -3.3 : -5.6, u = P ? 0.9 : 1.2;
  const blueY = P ? 0.7 : -0.75, greenY = P ? -0.2 : -1.45, axisY = P ? -0.9 : -2.05;
  const lh = P ? 0.55 : 0.5;
  const dx = (d) => x0 + d * u;
  const sumBX = P ? 0 : 4.9, sumBY = P ? -2.2 : blueY;
  const sumGX = P ? 0 : 4.9, sumGY = P ? -3.0 : greenY;

  const job = (name, days, color, x, y) => {
    const r = R(bw, bh, color, x, y, 0.22);
    const n = F(name, 30, color, x, y + 0.17);
    const d = F(days, 24, W, x, y - 0.2);
    return new M.VGroup(r, n, d);
  };
  const seg = (a, b, color, y, label) => {
    const r = R((b - a) * u - 0.04, lh, color, (dx(a) + dx(b)) / 2, y, 0.6);
    const t = F(label, 24, W, (dx(a) + dx(b)) / 2, y);
    return new M.VGroup(r, t);
  };

  // ---------- big lab picture (sentence 0) ----------
  const bcy = P ? 0.5 : -0.3, bW = P ? 5.6 : 5, bH = P ? 3.2 : 2.6;
  const bTop = bcy + bH / 2, peak = bTop + (P ? 1.6 : 1.3);
  const bigBody = R(bW, bH, BROWN, 0, bcy, 0.18);
  const bigRoofL = Ln([-bW / 2 - 0.3, bTop], [0, peak], BROWN);
  const bigRoofR = Ln([0, peak], [bW / 2 + 0.3, bTop], BROWN);
  const bigSign = F('SCIENCE LAB', 40, GOLD, 0, bTop - 0.4);
  const win1 = R(0.7, 0.7, BLUE, -bW * 0.3, bcy + 0.1, 0.3);
  const win2 = R(0.7, 0.7, BLUE, bW * 0.3, bcy + 0.1, 0.3);
  const door = R(0.8, 1.0, GOLD, 0, bcy - bH / 2 + 0.5, 0.3);
  const bigLab = new M.VGroup(bigBody, bigRoofL, bigRoofR, bigSign, win1, win2, door);
  const partLbl = F('Project Scheduling · Part 4', 32, GREY, 0, bcy - bH / 2 - (P ? 0.7 : 0.6));

  // ---------- small lab = the opening ----------
  const sBody = R(labW, labH, BROWN, labX, ly - 0.05, 0.18);
  const sRoofL = Ln([labX - labW / 2 - 0.1, ly + 0.35], [labX, ly + 0.85], BROWN);
  const sRoofR = Ln([labX, ly + 0.85], [labX + labW / 2 + 0.1, ly + 0.35], BROWN);
  const sTxt = F('LAB', 24, GOLD, labX, ly - 0.05);
  const smallLab = new M.VGroup(sBody, sRoofL, sRoofR, sTxt);

  // "4 jobs" card
  const jobsTxt = F('4 jobs', 40, W, mx, ly + 0.35);
  const sq = [GOLD, BLUE, GREEN, PURPLE].map((c, k) => R(0.4, 0.4, c, mx + (k - 1.5) * 0.6, ly - 0.35, 0.6));
  const jobsCard = new M.VGroup(jobsTxt, sq[0], sq[1], sq[2], sq[3]);

  // job boxes
  const layoutG = job('Layout', '2 days', GOLD, lx, ly);
  const wiringG = job('Wiring', '4 days', BLUE, mx, wy);
  const benchG = job('Benches', '3 days', GREEN, mx, by);
  const inspG = job('Inspection', '1 day', PURPLE, ix, ly);

  const pL = [lx + bw / 2, ly], pWl = [mx - bw / 2, wy], pWr = [mx + bw / 2, wy];
  const pBl = [mx - bw / 2, by], pBr = [mx + bw / 2, by], pIl = [ix - bw / 2, ly], pIr = [ix + bw / 2, ly];
  const pLab = [labX - labW / 2 - 0.12, ly - 0.05];
  const a1 = Ar(pL, pWl, BLUE), a2 = Ar(pL, pBl, GREEN);
  const a3 = Ar(pWr, pIl, BLUE), a4 = Ar(pBr, pIl, GREEN);
  const a5 = Ar(pIr, pLab, GREY);

  // ruler
  const axisParts = [Ln([dx(0), axisY], [dx(7), axisY], GREY)];
  for (let d = 0; d <= 7; d++) {
    axisParts.push(Ln([dx(d), axisY - 0.08], [dx(d), axisY + 0.08], GREY));
    axisParts.push(F(String(d), 22, GREY, dx(d), axisY - 0.35));
  }
  const axisDay = F('day', 22, GREY, dx(0) - (P ? 0.1 : 0.5), axisY - (P ? 0.75 : 0.35));
  axisParts.push(axisDay);
  const axis = new M.VGroup(...axisParts);

  const bL = seg(0, 2, GOLD, blueY, '2'), bWs = seg(2, 6, BLUE, blueY, '4'), bI = seg(6, 7, PURPLE, blueY, '1');
  const gL = seg(0, 2, GOLD, greenY, '2'), gB = seg(2, 5, GREEN, greenY, '3'), gI = seg(5, 6, PURPLE, greenY, '1');
  const blueSum = F('2 + 4 = 6', 34, BLUE, sumBX, sumBY);
  const blueSum7 = F('2 + 4 + 1 = 7', 34, BLUE, sumBX, sumBY);
  const greenSum = F('2 + 3 = 5', 34, GREEN, sumGX, sumGY);
  const greenSum6 = F('2 + 3 + 1 = 6', 34, GREEN, sumGX, sumGY);

  const dayQ = F('Day ?', 30, W, labX, ly - 0.8);
  const day7 = F('Day 7', 30, GOLD, labX, ly - 0.8);
  const fx = dx(7);
  const flagLine = Ln([fx, axisY], [fx, blueY + 0.55], GOLD);
  const flagRect = R(0.45, 0.28, GOLD, fx + 0.225, blueY + 0.41, 0.8);

  const critLbl = F('CRITICAL PATH', 28, RED, mx, critY);
  const laneOutline = R(7 * u + 0.16, lh + 0.18, RED, dx(3.5), blueY, 0);
  const rb1 = R(bw + 0.18, bh + 0.18, RED, lx, ly, 0);
  const rb2 = R(bw + 0.18, bh + 0.18, RED, mx, wy, 0);
  const rb3 = R(bw + 0.18, bh + 0.18, RED, ix, ly, 0);
  const ra1 = Ar(pL, pWl, RED), ra3 = Ar(pWr, pIl, RED), ra5 = Ar(pIr, pLab, RED);

  const gap = R(u - 0.04, lh, GREEN, dx(6.5), greenY, 0.08);
  const freeLbl = F('1 free day', P ? 16 : 20, GREEN, dx(6.5), greenY);

  // owner part
  const ox = P ? -2.7 : -4.8, oy = P ? -1.8 : -1.3;
  const head = new M.Circle({ radius: 0.3, color: GOLD });
  head.setFill(GOLD, 0.3);
  head.moveTo([ox, oy + 0.55, 0]);
  const body = R(0.8, 0.8, GOLD, ox, oy - 0.2, 0.3);
  const ownerTxt = F('OWNER', 24, GOLD, ox, oy - 0.9);
  const owner = new M.VGroup(head, body, ownerTxt);
  const sayLines = P
    ? [F('Open the lab', 30, W, 0.9, -1.2), F('earlier!', 30, W, 0.9, -1.8), F('I will pay.', 30, GOLD, 0.9, -2.4)]
    : [F('Open the lab earlier!', 34, W, 0.6, -0.85), F('I will pay for it.', 34, GOLD, 0.6, -1.5)];
  const say = new M.VGroup(...sayLines);
  const lossLines = P
    ? [F('Each closed day', 30, RED, 0, -3.6), F('= money lost', 30, RED, 0, -4.2)]
    : [F('Each closed day = money lost from classes', 28, RED, 0.6, -2.3)];
  const loss = new M.VGroup(...lossLines);
  const qLines = P
    ? [F('How do we buy', 40, GOLD, 0, -1.8), F('earlier days', 40, GOLD, 0, -2.6), F('in a smart way?', 40, GOLD, 0, -3.4)]
    : [F('How do we buy earlier days in a smart way?', 38, GOLD, 0, -1.6)];
  const question = new M.VGroup(...qLines);

  // ---------- beats ----------
  await until(S(0));
  await play(new M.FadeIn(bigLab));

  await until(S(1));
  await play(new M.Write(partLbl));

  await until(S(2));
  await play(new M.FadeOut(partLbl), new M.Indicate(bigLab));

  await until(S(3));
  await play(new M.FadeOut(bigLab), new M.FadeIn(smallLab), new M.FadeIn(jobsCard));

  await until(S(4));
  await play(new M.FadeOut(jobsCard), new M.FadeIn(layoutG));

  await until(S(5));
  await play(new M.Create(a1), new M.Create(a2));

  await until(S(6));
  await play(new M.FadeIn(wiringG));

  await until(S(7));
  await play(new M.FadeIn(benchG));

  await until(S(8));
  await play(new M.LaggedStart([new M.Create(a3), new M.Create(a4), new M.FadeIn(inspG), new M.Create(a5)]));

  await until(S(9));
  await play(new M.LaggedStart([
    new M.Indicate(a1), new M.Indicate(wiringG), new M.Indicate(a3),
    new M.Indicate(a2), new M.Indicate(benchG), new M.Indicate(a4)
  ]));

  await until(S(10));
  await play(new M.FadeIn(axis), new M.FadeIn(bL), new M.FadeIn(bWs), new M.Write(blueSum));

  await until(S(11));
  await play(new M.FadeIn(bI), new M.Transform(blueSum, blueSum7));

  await until(S(12));
  await play(new M.FadeIn(gL), new M.FadeIn(gB), new M.Write(greenSum));

  await until(S(13));
  await play(new M.FadeIn(gI), new M.Transform(greenSum, greenSum6));

  await until(S(14));
  await play(new M.Write(dayQ));

  await until(S(15));
  await play(new M.Indicate(inspG));

  await until(S(16));
  await play(new M.Transform(dayQ, day7), new M.Create(flagLine), new M.FadeIn(flagRect));

  await until(S(17));
  await play(new M.Write(critLbl), new M.Create(laneOutline));

  await until(S(18));
  await play(new M.LaggedStart([new M.Indicate(layoutG), new M.Indicate(wiringG), new M.Indicate(inspG)]));

  await until(S(19));
  await play(new M.LaggedStart([
    new M.Create(rb1), new M.Create(ra1), new M.Create(rb2),
    new M.Create(ra3), new M.Create(rb3), new M.Create(ra5)
  ]));

  await until(S(20));
  await play(new M.FadeIn(gap), new M.Write(freeLbl));

  await until(S(21));
  await play(new M.Indicate(benchG), new M.Indicate(freeLbl));

  await until(S(22));
  await play(new M.LaggedStart([new M.Indicate(dayQ), new M.Indicate(critLbl)]));

  await until(S(23));
  await play(new M.FadeOut(new M.VGroup(axis, bL, bWs, bI, gL, gB, gI, blueSum, greenSum,
    flagLine, flagRect, laneOutline, gap, freeLbl)));

  await until(S(24));
  await play(new M.FadeIn(owner), new M.Write(say));

  await until(S(25));
  await play(new M.FadeIn(loss));

  await until(S(26));
  await play(new M.FadeOut(new M.VGroup(owner, say, loss)), new M.Write(question));

  await until(E(26) - 1.0);
  await play(new M.FadeOut(new M.VGroup(
    smallLab, layoutG, wiringG, benchG, inspG, a1, a2, a3, a4, a5,
    rb1, rb2, rb3, ra1, ra3, ra5, critLbl, dayQ, question
  )));
}
