// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  const teal = "#46dbc0";
  const coral = "#ff827f";
  const gold = C.amber;
  const PROT = C.violet;
  const FIB = C.green;
  const LAST = 73;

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

  const WATER = "#5aa9ff";
  const GLASS = "#cfe9ff";
  async function clearAll(runTime = 0.45) {
    await clear(runTime);
    readout = null;
  }

  // ---- the graph (same as steps 01-03); built fresh each time it comes back ----
  const origin = P ? pt(-2.8, -2.45) : pt(-5.66, -1.96);
  const gx = P ? 0.79 : 1.045;
  const gy = P ? 0.99 : 0.64;
  const LIM = 7.3;
  const g = (x, y, z = 0) => pt(origin[0] + x * gx, origin[1] + y * gy, z);
  const off = (c, x, y, z = 0) => pt(c[0] + x, c[1] + y, z);
  const edge = (a, b, color, w = 3) => line(g(...a), g(...b), color, w);
  function makeAxes() {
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
    return group(...gridLines, arrow(g(0, 0), g(LIM, 0), C.cyan), arrow(g(0, 0), g(0, LIM), C.pink), ...marks,
      label("0", 20, C.muted, off(g(0, 0), -0.24, -0.23), 0.3, 0.28, true),
      label("x   Lentils (scoops)", 27, C.cyan, off(g(3.5, 0), 0, -0.59), P ? 5.5 : 5.9, 0.39), yName);
  }
  function makeRegion(vertices) {
    const area = new M.Polygon({ vertices: vertices.map(([x, y]) => g(x, y, -0.012)), color: teal, strokeWidth: 0 });
    area.setFill(teal, 0.3);
    return area;
  }
  const REGION6 = [[0, 7], [0, 6], [2, 2], [6, 0], [7, 0], [7, 7]];
  const REGION8 = [[0.5, 7], [10 / 3, 4 / 3], [6, 0], [7, 0], [7, 7]];
  const makeProt = () => edge([0, 6], [3, 0], PROT, 3.2);
  const makeFib = () => edge([0, 3], [6, 0], FIB, 3.2);
  const makeWinner = () => group(dot(g(2, 2, 0.05), gold, 0.15),
    label("(2, 2)", 21, gold, off(g(2, 2), -0.62, 0.34), 0.95, 0.31, true));
  function makeRay() {
    const soft = edge([2, 2, 0.02], [7.15, 2, 0.02], gold, 14);
    soft.setStrokeOpacity(0.22);
    return group(soft, arrow(g(2, 2, 0.03), g(7.25, 2, 0.03), gold, 4.2, 0.24));
  }
  const at = (x, y) => dot(g(x, y, 0.06), C.ink, 0.12);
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
  const price = (s, x, y, ox, oy, color = gold) => tag(s, color, off(g(x, y), ox, oy, 0.04), 1.35);

  // ================= 0-27: the ray from the cheapest bowl =================
  const axes1 = makeAxes(), region1 = makeRegion(REGION6), prot1 = makeProt(), fib1 = makeFib(), winner1 = makeWinner();
  await until(S(0));
  await play(enter(axes1, 0.8), enter(region1, 0.8), enter(prot1, 0.8), enter(fib1, 0.8), enter(winner1, 0.8));
  await showPanel("Cheapest bowl", [["(2, 2): 10 coins", gold]], gold, pulse(winner1, gold, 1.2));

  const open = group(arrow(g(4.8, 6.1, 0.03), g(4.8, 7.25, 0.03), teal, 3.6, 0.2), arrow(g(6.1, 4.6, 0.03), g(7.25, 4.6, 0.03), teal, 3.6, 0.2));
  await until(S(1));
  await showPanel("A new question", [["How far does it go?", teal]], teal, pulse(region1, teal, 1));

  await until(S(2));
  await showPanel("Keep 2 oat scoops", [["Add lentil scoops", C.cyan]], C.cyan);

  await until(S(3));
  await showPanel("More lentils", [["More protein", PROT], ["More fibre", FIB]], C.cyan);

  await until(S(4));
  await showPanel("Still allowed", [["Protein 6 or more", PROT], ["Fibre 6 or more", FIB]], FIB);

  const walker = at(2, 2);
  await until(S(5));
  await showPanel("Moves right", [["(2, 2) → (4, 2)", C.cyan]], C.cyan, enter(walker, 0.4));
  await play(slide(walker, at(4, 2), 1.2));

  const ray1 = makeRay();
  await until(S(6));
  await showPanel("The bright arrow", [["From (2, 2), no end", gold]], gold, exit(walker), new M.Create(ray1, { runTime: 1.2 }));
  live.add(ray1);

  await until(S(7));
  await showPanel("This path is a", [["RAY", gold]], gold, pulse(ray1, gold, 1));

  await until(S(8));
  await showPanel("Ray", [["One start point", gold], ["One direction, no end", gold]], gold);

  await until(S(9));
  await showPanel("Every bowl on the ray", [["Passes both rules", FIB]], FIB, pulse(ray1, FIB, 1));

  await until(S(10));
  await showPanel("t", [["Extra lentil scoops", C.cyan]], C.cyan);

  const mover = at(2, 2);
  const t0 = label("t = 0", 22, gold, off(g(2, 2), 0.05, -0.42, 0.05), 0.9, 0.32, true);
  await until(S(11));
  await showPanel("Start", [["t = 0", gold]], gold, enter(mover, 0.4), enter(t0, 0.4));

  await until(S(12));
  await showPanel("The bowl", [["(2 + t, 2)", gold]], gold);

  await until(S(13));
  await showPanel("t = 0: 10 coins", [["Each extra scoop: + 3", C.cyan]], gold);

  await until(S(14));
  await showPanel("New cost", [["10 + 3t", gold]], gold);

  await until(S(15));
  await showPanel("t = 1", [["(3, 2)", gold]], gold, exit(t0), slide(mover, at(3, 2), 0.9));

  await until(S(16));
  await showPanel("t = 1", [["10 + 3 × 1 = 13 coins", gold]], gold);

  await until(S(17));
  await showPanel("(3, 2) still passes", [["Protein 8, fibre 7", FIB]], FIB, pulse(mover, FIB, 1.3));

  await until(S(18));
  await showPanel("Your turn", [["t = 2", gold], ["Cost = ?", gold]], gold);

  const turn = makeTurnCard([["t = 2:", gold], ["10 + 3 × 2", C.ink]], "= ? coins", gold);
  await until(S(19));
  await runTurn(19, turn);

  await until(S(20));
  await play(exit(turn.card, 0.28));
  await showPanel("t = 2", [["3 × 2 = 6", C.cyan], ["10 + 6 = 16 coins", gold]], gold);

  await until(S(21));
  await showPanel("Another way", [["(4, 2)", gold]], gold, slide(mover, at(4, 2), 0.9));

  await until(S(22));
  await showPanel("(4, 2)", [["4 × 3 + 2 × 2", C.ink], ["12 + 4 = 16 coins", gold]], gold);

  await until(S(23));
  await showPanel("Both ways: 16", [["13 → 16 → 19 ...", gold]], gold);
  await play(slide(mover, at(6, 2), 1.2));

  await until(S(24));
  await showPanel("Unbounded", [["The region never ends", teal]], teal, exit(mover), enter(open, 0.6));

  await until(S(25));
  await showPanel("Unbounded means", [["No end in some direction", teal]], teal, pulse(open, teal, 1.1));

  await until(S(26));
  await showPanel("Cheapest bowl", [["Still 10 coins", gold]], gold, pulse(winner1, gold, 1.25));

  await until(S(27));
  await showPanel("Unbounded region", [["Can still have", teal], ["a cheapest point", gold]], teal);

  // ================= 28-37: present the water stand =================
  await until(S(28));
  await showPanel("A new place", [["A water stand", WATER]], WATER);

  const trackY = P ? 4.45 : 2.25, trackW = P ? 7.3 : 13.0;
  const standX = P ? 0 : -3.6, tableY = P ? 0.45 : -1.55;
  const shopX = P ? 0 : 3.3, shopY = P ? -2.65 : -0.25, shelfW = P ? 5.8 : 4.3, shelfH = P ? 2.7 : 2.75;
  const tW = 1.35, tH = P ? 2.1 : 2.2, tu = tH / 8;
  const tBase = tableY + 0.1;
  const counterY = P ? -4.45 : -2.2;

  function runner(x, y, color) {
    return group(
      circle(0.09, pt(x + 0.05, y + 0.27), color, 1),
      line(pt(x + 0.03, y + 0.17), pt(x - 0.03, y - 0.06), color, 3),
      line(pt(x - 0.03, y - 0.06), pt(x - 0.16, y - 0.3), color, 3),
      line(pt(x - 0.03, y - 0.06), pt(x + 0.12, y - 0.3), color, 3),
      line(pt(x + 0.02, y + 0.12), pt(x + 0.17, y + 0.02), color, 3),
      line(pt(x + 0.02, y + 0.12), pt(x - 0.14, y + 0.05), color, 3)
    );
  }
  const trackBand = rounded(trackW, 0.95, pt(0, trackY), "#d9785f", "#d9785f", 0.26, 0.2);
  const lanes = [-0.16, 0.16].map(d => {
    const m = line(pt(-trackW / 2 + 0.2, trackY + d), pt(trackW / 2 - 0.2, trackY + d), "#ffffff", 1.4);
    m.setStrokeOpacity(0.5);
    return m;
  });
  const runners = (P ? [-2.4, 0, 2.4] : [-5.0, -2.2, 0.6, 3.6]).map((x, i) => runner(x, trackY, [C.cyan, C.pink, gold, teal][i]));
  const track = group(trackBand, ...lanes, ...runners,
    label("Sports day", 22, C.ink, pt(trackW / 2 - 1.0, trackY + 0.3), 1.6, 0.3));
  const table = group(
    rounded(2.9, 0.16, pt(standX, tableY), "#c99a6b", "#c99a6b", 0.9, 0.05),
    line(pt(standX - 1.25, tableY - 0.08), pt(standX - 1.25, tableY - 0.75), "#c99a6b", 3.5),
    line(pt(standX + 1.25, tableY - 0.08), pt(standX + 1.25, tableY - 0.75), "#c99a6b", 3.5));
  const standTank = rounded(tW, tH, pt(standX, tBase + tH / 2), GLASS, C.card, 0.5, 0.08);
  const standName = label("Water stand", 24, WATER, pt(standX + (P ? 2.4 : 0), P ? tableY + 0.95 : tableY - 0.98), 2.4, 0.36);
  const standTarget = group(
    line(pt(standX - tW / 2 - 0.1, tBase + 6 * tu), pt(standX + tW / 2 + 0.1, tBase + 6 * tu), FIB, 3),
    label("6 L", 24, FIB, pt(standX - tW / 2 - 0.45, tBase + 6 * tu), 0.6, 0.34, true),
    label("at least", 18, FIB, pt(standX - tW / 2 - 0.5, tBase + 6 * tu + 0.3), 0.8, 0.26));

  const shelf = group(
    rounded(shelfW, shelfH, pt(shopX, shopY), C.muted, C.card, 0.85, 0.12),
    line(pt(shopX - shelfW / 2 + 0.15, shopY - shelfH / 2 + 0.55), pt(shopX + shelfW / 2 - 0.15, shopY - shelfH / 2 + 0.55), "#c99a6b", 4),
    label("Shop", 24, C.ink, pt(shopX, shopY + shelfH / 2 - 0.3), 1.5, 0.34));
  const boardY = shopY - shelfH / 2 + 0.58;
  function bottleShape(x, baseY, big) {
    const w = big ? 0.62 : 0.42, h = big ? 1.2 : 0.72;
    const body = rounded(w, h, pt(x, baseY + h / 2), GLASS, WATER, 0.55, 0.1);
    const neck = rounded(w * 0.4, 0.17, pt(x, baseY + h + 0.085), GLASS, WATER, 0.3, 0.03);
    const cap = rounded(w * 0.5, 0.1, pt(x, baseY + h + 0.22), C.cyan, C.cyan, 1, 0.02);
    return group(body, neck, cap);
  }
  const smallX = shopX - shelfW * 0.22, largeX = shopX + shelfW * 0.22;
  const smallB = bottleShape(smallX, boardY, false);
  const largeB = bottleShape(largeX, boardY, true);
  const smallName = label("small", 20, C.muted, pt(smallX, boardY - 0.27), 1.2, 0.28);
  const largeName = label("large", 20, C.muted, pt(largeX, boardY - 0.27), 1.2, 0.28);
  const smallL = label("1 L", 26, WATER, pt(smallX - 0.62, boardY + 0.4), 0.7, 0.36, true);
  const largeL = label("2 L", 26, WATER, pt(largeX + 0.68, boardY + 0.6), 0.7, 0.36, true);
  const smallP = tag("2 coins", gold, pt(smallX, boardY + 1.25), 1.15);
  const largeP = tag("2 coins", gold, pt(largeX, boardY + 1.72), 1.15);
  const ask = group(
    rounded(1.95, 0.48, pt(shopX - 1.05, counterY), C.cyan, C.card, 0.95, 0.12),
    label("small bottles ?", 20, C.cyan, pt(shopX - 1.05, counterY), 1.75, 0.3),
    rounded(1.95, 0.48, pt(shopX + 1.05, counterY), C.pink, C.card, 0.95, 0.12),
    label("large bottles ?", 20, C.pink, pt(shopX + 1.05, counterY), 1.75, 0.3));

  // 29-30: the place
  await until(S(29));
  await clearAll();

  await until(S(30));
  await play(enter(track, 0.7));
  await play(enter(table, 0.5), enter(standTank, 0.5), enter(standName, 0.5));

  // 31-33: the shop and the decision
  await until(S(31));
  await play(enter(shelf, 0.6));

  await until(S(32));
  await play(enter(smallB, 0.5), enter(largeB, 0.5), enter(smallName, 0.5), enter(largeName, 0.5));

  await until(S(33));
  await play(enter(ask, 0.6));
  await play(pulse(ask, gold, 1.05));

  // 34-37: the limit, the sizes, the prices
  await until(S(34));
  await play(enter(standTarget, 0.6));
  await play(pulse(standTarget, FIB, 1.08));

  await until(S(35));
  await play(enter(smallL, 0.45), pulse(smallB, WATER, 1.1));
  await play(enter(largeL, 0.45), pulse(largeB, WATER, 1.1));

  await until(S(36));
  await play(enter(smallP, 0.45));
  await play(enter(largeP, 0.45));

  await until(S(37));
  await play(pulse(largeB, teal, 1.15), pulse(largeL, teal, 1.2));

  // ================= 38-45: the model card =================
  await until(S(38));
  await clearAll();
  const cw = P ? FW - 0.8 : 9.2, ch = 4.4;
  const mCard = rounded(cw, ch, pt(0, 0), WATER, C.card, 0.97, 0.2);
  const mTitle = label("Model of the water stand", 26, WATER, pt(0, 1.85), cw - 0.6, 0.38);
  await play(enter(mCard, 0.5), enter(mTitle, 0.5));

  const m1 = group(...inlineParts([["x = small bottles", C.cyan], [",", C.ink], ["y = large bottles", C.pink]], pt(0, 1.22), cw - 0.7, 0.44, 30));
  await until(S(39));
  await play(enter(m1, 0.5));

  const m2 = group(...inlineParts([["Cost = 2x + 2y", gold]], pt(0, 0.45), cw - 0.7, 0.5, 34));
  await until(S(40));
  await play(enter(m2, 0.5));

  const m2b = group(...inlineParts([["Minimize", gold], ["2x", C.cyan], ["+", C.ink], ["2y", C.pink]], pt(0, 0.45), cw - 0.7, 0.5, 34));
  await until(S(41));
  await play(exit(m2, 0.3));
  await play(enter(m2b, 0.5));

  const m3sub = label("x litres + 2y litres", 22, C.muted, pt(0, -0.85), cw - 0.8, 0.32);
  await until(S(42));
  await play(enter(m3sub, 0.5));

  const m3 = group(...inlineParts([["x", C.cyan], ["+", C.ink], ["2y", C.pink], ["≥ 6", WATER]], pt(0, -0.35), cw - 0.7, 0.5, 34));
  await until(S(43));
  await play(enter(m3, 0.5));

  const m4 = label("x ≥ 0,  y ≥ 0", 30, C.muted, pt(0, -1.55), cw - 0.8, 0.44, true);
  await until(S(44));
  await play(enter(m4, 0.5));

  await until(S(45));
  await play(pulse(m2b, gold, 1.08));
  await play(pulse(m3, WATER, 1.08));

  // ================= 46-55: solve it with the tank =================
  const tankX = P ? -1.7 : -3.4, tankW = P ? 2.2 : 2.3, base = P ? -3.2 : -1.85, u = P ? 0.55 : 0.42;
  const tank = rounded(tankW, 9 * u, pt(tankX, base + 4.5 * u), GLASS, C.card, 0.5, 0.08);
  const target = group(
    line(pt(tankX - tankW / 2 - 0.1, base + 6 * u), pt(tankX + tankW / 2 + 0.1, base + 6 * u), FIB, 3),
    label("6 L", 22, FIB, pt(tankX - tankW / 2 - 0.5, base + 6 * u), 0.6, 0.34, true));
  const water = (lv, color = WATER) => {
    const hgt = Math.max(0.02, lv * u);
    const r = new M.Rectangle({ width: tankW - 0.14, height: hgt, color, strokeWidth: 0 });
    r.setFill(color, 0.72);
    return r.moveTo(pt(tankX, base + hgt / 2));
  };
  const litres = (lv, color = WATER) => label(`${lv} L`, 24, color, pt(tankX + tankW / 2 + 0.5, base + Math.max(0.3, lv * u)), 0.8, 0.36, true);
  const bottleBase = P ? -2.0 : -1.0;
  function bottle(x) {
    return group(bottleShape(x, bottleBase, true), label("2 L", 22, C.ink, pt(x, bottleBase - 0.3), 0.7, 0.34, true));
  }
  const bx = P ? [0.75, 1.65, 2.55] : [-0.6, 0.3, 1.2];
  const level = water(0);
  let lit = litres(0);

  await until(S(46));
  await clearAll();
  const one = bottle(bx[1]);
  await play(enter(tank, 0.5), enter(target, 0.5), enter(level, 0.3), enter(lit, 0.5));
  await showPanel("Every bottle", [["2 litres at most", WATER]], WATER, enter(one, 0.5));

  const three = bx.map(x => bottle(x));
  await until(S(47));
  await showPanel("To reach 6 litres", [["6 ÷ 2 = 3 bottles", gold]], gold, exit(one, 0.3));
  await play(...three.map(b => enter(b, 0.5)));

  await until(S(48));
  await showPanel("3 large bottles", [["3 × 2 = 6 litres", WATER]], WATER);
  for (let k = 0; k < 3; k++) {
    await play(exit(three[k], 0.5), slide(level, water(2 * (k + 1)), 0.6), slide(lit, litres(2 * (k + 1)), 0.6));
  }

  await until(S(49));
  await showPanel("Cost", [["3 × 2 = 6 coins", gold]], gold, pulse(target, FIB, 1.05));

  await until(S(50));
  await showPanel("Only 2 bottles?", [["2 × 2 = 4 litres", coral], ["Not enough", coral]], coral,
    slide(level, water(4, coral), 0.6), slide(lit, litres(4, coral), 0.6));

  await until(S(51));
  await showPanel("Cheapest plan", [["3 large bottles", WATER], ["6 coins", gold]], gold,
    slide(level, water(6), 0.6), slide(lit, litres(6), 0.6));

  await until(S(52));
  await showPanel("More bottles?", [["Still meets the rule", FIB]], FIB);

  const fourth = bottle(bx[1]);
  await until(S(53));
  await showPanel("A fourth bottle", [["4 × 2 = 8 coins", gold]], gold, enter(fourth, 0.5));
  await play(exit(fourth, 0.6), slide(level, water(8), 0.7), slide(lit, litres(8), 0.7));

  await until(S(54));
  await showPanel("Choices never end", [["Cheapest: fixed at 6", gold]], gold);

  await until(S(55));
  await showPanel("Unlimited choices", [["No unlimited savings", gold]], gold);

  // ================= 56-64: earnings instead of cost =================
  const axes2 = makeAxes(), region2 = makeRegion(REGION6), prot2 = makeProt(), fib2 = makeFib(), winner2 = makeWinner(), ray2 = makeRay();
  await until(S(56));
  await clearAll();
  await play(enter(axes2, 0.7), enter(region2, 0.7), enter(prot2, 0.7), enter(fib2, 0.7), enter(winner2, 0.7), enter(ray2, 0.7));
  await showPanel("One difference", [["Back to our bowls", gold]], gold);

  await until(S(57));
  await showPanel("Each extra lentil scoop", [["Earns + 3 coins", FIB]], FIB);

  await until(S(58));
  await showPanel("New goal", [["The most money", FIB]], FIB);

  const earner = at(2, 2);
  await until(S(59));
  await showPanel("Along the ray", [["Earnings keep rising", FIB]], FIB, enter(earner, 0.4), pulse(ray2, FIB, 1));

  await until(S(60));
  await play(slide(earner, at(3, 2), 0.5));
  await showPanel("Earnings", [["3 coins", FIB]], FIB);
  await play(slide(earner, at(4, 2), 0.5));
  await showPanel("Earnings", [["6 coins", FIB]], FIB);
  await play(slide(earner, at(5, 2), 0.5));
  await showPanel("Earnings", [["9 coins ...", FIB]], FIB);
  await play(slide(earner, at(7, 2), 0.9));

  await until(S(61));
  await showPanel("No highest earning", [["No best answer", coral]], coral, pulse(ray2, coral, 1));

  await until(S(62));
  await showPanel("The rule again", [["In simple words", gold]], gold, exit(earner));

  await until(S(63));
  await showPanel("Lowest cost", [["A cheapest point can exist", teal]], teal, pulse(winner2, gold, 1.25));

  await until(S(64));
  await showPanel("Most money", [["Maybe no best point", coral]], coral, pulse(ray2, coral, 1));

  // ================= 65-70: recap =================
  const r12 = price("12 coins", 0, 6, 1.9, 0.3);
  const r10 = price("10 coins", 2, 2, -0.8, -0.58);
  const r18 = price("18 coins", 6, 0, 0, 1.0);
  const rCorners = group(dot(g(0, 6, 0.04), gold, 0.1), dot(g(6, 0, 0.04), gold, 0.1));
  await until(S(65));
  await showPanel("Recap", [["The whole lesson", gold]], gold);

  await until(S(66));
  await showPanel("Feasible region", [["Both food rules", teal]], teal, pulse(region2, teal, 1));

  await until(S(67));
  await showPanel("Three corners", [["(0, 6)  (2, 2)  (6, 0)", gold]], gold, enter(rCorners, 0.5));
  await play(pulse(rCorners, gold, 1.2), pulse(winner2, gold, 1.2));

  await until(S(68));
  await showPanel("Corner prices", [["12   10   18", gold]], gold, enter(r12), enter(r10), enter(r18));

  await until(S(69));
  await showPanel("Cheapest bowl", [["2 of each: 10 coins", gold]], gold, pulse(r10, gold, 1.2), pulse(winner2, gold, 1.25));

  await until(S(70));
  await showPanel("No end, but", [["Cheapest stays 10", gold]], gold, pulse(ray2, gold, 1));

  // ================= 71-73: try it in the application =================
  const region8 = makeRegion(REGION8);
  const prot8 = edge([0.5, 7], [4, 0], PROT, 3.2);
  const tag8 = tag("2x + y = 8", PROT, g(2.9, 5.1), P ? 2.05 : 2.25);
  await until(S(71));
  await showPanel("Try: protein target 8", [["The region changes", teal]], teal,
    exit(region2, 0.6), exit(prot2, 0.6), exit(winner2, 0.6), exit(ray2, 0.6), exit(r12, 0.6), exit(r10, 0.6),
    exit(r18, 0.6), exit(rCorners, 0.6), enter(region8, 0.6), enter(prot8, 0.6), enter(tag8, 0.6));

  const region6 = makeRegion(REGION6), prot6 = makeProt(), ray3 = makeRay(), winner3 = makeWinner();
  const cost = costLine(16);
  await until(S(72));
  await play(exit(region8, 0.5), exit(prot8, 0.5), exit(tag8, 0.5), enter(region6, 0.5), enter(prot6, 0.5),
    enter(winner3, 0.5), enter(ray3, 0.5));
  await showPanel("Slide the cost line", [["3x + 2y = 16", gold]], gold, new M.Create(cost, { runTime: 0.8 }));
  live.add(cost);
  await play(slide(cost, costLine(10), 1.4));
  await showPanel("Explore the ray", [["3x + 2y = 10", gold]], gold, pulse(ray3, gold, 1));

  await until(S(73));
  await showPanel("Practise", [["Open the application", gold], ["Link in the description", C.ink]], gold);

  await until(Math.max(S(LAST), E(LAST) - 0.55));
  await clearAll(0.48);
}
