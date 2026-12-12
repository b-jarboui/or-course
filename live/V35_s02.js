// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const GOLD = '#f5c542', BLUE = '#4aa3ff', GREEN = '#5fd068', PURPLE = '#b07cff';
  const GREY = '#8a8f98', WHITE = '#ffffff', HI = '#ffe066', DARK = '#14161c';
  const pt = (x, y) => [x, y, 0];
  const tx = (s, size, color, x, y) => {
    const t = new M.Text({ text: s, fontSize: size, color: color || WHITE });
    t.moveTo(pt(x, y));
    return t;
  };
  const rect = (w, h, color, x, y, fillColor, fo) => {
    const r = new M.Rectangle({ width: w, height: h, color: color, strokeWidth: 3 });
    r.setFill(fillColor || color, fo === undefined ? 0.15 : fo);
    r.moveTo(pt(x, y));
    return r;
  };
  const line = (a, b, color, sw) => new M.Line({ start: pt(a[0], a[1]), end: pt(b[0], b[1]), color: color, strokeWidth: sw || 3 });
  const arrow = (a, b) => new M.Arrow({ start: pt(a[0], a[1]), end: pt(b[0], b[1]), color: GREY });
  const all = [];
  const keep = (...ms) => { ms.forEach(m => all.push(m)); return ms; };
  const drop = (m) => { const k = all.indexOf(m); if (k >= 0) all.splice(k, 1); };

  // ---------- layout (landscape / portrait) ----------
  const BW = 3.0, BH = 1.3, TW = 2.1, TH = 1.1;
  const pos = P
    ? { lay: [0, 4.2], wir: [-2, 1.8], ben: [2, 1.8], ins: [0, -0.7] }
    : { lay: [-5, 0], wir: [0, 1.6], ben: [0, -1.6], ins: [5, 0] };
  const edges = P
    ? [[[-0.5, 3.55], [-2, 2.5]], [[0.5, 3.55], [2, 2.5]], [[-2, 1.15], [-0.6, 0]], [[2, 1.15], [0.6, 0]]]
    : [[[-3.5, 0], [-1.55, 1.6]], [[-3.5, 0], [-1.55, -1.6]], [[1.5, 1.6], [3.45, 0.3]], [[1.5, -1.6], [3.45, -0.3]]];
  const tagPos = P
    ? { wir: { c: [-2.8, -0.7], s: [[-2.8, 1.15], [-2.8, -0.15]] },
        ben: { c: [2.8, -0.7], s: [[2.8, 1.15], [2.8, -0.15]] },
        lay: { c: [2.75, 4.2], s: [[1.5, 4.2], [1.7, 4.2]] } }
    : { wir: { c: [3.2, 1.95], s: [[1.5, 1.95], [2.15, 1.95]] },
        ben: { c: [3.2, -1.95], s: [[1.5, -1.95], [2.15, -1.95]] },
        lay: { c: [-5, -1.75], s: [[-5, -0.65], [-5, -1.2]] } };
  const lockP = P ? [0, 0.5] : [5, 1.15];
  const noCrashP = P ? [0, -1.65] : [5, -1.0];
  const cardP = P ? [0, -3.3] : [0, 0];
  const helpY = P ? -3.1 : 0.15, helpLY = P ? -3.8 : -0.5, helpDX = P ? 2.3 : 1.3;
  const qP = P ? [2.8, -1.75] : [4.75, -1.95];

  // ---------- project boxes with day blocks ----------
  const makeBox = (name, days, color, c) => {
    const r = rect(BW, BH, color, c[0], c[1]);
    const label = tx(name + '  ' + days + (days === 1 ? ' day' : ' days'), 24, WHITE, c[0], c[1] + 0.28);
    const bs = 0.36, gap = 0.12, totalW = days * bs + (days - 1) * gap;
    const blocks = [];
    for (let k = 0; k < days; k++) {
      const b = rect(bs, bs, color, c[0] - totalW / 2 + bs / 2 + k * (bs + gap), c[1] - 0.25, color, 0.75);
      blocks.push(b);
    }
    return { r, label, blocks };
  };
  const lay = makeBox('Layout', 2, GOLD, pos.lay);
  const wir = makeBox('Wiring', 4, BLUE, pos.wir);
  const ben = makeBox('Benches', 3, GREEN, pos.ben);
  const ins = makeBox('Inspection', 1, PURPLE, pos.ins);
  const arrows = edges.map(e => arrow(e[0], e[1]));

  // ---------- rush-quote tags ----------
  const makeTag = (tp, coins, days) => {
    const c = tp.c;
    const str = line(tp.s[0], tp.s[1], GOLD, 2);
    const r = rect(TW, TH, GOLD, c[0], c[1], DARK, 0.92);
    const head = tx('RUSH QUOTE', 16, GREY, c[0], c[1] + 0.36);
    const coin = tx('+' + coins + ' coins', 26, GOLD, c[0], c[1] + 0.03);
    const day = tx('-' + days + (days === 1 ? ' day' : ' days'), 24, WHITE, c[0], c[1] - 0.32);
    return { str, r, head, coin, day, parts: [str, r, head, coin, day] };
  };

  // ===== 0: the project diagram =====
  await until(S(0));
  const diagram = [
    lay.r, lay.label, ...lay.blocks, ...arrows.slice(0, 2),
    wir.r, wir.label, ...wir.blocks, ben.r, ben.label, ...ben.blocks,
    ...arrows.slice(2), ins.r, ins.label, ...ins.blocks
  ];
  keep(...diagram);
  await play(new M.LaggedStart(diagram.map(m => new M.FadeIn(m)), { lagRatio: 0.06 }));

  // ===== 1: longer hours, more workers =====
  await until(S(1));
  const hx = -helpDX, wx = 0, cx = helpDX;
  const clock = new M.Circle({ radius: 0.32, color: WHITE, strokeWidth: 3 });
  clock.moveTo(pt(hx, helpY));
  const hand1 = line([hx, helpY], [hx, helpY + 0.22], WHITE, 3);
  const hand2 = line([hx, helpY], [hx + 0.16, helpY], WHITE, 3);
  const lblH = tx('+ hours', 22, WHITE, hx, helpLY);
  const people = [];
  [-0.3, 0, 0.3].forEach(dx => {
    const head = new M.Circle({ radius: 0.09, color: WHITE, strokeWidth: 2 });
    head.setFill(WHITE, 0.9);
    head.moveTo(pt(wx + dx, helpY + 0.15));
    const body = rect(0.2, 0.26, WHITE, wx + dx, helpY - 0.12, WHITE, 0.9);
    people.push(head, body);
  });
  const lblW = tx('+ workers', 22, WHITE, wx, helpLY);
  const help1 = [clock, hand1, hand2, lblH, ...people, lblW];
  keep(...help1);
  await play(new M.LaggedStart(help1.map(m => new M.FadeIn(m)), { lagRatio: 0.08 }));

  // ===== 2: ends sooner, but costs money =====
  await until(S(2));
  const coinC = new M.Circle({ radius: 0.3, color: GOLD, strokeWidth: 3 });
  coinC.setFill(GOLD, 0.85);
  coinC.moveTo(pt(cx, helpY));
  const coinIn = new M.Circle({ radius: 0.18, color: '#a8801c', strokeWidth: 2 });
  coinIn.moveTo(pt(cx, helpY));
  const lblC = tx('+ coins', 22, GOLD, cx, helpLY);
  keep(coinC, coinIn, lblC);
  await play(new M.FadeIn(coinC), new M.FadeIn(coinIn), new M.FadeIn(lblC), new M.Indicate(wir.r, { color: HI }));

  // ===== 3: a rush quote (wiring tag appears) =====
  await until(S(3));
  const help = [...help1, coinC, coinIn, lblC];
  help.forEach(drop);
  const tW = makeTag(tagPos.wir, 12, 2);
  keep(...tW.parts);
  await play(...help.map(m => new M.FadeOut(m)), new M.Create(tW.str), new M.FadeIn(tW.r),
    new M.FadeIn(tW.head), new M.FadeIn(tW.coin), new M.FadeIn(tW.day));

  // ===== 4: look at the tag on the blue box =====
  await until(S(4));
  await play(new M.Indicate(tW.r, { color: HI }), new M.Indicate(tW.head, { color: HI }));

  // ===== 5: 12 coins more, 2 days sooner =====
  await until(S(5));
  await play(new M.LaggedStart([new M.Indicate(tW.coin, { color: HI }), new M.Indicate(tW.day, { color: HI })], { lagRatio: 0.6 }));

  // ===== 6: wiring from 4 days down to 2 =====
  await until(S(6));
  const w2 = tx('Wiring  2 days', 24, HI, pos.wir[0], pos.wir[1] + 0.28);
  await play(new M.FadeOut(wir.blocks[2]), new M.FadeOut(wir.blocks[3]), new M.Transform(wir.label, w2));
  drop(wir.blocks[2]); drop(wir.blocks[3]);

  // ===== 7: the name: crashing =====
  await until(S(7));
  const card = rect(3.4, 1.4, HI, cardP[0], cardP[1], DARK, 0.92);
  const word = tx('CRASHING', 42, HI, cardP[0], cardP[1] + 0.25);
  keep(card, word);
  await play(new M.Create(card), new M.Write(word));

  // ===== 8: definition =====
  await until(S(8));
  const defn = tx('pay more  =  fewer days', 24, WHITE, cardP[0], cardP[1] - 0.35);
  keep(defn);
  await play(new M.FadeIn(defn));

  // ===== 9: remember the word =====
  await until(S(9));
  await play(new M.Indicate(word, { color: GOLD }));

  // ===== 10: real life; wiring back to 4 days =====
  await until(S(10));
  const w4 = tx('Wiring  4 days', 24, WHITE, pos.wir[0], pos.wir[1] + 0.28);
  keep(wir.blocks[2], wir.blocks[3]);
  await play(new M.FadeIn(wir.blocks[2]), new M.FadeIn(wir.blocks[3]), new M.Transform(wir.label, w4));

  // ===== 11: tag on the gold layout box =====
  await until(S(11));
  const tL = makeTag(tagPos.lay, 9, 1);
  keep(...tL.parts);
  await play(new M.Create(tL.str), new M.FadeIn(tL.r), new M.FadeIn(tL.head), new M.FadeIn(tL.coin), new M.FadeIn(tL.day));

  // ===== 12: layout 2 -> 1 day, 9 coins =====
  await until(S(12));
  await play(new M.LaggedStart([new M.Indicate(tL.day, { color: HI }), new M.Indicate(tL.coin, { color: HI })], { lagRatio: 0.6 }));

  // ===== 13: tag on the green bench box =====
  await until(S(13));
  const tB = makeTag(tagPos.ben, 4, 1);
  keep(...tB.parts);
  await play(new M.Create(tB.str), new M.FadeIn(tB.r), new M.FadeIn(tB.head), new M.FadeIn(tB.coin), new M.FadeIn(tB.day));

  // ===== 14: benches 3 -> 2 days, 4 coins =====
  await until(S(14));
  await play(new M.LaggedStart([new M.Indicate(tB.day, { color: HI }), new M.Indicate(tB.coin, { color: HI })], { lagRatio: 0.6 }));

  // ===== 15: purple inspection box, no tag =====
  await until(S(15));
  await play(new M.Indicate(ins.r, { color: HI }), new M.Indicate(ins.label, { color: HI }));

  // ===== 16: inspection cannot be crashed =====
  await until(S(16));
  const shackle = new M.Circle({ radius: 0.12, color: GREY, strokeWidth: 4 });
  shackle.moveTo(pt(lockP[0], lockP[1] + 0.08));
  const lockBody = rect(0.36, 0.28, GREY, lockP[0], lockP[1] - 0.1, GREY, 1);
  const noCrash = tx('cannot crash', 22, GREY, noCrashP[0], noCrashP[1]);
  keep(shackle, lockBody, noCrash);
  await play(new M.FadeIn(shackle), new M.FadeIn(lockBody), new M.FadeIn(noCrash));

  // ===== 17: three offers =====
  await until(S(17));
  await play(new M.LaggedStart([tW.r, tL.r, tB.r].map(r => new M.Indicate(r, { color: HI })), { lagRatio: 0.4 }));

  // ===== 18: which looks cheapest? =====
  await until(S(18));
  await play(new M.LaggedStart([tW.coin, tL.coin, tB.coin].map(t => new M.Indicate(t, { color: HI })), { lagRatio: 0.4 }));

  // ===== 19: benches, 4 coins - but careful =====
  await until(S(19));
  const bc = tagPos.ben.c;
  const glow = new M.Rectangle({ width: TW + 0.25, height: TH + 0.25, color: HI, strokeWidth: 4 });
  glow.moveTo(pt(bc[0], bc[1]));
  const qm = tx('?', 40, HI, qP[0], qP[1]);
  keep(glow, qm);
  await play(new M.Create(glow), new M.FadeIn(qm));

  // ===== 20: recap: crashing =====
  await until(S(20));
  await play(new M.Indicate(word, { color: GOLD }), new M.Indicate(defn, { color: HI }));

  // ===== 21: next: same scale =====
  await until(S(21));
  await play(new M.LaggedStart([tW.coin, tL.coin, tB.coin].map(t => new M.Indicate(t, { color: GOLD })), { lagRatio: 0.3 }));

  await until(E(21) - 0.9);
  await play(...all.map(m => new M.FadeOut(m)));
}
