// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  const teal = "#46dbc0";
  const coral = "#ff827f";
  const gold = C.amber;
  const PROT = C.violet;
  const FIB = C.green;
  const LAST = 47;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...items) => new M.VGroup(...items);
  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  const live = new Set();
  const enter = (m, runTime = 0.48) => { live.add(m); return new M.FadeIn(m, { runTime }); };
  const exit = (m, runTime = 0.34) => { live.delete(m); return new M.FadeOut(m, { runTime }); };
  const slide = (m, target, runTime = 0.8) => new M.Transform(m, target, { runTime });
  const pulse = (m, color = gold, scaleFactor = 1.04, runTime = 0.85) =>
    new M.Indicate(m, { color, scaleFactor, runTime });

  async function clear(runTime = 0.45) {
    const items = [...live];
    if (items.length) await play(...items.map(m => exit(m, runTime)));
  }

  function fit(m, maxWidth, maxHeight) {
    const scale = Math.min(1, maxWidth / Math.max(0.001, m.getWidth()), maxHeight / Math.max(0.001, m.getHeight()));
    if (scale < 1) m.scale(scale);
    return m;
  }
  function label(s, size, color, center, width, height = 0.45, mono = false) {
    return fit(T(s, size, color, mono, true), width, height).moveTo(center);
  }
  function tag(s, color, center, width) {
    return fit(pill(s, color, 19), width, 0.4).moveTo(center);
  }
  function rounded(w, h, center, stroke, fill, opacity = 1, radius = 0.12) {
    const m = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color: stroke, strokeWidth: 1.5 });
    m.setFill(fill, opacity);
    return m.moveTo(center);
  }
  function circle(radius, center, color, opacity = 1, strokeWidth = 0) {
    const m = new M.Circle({ radius, color, strokeWidth });
    m.setFill(color, opacity);
    return m.moveTo(center);
  }
  function arrow(a, b, color, width = 3, head = 0.15) {
    const length = Math.max(0.001, Math.hypot(b[0] - a[0], b[1] - a[1]));
    const dx = (b[0] - a[0]) / length * head;
    const dy = (b[1] - a[1]) / length * head;
    return group(
      line(a, b, color, width),
      line(b, pt(b[0] - dx - dy * 0.5, b[1] - dy + dx * 0.5), color, width),
      line(b, pt(b[0] - dx + dy * 0.5, b[1] - dy - dx * 0.5), color, width)
    );
  }
  function dot(center, color, radius = 0.08) {
    return group(circle(radius * 2.1, center, color, 0.2), circle(radius, center, color, 1, 1.5));
  }
  function inlineParts(parts, center, maxWidth, maxHeight, size = 30) {
    const objects = parts.map(([s, color]) => fit(T(s, size, color, true, true), maxWidth, maxHeight));
    const gap = 0.13;
    const natural = objects.reduce((sum, m) => sum + m.getWidth(), 0) + gap * (objects.length - 1);
    const scale = Math.min(1, maxWidth / Math.max(0.001, natural));
    if (scale < 1) objects.forEach(m => m.scale(scale));
    const spacing = gap * scale;
    const width = objects.reduce((sum, m) => sum + m.getWidth(), 0) + spacing * (objects.length - 1);
    let x = center[0] - width / 2;
    for (const m of objects) {
      const w = m.getWidth();
      m.moveTo(pt(x + w / 2, center[1]));
      x += w + spacing;
    }
    return objects;
  }

  // ---- calculation panel (same place as the end of step 01) ----
  const PAN = P ? { x: 0, y: -4.52, w: FW - 1.1, h: 1.72 } : { x: 4.48, y: 0.02, w: 4.22, h: 2.15 };
  function panel(title, rows, color = gold) {
    const frame = rounded(PAN.w, PAN.h, pt(PAN.x, PAN.y), color, C.card, 0.96, 0.18);
    const titleY = PAN.y + PAN.h * 0.32;
    const spacing = PAN.h < 1.9 ? 0.38 : 0.49;
    const rowY = PAN.y - PAN.h * 0.12;
    return group(
      frame,
      label(title, 23, color, pt(PAN.x, titleY), PAN.w - 0.44, 0.35),
      ...rows.map(([s, ink = C.ink], i) =>
        label(s, rows.length === 1 ? 32 : 27, ink,
          pt(PAN.x, rowY + (rows.length - 1 - 2 * i) * spacing / 2),
          PAN.w - 0.44, PAN.h < 1.9 ? 0.37 : 0.44, true))
    );
  }
  let readout = null;
  async function showPanel(title, rows, color = gold, ...animations) {
    if (readout && live.has(readout)) await play(exit(readout, 0.22));
    readout = panel(title, rows, color);
    await play(enter(readout, 0.4), ...animations);
  }
  async function clearPanel() {
    if (readout && live.has(readout)) await play(exit(readout, 0.25));
    readout = null;
  }

  // ---- YOUR TURN card with a countdown ring (as in step 01) ----
  function makeTurnCard(taskParts, question, qColor) {
    const x = PAN.x, w = PAN.w;
    const h = P ? 2.0 : 2.46;
    const y = P ? PAN.y + 0.14 : PAN.y;
    const top = y + h / 2;
    const tx = P ? x - 0.55 : x;
    const tw = P ? w - 1.9 : w - 0.45;
    const ringC = P ? pt(x + w / 2 - 0.8, y - 0.05) : pt(x, y - 0.74);
    const radius = P ? 0.45 : 0.38;
    const card = group(
      rounded(w, h, pt(x, y), gold, C.card, 0.99, 0.18),
      label("YOUR TURN", 30, gold, pt(tx, top - 0.36), tw, 0.39),
      ...inlineParts(taskParts, pt(tx, top - (P ? 0.86 : 0.83)), tw, 0.41, 30),
      label(question, 32, qColor, pt(tx, top - (P ? 1.38 : 1.25)), tw, 0.41, true),
      label("Think", 18, C.muted, ringC, radius * 1.6, 0.24)
    );
    const dots = [];
    for (let k = 0; k < 12; k++) {
      const a = Math.PI / 2 - 2 * Math.PI * k / 12;
      dots.push(circle(0.048, pt(ringC[0] + radius * Math.cos(a), ringC[1] + radius * Math.sin(a)), gold, 0.95));
    }
    return { card, dots };
  }
  async function runTurn(i, turn) {
    await clearPanel();
    await play(enter(turn.card, 0.25), ...turn.dots.map(m => enter(m, 0.25)));
    const duration = Math.max(0.1, E(i) - S(i));
    const fade = Math.min(0.18, duration / 24);
    for (let k = 0; k < turn.dots.length; k++) {
      await until(S(i) + duration * (k + 1) / turn.dots.length - fade);
      await play(exit(turn.dots[k], fade));
    }
  }

  // ---- the graph (same as the end of step 01) ----
  const origin = P ? pt(-2.8, -2.45) : pt(-5.66, -1.96);
  const gx = P ? 0.79 : 1.045;
  const gy = P ? 0.99 : 0.64;
  const LIM = 7.3;
  const g = (x, y, z = 0) => pt(origin[0] + x * gx, origin[1] + y * gy, z);
  const off = (c, x, y, z = 0) => pt(c[0] + x, c[1] + y, z);
  const edge = (a, b, color, w = 3) => line(g(...a), g(...b), color, w);

  const gridLines = [], marks = [];
  for (let n = 1; n <= 7; n++) {
    gridLines.push(line(g(n, 0, -0.006), g(n, 7, -0.006), C.grid, 1.1), line(g(0, n, -0.006), g(7, n, -0.006), C.grid, 1.1));
    marks.push(
      line(off(g(n, 0), 0, -0.064), off(g(n, 0), 0, 0.064), C.cyan, 1.5),
      label(String(n), 20, C.cyan, off(g(n, 0), 0, -0.23), 0.3, 0.29, true),
      line(off(g(0, n), -0.064, 0), off(g(0, n), 0.064, 0), C.pink, 1.5),
      label(String(n), 20, C.pink, off(g(0, n), -0.25, 0), 0.3, 0.29, true));
  }
  const yName = label("y   Oats (scoops)", 27, C.pink, pt(0, 0), 7 * gy - 0.2, 0.39);
  yName.rotate(Math.PI / 2);
  yName.moveTo(off(g(0, 3.5), P ? -0.63 : -0.72, 0));
  const axes = group(...gridLines, arrow(g(0, 0), g(LIM, 0), C.cyan), arrow(g(0, 0), g(0, LIM), C.pink), ...marks,
    label("0", 20, C.muted, off(g(0, 0), -0.24, -0.23), 0.3, 0.28, true),
    label("x   Lentils (scoops)", 27, C.cyan, off(g(3.5, 0), 0, -0.59), P ? 5.5 : 5.9, 0.39), yName);

  const region = new M.Polygon({
    vertices: [[0, 7], [0, 6], [2, 2], [6, 0], [7, 0], [7, 7]].map(([x, y]) => g(x, y, -0.012)),
    color: teal, strokeWidth: 0
  });
  region.setFill(teal, 0.3);
  const protLine = edge([0, 6], [3, 0], PROT, 3.8);
  const fibLine = edge([0, 3], [6, 0], FIB, 3.8);
  const pTag = tag("2x + y = 6", PROT, g(1.62, 5.08), P ? 2.05 : 2.25);
  const fTag = tag("x + 2y = 6", FIB, g(5.15, 1.75), P ? 2.05 : 2.25);
  const coord = (x, y, ox, oy) => label(`(${x}, ${y})`, 21, gold, off(g(x, y), ox, oy), 0.95, 0.31, true);
  function glowingEdge(a, b) {
    const soft = edge(a, b, gold, 16);
    soft.setStrokeOpacity(0.23);
    return group(soft, edge(a, b, gold, 4.6));
  }

  protLine.setStrokeOpacity(0.6);
  fibLine.setStrokeOpacity(0.6);
  const edges = group(glowingEdge([0, 6], [2, 2]), glowingEdge([2, 2], [6, 0]));
  const d06 = dot(g(0, 6, 0.03), gold, 0.11), d22 = dot(g(2, 2, 0.03), gold, 0.11), d60 = dot(g(6, 0, 0.03), gold, 0.11);
  const corners = group(d06, d22, d60, coord(0, 6, 0.62, 0.26), coord(2, 2, 0.66, 0.24), coord(6, 0, 0, 0.42));
  const price = (s, x, y, ox, oy) => tag(s, gold, off(g(x, y), ox, oy, 0.04), 1.35);
  const t12 = price("12 coins", 0, 6, 1.9, 0.3);
  const t10 = price("10 coins", 2, 2, -0.8, -0.58);
  const t18 = price("18 coins", 6, 0, 0, 1.0);

  // a dashed cost line 3x + 2y = c, clipped to the drawn window (always 18 dashes, so it can slide)
  function costLine(c, color = gold) {
    const a = c / 2 <= 7 ? [0, c / 2] : [(c - 14) / 3, 7];
    const b = c / 3 <= 7 ? [c / 3, 0] : [7, (c - 21) / 2];
    const dashes = [];
    for (let i = 0; i < 18; i++) {
      const s0 = i / 18, s1 = (i + 0.6) / 18;
      dashes.push(edge([a[0] + (b[0] - a[0]) * s0, a[1] + (b[1] - a[1]) * s0, 0.02],
        [a[0] + (b[0] - a[0]) * s1, a[1] + (b[1] - a[1]) * s1, 0.02], color, 3.4));
    }
    return group(...dashes);
  }
  const probeAt = (x, y) => dot(g(x, y, 0.04), C.ink, 0.12);

  // 0-4: the question and the cost rule
  await until(S(0));
  await play(enter(axes, 0.8), enter(region, 0.8), enter(protLine, 0.8), enter(fibLine, 0.8), enter(edges, 0.8), enter(corners, 0.8));
  await showPanel("Three corners", [["(0, 6)  (2, 2)  (6, 0)", gold]], gold);

  await until(S(1));
  await showPanel("Our real question", [["The cheapest bowl?", gold]], gold, pulse(corners, gold, 1.12));

  await until(S(2));
  await showPanel("Prices", [["Lentil scoop: 3 coins", C.cyan], ["Oat scoop: 2 coins", C.pink]], gold);

  await until(S(3));
  await showPanel("Total cost", [["3x + 2y", gold]], gold);

  await until(S(4));
  await showPanel("3x + 2y", [["3x = lentils", C.cyan], ["2y = oats", C.pink]], gold);

  // 5-13: price of the first two corners
  const marker = probeAt(0, 6);
  await until(S(5));
  await showPanel("Corner 1", [["(0, 6)", gold]], gold, enter(marker, 0.5));

  await until(S(6));
  await showPanel("(0, 6)", [["0 lentils, 6 oats", C.ink]], gold);

  await until(S(7));
  await showPanel("(0, 6)", [["6 × 2 = 12 coins", gold]], gold, enter(t12));

  await until(S(8));
  await showPanel("Only oats", [["12 coins", gold]], gold, pulse(t12, gold, 1.15));

  await until(S(9));
  await showPanel("Corner 2", [["(2, 2)", gold]], gold, slide(marker, probeAt(2, 2), 0.9));

  await until(S(10));
  await showPanel("Lentils", [["2 × 3 = 6", C.cyan]], gold);

  await until(S(11));
  await showPanel("Lentils and oats", [["2 × 3 = 6", C.cyan], ["2 × 2 = 4", C.pink]], gold);

  await until(S(12));
  await showPanel("(2, 2)", [["6 + 4 = 10 coins", gold]], gold, enter(t10));

  await until(S(13));
  await showPanel("Two of each", [["10 coins", gold]], gold, pulse(t10, gold, 1.15));

  // 14-17: YOUR TURN at the third corner
  await until(S(14));
  await showPanel("Your turn", [["Corner (6, 0)", gold], ["Cost = ?", gold]], gold, slide(marker, probeAt(6, 0), 0.9));

  const turn = makeTurnCard([["Corner", C.ink], ["(6, 0)", gold]], "3x + 2y = ?", gold);
  await until(S(15));
  await runTurn(15, turn);

  await until(S(16));
  await play(exit(turn.card, 0.28));
  await showPanel("Lentils", [["6 × 3 = 18", C.cyan]], gold);

  await until(S(17));
  await showPanel("(6, 0)", [["0 × 2 = 0", C.pink], ["Total: 18 coins", gold]], gold, enter(t18));

  // 18-20: compare the corners
  await until(S(18));
  await showPanel("Corner prices", [["12   10   18", gold]], gold, exit(marker),
    pulse(t12, gold, 1.1), pulse(t10, gold, 1.1), pulse(t18, gold, 1.1));

  await until(S(19));
  await showPanel("The smallest: 10", [["12 > 10,  18 > 10", gold]], gold, pulse(t10, gold, 1.2));

  await until(S(20));
  await showPanel("But wait", [["Why are corners enough?", teal]], teal, pulse(region, teal, 1));

  // 21-30: the cost line slides
  await until(S(21));
  await showPanel("Let us see", [["On the graph", teal]], teal, exit(t12), exit(t18), exit(t10));

  await until(S(22));
  await showPanel("Imagine", [["All bowls costing 10", gold]], gold);

  let cost = costLine(10);
  const p05 = dot(g(0, 5, 0.04), C.ink, 0.07);
  await until(S(23));
  await play(new M.Create(cost, { runTime: 1.0 }));
  live.add(cost);
  await showPanel("A straight line", [["(0, 5): 0 + 10 = 10", C.ink], ["(2, 2): 6 + 4 = 10", C.ink]], gold, enter(p05, 0.5));

  await until(S(24));
  await showPanel("Cost line", [["3x + 2y = 10", gold]], gold, exit(p05), pulse(cost, gold, 1));

  await until(S(25));
  await play(slide(cost, costLine(18), 0.7));
  await showPanel("Slide down-left", [["Same angle", gold]], gold);
  await play(slide(cost, costLine(14), 1.2));

  await until(S(26));
  await showPanel("Lower line", [["18 → 14 → 12 coins", gold]], gold);
  await play(slide(cost, costLine(12), 1.0));

  await until(S(27));
  await play(slide(cost, costLine(10), 1.0));
  await showPanel("Touches at (2, 2)", [["3x + 2y = 10", gold]], gold, new M.Flash(d22, { color: gold }));

  await until(S(28));
  await play(slide(cost, costLine(8, coral), 0.9));
  await showPanel("Try 8 coins", [["3x + 2y = 8", coral]], coral);

  await until(S(29));
  await showPanel("Cost 8", [["Touches no allowed bowl", coral]], coral, pulse(cost, coral, 1));

  await until(S(30));
  await play(slide(cost, costLine(10), 0.9));
  await showPanel("Lowest price", [["10 coins", gold]], gold, new M.Flash(d22, { color: gold }));

  // 31-37: remove extra oats, add extra lentils
  await until(S(31));
  await showPanel("A second way", [["Move one bowl", gold]], gold, exit(cost));

  const probe = probeAt(4, 5);
  await until(S(32));
  await showPanel("Bowl (4, 5)", [["Keep x = 4", C.cyan]], C.cyan, enter(probe, 0.5));

  const drop = arrow(off(g(4, 4.6), 0.32, 0, 0.04), off(g(4, 1.4), 0.32, 0, 0.04), C.pink, 3, 0.16);
  await until(S(33));
  await showPanel("Remove oats", [["(4, 5) → (4, 1)", C.pink]], C.pink, enter(drop, 0.4));
  await play(slide(probe, probeAt(4, 1), 1.4));

  await until(S(34));
  await showPanel("(4, 1) still passes", [["−2 coins per oat", gold], ["22 → 14 coins", gold]], gold, exit(drop));

  await until(S(35));
  await showPanel("Cheapest bowl", [["On the lower edge", gold]], gold, pulse(edges, gold, 1));

  await until(S(36));
  await showPanel("Zero oats", [["Far to the right", C.cyan]], C.cyan, slide(probe, probeAt(6, 0), 0.8));

  await until(S(37));
  await play(slide(probe, probeAt(7, 0), 1.0));
  await showPanel("More lentils", [["+3 coins: 18 → 21", gold]], gold);

  // 38-42: along each straight piece
  await until(S(38));
  await showPanel("Along each piece", [["Watch the price", gold]], gold, slide(probe, probeAt(0, 6), 0.8));

  await until(S(39));
  await showPanel("Even change", [["12 → 11 → 10", gold]], gold);
  await play(slide(probe, probeAt(2, 2), 1.6));

  await until(S(40));
  await showPanel("Not cheaper than both ends", [["10 → 14 → 18", gold]], gold);
  await play(slide(probe, probeAt(6, 0), 1.6));

  const u12 = price("12 coins", 0, 6, 1.9, 0.3);
  const u10 = price("10 coins", 2, 2, -0.8, -0.58);
  const u18 = price("18 coins", 6, 0, 0, 1.0);
  await until(S(41));
  await showPanel("Key rule", [["Cheapest bowl:", gold], ["at a corner", gold]], gold, exit(probe));
  await play(pulse(corners, gold, 1.15));

  await until(S(42));
  await showPanel("In other words", [["Compare corner prices", gold]], gold, enter(u12), enter(u10), enter(u18));

  // 43-47: the answer and the recap
  const winner = dot(g(2, 2, 0.05), gold, 0.18);
  await until(S(43));
  await showPanel("The answer", [["2 lentils + 2 oats", gold]], gold, enter(winner, 0.5));
  await play(new M.Flash(winner, { color: gold, flashRadius: 0.45 }));

  await until(S(44));
  await showPanel("Both rules exactly", [["Cost: 10 coins", gold]], gold, pulse(u10, gold, 1.15));

  await until(S(45));
  await showPanel("Once more", [["2 of each: 10 coins", gold]], gold, pulse(winner, gold, 1.3));

  await until(S(46));
  await showPanel("Remember", [["Price each corner", gold], ["Keep the smallest", gold]], gold);

  await until(S(47));
  await showPanel("Next", [["A region that never ends", teal]], teal, pulse(region, teal, 1));

  await until(Math.max(S(LAST), E(LAST) - 0.55));
  await clear(0.48);
}
