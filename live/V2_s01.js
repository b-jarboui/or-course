// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Vector artwork only; no external assets.

  const CYAN = C.cyan;
  const PINK = C.pink || "#f472b6";
  const AMBER = C.amber;
  const GREEN = C.green;
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;
  const LENTIL = "#dc793e";
  const OAT = "#dec59b";
  const CREAM = "#fff4df";
  const WOOD = "#594339";
  const DARK = "#263043";
  const GOLD = "#e8b96c";
  const PI = Math.PI;

  const v = (x, y) => [x, y, 0];
  const add = (a, b) => v(a[0] + b[0], a[1] + b[1]);
  const group = (...items) => new M.VGroup(...items);
  const active = new Set();

  const TOP = P ? v(0, 4.65) : v(0, 2.22);

  let currentNote = null;

  // ------------------------------------------------------------
  // Drawing and animation helpers
  // ------------------------------------------------------------

  function fit(m, width) {
    if (m.getWidth() > width) {
      m.scale(width / m.getWidth());
    }
    return m;
  }

  function text(s, size, color, pos, maxWidth = FW - 1.1) {
    const t = T(s, size, color, true);
    fit(t, maxWidth);
    t.moveTo(pos);
    return t;
  }

  function tag(s, color, size, pos, maxWidth = FW - 1.1) {
    const t = pill(s, color, size);
    fit(t, maxWidth);
    t.moveTo(pos);
    return t;
  }

  function circle(r, stroke, fill, opacity = 1, sw = 1) {
    const c = new M.Circle({ radius: r, color: stroke, strokeWidth: sw });
    c.setFill(fill, opacity);
    return c;
  }

  function rect(w, h, r, stroke, fill, opacity = 1, sw = 1) {
    const b = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: r, color: stroke, strokeWidth: sw
    });
    b.setFill(fill, opacity);
    return b;
  }

  function line(a, b, color, sw = 2) {
    return new M.Line({ start: a, end: b, color, strokeWidth: sw });
  }

  function dashed(a, b, color, sw = 2) {
    return new M.DashedLine({ start: a, end: b, color, strokeWidth: sw });
  }

  function arc(radius, startAngle, angle, color, sw = 2) {
    return new M.Arc({ radius, startAngle, angle, color, strokeWidth: sw });
  }

  function z(m, index) {
    if (typeof m.setZIndex === "function") m.setZIndex(index);
    return m;
  }

  // Places items side by side WITHOUT grouping them,
  // so each one can enter, leave and pulse on its own.
  function lay(items, gap, center) {
    const widths = items.map(m => m.getWidth());
    const width = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let x = center[0] - width / 2;
    items.forEach((m, i) => {
      m.moveTo(v(x + widths[i] / 2, center[1]));
      x += widths[i] + gap;
    });
    return items;
  }

  function row(items, gap, center) {
    lay(items, gap, center);
    return group(...items);
  }

  function timing(i, preferred = 0.9) {
    return Math.min(preferred, Math.max(0.06, E(i) - S(i) - 0.08));
  }

  const mid = (i, f = 0.5) => S(i) + f * (E(i) - S(i));

  async function enter(items, rt = 0.65, extra = []) {
    const animations = items.map(m => {
      active.add(m);
      return new M.FadeIn(m, { runTime: rt });
    });
    if (animations.length || extra.length) {
      await play(...animations, ...extra);
    }
  }

  async function leave(items, rt = 0.45) {
    const visible = items.filter(m => m && active.has(m));
    if (!visible.length) return;
    await play(...visible.map(m => new M.FadeOut(m, { runTime: rt })));
    visible.forEach(m => active.delete(m));
  }

  // One play: some objects leave, some enter, plus extra animations.
  async function swap(outs, ins, extra = [], rt = 0.6) {
    const anims = [];
    outs.filter(m => m && active.has(m)).forEach(m => {
      anims.push(new M.FadeOut(m, { runTime: rt }));
      active.delete(m);
    });
    ins.forEach(m => {
      active.add(m);
      anims.push(new M.FadeIn(m, { runTime: rt }));
    });
    anims.push(...extra);
    if (anims.length) await play(...anims);
  }

  async function note(message, color = CYAN, size = 22, rt = 0.6) {
    const next = tag(message, color, size, TOP, FW - 1.3);
    if (currentNote) await leave([currentNote], rt * 0.36);
    currentNote = next;
    await enter([next], rt * 0.64);
  }

  function indicate(m, color, rt = 0.65) {
    return new M.Indicate(m, { color, scaleFactor: 1.045, runTime: rt });
  }

  function arrow(a, b, color, width = 3, tip = 0.13) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    const ux = dx / length;
    const uy = dy / length;
    const back = v(b[0] - ux * tip, b[1] - uy * tip);
    const left = v(back[0] - uy * tip * 0.48, back[1] + ux * tip * 0.48);
    const right = v(back[0] + uy * tip * 0.48, back[1] - ux * tip * 0.48);
    return group(line(a, b, color, width), line(left, b, color, width), line(right, b, color, width));
  }

  function glowDot(pos, color, radius = 0.105) {
    const outer = circle(radius * 2.6, color, color, 0.10, 0).moveTo(pos);
    const inner = circle(radius * 1.75, color, color, 0.23, 0).moveTo(pos);
    const core = new M.Dot({ point: pos, radius, color });
    return z(group(outer, inner, core), 6);
  }

  function checkMark(center, color = GREEN, s = 1) {
    const a = add(center, v(-0.16 * s, 0.01 * s));
    const b = add(center, v(-0.04 * s, -0.13 * s));
    const c = add(center, v(0.18 * s, 0.16 * s));
    return z(group(line(a, b, color, 5), line(b, c, color, 5)), 8);
  }

  function rng(seed) {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  // ------------------------------------------------------------
  // Overhead kitchen artwork
  // ------------------------------------------------------------

  function grain(kind, radius, angle) {
    if (kind === "lentils") {
      const body = circle(radius, "#b6582e", LENTIL, 1, 0.6);
      const highlight = circle(radius * 0.30, "#f7ba7b", "#f7ba7b", 0.75, 0)
        .moveTo(v(-radius * 0.23, radius * 0.26));
      return group(body, highlight);
    }
    let body;
    if (typeof M.Ellipse === "function") {
      body = new M.Ellipse({
        width: radius * 2.4, height: radius * 1.05, color: "#b89c70", strokeWidth: 0.65
      });
      body.setFill(OAT, 1);
    } else {
      body = rect(radius * 2.4, radius * 1.05, radius * 0.5, "#b89c70", OAT, 1, 0.65);
    }
    const crease = line(v(-radius * 0.58, 0), v(radius * 0.58, 0), "#af9167", 0.7);
    const g = group(body, crease);
    if (typeof g.rotate === "function") g.rotate(angle);
    return g;
  }

  function grainField(kind, radius, n, seed, half = false) {
    const random = rng(seed);
    const grains = [];
    for (let k = 0; k < n; k++) {
      let a = k * 2.399963 + (random() - 0.5) * 0.2;
      if (half) a = PI + ((k * 0.618034) % 1) * PI;
      const r = radius * Math.sqrt((k + 0.5) / n);
      const size = 0.045 + random() * 0.027;
      const g = grain(kind, size, random() * 2 * PI);
      g.moveTo(v(r * Math.cos(a), r * Math.sin(a)));
      grains.push(g);
    }
    return group(...grains);
  }

  function jar(kind, color, seed) {
    const foodColor = kind === "lentils" ? "#a64b2b" : "#b99e74";
    const rimColor = kind === "lentils" ? "#e9eff3" : "#5599c9";
    const shadow = circle(1.12, "#000000", "#000000", 0.26, 0).moveTo(v(0.06, -0.08));
    const glass = circle(1.08, "#e4eef5", "#c3d4dc", 0.25, 3);
    const interior = circle(0.91, foodColor, foodColor, 1, 0);
    const food = grainField(kind, 0.83, 105, seed);
    const rim = circle(0.99, rimColor, rimColor, 0, 8);
    const innerRim = circle(0.91, "#edf4f8", "#edf4f8", 0, 1.3);
    const reflection = arc(1.04, 0.65 * PI, 0.47 * PI, "#ffffff", 4);
    const identity = circle(0.10, DARK, color, 1, 1.5).moveTo(v(0, -0.99));
    return group(shadow, glass, interior, food, rim, innerRim, reflection, identity);
  }

  function jarAt(kind, color, seed, s, pos) {
    const j = jar(kind, color, seed);
    if (s !== 1) j.scale(s);
    j.moveTo(pos);
    return j;
  }

  function plate(radius = 1.45) {
    const shadow = circle(radius + 0.035, "#000000", "#000000", 0.25, 0).moveTo(v(0.055, -0.055));
    const outer = circle(radius, "#e1d7c9", CREAM, 1, 3);
    const inner = circle(radius * 0.82, "#d9cbb8", "#eae4d9", 1, 2);
    const well = circle(radius * 0.73, "#f6f0e6", "#f6f0e6", 1, 0);
    const highlight = arc(radius * 0.94, 0.55 * PI, 0.58 * PI, "#ffffff", 4);
    return group(shadow, outer, inner, well, highlight);
  }

  function plateAt(pos, s) {
    const b = plate();
    if (s !== 1) b.scale(s);
    b.moveTo(pos);
    return b;
  }

  function portion(kind, seed) {
    const baseColor = kind === "lentils" ? "#c86a36" : "#d2b58a";
    const mound = circle(0.43, baseColor, baseColor, 0.95, 0);
    return group(mound, grainField(kind, 0.39, 45, seed));
  }

  function scoop(kind, half = false) {
    const handle = rect(0.64, 0.15, 0.065, "#edf7ff", "#b9cbd5", 1, 1).moveTo(v(0.49, 0));
    const cup = circle(0.30, "#f0f8ff", "#65717c", 1, 2);
    const food = grainField(kind, 0.24, half ? 13 : 27, 93, half);
    const rim = arc(0.28, 0.55 * PI, 0.63 * PI, "#ffffff", 2);
    return group(handle, cup, food, rim);
  }

  function countertop(width, height, center) {
    const base = rect(width, height, 0.32, "#8a6c50", WOOD, 1, 1.5).moveTo(center);
    const lines = [];
    const n = P ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const y = center[1] - height / 2 + 0.34 + i * (height - 0.68) / (n - 1);
      lines.push(line(
        v(center[0] - width / 2 + 0.24, y),
        v(center[0] + width / 2 - 0.24, y),
        "#715444", 0.8
      ));
    }
    return group(base, ...lines);
  }

  // A simple school cook: chef hat, face, white jacket.
  function cookFigure(center, s = 0.95) {
    const body = rect(0.95, 0.75, 0.2, "#cbd5e1", "#f8fafc", 1, 1.5).moveTo(v(0, -0.45));
    const apron = rect(0.5, 0.5, 0.08, "#93c5fd", "#bfdbfe", 1, 1).moveTo(v(0, -0.52));
    const head = circle(0.27, "#b07850", "#e2a878", 1, 1.2).moveTo(v(0, 0.18));
    const eyeL = circle(0.03, DARK, DARK, 1, 0).moveTo(v(-0.09, 0.22));
    const eyeR = circle(0.03, DARK, DARK, 1, 0).moveTo(v(0.09, 0.22));
    const smile = arc(0.1, PI * 1.2, PI * 0.6, DARK, 1.5).moveTo(v(0, 0.09));
    const hatBase = rect(0.52, 0.16, 0.05, "#cbd5e1", "#ffffff", 1, 1).moveTo(v(0, 0.49));
    const puff1 = circle(0.15, "#cbd5e1", "#ffffff", 1, 1).moveTo(v(-0.15, 0.63));
    const puff2 = circle(0.15, "#cbd5e1", "#ffffff", 1, 1).moveTo(v(0.15, 0.63));
    const puff3 = circle(0.17, "#cbd5e1", "#ffffff", 1, 1).moveTo(v(0, 0.72));
    const g = group(body, apron, head, eyeL, eyeR, smile, puff1, puff2, puff3, hatBase);
    g.scale(s);
    g.moveTo(center);
    return z(g, 5);
  }

  function priceTag(s, center) {
    const back = rect(2.7, 0.6, 0.28, AMBER, "#2a1f0e", 0.96, 2).moveTo(center);
    const hole = circle(0.07, AMBER, DARK, 1, 1.5).moveTo(add(center, v(-1.1, 0)));
    const t = text(s, 22, AMBER, add(center, v(0.12, 0)), 2.1);
    return z(group(back, hole, t), 5);
  }

  const LAB_H = 1.5;

  function foodLabel(name, color, center, w) {
    const back = rect(w, LAB_H, 0.16, color, "#111a30", 0.96, 2).moveTo(center);
    const head = text(name, 20, color, add(center, v(0, 0.48)), w - 0.3);
    const sep = line(
      v(center[0] - w / 2 + 0.15, center[1] + 0.25),
      v(center[0] + w / 2 - 0.15, center[1] + 0.25),
      color, 1
    );
    const x0 = center[0] - w / 2 + 0.22;
    const pr = fit(T("Protein", 20, VIOLET, true), 1.15);
    pr.moveTo(v(x0 + pr.getWidth() / 2, center[1] - 0.05));
    const fb = fit(T("Fibre", 20, GREEN, true), 1.15);
    fb.moveTo(v(x0 + fb.getWidth() / 2, center[1] - 0.5));
    return z(group(back, sep, head, pr, fb), 5);
  }

  function labelBlocks(center, protein, fibre) {
    const items = [];
    const bx = center[0] + 0.02;
    [[protein, VIOLET, center[1] - 0.05], [fibre, GREEN, center[1] - 0.5]].forEach(([n, col, y]) => {
      for (let k = 0; k < n; k++) {
        items.push(rect(0.3, 0.3, 0.05, col, col, 0.95, 1).moveTo(v(bx + k * 0.42, y)));
      }
      items.push(text(String(n), 22, col, v(bx + 2 * 0.42 + 0.14, y)));
    });
    return z(group(...items), 6);
  }

  function targetBase(center, w, h) {
    const back = rect(w, h, 0.18, INK, "#111a30", 0.96, 2).moveTo(center);
    const head = text("BOWL NEEDS", 22, INK, add(center, v(0, h / 2 - 0.36)), w - 0.4);
    const sep = line(
      v(center[0] - w / 2 + 0.2, center[1] + h / 2 - 0.62),
      v(center[0] + w / 2 - 0.2, center[1] + h / 2 - 0.62),
      MUTED, 1
    );
    return z(group(back, head, sep), 5);
  }

  // ------------------------------------------------------------
  // Layout: landscape / portrait
  // ------------------------------------------------------------

  const KS = P ? 0.95 : 1;

  const JAR_L = P ? v(-2.05, 2.12) : v(-4.25, -0.05);
  const JAR_O = P ? v(2.05, 2.12) : v(4.25, -0.05);
  const BOWL_C = P ? v(0, -1.20) : v(0, -0.12);
  const AMOUNT_C = P ? v(0, -3.18) : v(0, -2.12);

  // Case board positions.
  const CJ_L = P ? v(-1.95, 3.35) : v(-5.15, 0.75);
  const CJ_O = P ? v(1.95, 3.35) : v(-1.85, 0.75);
  const CJ_S = 0.62;
  const TAG_L = P ? v(-1.95, 2.2) : v(-5.15, -0.35);
  const TAG_O = P ? v(1.95, 2.2) : v(-1.85, -0.35);
  const LAB_L = P ? v(-1.95, 0.75) : v(-5.15, -1.85);
  const LAB_O = P ? v(1.95, 0.75) : v(-1.85, -1.85);
  const LAB_W = P ? 3.45 : 2.95;
  const CB = P ? v(-1.9, -1.55) : v(1.65, 0.2);
  const CB_S = 0.72;
  const COOK_C = P ? v(-1.9, -3.6) : v(1.65, -1.85);
  const TGT_C = P ? v(1.95, -1.9) : v(5.0, -0.4);
  const TGT_W = P ? 3.4 : 3.1;
  const TGT_H = 2.3;

  const kitchen = countertop(
    P ? 7.05 : 13.05,
    P ? 7.30 : 4.40,
    P ? v(0, 0.05) : v(0, -0.56)
  );

  const lentils = jarAt("lentils", CYAN, 21, KS, JAR_L);
  const oats = jarAt("oats", PINK, 22, KS, JAR_O);
  const bowl = plateAt(BOWL_C, 1);

  const lentilName = tag("LENTILS", CYAN, 25, add(JAR_L, v(0, -1.40)), 3.0);
  const oatName = tag("OATS", PINK, 25, add(JAR_O, v(0, -1.40)), 3.0);
  const emptyLabel = text("Empty bowl", 25, CREAM, AMOUNT_C);

  const nutL = lay([pill("PROTEIN", VIOLET, 18), pill("FIBRE", GREEN, 18)], 0.14, add(JAR_L, v(0, 1.5)));
  const nutO = lay([pill("PROTEIN", VIOLET, 18), pill("FIBRE", GREEN, 18)], 0.14, add(JAR_O, v(0, 1.5)));
  const nutPills = [...nutL, ...nutO];

  const offsets = [v(-0.51, 0.40), v(-0.51, -0.40), v(0.51, 0.40), v(0.51, -0.40)];
  const kinds = ["lentils", "lentils", "oats", "oats"];
  const portions = [];

  // ------------------------------------------------------------
  // 00-08 | The empty bowl, the two jars, the two nutrients.
  // ------------------------------------------------------------

  await until(S(0));
  await enter([kitchen], timing(0, 0.45));
  [bowl, lentils, oats, emptyLabel].forEach(m => active.add(m));
  await play(new M.LaggedStart(
    [bowl, lentils, oats, emptyLabel].map(m => new M.FadeIn(m)),
    { lagRatio: 0.16, runTime: timing(0, 1.25) }
  ));

  await until(S(1));
  await note("Part 2 · From a Decision to a Linear Program", INK, 22, timing(1, 0.7));

  await until(S(2));
  await note("A new problem, built from zero", CYAN, 22, timing(2, 0.65));

  await until(S(3));
  await enter([lentilName], 0.45, [indicate(lentils, CYAN, 0.6)]);
  await until(mid(3, 0.5));
  await enter([oatName], 0.45, [indicate(oats, PINK, 0.6)]);

  await until(S(4));
  await enter(nutPills, timing(4, 0.7));

  await until(S(5));
  await note("Nutrient: something in food our body needs", VIOLET, 22, timing(5, 0.65));

  await until(S(6));
  await play(...nutPills.map((m, k) => indicate(m, k % 2 ? GREEN : VIOLET, timing(6, 0.6))));
  await note("Different amounts in each food", VIOLET, 22, 0.55);

  await until(S(7));
  await note("Different prices, too", AMBER, 22, timing(7, 0.6));

  await until(S(8));
  await note("First: the whole case, with all its numbers", AMBER, 22, timing(8, 0.65));

  // ------------------------------------------------------------
  // 09-22 | Present the case: cook, prices, labels, targets.
  // ------------------------------------------------------------

  const cook = cookFigure(COOK_C, 0.95);

  const tagL = priceTag("3 coins / scoop", TAG_L);
  const tagO = priceTag("2 coins / scoop", TAG_O);

  const labL = foodLabel("LENTILS · 1 scoop", CYAN, LAB_L, LAB_W);
  const labO = foodLabel("OATS · 1 scoop", PINK, LAB_O, LAB_W);
  const blkL = labelBlocks(LAB_L, 2, 1);
  const blkO = labelBlocks(LAB_O, 1, 2);

  const tgtBase = targetBase(TGT_C, TGT_W, TGT_H);
  const protLine = z(text("Protein ≥ 6", 28, VIOLET, add(TGT_C, v(0, -0.02)), TGT_W - 0.4), 6);
  const fibLine = z(text("Fibre ≥ 6", 28, GREEN, add(TGT_C, v(0, -0.68)), TGT_W - 0.4), 6);

  await until(S(9));
  {
    const tr = timing(9, 0.9);
    await swap(
      [lentilName, oatName, emptyLabel, ...nutPills],
      [],
      [
        new M.Transform(lentils, jarAt("lentils", CYAN, 21, CJ_S, CJ_L), { runTime: tr }),
        new M.Transform(oats, jarAt("oats", PINK, 22, CJ_S, CJ_O), { runTime: tr }),
        new M.Transform(bowl, plateAt(CB, CB_S), { runTime: tr })
      ],
      tr
    );
  }
  await enter([cook], 0.5);
  await note("A school kitchen: the cook makes one bowl", INK, 22, 0.6);

  await until(S(10));
  await note("Price tags", AMBER, 22, timing(10, 0.5));
  await enter([tagL], 0.5, [indicate(lentils, CYAN, 0.5)]);

  await until(S(11));
  await enter([tagO], timing(11, 0.55), [indicate(oats, PINK, timing(11, 0.55))]);

  await until(S(12));
  await enter([labL, labO], timing(12, 0.6));
  await note("Food labels count nutrients in units", VIOLET, 22, 0.55);
  await until(mid(12, 0.62));
  await note("1 unit = a small, fixed amount", VIOLET, 22, 0.55);

  await until(S(13));
  await enter([blkL], timing(13, 0.6), [indicate(labL, CYAN, timing(13, 0.6))]);

  await until(S(14));
  await enter([blkO], timing(14, 0.6), [indicate(labO, PINK, timing(14, 0.6))]);

  await until(S(15));
  await enter([tgtBase], timing(15, 0.55));
  await note("Target card", GREEN, 22, 0.5);
  await until(mid(15, 0.4));
  await enter([protLine], 0.5);

  await until(S(16));
  await enter([fibLine], timing(16, 0.55));

  await until(S(17));
  await note("Decide: lentil scoops? oat scoops?", CYAN, 23, timing(17, 0.6));
  await play(indicate(lentils, CYAN, 0.6), indicate(oats, PINK, 0.6));

  await until(S(18));
  await note("Pay: the price of all scoops", AMBER, 23, timing(18, 0.6));
  await play(indicate(tagL, AMBER, 0.6), indicate(tagO, AMBER, 0.6));

  await until(S(19));
  await note("Goal: lowest cost · Targets: protein, fibre", GREEN, 23, timing(19, 0.6));
  await play(indicate(protLine, VIOLET, 0.6), indicate(fibLine, GREEN, 0.6));

  await until(S(20));
  await note("Our question for today", AMBER, 23, timing(20, 0.6));

  await until(S(21));
  await note("The cheapest bowl with enough of both?", AMBER, 23, timing(21, 0.6));
  await play(indicate(bowl, AMBER, 0.7));

  await until(S(22));
  await note("Cheap, but healthy", GREEN, 23, timing(22, 0.6));
  await play(
    indicate(tagL, AMBER, 0.6),
    indicate(tagO, AMBER, 0.6),
    indicate(tgtBase, GREEN, 0.6)
  );

  // ------------------------------------------------------------
  // 23-25 | Back to the kitchen: build one test bowl.
  // ------------------------------------------------------------

  await until(S(23));
  {
    const tr = timing(23, 0.9);
    await swap(
      [cook, tagL, tagO, labL, labO, blkL, blkO, tgtBase, protLine, fibLine],
      [],
      [
        new M.Transform(lentils, jarAt("lentils", CYAN, 21, KS, JAR_L), { runTime: tr }),
        new M.Transform(oats, jarAt("oats", PINK, 22, KS, JAR_O), { runTime: tr }),
        new M.Transform(bowl, plateAt(BOWL_C, 1), { runTime: tr })
      ],
      tr
    );
  }
  await note("First: a way to describe any bowl", CYAN, 22, 0.6);

  await until(S(24));
  await enter([lentilName, oatName], timing(24, 0.5));
  await note("Build one bowl to test", CYAN, 22, 0.55);

  await until(S(25));
  {
    const deliveryRT = timing(25, 4.2) / 4;
    for (let k = 0; k < 4; k++) {
      const kind = kinds[k];
      const source = kind === "lentils" ? JAR_L : JAR_O;
      const destination = add(BOWL_C, offsets[k]);

      const tool = z(scoop(kind), 8);
      tool.moveTo(add(source, v(0, 0.30)));
      const targetTool = scoop(kind);
      targetTool.moveTo(add(destination, v(0, 0.24)));

      const mound = portion(kind, 31 + k);
      mound.moveTo(destination);
      portions.push(mound);

      await enter([tool], deliveryRT * 0.21);
      await play(new M.Transform(tool, targetTool, {
        pathArc: kind === "lentils" ? -0.23 : 0.23,
        runTime: deliveryRT * 0.52
      }));
      active.add(mound);
      await play(
        new M.FadeOut(tool, { runTime: deliveryRT * 0.27 }),
        new M.FadeIn(mound, { runTime: deliveryRT * 0.27 })
      );
      active.delete(tool);
    }
  }

  // ------------------------------------------------------------
  // 26-33 | Two numbers, two letters, decision variables.
  // ------------------------------------------------------------

  const [amtL, amtO] = lay([pill("2 lentil scoops", CYAN, 22), pill("2 oat scoops", PINK, 22)], 0.22, AMOUNT_C);
  const [xVar, yVar] = lay([pill("x = 2", CYAN, 29), pill("y = 2", PINK, 29)], 0.22, AMOUNT_C);
  const xJar = z(tag("x", CYAN, 30, add(JAR_L, v(0, P ? 1.55 : 1.45)), 1.2), 7);
  const yJar = z(tag("y", PINK, 30, add(JAR_O, v(0, P ? 1.55 : 1.45)), 1.2), 7);

  await until(S(26));
  await note("Two numbers describe our bowl", CYAN, 22, timing(26, 0.55));
  await enter([amtL, amtO], 0.5);

  await until(S(27));
  await play(indicate(amtL, CYAN, timing(27, 0.7)), indicate(lentils, CYAN, timing(27, 0.7)));

  await until(S(28));
  await play(indicate(amtO, PINK, timing(28, 0.7)), indicate(oats, PINK, timing(28, 0.7)));

  await until(S(29));
  await swap([amtL], [xVar, xJar], [], timing(29, 0.5));
  await note("x = lentil scoops", CYAN, 23, 0.55);

  await until(S(30));
  await swap([amtO], [yVar, yJar], [], timing(30, 0.5));
  await note("y = oat scoops", PINK, 23, 0.55);

  await until(S(31));
  await note("Not fixed yet: we choose them", AMBER, 22, timing(31, 0.6));
  await play(indicate(xVar, CYAN, 0.6), indicate(yVar, PINK, 0.6));

  await until(S(32));
  await note("Decision variables", CYAN, 27, timing(32, 0.65));
  await play(indicate(xJar, CYAN, 0.6), indicate(yJar, PINK, 0.6));

  await until(S(33));
  await note("Decision variable = an amount we are free to choose", CYAN, 22, timing(33, 0.65));
  await play(indicate(xVar, CYAN, 0.6), indicate(yVar, PINK, 0.6));

  // ------------------------------------------------------------
  // Graph geometry (equal scales)
  // ------------------------------------------------------------

  const O = P ? v(-2.46, -3.80) : v(0.66, -1.65);
  const UNIT = P ? 1.055 : 1.06;
  const XMIN = -0.57;
  const XMAX = 5.15;
  const YMIN = -0.42;
  const YMAX = 3.15;

  function p(x, y) {
    return v(O[0] + UNIT * x, O[1] + UNIT * y);
  }

  function region(x0, x1, y0, y1, color, opacity) {
    const a = p(x0, y0);
    const b = p(x1, y1);
    const r = new M.Rectangle({ width: b[0] - a[0], height: b[1] - a[1], color, strokeWidth: 0 });
    r.setFill(color, opacity);
    r.moveTo(v((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
    return z(r, 1);
  }

  const gridLines = [];
  for (let x = 1; x <= 5; x++) gridLines.push(line(p(x, YMIN), p(x, YMAX), "#344156", 1));
  for (let y = 1; y <= 3; y++) gridLines.push(line(p(XMIN, y), p(XMAX, y), "#344156", 1));
  const grid = z(group(...gridLines), 2);

  const xAxis = arrow(p(XMIN, 0), p(XMAX, 0), CYAN, 3.6, 0.14);
  const yAxis = arrow(p(0, YMIN), p(0, YMAX), PINK, 3.6, 0.14);

  const ticks = [];
  const numbers = [];
  for (let x = 1; x <= 5; x++) {
    ticks.push(line(add(p(x, 0), v(0, -0.075)), add(p(x, 0), v(0, 0.075)), CYAN, 2));
    numbers.push(text(String(x), 21, CYAN, add(p(x, 0), v(0, -0.26))));
  }
  for (let y = 1; y <= 3; y++) {
    ticks.push(line(add(p(0, y), v(-0.075, 0)), add(p(0, y), v(0.075, 0)), PINK, 2));
    numbers.push(text(String(y), 21, PINK, add(p(0, y), v(-0.25, 0))));
  }
  const zero = text("0", 21, INK, add(p(0, 0), v(-0.24, -0.25)));

  const xTitle = text(
    "Lentils, x (scoops)", 25, CYAN,
    P ? v(0.25, -4.89) : v(3.38, -2.73),
    P ? 5.7 : 5.3
  );
  const yTitle = text(
    "Oats, y (scoops)", 24, PINK,
    P ? v(-3.35, -2.10) : v(-0.65, 0.03),
    3.05
  );
  if (typeof yTitle.rotate === "function") {
    yTitle.rotate(PI / 2);
  } else {
    yTitle.moveTo(P ? v(0, 0.03) : v(2.9, 1.88));
  }

  const axes = z(group(xAxis, yAxis, ...ticks, ...numbers, zero, xTitle, yTitle), 3);

  // ------------------------------------------------------------
  // 34-39 | The bowl becomes a point on a graph.
  // ------------------------------------------------------------

  const GRAPH_BOWL_C = P ? v(0, 2.35) : v(-4.25, -0.02);
  const BOWL_SCALE = P ? 0.72 : 0.86;
  const VAR_G = P ? v(0, 0.79) : v(-4.25, -1.62);

  await until(S(34));
  await leave([kitchen, lentils, oats, lentilName, oatName, xJar, yJar], timing(34, 0.48));
  {
    const [xT, yT] = lay([pill("x = 2", CYAN, 27), pill("y = 2", PINK, 27)], 0.22, VAR_G);
    const moves = [
      new M.Transform(bowl, plateAt(GRAPH_BOWL_C, BOWL_SCALE), { runTime: 0.85 }),
      new M.Transform(xVar, xT, { runTime: 0.85 }),
      new M.Transform(yVar, yT, { runTime: 0.85 })
    ];
    portions.forEach((m, i) => {
      const target = portion(kinds[i], 31 + i);
      target.scale(BOWL_SCALE);
      target.moveTo(add(GRAPH_BOWL_C, v(offsets[i][0] * BOWL_SCALE, offsets[i][1] * BOWL_SCALE)));
      moves.push(new M.Transform(m, target, { runTime: 0.85 }));
    });
    active.add(grid);
    active.add(axes);
    await play(
      ...moves,
      new M.FadeIn(grid, { runTime: 0.85 }),
      new M.FadeIn(axes, { runTime: 0.85 })
    );
  }
  await note("A graph beside the bowl", CYAN, 23, 0.6);

  await until(S(35));
  await play(indicate(xTitle, CYAN, 0.7), indicate(xAxis, CYAN, 0.7));
  await until(mid(35, 0.5));
  await play(indicate(yTitle, PINK, 0.7), indicate(yAxis, PINK, 0.7));

  const point = glowDot(p(2, 2), AMBER, 0.105);

  await until(S(36));
  await enter([point], timing(36, 0.6));
  await play(new M.Flash(point.submobjects[2], { color: AMBER, runTime: 0.6 }));
  await note("This dot is our bowl", AMBER, 23, 0.55);

  const horizontal = z(arrow(p(0, 0), p(2, 0), CYAN, 7, 0.18), 4);
  const vertical = z(arrow(p(2, 0), p(2, 2), PINK, 6, 0.18), 4);
  const guide = z(dashed(p(0, 2), p(2, 2), PINK, 2), 3);
  const rightLabel = text("2 lentil scoops", 19, CYAN, add(p(1, 0), v(0, 0.30)), 1.95);
  const upLabel = text("2 oat scoops", 19, PINK, add(p(2, 1), v(1.12, 0)), 1.85);

  await until(S(37));
  {
    const traceRT = timing(37, 2.7);
    active.add(horizontal);
    active.add(rightLabel);
    await play(
      new M.Create(horizontal, { runTime: traceRT * 0.36 }),
      new M.FadeIn(rightLabel, { runTime: traceRT * 0.36 })
    );
    active.add(vertical);
    active.add(upLabel);
    await play(
      new M.Create(vertical, { runTime: traceRT * 0.36 }),
      new M.FadeIn(upLabel, { runTime: traceRT * 0.36 })
    );
    active.add(guide);
    await play(
      new M.Create(guide, { runTime: traceRT * 0.28 }),
      new M.Flash(point.submobjects[2], { color: AMBER, runTime: traceRT * 0.28 })
    );
  }

  const coordParts = [
    T("(", 29, INK, true),
    T("2", 29, CYAN, true),
    T(",", 29, INK, true),
    T("2", 29, PINK, true),
    T(")", 29, INK, true)
  ];
  const coordC = add(p(2, 2), v(0, 0.49));
  const coordinateText = row(coordParts, 0.035, coordC);
  const coordinateBack = rect(
    coordinateText.getWidth() + 0.32, 0.49, 0.12, AMBER, "#111a30", 0.98, 1.5
  ).moveTo(coordC);
  const coordinateTag = z(group(coordinateBack, coordinateText), 7);

  await until(S(38));
  await swap([rightLabel, upLabel], [coordinateTag], [], timing(38, 0.5));
  await note("(2, 2): lentils first, oats second", AMBER, 23, 0.6);

  await until(S(39));
  await note("Every bowl = one point · every point = one bowl", CYAN, 22, timing(39, 0.6));
  await play(
    indicate(bowl, AMBER, 0.7),
    indicate(coordinateTag, AMBER, 0.7),
    new M.Flash(point.submobjects[2], { color: AMBER, runTime: 0.7 })
  );

  // ------------------------------------------------------------
  // 40-43 | Which amounts are allowed?
  // ------------------------------------------------------------

  await until(S(40));
  await leave([horizontal, vertical, guide], timing(40, 0.35));
  await note("Which amounts are allowed?", AMBER, 23, 0.6);

  const halfTick = z(line(
    add(p(1.5, 0), v(0, -0.12)), add(p(1.5, 0), v(0, 0.12)), AMBER, 3
  ), 5);
  const halfNumber = text("1.5", 20, AMBER, add(p(1.5, 0), v(0, -0.56)));
  const halfTool = scoop("lentils", true);
  halfTool.scale(0.94);
  halfTool.moveTo(add(p(1.5, 0), v(0, 0.64)));
  z(halfTool, 7);
  const halfConnector = dashed(
    add(p(1.5, 0), v(0, 0.12)), add(p(1.5, 0), v(0, 0.32)), AMBER, 2
  );

  await until(S(41));
  await enter([halfTick, halfTool, halfConnector, halfNumber], timing(41, 0.6));
  await note("1.5 lentil scoops: allowed", CYAN, 22, 0.55);
  await play(indicate(halfTool, AMBER, 0.55));

  const originGlow = glowDot(p(0, 0), GREEN, 0.105);

  await until(S(42));
  await swap([halfTool, halfConnector, halfTick, halfNumber], [originGlow], [], timing(42, 0.5));
  await note("Zero scoops: leave that food out", GREEN, 22, 0.55);

  const negativeX = region(XMIN, 0, YMIN, YMAX, "#ef7777", 0.20);
  const negativeY = region(0, XMAX, YMIN, 0, "#ef7777", 0.20);

  const GHOST_C = P ? v(2.55, 2.35) : v(-1.95, 0.6);
  const ghostPill = tag("−1 scoop", "#ef7777", 22, GHOST_C, 1.7);
  const gw = ghostPill.getWidth() / 2 + 0.08;
  const ghost = z(group(
    ghostPill,
    line(add(GHOST_C, v(-gw, -0.32)), add(GHOST_C, v(gw, 0.32)), "#ef4444", 5),
    line(add(GHOST_C, v(-gw, 0.32)), add(GHOST_C, v(gw, -0.32)), "#ef4444", 5)
  ), 8);

  await until(S(43));
  await swap([originGlow], [negativeX, negativeY], [], timing(43, 0.5));
  await note("Can we use minus one scoop?", "#fca5a5", 22, 0.5);
  await until(mid(43, 0.4));
  await enter([ghost], 0.5);
  await note("No: negative food makes no sense", "#fca5a5", 22, 0.55);

  // ------------------------------------------------------------
  // 44-45 | x ≥ 0 and y ≥ 0, the allowed corner.
  // ------------------------------------------------------------

  const rightRegion = region(0, XMAX, YMIN, YMAX, CYAN, 0.15);
  const upRegion = region(XMIN, XMAX, 0, YMAX, PINK, 0.13);
  const quadrant = region(0, XMAX, 0, YMAX, GREEN, 0.18);

  const xBoundary = z(line(p(0, YMIN), p(0, YMAX), CYAN, 6), 2);
  const yBoundary = z(line(p(XMIN, 0), p(XMAX, 0), PINK, 6), 2);

  const xRule = tag("x ≥ 0", CYAN, 27, P ? v(-1.35, -5.47) : v(-5.45, -2.40), 2.2);
  const yRule = tag("y ≥ 0", PINK, 27, P ? v(1.35, -5.47) : v(-3.05, -2.40), 2.2);
  const allowedLabel = tag("Allowed food amounts", GREEN, 19, p(3.63, 1.03), 2.75);

  await until(S(44));
  await swap([negativeX, negativeY, ghost], [rightRegion, xBoundary, xRule], [], timing(44, 0.55));
  await note("Lentils: zero or more", CYAN, 22, 0.5);
  await until(mid(44, 0.5));
  await swap([rightRegion, xBoundary], [upRegion, yBoundary, yRule], [], 0.5);
  await note("Oats: zero or more", PINK, 22, 0.5);

  await until(S(45));
  await swap([upRegion, yBoundary], [quadrant, allowedLabel], [], timing(45, 0.6));
  await note("Allowed: both amounts zero or more", GREEN, 22, 0.55);
  await play(indicate(allowedLabel, GREEN, 0.6));

  // ------------------------------------------------------------
  // 46-47 | Self-check: the bowl (0, 3).
  // ------------------------------------------------------------

  const q03 = glowDot(p(0, 3), AMBER, 0.1);
  const q03Label = z(tag("(0, 3)?", AMBER, 22, p(0, 3), 1.6), 8);
  q03Label.moveTo(add(p(0, 3), v(0.32 + q03Label.getWidth() / 2, 0)));
  const q03Ok = z(tag("(0, 3)", GREEN, 22, p(0, 3), 1.6), 8);
  q03Ok.moveTo(add(p(0, 3), v(0.32 + q03Ok.getWidth() / 2, 0)));
  const q03Green = glowDot(p(0, 3), GREEN, 0.1);
  const q03Check = checkMark(add(p(0, 3), v(0.32 + q03Ok.getWidth() + 0.32, 0)), GREEN, 1);

  await until(S(46));
  await enter([q03, q03Label], timing(46, 0.6));
  await note("Ask yourself: is (0, 3) allowed?", AMBER, 22, 0.55);
  await play(new M.Flash(q03.submobjects[2], { color: AMBER, runTime: 0.6 }));

  await until(S(47));
  await swap([q03, q03Label], [q03Green, q03Ok, q03Check], [], timing(47, 0.55));
  await play(new M.Flash(q03Green.submobjects[2], { color: GREEN, runTime: 0.6 }));
  await note("Yes: 0 lentils, 3 oats. Zero is allowed", GREEN, 22, 0.55);

  // ------------------------------------------------------------
  // 48-49 | Recap and lead to the cost.
  // ------------------------------------------------------------

  await until(S(48));
  await note("x = lentil scoops · y = oat scoops · both ≥ 0", INK, 23, timing(48, 0.65));
  await play(
    indicate(xVar, CYAN, 0.7),
    indicate(yVar, PINK, 0.7),
    indicate(xRule, CYAN, 0.7),
    indicate(yRule, PINK, 0.7)
  );

  await until(S(49));
  await note("Next: what does our bowl cost?", AMBER, 25, timing(49, 0.6));
  await play(
    indicate(bowl, AMBER, 0.6),
    new M.Flash(point.submobjects[2], { color: AMBER, runTime: 0.6 })
  );

  // Leave an empty stage for Step 02.
  await until(Math.max(S(49), E(49) - 0.48));
  await leave(Array.from(active), 0.42);
}
