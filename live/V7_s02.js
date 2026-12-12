// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  const teal = "#46dbc0";
  const coral = "#ff827f";
  const gold = C.amber;
  const PROT = C.violet;
  const FIB = C.green;
  const LAST = 54;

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

  const hintA = edge([0, 6, 0.02], [2, 2, 0.02], gold, 7);
  const hintB = edge([2, 2, 0.02], [6, 0, 0.02], gold, 7);
  hintA.setStrokeOpacity(0.3);
  hintB.setStrokeOpacity(0.3);
  const hint = group(hintA, hintB);
  const bends = group(circle(0.17, g(0, 6, 0.03), gold, 0.35, 2), circle(0.17, g(2, 2, 0.03), gold, 0.35, 2),
    circle(0.17, g(6, 0, 0.03), gold, 0.35, 2));
  const yAxisGlow = edge([0, 0], [0, 7], gold, 9);
  yAxisGlow.setStrokeOpacity(0.35);
  const xAxisGlow = edge([0, 0], [7, 0], gold, 9);
  xAxisGlow.setStrokeOpacity(0.35);
  const marker = dot(g(0, 3, 0.03), C.ink, 0.12);
  const d06 = dot(g(0, 6, 0.03), gold, 0.11), d22 = dot(g(2, 2, 0.03), gold, 0.11), d60 = dot(g(6, 0, 0.03), gold, 0.11);
  const c06 = group(d06, coord(0, 6, 0.62, 0.26));
  const c22 = group(d22, coord(2, 2, 0.66, 0.24));
  const c60 = group(d60, coord(6, 0, 0, 0.42));
  const edge1 = glowingEdge([0, 6], [2, 2]);
  const edge2 = glowingEdge([2, 2], [6, 0]);
  const ring = new M.Circle({ radius: 0.36, color: gold, strokeWidth: 3 });
  ring.moveTo(g(2, 2, 0.03));

  // 0-3: the lower edge and its bends
  await until(S(0));
  await play(enter(axes, 0.8), enter(region, 0.8), enter(protLine, 0.8), enter(fibLine, 0.8), enter(pTag, 0.8), enter(fTag, 0.8));
  await showPanel("The lower edge", [["It bends", gold]], gold, enter(hint, 0.7));

  await until(S(1));
  await showPanel("Why this edge?", [["Where are cheap bowls?", gold]], gold, pulse(hint, gold, 1));

  await until(S(2));
  await showPanel("Cheap bowls", [["Few scoops: low", gold], ["Near this edge", teal]], gold, pulse(hint, gold, 1));

  await until(S(3));
  await showPanel("Corners", [["Where the edge bends", gold]], gold, enter(bends, 0.5));
  await play(pulse(bends, gold, 1.25));

  // 4-15: the side axis, oats only
  await until(S(4));
  await showPanel("x = 0", [["No lentil scoops", C.cyan]], C.cyan, exit(bends), enter(yAxisGlow, 0.6));

  await until(S(5));
  await showPanel("Oats only", [["Must reach 6 and 6", C.pink]], C.pink, pulse(yAxisGlow, gold, 1));

  await until(S(6));
  await showPanel("1 oat scoop", [["1 protein unit", PROT]], C.pink);

  await until(S(7));
  await showPanel("Protein", [["6 ÷ 1 = 6 scoops", PROT]], PROT);

  await until(S(8));
  await showPanel("1 oat scoop", [["2 fibre units", FIB]], C.pink);

  await until(S(9));
  await showPanel("Fibre", [["6 ÷ 2 = 3 scoops", FIB]], FIB);

  await until(S(10));
  await showPanel("Which one do we keep?", [["3 scoops?", FIB], ["6 scoops?", PROT]], gold);

  await until(S(11));
  await showPanel("3 oat scoops", [["Protein 3: fail", coral], ["Fibre 6: pass", FIB]], coral, enter(marker, 0.5));

  await until(S(12));
  await showPanel("6 oat scoops", [["Protein 6: pass", PROT], ["Fibre 12: pass", FIB]], C.pink,
    slide(marker, dot(g(0, 6, 0.03), C.ink, 0.12), 1.0));

  await until(S(13));
  await showPanel("Keep the larger", [["6 scoops", gold]], gold, pulse(marker, gold, 1.3));

  await until(S(14));
  await showPanel("Corner 1", [["(0, 6)", gold]], gold, exit(yAxisGlow), exit(marker));
  await play(enter(c06, 0.5), new M.Flash(d06, { color: gold }));

  await until(S(15));
  await showPanel("In words", [["0 lentils, 6 oats", gold]], gold, pulse(c06, gold, 1.2));

  // 16-40: along the edge to the crossing
  await until(S(16));
  await showPanel("The lower edge", [["Follow it to the right", gold]], gold, new M.Create(edge1, { runTime: 1.4 }));
  live.add(edge1);

  await until(S(17));
  await showPanel("The lines cross", [["Another corner", gold]], gold, enter(ring, 0.5));
  await play(pulse(protLine, PROT, 1), pulse(fibLine, FIB, 1));

  await until(S(18));
  await showPanel("The hardest step", [["Let us go slowly", gold]], gold, pulse(ring, gold, 1.25));

  await until(S(19));
  await showPanel("At the crossing", [["Protein = 6", PROT], ["Fibre = 6", FIB]], gold);

  await until(S(20));
  await showPanel("Two equations", [["2x + y = 6", PROT], ["x + 2y = 6", FIB]], gold,
    pulse(pTag, PROT, 1.08), pulse(fTag, FIB, 1.08));

  await until(S(21));
  await showPanel("Both equal 6", [["So they are equal", gold]], gold);

  await until(S(22));
  await showPanel("We write", [["2x + y = x + 2y", gold]], gold);

  await until(S(23));
  await showPanel("Remove one x and one y", [["2x + y − x − y", PROT], ["x + 2y − x − y", FIB]], gold);

  await until(S(24));
  await showPanel("Left side", [["2x + y − x − y = x", PROT]], PROT);

  await until(S(25));
  await showPanel("Right side", [["x + 2y − x − y = y", FIB]], FIB);

  await until(S(26));
  await showPanel("Still equal", [["x = y", gold]], gold);

  await until(S(27));
  await showPanel("x = y means", [["lentils = oats", gold]], gold);

  await until(S(28));
  await showPanel("Build from pairs", [["1 lentil + 1 oat", gold]], gold);

  await until(S(29));
  await showPanel("One pair", [["2 + 1 = 3 protein", PROT]], PROT);

  await until(S(30));
  await showPanel("Need 6 protein", [["6 ÷ 3 = 2 pairs", PROT]], PROT);

  await until(S(31));
  await showPanel("Two pairs", [["2 lentils, 2 oats", gold]], gold, pulse(ring, gold, 1.2));

  await until(S(32));
  await showPanel("Check protein", [["2 × 2 = 4", C.cyan], ["2 × 1 = 2", C.pink]], PROT);

  await until(S(33));
  await showPanel("Protein", [["4 + 2 = 6", PROT]], PROT);

  await until(S(34));
  await showPanel("Your turn", [["Bowl (2, 2)", gold], ["Fibre = ?", FIB]], gold);

  const turn = makeTurnCard([["2 lentils", C.cyan], ["+", C.ink], ["2 oats", C.pink]], "Fibre = ?", FIB);
  await until(S(35));
  await runTurn(35, turn);

  await until(S(36));
  await play(exit(turn.card, 0.28));
  await showPanel("Fibre from lentils", [["2 × 1 = 2", C.cyan]], FIB);

  await until(S(37));
  await showPanel("Fibre from both", [["2 × 1 = 2", C.cyan], ["2 × 2 = 4", C.pink]], FIB);

  await until(S(38));
  await showPanel("Fibre", [["2 + 4 = 6", FIB]], FIB);

  await until(S(39));
  await showPanel("Corner 2", [["(2, 2)", gold]], gold, exit(ring));
  await play(enter(c22, 0.5), new M.Flash(d22, { color: gold }));

  await until(S(40));
  await showPanel("In words", [["2 lentils + 2 oats", gold], ["Both rules exactly", teal]], gold, pulse(c22, gold, 1.2));

  // 41-49: the bottom axis, lentils only
  await until(S(41));
  await showPanel("y = 0", [["No oat scoops", C.pink]], C.pink, new M.Create(edge2, { runTime: 1.4 }));
  live.add(edge2);
  await play(enter(xAxisGlow, 0.5));

  await until(S(42));
  await showPanel("Lentils only", [["Must reach 6 and 6", C.cyan]], C.cyan, pulse(xAxisGlow, gold, 1));

  const marker2 = dot(g(3, 0, 0.03), C.ink, 0.12);
  await until(S(43));
  await showPanel("Protein", [["6 ÷ 2 = 3 scoops", PROT]], PROT, enter(marker2, 0.5));

  await until(S(44));
  await showPanel("Careful", [["Check fibre too", FIB]], FIB);

  await until(S(45));
  await showPanel("1 lentil scoop", [["1 fibre unit", FIB]], C.cyan);

  await until(S(46));
  await showPanel("Fibre", [["6 ÷ 1 = 6 scoops", FIB]], FIB);

  await until(S(47));
  await showPanel("3 lentil scoops", [["Fibre 3: fail", coral]], coral, pulse(marker2, coral, 1.3));

  await until(S(48));
  await showPanel("6 lentil scoops", [["Fibre 6: pass", FIB], ["Protein 12: pass", PROT]], C.cyan,
    slide(marker2, dot(g(6, 0, 0.03), C.ink, 0.12), 1.0));

  await until(S(49));
  await showPanel("Corner 3", [["(6, 0)", gold]], gold, exit(marker2), exit(xAxisGlow));
  await play(enter(c60, 0.5), new M.Flash(d60, { color: gold }));

  // 50-54: the pattern and the recap
  await until(S(50));
  await showPanel("The pattern", [["Oats only: 6", C.pink], ["Lentils only: 6", C.cyan]], gold,
    pulse(c06, gold, 1.2), pulse(c60, gold, 1.2));

  await until(S(51));
  await showPanel("Three corners", [["(0, 6)  (2, 2)  (6, 0)", gold]], gold,
    pulse(c06, gold, 1.2), pulse(c22, gold, 1.2), pulse(c60, gold, 1.2));

  await until(S(52));
  await showPanel("Two straight pieces", [["Joining the corners", gold]], gold,
    pulse(edge1, gold, 1), pulse(edge2, gold, 1));

  await until(S(53));
  await showPanel("Remember", [["3 corners", gold], ["Both rules checked", teal]], gold);

  await until(S(54));
  await showPanel("Next", [["A price on each corner", gold]], gold);

  await until(Math.max(S(LAST), E(LAST) - 0.55));
  await clear(0.48);
}
