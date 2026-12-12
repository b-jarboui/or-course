// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const X = C.cyan;
  const Y = C.pink;
  const GOLD = C.amber;
  const GREEN = C.green;
  const RED = "#fb7185";
  const LAST = 36;
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const live = new Set();
  const enter = (m, runTime = 0.5) => { live.add(m); return new M.FadeIn(m, { runTime }); };
  const exit = (m, runTime = 0.35) => { live.delete(m); return new M.FadeOut(m, { runTime }); };
  const slide = (m, target, runTime = 0.8) => new M.Transform(m, target, { runTime });
  const mid = (i, f = 0.5) => S(i) + f * (E(i) - S(i));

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
  // a formula built from separate parts, so one part (like "=") can be pulsed alone
  function formula(parts, center, maxW, maxH) {
    const ts = parts.map(([s, c]) => T(s, 72, c, true, true));
    const gap = 0.24;
    const total = () => ts.reduce((a, t) => a + t.getWidth(), 0);
    const h = Math.max(...ts.map(t => t.getHeight()));
    const k = Math.min(1, maxW / (total() + gap * (ts.length - 1)), maxH / h);
    if (k < 1) ts.forEach(t => t.scale(k));
    const w = total() + gap * k * (ts.length - 1);
    let x = center[0] - w / 2;
    ts.forEach(t => { const tw = t.getWidth(); t.moveTo(pt(x + tw / 2, center[1])); x += tw + gap * k; });
    return ts;
  }

  // ---- two project boxes with gold tokens (ten per row, filled from the bottom) ----
  const BX = P ? [-1.65, 1.65] : [-4.75, -1.5];
  const BY = P ? 0.9 : -0.35;
  const BW = P ? 2.95 : 2.9, BH = 3.6;
  const pitch = P ? 0.26 : 0.25, rad = P ? 0.105 : 0.1;
  const slot = (side, i) => pt(BX[side] + (i % 10 - 4.5) * pitch, BY - BH / 2 + 0.3 + Math.floor(i / 10) * pitch);
  function token(side, i, color = GOLD, opacity = 0.9) {
    const d = new M.Circle({ radius: rad, color: side === 0 ? X : Y, strokeWidth: 1.2 });
    d.setFill(color, opacity);
    return d.moveTo(slot(side, i));
  }
  const boxes = [card(BW, BH, pt(BX[0], BY), X, X, 0.07), card(BW, BH, pt(BX[1], BY), Y, Y, 0.07)];
  const names = [
    label("PROJECT ONE", 24, X, pt(BX[0], BY + BH / 2 + 0.33), BW, 0.4),
    label("PROJECT TWO", 24, Y, pt(BX[1], BY + BH / 2 + 0.33), BW, 0.4)
  ];
  const one = Array.from({ length: 60 }, (_, i) => token(0, i));
  const two = Array.from({ length: 40 }, (_, i) => token(1, i));
  const amount = (side, n, color = side === 0 ? X : Y) =>
    label(`${side === 0 ? "x" : "y"} = ${n}`, 30, color, pt(BX[side], BY - BH / 2 - 0.4), BW, 0.48, true);
  const amX = amount(0, 60), amY = amount(1, 40);

  // ---- the empty fund tray (nothing new is ever added) ----
  // below the calculation card (it was in the title band on laptop)
  const TR = P ? { x: 0, y: -5.35, w: 3.6, h: 0.6 } : { x: 4.25, y: -2.5, w: 3.3, h: 0.7 };
  const tray = card(TR.w, TR.h, pt(TR.x, TR.y), GOLD, GOLD, 0.06);
  const trayText = label("FUND TRAY: empty", 22, GOLD, pt(TR.x, TR.y), TR.w - 0.4, TR.h - 0.22);

  // ---- calculation card (one at a time) ----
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

  // 0: the two boxes, 60 and 40, and the empty tray
  await until(S(0));
  await play(enter(boxes[0], 0.5), enter(boxes[1], 0.5), enter(names[0], 0.5), enter(names[1], 0.5),
    enter(tray, 0.5), enter(trayText, 0.5));
  one.concat(two).forEach(d => live.add(d));
  await play(new M.LaggedStart(one.concat(two).map(d => new M.FadeIn(d)), { lagRatio: 0.01, runTime: 1.4 }),
    enter(amX, 0.6), enter(amY, 0.6));
  await note("Two holdings", [["x = 60    y = 40", C.ink]], GOLD);

  await until(S(1));
  await note("Use the whole fund", [["No more, no less", GOLD]], GOLD);

  await until(S(2));
  await note("Add the two holdings", [["60 + 40 = 100", GREEN]], GREEN,
    new M.Indicate(amX, { color: X, scaleFactor: 1.12 }), new M.Indicate(amY, { color: Y, scaleFactor: 1.12 }));

  await until(S(3));
  await note("Size of the fund", [["100 tokens: all used", GREEN]], GREEN,
    new M.Indicate(boxes[0], { color: GREEN, scaleFactor: 1.03 }), new M.Indicate(boxes[1], { color: GREEN, scaleFactor: 1.03 }));

  await until(S(4));
  await note("Check by subtraction", [["100 − 60", GOLD]], GOLD);

  await until(S(5));
  await note("Project Two gets", [["100 − 60 = 40", GOLD]], GOLD, new M.Indicate(amY, { color: GOLD, scaleFactor: 1.15 }));

  await until(S(6));
  await note("Choose x, the fund fixes y", [["x = 60   →   y = 40", GOLD]], GOLD,
    new M.Indicate(amX, { color: X, scaleFactor: 1.15 }));
  await play(new M.Indicate(amY, { color: Y, scaleFactor: 1.15 }));

  // 7-13: move ten tokens, 70 and 30
  await until(S(7));
  await note("Another split", [["Move 10: Two → One", Y]], Y);
  const moving = two.slice(30, 40);
  await play(new M.LaggedStart(moving.map((d, k) => slide(d, token(0, 60 + k), 0.7)), { lagRatio: 0.12, runTime: 1.6 }));

  await until(S(8));
  await note("Nothing new is added", [["Same 100 tokens", GREEN]], GREEN,
    new M.Indicate(tray, { color: GOLD, scaleFactor: 1.05 }));

  await until(S(9));
  await note("Project One", [["60 + 10 = 70", X]], X, slide(amX, amount(0, 70), 0.6));

  await until(S(10));
  await note("Project Two", [["40 − 10 = 30", Y]], Y, slide(amY, amount(1, 30), 0.6));

  await until(S(11));
  await note("New holdings", [["x = 70    y = 30", C.ink]], GOLD);

  await until(S(12));
  await note("Check the total", [["70 + 30 = 100", GREEN]], GREEN);

  await until(S(13));
  await note("Split 70, 30", [["Whole fund used", GREEN]], GREEN,
    new M.Indicate(boxes[0], { color: GREEN, scaleFactor: 1.03 }), new M.Indicate(boxes[1], { color: GREEN, scaleFactor: 1.03 }));

  // 14-18: the common mistake
  const ghosts = Array.from({ length: 10 }, (_, k) => token(1, 30 + k, RED, 0.3));
  const ghostGroup = group(...ghosts);
  await until(S(14));
  await note("Careful", [["A common mistake", RED]], RED);

  await until(S(15));
  await note("Common mistake", [["x = 70,  y = 40", RED]], RED, enter(ghostGroup, 0.6), slide(amY, amount(1, 40, RED), 0.6));

  await until(S(16));
  await note("Add them", [["70 + 40 = 110", RED]], RED);

  await until(S(17));
  await note("10 tokens too many", [["We do not have them", RED]], RED, new M.Indicate(ghostGroup, { color: RED, scaleFactor: 1.05 }));

  await until(S(18));
  await note("One up, one down", [["+10 here,  −10 there", GOLD]], GOLD, exit(ghostGroup, 0.5), slide(amY, amount(1, 30), 0.6));

  // 19-21: self-check 80 and ?
  await until(S(19));
  await note("Ask yourself", [["80 + ? = 100", GOLD]], GOLD);

  await until(S(20));
  await note("The answer: 20", [["100 − 80 = 20", GOLD]], GOLD);

  await until(S(21));
  await note("Whole fund used", [["80 + 20 = 100", GREEN]], GREEN);

  // 22-26: the budget rule in letters
  await until(S(22));
  await note("Use our two letters", [["x  and  y", GOLD]], GOLD);

  await until(S(23));
  await note("Remember", [["x = Project One", X], ["y = Project Two", Y]], GOLD,
    new M.Indicate(boxes[0], { color: X, scaleFactor: 1.03 }), new M.Indicate(boxes[1], { color: Y, scaleFactor: 1.03 }));
  await play(new M.Indicate(amX, { color: X, scaleFactor: 1.12 }), new M.Indicate(amY, { color: Y, scaleFactor: 1.12 }));

  // the rules replace the boxes, big, in the same area
  const RC = P ? { x: 0, y: 0.6, w: 7.0, up: 1.5 } : { x: -3.1, y: -0.35, w: 5.6, up: 1.15 };
  const rule = formula([["x", X], ["+", C.ink], ["y", Y], ["=", GREEN], ["100", GREEN]],
    pt(RC.x, RC.y + RC.up), RC.w, P ? 1.1 : 1.0);
  const [ruleX, , ruleY, ruleEq] = rule;

  await until(S(24));
  await play(...[...boxes, ...names, ...one, ...two, amX, amY, tray, trayText].map(m => exit(m, 0.4)));
  await play(new M.LaggedStart(rule.map(t => enter(t, 0.4)), { lagRatio: 0.15, runTime: 1.0 }));
  await note("Budget rule", [["the whole fund", GREEN]], GREEN);

  await until(S(25));
  await note("The equals sign", [["exactly 100", GREEN]], GREEN, new M.Indicate(ruleEq, { color: GOLD, scaleFactor: 1.4 }));

  await until(S(26));
  await note("In other words", [["holdings add up to 100", GREEN]], GREEN,
    new M.Indicate(ruleX, { color: X, scaleFactor: 1.2 }), new M.Indicate(ruleY, { color: Y, scaleFactor: 1.2 }));

  // 27-30: no negative holdings
  const rowY = RC.y - (P ? 0.1 : 0.4);
  const nx = label("x ≥ 0", 60, X, pt(RC.x - RC.w / 4, rowY), RC.w / 2 - 0.3, 0.75, true);
  const ny = label("y ≥ 0", 60, Y, pt(RC.x + RC.w / 4, rowY), RC.w / 2 - 0.3, 0.75, true);
  const minusY = RC.y - (P ? 1.45 : 1.6);
  const minusTok = new M.Circle({ radius: 0.36, color: RED, strokeWidth: 2 });
  minusTok.setFill(RED, 0.15);
  minusTok.moveTo(pt(RC.x - RC.w / 2 + 0.7, minusY));
  const minusText = label("−5", 30, RED, pt(RC.x - RC.w / 2 + 0.7, minusY), 0.55, 0.4, true);
  const minusNote = label("not possible", 26, RED, pt(RC.x - RC.w / 2 + 0.7, minusY - 0.6), 2.0, 0.32);
  const zeroNote = label("Smallest holding: 0", 30, GOLD, pt(RC.x + 0.75, minusY), RC.w - 2.0, 0.45);

  await until(S(27));
  await note("One more rule", [["No negative holdings", GOLD]], GOLD);

  await until(S(28));
  await note("Minus 5 tokens?", [["Not possible", RED]], RED,
    enter(minusTok, 0.5), enter(minusText, 0.5), enter(minusNote, 0.5));
  await until(mid(28, 0.55));
  await play(enter(zeroNote, 0.5));

  await until(S(29));
  await play(exit(minusTok), exit(minusText), exit(minusNote), exit(zeroNote), enter(nx, 0.5));
  await until(mid(29, 0.5));
  await play(enter(ny, 0.5));

  await until(S(30));
  await note("We write", [["x ≥ 0", X], ["y ≥ 0", Y]], GOLD,
    new M.Indicate(nx, { color: X, scaleFactor: 1.12 }), new M.Indicate(ny, { color: Y, scaleFactor: 1.12 }));

  // 31-33: self-check the split 100 and 0
  await until(S(31));
  await note("Ask yourself", [["x = 100,  y = 0 ?", GOLD]], GOLD);

  await until(S(32));
  await note("Yes", [["100 + 0 = 100", GREEN], ["0 is not negative", GREEN]], GREEN,
    new M.Indicate(ruleEq, { color: GREEN, scaleFactor: 1.3 }));
  await play(new M.Indicate(ny, { color: GREEN, scaleFactor: 1.12 }));

  await until(S(33));
  await note("Split 100, 0", [["All in Project One", X], ["Nothing in Project Two", Y]], GOLD);

  // 34-36: recap and lead to the next step
  await until(S(34));
  await note("Remember", [["x + y = 100", GREEN], ["x ≥ 0,  y ≥ 0", GOLD]], GREEN,
    new M.Indicate(ruleEq, { color: GOLD, scaleFactor: 1.3 }));
  await play(new M.Indicate(nx, { color: X, scaleFactor: 1.1 }), new M.Indicate(ny, { color: Y, scaleFactor: 1.1 }));

  await until(S(35));
  await note("Not every split yet", [["One more limit to add", GOLD]], GOLD);

  await until(S(36));
  await note("Next", [["Project Two's limit", Y]], Y,
    new M.Indicate(ruleY, { color: Y, scaleFactor: 1.25 }), new M.Indicate(ny, { color: Y, scaleFactor: 1.12 }));

  await until(Math.max(S(LAST), E(LAST) - 0.6));
  await play(...[...live].map(m => exit(m, 0.5)));
}
