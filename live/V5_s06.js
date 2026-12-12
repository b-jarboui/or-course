// STEP 06
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const X = C.cyan;
  const Y = C.pink;
  const GOLD = C.amber;
  const GREEN = C.green;
  const RED = "#fb7185";
  const WATER = "#5aa9ff";
  const DIM = "#3b4a60";
  const SOIL = "#8b5a2b";
  const LAST = 55;
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const line = (a, b, color, w = 2) => new M.Line({ start: a, end: b, color, strokeWidth: w });
  const live = new Set();
  const enter = (m, runTime = 0.5) => { live.add(m); return new M.FadeIn(m, { runTime }); };
  const exit = (m, runTime = 0.35) => { live.delete(m); return new M.FadeOut(m, { runTime }); };
  const slide = (m, target, runTime = 0.8) => new M.Transform(m, target, { runTime });
  let readout = null, info = null, big = null, mv = null;
  const clearAll = async (runTime = 0.5) => {
    await play(...[...live].map(m => exit(m, runTime)));
    readout = null; info = null; big = null; mv = null;
  };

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
  function row(parts, size, center, maxW) {
    const ts = parts.map(([s, c]) => T(s, size, c, true, true));
    const gap = 0.22;
    let W = gap * (ts.length - 1);
    ts.forEach(t => { W += t.getWidth(); });
    let x = -W / 2;
    ts.forEach(t => { t.moveTo(pt(x + t.getWidth() / 2, 0)); x += t.getWidth() + gap; });
    const g = group(...ts);
    const k = Math.min(1, maxW / W);
    if (k < 1) g.scale(k);
    g.moveTo(center);
    return g;
  }

  // ---- calculation card (same look as before) ----
  const PAN = P ? { x: 0, y: -3.0, w: FW - 1.0, h: 1.9 } : { x: 4.25, y: -0.6, w: 4.8, h: 2.3 };
  function panel(title, rows, color) {
    const frame = card(PAN.w, PAN.h, pt(PAN.x, PAN.y), color, C.card, 0.95);
    const bar = card(0.08, PAN.h - 0.5, pt(PAN.x - PAN.w / 2 + 0.18, PAN.y), color, color, 0.9);
    const n = rows.length;
    const size = n === 1 ? 36 : n === 2 ? 30 : 26;
    const pitch = n === 3 ? 0.42 : 0.58;
    const cy = PAN.y - (n === 3 ? 0.27 : 0.22);
    return group(frame, bar,
      label(title, 22, color, pt(PAN.x, PAN.y + PAN.h / 2 - 0.38), PAN.w - 0.7, 0.36),
      ...rows.map(([s, ink = C.ink], i) =>
        label(s, size, ink, pt(PAN.x, cy + ((n - 1) / 2 - i) * pitch), PAN.w - 0.7, n === 3 ? 0.36 : 0.5, true)));
  }
  async function note(title, rows, color = GOLD, ...animations) {
    const previous = readout;
    readout = panel(title, rows, color);
    if (previous) await play(exit(previous, 0.22), ...animations);
    await play(enter(readout, 0.35), ...(previous ? [] : animations));
  }

  // ---- small story card used while the case is presented ----
  const INF = P ? { x: 0, y: -3.6, w: FW - 1.6, h: 0.85 } : { x: 3.7, y: -0.8, w: 3.8, h: 0.9 };
  function infoCard(s, color) {
    return group(card(INF.w, INF.h, pt(INF.x, INF.y), color, C.card, 0.95),
      label(s, 24, color, pt(INF.x, INF.y), INF.w - 0.4, 0.42));
  }
  async function say(s, color, ...anims) {
    const prev = info;
    info = infoCard(s, color);
    if (prev) await play(exit(prev, 0.22), ...anims);
    await play(enter(info, 0.35), ...(prev ? [] : anims));
  }

  // ================= geometry of the garden =================
  const BX = P ? [-1.65, 1.65] : [-4.75, -1.5];
  const BY = P ? 1.25 : -0.9;
  const BW = P ? 2.75 : 2.9, BH = P ? 3.0 : 3.3;
  const pitch = P ? 0.24 : 0.25, rad = P ? 0.095 : 0.1;
  const base = BY - BH / 2, top = BY + BH / 2;
  const slot = (side, i) => pt(BX[side] + (i % 10 - 4.5) * pitch, base + 0.3 + Math.floor(i / 10) * pitch);
  const token = (side, i) => { const d = new M.Circle({ radius: rad, color: side === 0 ? X : Y, strokeWidth: 1.2 }); d.setFill(GOLD, 0.9); return d.moveTo(slot(side, i)); };
  const amount = (side, s) => label(s, 28, side === 0 ? X : Y, pt(BX[side], base - 0.4), BW, 0.46, true);

  const jugs = [0, 1].map(s => card(BW, BH, pt(BX[s], BY), s ? Y : X, s ? Y : X, 0.07));
  function tapIcon(side) {
    const c = side ? Y : X, cx = BX[side];
    const handle = new M.Circle({ radius: 0.09, color: c, strokeWidth: 2 });
    handle.setFill(c, 0.6);
    handle.moveTo(pt(cx - 0.25, top + 0.8));
    const coinSlot = new M.Rectangle({ width: 0.3, height: 0.1, color: GOLD, strokeWidth: 1.5 });
    coinSlot.setFill(C.bg, 1);
    coinSlot.moveTo(pt(cx - 0.55, top + 0.68));
    return group(
      line(pt(cx - 0.75, top + 0.55), pt(cx + 0.2, top + 0.55), c, 7),
      line(pt(cx + 0.2, top + 0.58), pt(cx + 0.2, top + 0.22), c, 7),
      line(pt(cx - 0.25, top + 0.55), pt(cx - 0.25, top + 0.72), c, 3),
      handle, coinSlot);
  }
  const taps = [tapIcon(0), tapIcon(1)];
  const names = [label("TAP ONE", 24, X, pt(BX[0], top + 1.15), BW, 0.4), label("TAP TWO", 24, Y, pt(BX[1], top + 1.15), BW, 0.4)];

  // garden pieces
  const SUN = P ? pt(-3.3, 3.95) : pt(6.3, 1.8);
  const sun = group(disc(SUN, 0.22, GOLD), ...Array.from({ length: 8 }, (_, k) => {
    const a = k * Math.PI / 4;
    return line(pt(SUN[0] + 0.3 * Math.cos(a), SUN[1] + 0.3 * Math.sin(a)), pt(SUN[0] + 0.45 * Math.cos(a), SUN[1] + 0.45 * Math.sin(a)), GOLD, 2.5);
  }));
  const plant = (cx, by) => group(line(pt(cx, by), pt(cx, by + 0.4), GREEN, 2.5),
    disc(pt(cx - 0.13, by + 0.3), 0.1, GREEN, 0.85), disc(pt(cx + 0.13, by + 0.38), 0.1, GREEN, 0.85), disc(pt(cx, by + 0.52), 0.12, GREEN, 0.9));
  const PL = P ? { y: -5.0, xs: [-2.4, -1.2, 0, 1.2, 2.4] } : { y: -2.25, xs: [1.6, 2.4, 3.2, 4.0, 4.8] };
  const plants = group(line(pt(PL.xs[0] - 0.4, PL.y), pt(PL.xs[4] + 0.4, PL.y), SOIL, 4), ...PL.xs.map(x => plant(x, PL.y)));
  function gardener(cx, fy) {
    const c = C.ink;
    const head = new M.Circle({ radius: 0.16, color: c, strokeWidth: 2 });
    head.setFill(C.bg, 1);
    head.moveTo(pt(cx, fy + 1.35));
    return group(head,
      line(pt(cx - 0.24, fy + 1.5), pt(cx + 0.24, fy + 1.5), GREEN, 3),
      line(pt(cx, fy + 1.19), pt(cx, fy + 0.55), c, 2.5),
      line(pt(cx, fy + 0.55), pt(cx - 0.2, fy), c, 2.5), line(pt(cx, fy + 0.55), pt(cx + 0.2, fy), c, 2.5),
      line(pt(cx, fy + 1.0), pt(cx - 0.3, fy + 0.7), c, 2.5), line(pt(cx, fy + 1.0), pt(cx + 0.3, fy + 0.85), c, 2.5));
  }
  const person = P ? gardener(-3.45, -5.3) : gardener(6.2, -2.3);

  const TR = P ? { x: 0, y: -2.05, w: 3.2, h: 1.5, p: 0.27 } : { x: 3.7, y: 0.8, w: 3.0, h: 1.5, p: 0.26 };
  const trayFrame = card(TR.w, TR.h, pt(TR.x, TR.y), GOLD, "#3a2a14", 0.55);
  const trayName = label("TRAY · 50 TOKENS", 20, GOLD, pt(TR.x, TR.y + TR.h / 2 + 0.28), TR.w, 0.32);
  const trayTok = Array.from({ length: 50 }, (_, i) => {
    const d = new M.Circle({ radius: 0.09, color: GOLD, strokeWidth: 1.2 });
    d.setFill(GOLD, 0.9);
    return d.moveTo(pt(TR.x + (i % 10 - 4.5) * TR.p, TR.y + (2 - Math.floor(i / 10)) * 0.25));
  });

  const payCoin = disc(pt(BX[0] - 1.0, top + 0.95), 0.1, GOLD, 0.95);
  const payTarget = disc(pt(BX[0] - 0.55, top + 0.68), 0.04, GOLD, 0.95);
  // between the two tap names (the gap between the jugs is too narrow for it)
  const qMark = label("?", 44, GOLD, pt((BX[0] + BX[1]) / 2, top + 1.15), 0.45, 0.6);

  const rate1 = tag("2 L per token", X, pt(BX[0], top - 0.4), BW - 0.2);
  const rate2 = tag("3 L per token", Y, pt(BX[1], top - 0.4), BW - 0.2);
  function splash(side, n) {
    const cx = BX[side], cy = base + 0.45, c = side ? Y : X;
    const items = [disc(pt(cx - 0.8, cy), rad + 0.02, GOLD, 0.9), label("=", 22, C.ink, pt(cx - 0.5, cy), 0.3, 0.3)];
    for (let k = 0; k < n; k++) {
      const r = new M.Rectangle({ width: 0.18, height: 0.18, color: WATER, strokeWidth: 1 });
      r.setFill(WATER, 0.8);
      items.push(r.moveTo(pt(cx - 0.22 + k * 0.26, cy)));
    }
    items.push(label(n + " L", 22, c, pt(cx + 0.78, cy), 0.6, 0.3, true));
    return group(...items);
  }
  const spl1 = splash(0, 2), spl2 = splash(1, 3);

  function shield(cx, cy, s = 0.3) {
    const q = [[-s, 0.9 * s], [s, 0.9 * s], [s, 0], [0, -1.15 * s], [-s, 0]];
    const edges = q.map((a, i) => { const b = q[(i + 1) % q.length]; return line(pt(cx + a[0], cy + a[1]), pt(cx + b[0], cy + b[1]), GOLD, 3); });
    return group(...edges, label("!", 24, GOLD, pt(cx, cy + 0.04), 0.3, 0.32));
  }
  const shieldM = shield(BX[1], BY + 0.35);
  const limText = label("at most 20%", 20, GOLD, pt(BX[1], BY - 0.2), BW - 0.3, 0.3, true);
  const noLimit = tag("no limit", X, pt(BX[0], BY + 0.35), BW - 0.4);

  const TK = P ? { x: 3.5, y: 3.2, w: 0.5, h: 0.9, ly: 3.95 } : { x: 0.3, y: 0.2, w: 0.55, h: 1.2, ly: -0.65 };
  const tankWater = new M.Rectangle({ width: TK.w - 0.12, height: TK.h * 0.2, color: WATER, strokeWidth: 0 });
  tankWater.setFill(WATER, 0.75);
  tankWater.moveTo(pt(TK.x, TK.y - TK.h / 2 + 0.06 + TK.h * 0.1));
  const tank = group(card(TK.w, TK.h, pt(TK.x, TK.y), WATER, C.bg, 0.6), tankWater,
    label("rain tank", 16, WATER, pt(TK.x, TK.ly), 0.9, 0.26));

  // ================= PART A: present the garden case =================
  await until(S(0));
  await play(...jugs.map(j => enter(j, 0.6)), ...taps.map(t => enter(t, 0.6)), ...names.map(n => enter(n, 0.6)), enter(sun, 0.6));
  await play(enter(trayFrame, 0.4), enter(trayName, 0.4), new M.LaggedStart(trayTok.map(d => enter(d, 0.3)), { lagRatio: 0.03, runTime: 1.0 }));

  await until(S(1));
  await say("Summer: the plants need water", WATER, enter(plants, 0.6), enter(person, 0.6));

  await until(S(2));
  await play(enter(payCoin, 0.3));
  await play(slide(payCoin, payTarget, 0.7));
  await say("Water is paid with tokens", GOLD, exit(payCoin, 0.3));

  await until(S(3));
  await say("Goal: the most water", WATER);

  await until(S(4));
  await say("50 tokens · spend all 50", GOLD, new M.Indicate(trayFrame, { color: GOLD, scaleFactor: 1.03 }));

  await until(S(5));
  await say("Tokens left in the tray buy no water", RED);

  await until(S(6));
  await say("How many tokens go to each tap?", GOLD, enter(qMark, 0.4));

  await until(S(7));
  await say("What does one token buy?", WATER);

  await until(S(8));
  await say("Tap One: 2 L per token", X, enter(rate1, 0.5), enter(spl1, 0.5));

  await until(S(9));
  await say("Tap Two: 3 L per token", Y, enter(rate2, 0.5), enter(spl2, 0.5));

  await until(S(10));
  await say("Tap Two buys more water per token", Y, new M.Indicate(rate2, { color: Y }));

  await until(S(11));
  await say("Tap Two has a limit", GOLD, enter(shieldM, 0.5));

  await until(S(12));
  await say("Its rain tank must not run dry", WATER, enter(tank, 0.5));

  await until(S(13));
  await say("Tap Two: at most 20% of 50", Y, enter(limText, 0.4));

  await until(S(14));
  await say("Tap One: no limit", X, enter(noLimit, 0.4));

  await until(S(15));
  await say("50 tokens · 2 taps · 1 limit", GOLD,
    new M.Indicate(trayFrame, { color: GOLD, scaleFactor: 1.03 }), new M.Indicate(names[0], { color: X }),
    new M.Indicate(names[1], { color: Y }), new M.Indicate(shieldM, { color: GOLD }));

  // ================= PART B: the model =================
  const decor = [sun, plants, person, trayFrame, trayName, ...trayTok, tank, spl1, spl2, qMark];
  await until(S(16));
  {
    const prevInfo = info;
    info = null;
    await note("Now the model", [["Built step by step", GOLD]], GOLD, ...decor.map(m => exit(m, 0.45)), ...(prevInfo ? [exit(prevInfo, 0.45)] : []));
  }

  await until(S(17));
  await note("What we decide", [["Tokens for each tap", GOLD]], GOLD);

  const am1 = amount(0, "x"), am2 = amount(1, "y");
  await until(S(18));
  await note("Variables", [["x = tokens at Tap One", X], ["y = tokens at Tap Two", Y]], GOLD, enter(am1, 0.5), enter(am2, 0.5));

  await until(S(19));
  await note("Budget rule", [["x + y = 50", GOLD]], GOLD);

  await until(S(20));
  await note("The water", [["Read the two labels", WATER]], WATER);

  await until(S(21));
  await note("Tap One", [["2 L per token", X]], X, new M.Indicate(rate1, { color: X }));

  await until(S(22));
  await note("Tap Two", [["3 L per token", Y]], Y, new M.Indicate(rate2, { color: Y }));

  await until(S(23));
  await note("Better tap: Tap Two", [["3 − 2 = 1 L more per token", Y]], Y, new M.Indicate(rate2, { color: Y }));

  await until(S(24));
  await note("Tap Two limit", [["At most 20% of 50", Y]], Y, new M.Indicate(shieldM, { color: GOLD }));

  await until(S(25));
  await note("Percent to decimal", [["20 ÷ 100 = 0.2", Y]], Y);

  await until(S(26));
  await note("Tokens", [["0.2 × 50 = 10", Y]], Y, slide(limText, label("at most 10", 20, GOLD, pt(BX[1], BY - 0.2), BW - 0.3, 0.3, true), 0.5));

  const limY = base + 0.3 + 0.5 * pitch;
  const limit = group(line(pt(BX[1] - BW / 2 + 0.08, limY), pt(BX[1] + BW / 2 - 0.08, limY), GOLD, 3),
    label("max 10", 18, GOLD, pt(BX[1], limY + 0.28), 1.2, 0.28, true));
  await until(S(27));
  await note("Constraint", [["y ≤ 10", Y]], Y, new M.Create(limit, { runTime: 0.6 }));
  live.add(limit);

  await until(S(28));
  await note("Model · most water", [["Max 2x + 3y litres", WATER], ["x + y = 50", C.ink], ["y ≤ 10", Y]], WATER);

  // ================= PART C: move the tokens =================
  await until(S(29));
  await note("Same method as the fund", [["Start at one end", GOLD]], GOLD, exit(shieldM, 0.4), exit(limText, 0.4), exit(noLimit, 0.4));

  const coins = Array.from({ length: 50 }, (_, i) => token(0, i));
  await until(S(30));
  await play(new M.LaggedStart(coins.map(d => enter(d, 0.3)), { lagRatio: 0.02, runTime: 1.0 }),
    slide(am1, amount(0, "x = 50"), 0.5), slide(am2, amount(1, "y = 0"), 0.5));
  await note("All 50 at Tap One", [["50 × 2 = 100 L", X]], X);

  await until(S(31));
  await note("One token moves", [["x = 49    y = 1", C.ink]], GOLD,
    slide(coins[49], token(1, 0), 0.7), slide(am1, amount(0, "x = 49"), 0.5), slide(am2, amount(1, "y = 1"), 0.5));

  await until(S(32));
  await note("Water change", [["− 2 L at Tap One", X], ["+ 3 L at Tap Two", Y]], WATER);
  await until((S(32) + E(32)) / 2);
  await note("Each move", [["3 − 2 = 1 extra litre", GOLD]], GOLD);

  const plus1 = tag("+ 1 L", GOLD, pt(BX[1], BY + 0.35), BW - 0.4);
  await until(S(33));
  await note("Each move adds", [["+ 1 litre", GOLD]], GOLD, enter(plus1, 0.4));
  await play(new M.Indicate(plus1, { color: GOLD }));

  const MT = pt(BX[1], BY - 0.25);
  const mtag = tag("move 1 · 101 L", GOLD, MT, BW - 0.2);
  await until(S(34));
  await note("Moves allowed", [["Tap Two takes up to 10", Y], ["So 10 moves", GOLD]], GOLD, enter(mtag, 0.4));
  for (let k = 2; k <= 10; k++) {
    await play(slide(coins[50 - k], token(1, k - 1), 0.28), slide(am1, amount(0, "x = " + (50 - k)), 0.28),
      slide(am2, amount(1, "y = " + k), 0.28), slide(mtag, tag("move " + k + " · " + (100 + k) + " L", GOLD, MT, BW - 0.2), 0.28));
  }

  await until(S(35));
  await note("Ten moves", [["10 × 1 = 10 extra L", GOLD]], GOLD);
  await until((S(35) + E(35)) / 2);
  await note("Total water", [["100 + 10 = 110 L", GOLD]], GOLD);

  await until(S(36));
  await note("Where we stop", [["50 − 10 = 40 tokens", X], ["Tap Two: 10 tokens", Y]], GOLD, new M.Indicate(limit, { color: GOLD, scaleFactor: 1 }));

  await until(S(37));
  await note("Check it directly", [["x = 40    y = 10", C.ink]], GOLD, new M.Indicate(am1, { color: X }), new M.Indicate(am2, { color: Y }));

  // ---- YOUR TURN ----
  const YT = P ? { x: 0, y: -3.1, w: FW - 1.0, h: 3.0 } : { x: 4.25, y: -0.6, w: 4.8, h: 3.2 };
  const ringC = pt(YT.x, YT.y - YT.h / 2 + 0.75), ringR = 0.45;
  const dots = Array.from({ length: 12 }, (_, k) => {
    const a = Math.PI / 2 - k * 2 * Math.PI / 12;
    return disc(pt(ringC[0] + ringR * Math.cos(a), ringC[1] + ringR * Math.sin(a)), 0.065, GOLD, 0.95);
  });
  const yt = group(card(YT.w, YT.h, pt(YT.x, YT.y), GOLD, C.card, 0.96),
    label("YOUR TURN", 30, GOLD, pt(YT.x, YT.y + YT.h / 2 - 0.42), YT.w - 0.6, 0.45),
    label("2 × 40 + 3 × 10 = ?", 34, C.ink, pt(YT.x, YT.y + 0.3), YT.w - 0.6, 0.55, true),
    ...dots);
  await until(S(38));
  {
    const prev = readout;
    readout = null;
    await play(...(prev ? [exit(prev, 0.25)] : []), enter(yt, 0.5));
  }
  {
    const s0 = S(38), dt = (E(38) - S(38)) / dots.length;
    for (let k = 0; k < dots.length; k++) {
      await until(s0 + (k + 1) * dt - 0.3);
      await play(new M.FadeOut(dots[k], { runTime: 0.25 }));
    }
  }

  // ---- the answer: fill the jugs ----
  const LITRE = (BH - 0.45) / 110;
  const water = (side, litres) => {
    const h = litres * LITRE;
    const r = new M.Rectangle({ width: BW - 0.2, height: h, color: WATER, strokeWidth: 0 });
    r.setFill(WATER, 0.7);
    return r.moveTo(pt(BX[side], base + 0.1 + h / 2));
  };
  const w1 = water(0, 80), w2 = water(1, 30);
  await until(S(39));
  await note("First jug", [["40 × 2 = 80 L", X]], X, exit(yt, 0.4), ...coins.map(d => exit(d, 0.4)),
    exit(limit, 0.4), exit(plus1, 0.4), exit(mtag, 0.4), enter(w1, 0.7), slide(am1, amount(0, "80 L"), 0.5));

  await until(S(40));
  await note("Second jug", [["10 × 3 = 30 L", Y]], Y, enter(w2, 0.7), slide(am2, amount(1, "30 L"), 0.5));

  const goldBox = card(BX[1] - BX[0] + BW + 0.24, BH + 0.24, pt((BX[0] + BX[1]) / 2, BY), GOLD, C.bg, 0);
  await until(S(41));
  await note("Total water", [["80 + 30 = 110 L", GOLD]], GOLD, enter(goldBox, 0.5));

  await until(S(42));
  await note("Best feasible split", [["x = 40    y = 10", GOLD]], GOLD);

  await until(S(43));
  await note("Most water", [["110 litres", GOLD]], GOLD, new M.Indicate(goldBox, { color: GOLD, scaleFactor: 1.02 }));

  await until(S(44));
  await note("On the limit", [["y = 10: the Tap Two limit", Y]], Y, new M.Indicate(w2, { color: GOLD, scaleFactor: 1.03 }));

  // ================= PART D: both stories side by side =================
  const SB = P ? { w: FW - 1.0, h: 2.7, c: [pt(0, 3.3), pt(0, 0.3)] } : { w: 5.6, h: 2.7, c: [pt(-3.2, 0.8), pt(3.2, 0.8)] };
  function fundCard(c) {
    const cx = c[0], cy = c[1];
    const o = [cx - 2.2, cy - 0.95], s = 1.55;
    const g = (u, v) => pt(o[0] + s * u / 100, o[1] + s * v / 100);
    return group(card(SB.w, SB.h, c, X, C.card, 0.95),
      label("THE FUND · 100 tokens", 22, GOLD, pt(cx, cy + 1.05), SB.w - 0.6, 0.36),
      line(g(0, 0), g(100, 0), X, 2), line(g(0, 0), g(0, 100), Y, 2),
      line(g(0, 100), g(100, 0), DIM, 1.5),
      new M.DashedLine({ start: g(0, 40), end: g(100, 40), color: Y, strokeWidth: 1.5 }),
      line(g(100, 0), g(60, 40), GREEN, 4.5),
      disc(g(60, 40), 0.17, GOLD, 0.25), disc(g(60, 40), 0.085, GOLD),
      label("60 / 40", 30, GOLD, pt(cx + 1.15, cy + 0.15), 2.4, 0.45, true),
      label("gain 5.2 tokens", 22, C.ink, pt(cx + 1.15, cy - 0.45), 2.4, 0.36, true));
  }
  function gardenCard(c) {
    const cx = c[0], cy = c[1];
    const jb = cy - 0.95, JH = 1.5, JW = 0.7;
    const mj = (x, col, litres) => {
      const h = 1.4 * litres / 110;
      const wr = new M.Rectangle({ width: JW - 0.14, height: h, color: WATER, strokeWidth: 0 });
      wr.setFill(WATER, 0.7);
      wr.moveTo(pt(x, jb + 0.05 + h / 2));
      return group(card(JW, JH, pt(x, jb + JH / 2), col, col, 0.06), wr);
    };
    return group(card(SB.w, SB.h, c, WATER, C.card, 0.95),
      label("THE GARDEN · 50 tokens", 22, GOLD, pt(cx, cy + 1.05), SB.w - 0.6, 0.36),
      mj(cx - 1.9, X, 80), mj(cx - 1.0, Y, 30),
      card(1.8, JH + 0.2, pt(cx - 1.45, jb + JH / 2), GOLD, C.bg, 0),
      label("40 / 10", 30, GOLD, pt(cx + 1.15, cy + 0.15), 2.4, 0.45, true),
      label("110 litres", 22, C.ink, pt(cx + 1.15, cy - 0.45), 2.4, 0.36, true));
  }
  const MV = P ? { x: 0, y: -2.7, w: FW - 1.0, h: 1.3 } : { x: 0, y: -1.65, w: 8.6, h: 1.0 };
  function moveCard(n, s) {
    const nx = MV.x - MV.w / 2 + 0.55;
    return group(card(MV.w, MV.h, pt(MV.x, MV.y), GOLD, C.card, 0.95),
      disc(pt(nx, MV.y), 0.3, GOLD, 0.9),
      label(String(n), 26, C.bg, pt(nx, MV.y), 0.4, 0.4, true),
      label(s, 30, C.ink, pt(MV.x + 0.3, MV.y), MV.w - 1.6, 0.5));
  }
  async function showMove(n, s) {
    const prev = mv;
    mv = moveCard(n, s);
    await play(...(prev ? [exit(prev, 0.3)] : []), enter(mv, 0.5));
  }

  await until(S(45));
  await clearAll();
  const fc = fundCard(SB.c[0]), gc = gardenCard(SB.c[1]);
  await play(enter(fc, 0.6), enter(gc, 0.6));

  await until(S(46));
  await showMove(1, "Divide the whole budget");
  await until((S(46) + E(46)) / 2);
  await showMove(2, "Respect the limit");

  await until(S(47));
  await showMove(3, "Calculate the result of a split");
  await until((S(47) + E(47)) / 2);
  await showMove(4, "Choose the best feasible split");

  // ================= PART E: recap, one item at a time =================
  const BG = P ? { x: 0, y: 0.3, w: FW - 0.8, h: 4.0 } : { x: 0, y: 0.1, w: 9.0, h: 3.0 };
  function bigItem(caption, parts, color, size = 64) {
    return group(card(BG.w, BG.h, pt(BG.x, BG.y), color, C.card, 0.95),
      label(caption, 26, color, pt(BG.x, BG.y + BG.h / 2 - 0.5), BG.w - 0.8, 0.42),
      row(parts, size, pt(BG.x, BG.y - 0.25), BG.w - 1.0));
  }
  async function swap(next) {
    const prev = big;
    big = next;
    await play(...(prev ? [exit(prev, 0.3)] : []), enter(next, 0.5));
  }

  await until(S(48));
  await clearAll();
  await swap(bigItem("Recap of the whole lesson", [["THE FUND", GOLD], ["·", C.ink], ["100 tokens", GOLD]], GOLD, 54));

  await until(S(49));
  await swap(bigItem("Budget rule", [["x", X], ["+", C.ink], ["y", Y], ["=", C.ink], ["100", C.ink]], X));

  await until(S(50));
  await swap(bigItem("Exposure limit on Project Two", [["y", Y], ["≤", C.ink], ["40", C.ink]], Y));

  await until(S(51));
  await swap(bigItem("Objective function · projected gain", [["0.04x", X], ["+", C.ink], ["0.07y", Y]], GOLD));

  await until(S(52));
  await swap(bigItem("Best feasible split", [["60 / 40", GOLD], ["→", C.ink], ["5.2 tokens", GOLD]], GOLD));

  const ruleItem = group(card(BG.w, BG.h, pt(BG.x, BG.y), GOLD, C.card, 0.95),
    label("The rule to remember", 26, GOLD, pt(BG.x, BG.y + BG.h / 2 - 0.5), BG.w - 0.8, 0.42),
    label("Fill the better option up to its limit,", 34, GOLD, pt(BG.x, BG.y + 0.05), BG.w - 1.0, 0.55),
    label("and give the rest to the other.", 34, C.ink, pt(BG.x, BG.y - 0.7), BG.w - 1.0, 0.55));
  await until(S(53));
  await swap(ruleItem);

  // ================= PART F: the application =================
  const A = P
    ? { cx: 0, cy: 0.3, w: FW - 0.8, h: 6.0, hy: 2.8, rx: 1.9, ry: 1.1, t0: -2.8, tl: 3.6, vx: 2.2, ly: 0.15, lx: [-2.3, 0, 2.3], gx: 0, gy: -1.0, gw: 4.0, fx: 0, fy: -2.0 }
    : { cx: 0, cy: -0.25, w: 10.0, h: 4.4, hy: 1.5, rx: 0.75, ry: 0.0, t0: -3.8, tl: 5.0, vx: 2.5, ly: -0.8, lx: [-2.8, 0, 2.8], gx: -1.6, gy: -1.75, gw: 3.6, fx: 2.4, fy: -1.75 };
  const bar = (yy, v, c) => line(pt(A.t0, yy), pt(A.t0 + A.tl * v / 100, yy), c, 8);
  const knob = (yy, v, c) => disc(pt(A.t0 + A.tl * v / 100, yy), 0.13, c, 1);
  const valX = v => label("x = " + v, 26, X, pt(A.vx, A.rx), 1.5, 0.42, true);
  const valY = v => label("y = " + v, 26, Y, pt(A.vx, A.ry), 1.5, 0.42, true);
  const gainT = s => label("gain " + s, 32, GOLD, pt(A.gx, A.gy), A.gw - 0.4, 0.5, true);
  const appStatic = group(card(A.w, A.h, pt(A.cx, A.cy), GOLD, C.card, 0.97),
    label("APPLICATION · budget split", 24, GOLD, pt(A.cx, A.hy), A.w - 0.8, 0.4),
    label("x", 26, X, pt(A.t0 - 0.45, A.rx), 0.4, 0.42, true), label("y", 26, Y, pt(A.t0 - 0.45, A.ry), 0.4, 0.42, true),
    line(pt(A.t0, A.rx), pt(A.t0 + A.tl, A.rx), DIM, 6), line(pt(A.t0, A.ry), pt(A.t0 + A.tl, A.ry), DIM, 6),
    card(A.gw, 0.85, pt(A.gx, A.gy), GOLD, C.bg, 0.9));
  const rateA = tag("rate 4%", X, pt(A.lx[0], A.ly), 2.0);
  const rateB = tag("rate 7%", Y, pt(A.lx[1], A.ly), 2.0);
  const limA = tag("limit 40%", GOLD, pt(A.lx[2], A.ly), 2.0);
  const feasible = tag("feasible ✓", GREEN, pt(A.fx, A.fy), 2.6);
  const bx = bar(A.rx, 60, X), by = bar(A.ry, 40, Y), kx = knob(A.rx, 60, X), ky = knob(A.ry, 40, Y);
  const vX = valX(60), vY = valY(40), gT = gainT("5.2");

  await until(S(54));
  await clearAll();
  await play(enter(appStatic, 0.6), enter(rateA, 0.6), enter(rateB, 0.6), enter(limA, 0.6), enter(feasible, 0.6),
    enter(bx, 0.6), enter(by, 0.6), enter(kx, 0.6), enter(ky, 0.6), enter(vX, 0.6), enter(vY, 0.6), enter(gT, 0.6));
  await play(new M.Indicate(rateA, { color: X }), new M.Indicate(rateB, { color: Y }), new M.Indicate(limA, { color: GOLD }));
  await play(slide(bx, bar(A.rx, 70, X), 0.9), slide(by, bar(A.ry, 30, Y), 0.9), slide(kx, knob(A.rx, 70, X), 0.9),
    slide(ky, knob(A.ry, 30, Y), 0.9), slide(vX, valX(70), 0.9), slide(vY, valY(30), 0.9), slide(gT, gainT("4.9"), 0.9));
  await until(S(54) + (E(54) - S(54)) * 0.7);
  await play(slide(bx, bar(A.rx, 60, X), 0.9), slide(by, bar(A.ry, 40, Y), 0.9), slide(kx, knob(A.rx, 60, X), 0.9),
    slide(ky, knob(A.ry, 40, Y), 0.9), slide(vX, valX(60), 0.9), slide(vY, valY(40), 0.9), slide(gT, gainT("5.2"), 0.9));

  await until(S(55));
  await play(new M.Indicate(gT, { color: GOLD }));

  await until(Math.max(S(LAST), E(LAST) - 0.6));
  await play(...[...live].map(o => exit(o, 0.5)));
}
