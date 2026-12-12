// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const teal = "#46dbc0";
  const orange = "#ffad63";
  const green = "#79dc94";
  const extra = C.violet;
  const coral = "#ff7d79";
  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...items) => new M.VGroup(...items);
  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });
  const enter = (m, runTime = 0.55) => new M.FadeIn(m, { runTime });
  const exit = (m, runTime = 0.38) => new M.FadeOut(m, { runTime });
  const draw = (m, runTime = 0.7) => new M.Create(m, { runTime });
  const pulse = (m, color, scaleFactor = 1.03, runTime = 0.85) =>
    new M.Indicate(m, { color, scaleFactor, runTime });

  function fit(m, width, height) {
    const scale = Math.min(1, width / m.getWidth(), height / m.getHeight());
    if (scale < 1) m.scale(scale);
    return m;
  }

  function text(s, size, color, center, width, height = 0.44, mono = false) {
    return fit(T(s, size, color, mono, true), width, height).moveTo(center);
  }

  function tag(s, color, center, width) {
    return fit(pill(s, color, 19), width, 0.35).moveTo(center);
  }

  function box(width, height, center, color, fill, opacity, strokeWidth = 1.6) {
    const shape = new M.RoundedRectangle({
      width, height, cornerRadius: Math.min(0.18, height / 2), color, strokeWidth
    });
    shape.setFill(fill, opacity);
    shape.moveTo(center);
    return shape;
  }

  function arrow(a, b, color) {
    const dx = b[0] === a[0] ? 0 : 0.14;
    const dy = b[1] === a[1] ? 0 : 0.14;
    return group(
      line(a, b, color, 2.8),
      line(b, pt(b[0] - dx - dy * 0.55, b[1] - dy + dx * 0.55), color, 2.8),
      line(b, pt(b[0] - dx + dy * 0.55, b[1] - dy - dx * 0.55), color, 2.8)
    );
  }

  function dot(center, color, radius = 0.075) {
    const halo = new M.Circle({ radius: radius * 2.1, color, strokeWidth: 0 });
    halo.setFill(color, 0.16);
    halo.moveTo(center);
    const core = new M.Circle({ radius, color, strokeWidth: 1.6 });
    core.setFill(color, 1);
    core.moveTo(center);
    return group(halo, core);
  }

  const origin = P ? pt(-3.05, -2.62) : pt(-5.86, -1.88);
  const dx = P ? 0.87 : 1.05;
  const dy = P ? 0.85 : 0.54;
  const g = (x, y, z = 0) => pt(origin[0] + x * dx, origin[1] + y * dy, z);
  const offset = (center, x, y) => pt(center[0] + x, center[1] + y);
  const edge = (a, b, color, width) => line(g(...a), g(...b), color, width);

  function coordinate(x, y, ox, oy, color = C.ink) {
    return text(`(${x}, ${y})`, 20, color, offset(g(x, y), ox, oy), 0.92, 0.28, true);
  }

  function fill(vertices, color = teal, opacity = 0.24) {
    const area = new M.Polygon({ vertices: vertices.map(([x, y]) => g(x, y, -0.012)), color, strokeWidth: 0 });
    area.setFill(color, opacity);
    return area;
  }

  const gridLines = [];
  const tickMarks = [];
  for (let n = 1; n <= 7; n++) {
    gridLines.push(edge([n, 0, -0.006], [n, 7, -0.006], C.grid, 1.05), edge([0, n, -0.006], [7, n, -0.006], C.grid, 1.05));
    tickMarks.push(
      line(offset(g(n, 0), 0, -0.063), offset(g(n, 0), 0, 0.063), C.cyan),
      line(offset(g(0, n), -0.063, 0), offset(g(0, n), 0.063, 0), C.pink),
      text(String(n), 20, C.cyan, offset(g(n, 0), 0, -0.24), 0.28, 0.28, true),
      text(String(n), 20, C.pink, offset(g(0, n), -0.24, 0), 0.28, 0.28, true)
    );
  }

  const grid = group(...gridLines);
  const axes = group(
    arrow(g(0, 0), g(7.22, 0), C.cyan),
    arrow(g(0, 0), g(0, 7.22), C.pink),
    ...tickMarks,
    text("0", 20, C.muted, offset(g(0, 0), -0.23, -0.24), 0.28, 0.28, true),
    text("x  Standard trays (trays)", 26, C.cyan, offset(g(3.5, 0), 0, -0.61), 5.3),
    text("y  Rich trays (trays)", 26, C.pink, offset(g(0, 7), 1.70, 0.05), 2.65, 0.34)
  );

  // The two fills share the four-tray boundary and together make the original region.
  const kept = fill([[0, 0], [4, 0], [1, 3], [0, 3]]);
  const removed = fill([[4, 0], [4, 1], [2, 3], [1, 3]]);
  const mixerLine = edge([0, 5], [5, 0], green, 2.8);
  const mixerLabel = tag("x + y = 5", green, offset(g(0.87, 4.13), 0.36, 0.36), 1.64);
  const xStock = edge([4, 0], [4, 7], C.cyan, 2.4);
  const yStock = edge([0, 3], [7, 3], orange, 2.4);
  const stock = group(
    xStock, yStock,
    tag("x = 4", C.cyan, offset(g(4, 7), 0.60, -0.10), 1.04),
    tag("y = 3", orange, offset(g(7, 3), -0.24, 0.25), 1.04)
  );

  const fixedCorners = group(
    dot(g(0, 0, 0.01), teal), coordinate(0, 0, 0.49, 0.24),
    dot(g(0, 3, 0.01), teal), coordinate(0, 3, 0.39, 0.28),
    dot(g(4, 0, 0.01), teal), coordinate(4, 0, 0.50, 0.23)
  );
  const leftMixerCorner = group(dot(g(2, 3, 0.01), teal), coordinate(2, 3, 0.52, 0.26));
  const rightMixerCorner = group(dot(g(4, 1, 0.01), teal), coordinate(4, 1, 0.59, 0.14));
  const original = [grid, kept, removed, axes, stock, mixerLine, mixerLabel,
    fixedCorners, leftMixerCorner, rightMixerCorner];

  const sevenLine = edge([0, 7, 0.01], [7, 0, 0.01], extra, 3.2);
  const sevenLabel = tag("x + y = 7", extra, offset(g(5.70, 1.30), 0.29, 0.37), 1.64);
  const sevenX = group(dot(g(7, 0, 0.02), extra, 0.10), coordinate(7, 0, -0.04, 0.51, extra));
  const sevenY = group(dot(g(0, 7, 0.02), extra, 0.10), coordinate(0, 7, 0.48, P ? -0.97 : -0.67, extra));
  const mixerEdge = edge([2, 3, 0.01], [4, 1, 0.01], green, 7.5);
  mixerEdge.setStrokeOpacity(0.62);
  const tested = dot(g(4, 1, 0.03), C.ink, 0.12);

  const panelX = P ? 0 : 4.59;
  const panelY = P ? -4.49 : -0.21;
  const panelW = P ? FW - 1.1 : 4.30;
  const panelH = P ? 1.61 : 2.06;
  const headlineY = panelY + (P ? 0.51 : 0.64);

  let readout = null;
  async function showPanel(title, formula, color, ...animations) {
    const previous = readout;
    readout = group(
      box(panelW, panelH, pt(panelX, panelY), color, C.card, 0.95),
      text(title, 23, color, pt(panelX, headlineY), panelW - 0.54, 0.37),
      text(formula, 32, C.ink, pt(panelX, panelY - 0.20), panelW - 0.56, 0.58, true)
    );
    if (previous) await play(exit(previous, 0.25), ...animations);
    await play(enter(readout), ...(previous ? [] : animations));
  }

  // 0-1: the same bakery, a question
  await until(S(0));
  await play(...original.map(m => enter(m, 0.65)));
  await showPanel("The same three limits", "4,  3  and  5", teal);

  await until(S(1));
  await showPanel("A new question", "Does every rule matter?", extra);

  // 2-7: the violet seven-tray line
  await until(S(2));
  await play(draw(sevenLine), enter(sevenLabel, 0.70));
  await showPanel("A violet line", "Beyond the region", extra);

  await until(S(3));
  await showPanel("New rule", "At most 7 trays", extra);

  await until(S(4));
  await showPanel("New limit", "x + y ≤ 7", extra, pulse(sevenLabel, extra, 1.1));

  await until(S(5));
  await showPanel("Through (7, 0)", "7 + 0 = 7", extra, enter(sevenX));

  await until(S(6));
  await showPanel("Through (0, 7)", "0 + 7 = 7", extra, enter(sevenY));

  await until(S(7));
  await showPanel("It never touches", "the teal area", extra, pulse(sevenLine, extra, 1.0));
  await play(pulse(kept, teal, 1.0), pulse(removed, teal, 1.0));

  // 8-12: why: the mixer is stricter
  await until(S(8));
  await showPanel("Why? The mixer", "x + y ≤ 5", green, enter(mixerEdge));

  await until(S(9));
  await showPanel("The mixer is stricter", "5 < 7", green);

  await until(S(10));
  await showPanel("Check one corner", "(4, 1)", teal, exit(mixerEdge), enter(tested));

  await until(S(11));
  await showPanel("At most 5, at most 7", "4 + 1 = 5", teal);

  await until(S(12));
  await showPanel("Every point follows", "both rules", teal, pulse(kept, teal, 1.0), pulse(removed, teal, 1.0));

  // 13-18: erase the line: nothing changes
  await until(S(13));
  await showPanel("Erase the violet line", "Watch carefully", extra);
  await play(...[sevenLine, sevenLabel, sevenX, sevenY, tested].map(m => exit(m, 0.75)));

  await until(S(14));
  await showPanel("Same corners", "Same region", teal,
    pulse(fixedCorners, teal, 1.15), pulse(leftMixerCorner, teal, 1.15), pulse(rightMixerCorner, teal, 1.15));

  await until(S(15));
  await showPanel("Nothing changed", "The rule did no work", teal);

  await until(S(16));
  await showPanel("Redundant constraint", "x + y ≤ 7", extra);

  await until(S(17));
  await showPanel("Redundant = extra", "Not needed", extra);

  await until(S(18));
  await showPanel("In real life", "Remove it: same answer", teal);

  // 19-25: a stricter rule is not redundant
  await until(S(19));
  await showPanel("Careful", "Test a stricter rule", coral);

  const fourLine = edge([0, 7, 0.01], [7, 0, 0.01], coral, 3.2);
  const fourLabel = tag("x + y = 4", coral, offset(g(1.50, 2.50), -0.12, -0.37), 1.64);
  await until(S(20));
  await play(enter(fourLine, 0.28));
  await play(new M.Transform(fourLine, edge([0, 4, 0.01], [4, 0, 0.01], coral, 3.2), { runTime: 0.85 }));
  await showPanel("A red line", "x + y ≤ 4", coral, enter(fourLabel));

  const tested2 = dot(g(4, 1, 0.03), C.ink, 0.12);
  await until(S(21));
  await showPanel("Check again", "(4, 1)", coral, enter(tested2));

  await until(S(22));
  await showPanel("Too many trays", "4 + 1 = 5 > 4", coral);

  const newCorner = group(dot(g(1, 3, 0.02), teal), coordinate(1, 3, 0.50, 0.50, teal));
  const rejected = new M.Circle({ radius: 0.14, color: coral, strokeWidth: 2.8 });
  rejected.setFill(coral, 0.10);
  rejected.moveTo(g(4, 1, 0.04));
  const rejectedLabel = coordinate(4, 1, 0.59, 0.14, coral);
  await until(S(23));
  await showPanel("Corner cut off", "(4, 1) breaks the rule", coral,
    exit(tested2), exit(leftMixerCorner), exit(rightMixerCorner), enter(newCorner));
  await play(enter(rejected), enter(rejectedLabel));

  await until(S(24));
  await showPanel("The faded part", "No longer allowed", coral,
    new M.Transform(removed, fill([[4, 0], [4, 1], [2, 3], [1, 3]], C.muted, 0.08), { runTime: 0.9 }));

  await until(S(25));
  await showPanel("Not redundant", "It changes the plans", coral, pulse(fourLine, coral, 1.0));

  // 26-28: the test and the recap
  await until(S(26));
  await showPanel("The test: remove the rule", "Same region? Redundant", teal);

  await until(S(27));
  await showPanel("Remember: redundant", "Outside, changes nothing", extra);

  await until(S(28));
  await showPanel("Next", "Too many lines at a corner", teal);

  await until(Math.max(S(28), E(28) - 0.55));
  await play(...[grid, kept, removed, axes, stock, mixerLine, mixerLabel, fixedCorners,
    fourLine, fourLabel, newCorner, rejected, rejectedLabel, readout].map(m => exit(m, 0.48)));
}
