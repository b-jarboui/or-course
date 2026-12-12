// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const X = C.cyan;
  const Y = C.pink;
  const GOLD = C.amber;
  const GREEN = C.green;
  const RED = "#fb7185";
  const LAST = 44;
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const line = (a, b, color, w = 2) => new M.Line({ start: a, end: b, color, strokeWidth: w });
  const live = new Set();
  let readout = null;
  const enter = (m, runTime = 0.5) => { live.add(m); return new M.FadeIn(m, { runTime }); };
  const exit = (m, runTime = 0.35) => { live.delete(m); return new M.FadeOut(m, { runTime }); };
  const slide = (m, target, runTime = 0.8) => new M.Transform(m, target, { runTime });
  const clearAll = async (runTime = 0.5) => { await play(...[...live].map(m => exit(m, runTime))); readout = null; };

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
  function disc(center, radius, color, opacity = 1) {
    const d = new M.Circle({ radius, color, strokeWidth: 1.2 });
    d.setFill(color, opacity);
    return d.moveTo(center);
  }

  // ---- calculation card (same as steps 01-04) ----
  const PAN = P ? { x: 0, y: -4.45, w: FW - 1.0, h: 1.9 } : { x: 4.25, y: -0.45, w: 4.8, h: 2.3 };
  function panel(title, rows, color) {
    const frame = card(PAN.w, PAN.h, pt(PAN.x, PAN.y), color, C.card, 0.95);
    const bar = card(0.08, PAN.h - 0.5, pt(PAN.x - PAN.w / 2 + 0.18, PAN.y), color, color, 0.9);
    return group(frame, bar,
      label(title, 22, color, pt(PAN.x, PAN.y + PAN.h / 2 - 0.38), PAN.w - 0.7, 0.36),
      ...rows.map(([s, ink = C.ink], i) =>
        label(s, rows.length === 1 ? 36 : 30, ink,
          pt(PAN.x, PAN.y - 0.22 + (rows.length - 1 - 2 * i) * 0.29), PAN.w - 0.7, 0.5, true)));
  }
  async function note(title, rows, color = GOLD, ...animations) {
    const previous = readout;
    readout = panel(title, rows, color);
    if (previous) await play(exit(previous, 0.22), ...animations);
    await play(enter(readout, 0.35), ...(previous ? [] : animations));
  }

  // ---- gain counter above the calculation card ----
  const CNT = P ? { x: 0, y: 3.75, w: FW - 1.0, h: 0.75 } : { x: 4.25, y: 1.55, w: 4.8, h: 0.8 };
  const cntFrame = card(CNT.w, CNT.h, pt(CNT.x, CNT.y), GOLD, C.card, 0.95);
  const cntText = (s) => label(s, 30, GOLD, pt(CNT.x, CNT.y), CNT.w - 0.5, 0.46, true);
  const cnt = cntText("Gain: 4.90");

  // ================= the graph of step 03 =================
  const GX = P ? -2.6 : -4.6, GY = P ? -2.6 : -2.75, GS = P ? 5.0 : 4.7;
  const xy = (x, y) => pt(GX + GS * x / 100, GY + GS * y / 100);
  const ticks = [], grid = [];
  for (let v = 0; v <= 100; v += 10) {
    const a = xy(v, 0), b = xy(0, v);
    ticks.push(line(pt(a[0], a[1] - 0.065), pt(a[0], a[1] + 0.065), X, 1.3),
      label(String(v), 14, X, pt(a[0], a[1] - 0.25), 0.36, 0.25));
    if (v > 0) {
      ticks.push(line(pt(b[0] - 0.065, b[1]), pt(b[0] + 0.065, b[1]), Y, 1.3),
        label(String(v), 14, Y, pt(b[0] - 0.29, b[1]), 0.36, 0.25));
      grid.push(line(xy(v, 0), xy(v, 100), "#263447", 0.75), line(xy(0, v), xy(100, v), "#263447", 0.75));
    }
  }
  const xName = label("x = Project One (tokens)", 19, X, pt(GX + GS / 2, GY - 0.62), GS + 0.3, 0.32);
  const yName = label("y = Project Two (tokens)", 19, Y, pt(0, 0), GS + 0.3, 0.32);
  if (P) yName.moveTo(pt(GX + GS / 2, GY + GS + 0.45));
  else { yName.rotate(Math.PI / 2); yName.moveTo(pt(GX - 0.85, GY + GS / 2)); }
  const axes = group(...grid, line(xy(0, 0), xy(100, 0), X, 3), line(xy(0, 0), xy(0, 100), Y, 3), ...ticks, xName, yName);
  const budget = line(xy(0, 100), xy(100, 0), X, 3);
  const exposure = new M.DashedLine({ start: xy(0, 40), end: xy(100, 40), color: Y, strokeWidth: 2.4 });
  // left end, above the guide: it covered the (60, 40) label before
  const expLabel = label("y = 40", 19, Y, xy(12, 46), 1.2, 0.32);
  const segGlow = line(xy(100, 0), xy(60, 40), "#145C3C", 11);
  const seg = line(xy(100, 0), xy(60, 40), GREEN, 5.5);
  const q80 = xy(80, 20);
  const feasName = label("Feasible", 18, GREEN, pt(q80[0] + 0.75, q80[1] + 0.25), 1.2, 0.3);
  const ptLabel = (x, y, s, color, ox, oy) => {
    const q = xy(x, y);
    return label(s, 16, color, pt(q[0] + ox, q[1] + oy), 1.3, 0.3, true);
  };
  const p70 = group(disc(xy(70, 30), 0.07, GREEN), ptLabel(70, 30, "(70, 30)", GREEN, -0.62, -0.3));
  const p60 = group(disc(xy(60, 40), 0.07, GREEN), ptLabel(60, 40, "(60, 40)", GREEN, 0.62, 0.3));
  const marker = (x, y) => group(disc(xy(x, y), 0.16, C.ink, 0.18), disc(xy(x, y), 0.085, C.ink));

  await until(S(0));
  await play(enter(axes, 0.7));
  await play(enter(budget, 0.5), enter(exposure, 0.5), enter(expLabel, 0.5), enter(segGlow, 0.5), enter(seg, 0.5), enter(feasName, 0.5));
  await note("Feasible splits", [["Every point on the green line", GREEN]], GREEN);

  await until(S(1));
  await note("Is 60 / 40 the best?", [["60 / 40 gives 5.2", GOLD], ["70 / 30 gives 4.9", C.ink]], GOLD, enter(p70, 0.5), enter(p60, 0.5));

  await until(S(2));
  await note("One small move", [["Think about one token", GOLD]], GOLD);

  const m = marker(70, 30);
  await until(S(3));
  await note("Start", [["x = 70    y = 30", C.ink]], GOLD, enter(m, 0.4));

  await until(S(4));
  await note("Projected gain", [["Gain 4.9", GOLD]], GOLD, enter(cntFrame, 0.5), enter(cnt, 0.5));

  await until(S(5));
  await note("One token moves", [["Project One → Project Two", C.ink]], GOLD, slide(m, marker(69, 31), 0.6));

  await until(S(6));
  await note("New split", [["70 / 30 → 69 / 31", C.ink], ["69 + 31 = 100", GREEN]], GREEN);

  await until(S(7));
  await note("Still feasible", [["69 + 31 = 100", GREEN], ["31 ≤ 40", GREEN]], GREEN);

  await until(S(8));
  await note("Projected gain?", [["Token by token", GOLD]], GOLD);

  await until(S(9));
  await note("Project One loses", [["− 0.04", X]], X);

  await until(S(10));
  await note("Project Two gains", [["+ 0.07", Y]], Y);

  await until(S(11));
  await note("The change", [["0.07 − 0.04", GOLD]], GOLD);

  const q69 = xy(69, 31);
  const plusTag = tag("+0.03", GOLD, pt(q69[0] - 0.9, q69[1] + 0.85), 1.3);
  await until(S(12));
  await note("Each move", [["0.07 − 0.04 = 0.03", GOLD]], GOLD, enter(plusTag, 0.5));

  await until(S(13));
  await note("One move", [["4.90 → 4.93", GOLD]], GOLD, slide(cnt, cntText("Gain: 4.93"), 0.5));

  await until(S(14));
  await note("The important idea", [["Listen carefully", GOLD]], GOLD, new M.Indicate(plusTag, { color: GOLD }));

  await until(S(15));
  await note("Every token to Project Two", [["+ 0.03 to the gain", GOLD]], GOLD, new M.Indicate(m, { color: GOLD }));

  await until(S(16));
  await note("In other words", [["Better rate → more gain", Y]], Y, new M.Indicate(seg, { color: Y, scaleFactor: 1 }));

  await until(S(17));
  await note("Repeat the move", [["As often as the rules allow", GOLD]], GOLD, new M.Indicate(exposure, { color: Y, scaleFactor: 1 }));

  await until(S(18));
  await note("How many moves?", [["y starts at 30", Y], ["Limit: y ≤ 40", Y]], Y, new M.Indicate(expLabel, { color: Y }));

  await until(S(19));
  await note("Moves allowed", [["40 − 30 = 10", Y]], Y);

  await until(S(20));
  await note("Your turn", [["10 moves × 0.03 each", GOLD], ["New gain = ?", C.ink]], GOLD);

  // ---- YOUR TURN card with a countdown ring ----
  const TH = P ? PAN.h : PAN.h + 0.5;
  const tcx = PAN.x, tcy = PAN.y;
  const turnFrame = card(PAN.w, TH, pt(tcx, tcy), GOLD, C.card, 0.97);
  const turnTitle = label("YOUR TURN", 26, GOLD, pt(tcx - 0.35, tcy + TH / 2 - 0.42), PAN.w - 1.8, 0.42);
  const rowY = P ? [tcy - 0.12, tcy - 0.6] : [tcy - 0.2, tcy - 0.85];
  const turnRow1 = label("10 × 0.03 = ?", 34, C.ink, pt(tcx, rowY[0]), PAN.w - 0.6, P ? 0.42 : 0.52, true);
  const turnRow2 = label("4.9 + ? = ?", 34, GOLD, pt(tcx, rowY[1]), PAN.w - 0.6, P ? 0.42 : 0.52, true);
  const turn = [turnFrame, turnTitle, turnRow1, turnRow2];
  const RC = pt(tcx + PAN.w / 2 - 0.55, tcy + TH / 2 - 0.47);
  const ring = Array.from({ length: 12 }, (_, k) => {
    const a = Math.PI / 2 - k * 2 * Math.PI / 12;
    return disc(pt(RC[0] + 0.28 * Math.cos(a), RC[1] + 0.28 * Math.sin(a)), 0.05, GOLD, 0.95);
  });
  await until(S(21));
  const prev = readout;
  readout = null;
  await play(...(prev ? [exit(prev, 0.25)] : []), ...turn.map(o => enter(o, 0.4)), ...ring.map(d => enter(d, 0.4)));
  {
    const t0 = S(21) + 0.6;
    const span = Math.max(1.2, E(21) - t0 - 0.3);
    const dt = span / ring.length;
    for (let k = 0; k < ring.length; k++) {
      await until(t0 + k * dt);
      await play(exit(ring[k], Math.min(0.4, dt * 0.8)));
    }
  }

  await until(S(22));
  await play(...turn.map(o => exit(o, 0.3)), ...ring.filter(d => live.has(d)).map(d => exit(d, 0.3)));
  await note("Let us check", [["10 × 0.03 = 0.3", GOLD]], GOLD);

  await until(S(23));
  await note("New gain", [["4.9 + 0.3 = 5.2", GOLD]], GOLD);

  const best = group(disc(xy(60, 40), 0.2, GOLD, 0.22), disc(xy(60, 40), 0.1, GOLD));
  await until(S(24));
  await play(exit(plusTag, 0.3), slide(m, marker(68, 32), 0.3), slide(cnt, cntText("Move 2   Gain 4.96"), 0.3));
  for (let k = 3; k <= 10; k++) {
    await play(slide(m, marker(70 - k, 30 + k), 0.28),
      slide(cnt, cntText(`Move ${k}   Gain ${(4.9 + 0.03 * k).toFixed(2)}`), 0.28));
  }
  await note("We reach", [["x = 60    y = 40", C.ink]], GOLD, enter(best, 0.5), slide(cnt, cntText("Gain: 5.20"), 0.4));

  await until(S(25));
  await note("Along the green line", [["4.9 → 5.2", GOLD]], GOLD, new M.Indicate(seg, { color: GREEN, scaleFactor: 1 }));

  const q41 = xy(59, 41);
  const gc = pt(q41[0], q41[1] + 0.14);
  const ghost = group(
    disc(gc, 0.13, RED, 0.25),
    line(pt(gc[0] - 0.1, gc[1] - 0.1), pt(gc[0] + 0.1, gc[1] + 0.1), RED, 3.5),
    line(pt(gc[0] - 0.1, gc[1] + 0.1), pt(gc[0] + 0.1, gc[1] - 0.1), RED, 3.5),
    label("(59, 41)", 16, RED, pt(gc[0] - 0.68, gc[1] + 0.1), 1.2, 0.3, true));
  await until(S(26));
  await note("One more move?", [["59 / 41", RED]], RED, enter(ghost, 0.4));

  await until(S(27));
  await note("Breaks the limit", [["41 > 40", RED]], RED, new M.Indicate(ghost, { color: RED }));

  await until(S(28));
  await note("We stop at 60 / 40", [["The limit stops us", Y]], Y, exit(ghost, 0.4));

  const pale = group(disc(xy(100, 0), 0.16, C.ink, 0.1), disc(xy(100, 0), 0.085, "#94a3b8"),
    ptLabel(100, 0, "(100, 0)", C.ink, 0.35, 0.32));
  await until(S(29));
  await note("The other end", [["x = 100    y = 0", C.ink]], GOLD, enter(pale, 0.5));

  await until(S(30));
  await note("Gain at (100, 0)", [["100 × 0.04 = 4", X], ["0 × 0.07 = 0", Y]], GOLD);

  await until(S(31));
  await note("Smallest gain", [["4 + 0 = 4", GOLD]], GOLD, new M.Indicate(pale, { color: GOLD }));

  await until(S(32));
  await note("Ask yourself", [["Which end is best?", GOLD], ["(100, 0) or (60, 40)", C.ink]], GOLD,
    new M.Indicate(seg, { color: GOLD, scaleFactor: 1 }));

  await until(S(33));
  await note("Answer: 60 / 40", [["Each move to Project Two adds gain", GOLD]], GOLD,
    exit(pale, 0.4), new M.Flash(best, { color: GOLD, flashRadius: 0.4 }));

  const q60 = xy(60, 40);
  const bestTag = tag("Best: 60 / 40, gain 5.2", GOLD, pt(q60[0] + 0.5, q60[1] + 0.75), 2.7);
  await until(S(34));
  await note("Best feasible split", [["x = 60    y = 40", GOLD]], GOLD, enter(bestTag, 0.5));

  await until(S(35));
  await note("Projected gain", [["60 / 40 → 5.2 tokens", GOLD]], GOLD, new M.Indicate(bestTag, { color: GOLD }));

  const maxWord = label("Maximise", 20, GOLD, pt(q60[0] - 1.1, q60[1] - 0.35), 1.5, 0.32);
  await until(S(36));
  await note("Maximising", [["Largest value, every rule obeyed", GOLD]], GOLD, enter(maxWord, 0.5));

  await until(S(37));
  await note("Where is the best?", [["End of the green line", GREEN], ["On the limit y = 40", Y]], Y,
    new M.Indicate(best, { color: Y }));

  // ================= the model card =================
  await until(S(38));
  await clearAll();
  const MC = P ? { x: 0, y: 0.2, w: FW - 0.6, h: 7.2 } : { x: 0, y: -0.15, w: 10.4, h: 4.6 };
  const mFrame = card(MC.w, MC.h, pt(MC.x, MC.y), GOLD, C.card, 0.95);
  const headY = MC.y + MC.h / 2 - 0.5;
  const heading = label("The whole problem", 28, C.ink, pt(MC.x, headY), MC.w - 1, 0.5);
  const lpTitle = label("LINEAR PROGRAM", 30, GOLD, pt(MC.x, headY), MC.w - 1, 0.5);
  await play(enter(mFrame, 0.6), enter(heading, 0.6));

  const objY = P ? MC.y + 2.2 : MC.y + 0.95;
  const OS = P ? 34 : 40;
  const objParts = [["Maximise", C.ink], ["0.04x", X], ["+", C.ink], ["0.07y", Y]]
    .map(([s, c]) => label(s, OS, c, pt(0, 0), 6, 0.7, true));
  const gap = 0.3;
  let tot = objParts.reduce((a, p) => a + p.getWidth(), 0) + gap * 3;
  const maxW = MC.w - 0.8;
  if (tot > maxW) {
    const k = maxW / tot;
    objParts.forEach(p => p.scale(k));
    tot = objParts.reduce((a, p) => a + p.getWidth(), 0) + gap * 3;
  }
  let ox = MC.x - tot / 2;
  objParts.forEach(p => { const w = p.getWidth(); p.moveTo(pt(ox + w / 2, objY)); ox += w + gap; });

  await until(S(39));
  objParts.forEach(p => live.add(p));
  await play(new M.LaggedStart(objParts.map(p => new M.FadeIn(p)), { lagRatio: 0.3, runTime: 1.2 }));

  const RX = P ? MC.x : MC.x - 1.0;
  const RY = P ? [MC.y + 0.8, MC.y - 0.2, MC.y - 1.2] : [MC.y + 0.05, MC.y - 0.7, MC.y - 1.45];
  const RW = P ? MC.w - 1.0 : 5.0;
  const rows = [
    label("x + y = 100", 36, C.ink, pt(RX, RY[0]), RW, 0.6, true),
    label("y ≤ 40", 36, Y, pt(RX, RY[1]), RW, 0.6, true),
    label("x ≥ 0,   y ≥ 0", 36, C.ink, pt(RX, RY[2]), RW, 0.6, true),
  ];
  await until(S(40));
  await play(enter(rows[0], 0.5), enter(rows[1], 0.5));

  let bracket, cLabel;
  if (P) {
    const by = RY[2] - 0.55;
    bracket = group(line(pt(MC.x - 2.6, by), pt(MC.x + 2.6, by), GOLD, 2.5),
      line(pt(MC.x - 2.6, by), pt(MC.x - 2.6, by + 0.18), GOLD, 2.5),
      line(pt(MC.x + 2.6, by), pt(MC.x + 2.6, by + 0.18), GOLD, 2.5));
    cLabel = label("Constraints", 28, GOLD, pt(MC.x, by - 0.5), MC.w - 1.5, 0.45);
  } else {
    const bx = MC.x + 1.6, top = RY[0] + 0.3, bot = RY[2] - 0.3;
    bracket = group(line(pt(bx, bot), pt(bx, top), GOLD, 2.5),
      line(pt(bx - 0.18, top), pt(bx, top), GOLD, 2.5),
      line(pt(bx - 0.18, bot), pt(bx, bot), GOLD, 2.5));
    cLabel = label("Constraints", 28, GOLD, pt(bx + 1.6, RY[1]), 2.8, 0.45);
  }
  await until(S(41));
  await play(enter(rows[2], 0.5), enter(bracket, 0.5), enter(cLabel, 0.5));

  await until(S(42));
  await play(slide(heading, lpTitle, 0.7));

  await until(S(43));
  await play(new M.Indicate(objParts[3], { color: Y }), new M.Indicate(rows[1], { color: Y }));

  await until(S(44));
  await play(new M.Indicate(heading, { color: GREEN }));

  await until(Math.max(S(LAST), E(LAST) - 0.6));
  await play(...[...live].map(o => exit(o, 0.5)));
}
