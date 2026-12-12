// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const X = C.cyan;
  const Y = C.pink;
  const GOLD = C.amber;
  const GREEN = C.green;
  const LAST = 39;
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const live = new Set();
  const enter = (m, runTime = 0.5) => { live.add(m); return new M.FadeIn(m, { runTime }); };
  const exit = (m, runTime = 0.35) => { live.delete(m); return new M.FadeOut(m, { runTime }); };
  const slide = (m, target, runTime = 0.8) => new M.Transform(m, target, { runTime });

  function label(s, size, color, center, width, height = 0.5, mono = false) {
    const t = T(s, size, color, mono, true);
    const k = Math.min(1, width / t.getWidth(), height / t.getHeight());
    if (k < 1) t.scale(k);
    return t.moveTo(center);
  }
  function card(w, h, center, color, fill, opacity) {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.16, color, strokeWidth: 2 });
    r.setFill(fill, opacity);
    return r.moveTo(center);
  }
  function tag(s, color, center, width) {
    const t = label(s, 20, color, pt(0, 0), width - 0.3, 0.34, true);
    const r = new M.RoundedRectangle({ width: Math.min(width, t.getWidth() + 0.36), height: 0.46, cornerRadius: 0.23, color, strokeWidth: 2 });
    r.setFill(C.bg, 0.92);
    r.moveTo(center);
    t.moveTo(center);
    return group(r, t);
  }

  // ---- the same two boxes and gold tokens as step 02 ----
  const BX = P ? [-1.65, 1.65] : [-4.75, -1.5];
  const BY = P ? 0.9 : -0.35;
  const BW = P ? 2.95 : 2.9, BH = 3.6;
  const pitch = P ? 0.26 : 0.25, rad = P ? 0.105 : 0.1;
  const slot = (side, i) => pt(BX[side] + (i % 10 - 4.5) * pitch, BY - BH / 2 + 0.3 + Math.floor(i / 10) * pitch);
  function token(side, i) {
    const d = new M.Circle({ radius: rad, color: side === 0 ? X : Y, strokeWidth: 1.2 });
    d.setFill(GOLD, 0.9);
    return d.moveTo(slot(side, i));
  }
  const boxes = [card(BW, BH, pt(BX[0], BY), X, X, 0.07), card(BW, BH, pt(BX[1], BY), Y, Y, 0.07)];
  const names = [
    label("PROJECT ONE", 24, X, pt(BX[0], BY + BH / 2 + 0.33), BW, 0.4),
    label("PROJECT TWO", 24, Y, pt(BX[1], BY + BH / 2 + 0.33), BW, 0.4)
  ];
  const amount = (side, s) => label(s, 30, side === 0 ? X : Y, pt(BX[side], BY - BH / 2 - 0.4), BW, 0.48, true);

  // ---- the tray: 100 tokens in ten rows of ten ----
  const TX = P ? 0 : 4.2, TY = P ? -3.5 : -0.35, TP = P ? 0.26 : 0.26;
  const trayFrame = card(10 * TP + 0.4, 10 * TP + 0.4, pt(TX, TY), GOLD, C.card, 0.6);
  let trayName = label("100 TOKENS: 10 ROWS OF 10", 22, GOLD, pt(TX, TY + 5 * TP + 0.55), 3.6, 0.36);
  const traySlot = i => pt(TX + (i % 10 - 4.5) * TP, TY + (Math.floor(i / 10) - 4.5) * TP);
  const coins = Array.from({ length: 100 }, (_, i) => {
    const d = new M.Circle({ radius: rad, color: GOLD, strokeWidth: 1.2 });
    d.setFill(GOLD, 0.9);
    return d.moveTo(traySlot(i));
  });

  // ---- calculation card (one at a time), same as step 02 ----
  const PAN = P ? { x: 0, y: -3.7, w: FW - 1.0, h: 2.0 } : { x: 4.25, y: -0.35, w: 4.8, h: 2.3 };
  function panel(title, rows, color) {
    const frame = card(PAN.w, PAN.h, pt(PAN.x, PAN.y), color, C.card, 0.95);
    const bar = card(0.08, PAN.h - 0.5, pt(PAN.x - PAN.w / 2 + 0.18, PAN.y), color, color, 0.9);
    return group(frame, bar,
      label(title, 22, color, pt(PAN.x, PAN.y + PAN.h / 2 - 0.38), PAN.w - 0.7, 0.36),
      ...rows.map(([s, ink = C.ink], i) =>
        label(s, rows.length === 1 ? 36 : 30, ink,
          pt(PAN.x, PAN.y - 0.22 + (rows.length - 1 - 2 * i) * 0.29), PAN.w - 0.7, 0.5, true)));
  }
  let readout = null;
  async function note(title, rows, color = GOLD, ...animations) {
    const previous = readout;
    readout = panel(title, rows, color);
    if (previous) await play(exit(previous, 0.22), ...animations);
    await play(enter(readout, 0.35), ...(previous ? [] : animations));
  }
  async function hideNote(...animations) {
    if (readout) await play(exit(readout, 0.25), ...animations);
    else if (animations.length) await play(...animations);
    readout = null;
  }

  // ---- intro card ----
  const intro = label("One fund, two projects", 48, GOLD, pt(0, P ? 0.6 : 0.4), FW - 1.4, 0.8);
  const partLine = label("Part 5 · From a decision to a linear program", 26, C.ink, pt(0, P ? -0.4 : -0.5), FW - 1.4, 0.45);

  // 0: welcome
  await until(S(0));
  await play(enter(intro, 0.6));

  // 1: part 5
  await until(S(1));
  await play(enter(partLine, 0.5));

  // 2: the tray of 100 tokens, ten rows of ten
  await until(S(2));
  coins.forEach(d => live.add(d));
  await play(exit(intro, 0.4), exit(partLine, 0.4), enter(trayFrame, 0.5), enter(trayName, 0.5));
  await play(new M.LaggedStart(coins.map(d => new M.FadeIn(d)), { lagRatio: 0.012, runTime: 1.5 }));

  // 3: the whole tray is the fund
  await until(S(3));
  await play(slide(trayName, label("THE FUND: 100 TOKENS", 22, GOLD, pt(TX, TY + 5 * TP + 0.55), 3.6, 0.36), 0.6));
  await play(new M.Indicate(trayName, { color: GOLD, scaleFactor: 1.1 }));

  // 4: two boxes beside the tray
  await until(S(4));
  await play(enter(boxes[0], 0.6), enter(names[0], 0.6));
  await play(enter(boxes[1], 0.6), enter(names[1], 0.6));

  // 5: divide all 100 tokens
  await until(S(5));
  await play(new M.Indicate(trayName, { color: GOLD, scaleFactor: 1.1 }));

  // 6: tokens left in the tray earn nothing
  const idle = tag("Left in the tray: earns 0", GOLD, pt(TX, TY - 5 * TP - 0.6), 3.9);
  await until(S(6));
  await play(enter(idle, 0.5));

  // 7: six rows move into Project One
  await until(S(7));
  await play(exit(idle, 0.3),
    new M.LaggedStart(coins.slice(0, 60).map((d, i) => slide(d, token(0, i), 0.6)), { lagRatio: 0.02, runTime: 1.6 }));

  // 8: 6 x 10 = 60
  const calcX = tag("6 × 10 = 60", X, pt(BX[0], BY + (P ? 0.6 : 0.55)), BW - 0.2);
  await until(S(8));
  await play(enter(calcX, 0.5));

  // 9: four rows into Project Two, 4 x 10 = 40
  const calcY = tag("4 × 10 = 40", Y, pt(BX[1], BY + (P ? 0.6 : 0.55)), BW - 0.2);
  await until(S(9));
  await play(new M.LaggedStart(coins.slice(60).map((d, i) => slide(d, token(1, i), 0.6)), { lagRatio: 0.03, runTime: 1.3 }));
  await play(enter(calcY, 0.5));

  // 10: the tray is empty
  await until(S(10));
  await play(exit(calcX, 0.4), exit(calcY, 0.4), new M.Indicate(trayFrame, { color: GOLD, scaleFactor: 1.05 }));

  // 11: holding
  await until(S(11));
  await note("Holding", [["Tokens in one project", C.ink]], GOLD, exit(trayFrame, 0.5), exit(trayName, 0.5));

  // 12: holdings 60 and 40
  let amX = amount(0, "Holding: 60"), amY = amount(1, "Holding: 40");
  await until(S(12));
  await play(enter(amX, 0.5), enter(amY, 0.5));

  // 13: short names
  await until(S(13));
  await note("Short names", [["Holdings change often", C.ink]], GOLD);

  // 14: x and y
  await until(S(14));
  await note("Two letters", [["x = Project One", X], ["y = Project Two", Y]], GOLD);

  // 15: labels x = 60, y = 40
  await until(S(15));
  await play(slide(amX, amount(0, "x = 60"), 0.6), slide(amY, amount(1, "y = 40"), 0.6));
  await play(new M.Indicate(amX, { color: X, scaleFactor: 1.12 }), new M.Indicate(amY, { color: Y, scaleFactor: 1.12 }));

  // 16: only one split
  await until(S(16));
  await note("One split", [["x = 60    y = 40", C.ink], ["Other splits are possible", GOLD]], GOLD);

  // 17: why does the split matter?
  await until(S(17));
  await note("A question", [["Why does the split matter?", GOLD]], GOLD);

  // 18: extra tokens, not the same
  await until(S(18));
  await note("Extra tokens", [["Each project earns extra", C.ink], ["Not the same amount", GOLD]], GOLD);

  // 19: teal rate card 4%
  const rateX = tag("gain rate 4%", X, pt(BX[0], BY + BH / 2 - 0.4), BW - 0.2);
  const rateY = tag("gain rate 7%", Y, pt(BX[1], BY + BH / 2 - 0.4), BW - 0.2);
  await until(S(19));
  await hideNote(enter(rateX, 0.5));
  await play(new M.Indicate(rateX, { color: X, scaleFactor: 1.1 }));

  // 20: 4 extra for every 100
  const GP = P ? 0.25 : 0.24;
  const GX = PAN.x, GY = P ? -3.5 : -0.2;
  const gridSlot = i => pt(GX + (i % 10 - 4.5) * GP, GY + (4.5 - Math.floor(i / 10)) * GP);
  const dots = Array.from({ length: 100 }, (_, i) => {
    const d = new M.Circle({ radius: GP * 0.32, color: C.muted, strokeWidth: 1 });
    d.setFill(C.muted, 0.35);
    return d.moveTo(gridSlot(i));
  });
  const dotGrid = group(...dots);
  const hi = (n, color) => group(...Array.from({ length: n }, (_, i) => {
    const d = new M.Circle({ radius: GP * 0.36, color, strokeWidth: 1.2 });
    d.setFill(color, 0.95);
    return d.moveTo(gridSlot(i));
  }));
  const gridLabelY = GY - 5 * GP - 0.42;
  const gridLabel = label("4 extra for every 100", 26, X, pt(GX, gridLabelY), 4.2, 0.42);
  const four = hi(4, X), seven = hi(7, Y);

  await until(S(20));
  await play(enter(dotGrid, 0.5), enter(gridLabel, 0.5));
  await play(enter(four, 0.6));

  // 21: violet rate card 7%
  await until(S(21));
  await play(exit(four, 0.4), enter(rateY, 0.5),
    slide(gridLabel, label("7 extra for every 100", 26, Y, pt(GX, gridLabelY), 4.2, 0.42), 0.5));
  await play(new M.Indicate(rateY, { color: Y, scaleFactor: 1.1 }));

  // 22: 7 extra for every 100
  await until(S(22));
  await play(enter(seven, 0.6));

  // 23: projected gain
  await until(S(23));
  await note("Projected gain", [["Extra tokens we hope to earn", GOLD]], GOLD,
    exit(seven, 0.4), exit(dotGrid, 0.4), exit(gridLabel, 0.4));

  // 24: projected = estimated
  await until(S(24));
  await note("Projected = estimated", [["Best guess, not a promise", GOLD]], GOLD);

  // 25: expected, not guaranteed
  await until(S(25));
  await note("The real gain", [["Could be higher or lower", C.ink], ["Expected, not guaranteed", GOLD]], GOLD);

  // 26: self-check
  await until(S(26));
  await note("Ask yourself", [["Which gain rate is higher?", GOLD]], GOLD);

  // 27: the answer: Project Two
  await until(S(27));
  await note("The answer", [["Project Two: 7%", Y], ["Project One: 4%", X]], Y);
  await play(new M.Indicate(rateY, { color: Y, scaleFactor: 1.15 }));

  // 28: why not all 100 in Project Two?
  await until(S(28));
  await note("A question", [["All 100 in Project Two?", Y]], Y,
    new M.Indicate(boxes[1], { color: Y, scaleFactor: 1.04 }));

  // 29: less certain
  await until(S(29));
  await note("Higher rate", [["Also less certain", GOLD]], GOLD);

  // 30: do not lose too much in one place
  await until(S(30));
  await note("If Project Two does badly", [["Do not lose too much", GOLD], ["in one place", GOLD]], GOLD);

  // 31: the shield
  const SH = P ? { x: 0, y: -2.05 } : { x: 0.85, y: BY + 0.45 };
  const shield = group(
    card(1.3, 1.0, pt(SH.x, SH.y), Y, Y, 0.15),
    label("SAFETY", 20, Y, pt(SH.x, SH.y + 0.17), 1.1, 0.3),
    label("RULE", 20, Y, pt(SH.x, SH.y - 0.17), 1.1, 0.3));
  const LIM = P ? { x: 2.35, y1: -1.9, y2: -2.3, w: 2.0 } : { x: 0.85, y1: BY - 0.45, y2: BY - 0.9, w: 1.5 };
  const limA = label("at most", 26, Y, pt(LIM.x, LIM.y1), LIM.w, 0.4);
  const limB = label("40% of fund", 26, Y, pt(LIM.x, LIM.y2), LIM.w, 0.4, true);
  await until(S(31));
  await play(enter(shield, 0.6));
  await play(new M.Indicate(shield, { color: Y, scaleFactor: 1.1 }));

  // 32: not too much in Project Two
  await until(S(32));
  await note("Safety rule", [["Not too much in Project Two", Y]], Y);

  // 33: at most 40% of the fund
  await until(S(33));
  await note("Its number", [["at most 40% of the fund", Y]], Y, enter(limA, 0.5), enter(limB, 0.5));

  // 34: the goal card
  await until(S(34));
  await note("Our goal", [["Largest projected gain", GOLD], ["Follow every rule", GREEN]], GOLD);

  // 35: operations research
  await until(S(35));
  await note("Operations research", [["Best of the allowed choices", GOLD]], GOLD);

  // 36: real life
  await until(S(36));
  await note("Same kind of choice", [["A family's savings", C.ink], ["A company's budget", C.ink]], GOLD);

  // 37: recap
  await until(S(37));
  await note("Remember", [["100 tokens · x and y", C.ink], ["4%  and  7%", GOLD]], GOLD,
    new M.Indicate(amX, { color: X, scaleFactor: 1.12 }), new M.Indicate(amY, { color: Y, scaleFactor: 1.12 }));
  await play(new M.Indicate(rateX, { color: X, scaleFactor: 1.1 }), new M.Indicate(rateY, { color: Y, scaleFactor: 1.1 }));

  // 38: one safety limit
  await until(S(38));
  await note("One safety limit", [["Project Two: at most 40%", Y]], Y,
    new M.Indicate(shield, { color: Y, scaleFactor: 1.1 }));

  // 39: first check
  await until(S(39));
  await note("First check", [["Every token in a box", GREEN]], GREEN,
    new M.Indicate(boxes[0], { color: X, scaleFactor: 1.03 }), new M.Indicate(boxes[1], { color: Y, scaleFactor: 1.03 }));

  await until(Math.max(S(LAST), E(LAST) - 0.6));
  await play(...[...live].map(m => exit(m, 0.5)));
}
