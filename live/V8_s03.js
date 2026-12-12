// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const teal = "#46dbc0";
  const orange = "#ffad63";
  const green = "#79dc94";
  const gold = C.amber;
  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...items) => new M.VGroup(...items);
  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });
  const enter = (m, runTime = 0.55) => new M.FadeIn(m, { runTime });
  const exit = (m, runTime = 0.38) => new M.FadeOut(m, { runTime });
  const slide = (m, target, runTime = 0.85) =>
    new M.Transform(m, target, { runTime });
  const pulse = (m, color, scaleFactor = 1.03, runTime = 0.85) =>
    new M.Indicate(m, { color, scaleFactor, runTime });

  function fit(m, maxWidth, maxHeight) {
    const scale = Math.min(1, maxWidth / m.getWidth(), maxHeight / m.getHeight());
    if (scale < 1) m.scale(scale);
    return m;
  }

  function label(s, size, color, center, width, height = 0.45, mono = false) {
    return fit(T(s, size, color, mono, true), width, height).moveTo(center);
  }

  function tag(s, color, center, width) {
    return fit(pill(s, color, 19), width, 0.38).moveTo(center);
  }

  function arrow(a, b, color, width = 3, head = 0.15) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length * head;
    const dy = (b[1] - a[1]) / length * head;
    return group(
      line(a, b, color, width),
      line(b, pt(b[0] - dx - dy * 0.5, b[1] - dy + dx * 0.5), color, width),
      line(b, pt(b[0] - dx + dy * 0.5, b[1] - dy - dx * 0.5), color, width)
    );
  }

  function disc(center, radius, color, opacity = 1, strokeWidth = 0) {
    const m = new M.Circle({ radius, color, strokeWidth });
    m.setFill(color, opacity);
    return m.moveTo(center);
  }

  function dot(center, color, radius = 0.075) {
    return group(disc(center, radius * 2.1, color, 0.18), disc(center, radius, color, 1, 1.5));
  }

  const origin = P ? pt(-3.0, -2.65) : pt(-5.85, -1.89);
  const dx = P ? 1.20 : 1.48;
  const dy = P ? 1.19 : 0.77;
  const g = (x, y, z = 0) => pt(origin[0] + x * dx, origin[1] + y * dy, z);
  const offset = (center, x, y) => pt(center[0] + x, center[1] + y);
  const edge = (a, b, color, width) => line(g(...a), g(...b), color, width);
  const limit = 5.12;

  function axes(xName, yName) {
    const grid = [];
    const marks = [];
    for (let n = 1; n <= 5; n++) {
      grid.push(edge([n, 0, -0.006], [n, 5, -0.006], C.grid, 1.1), edge([0, n, -0.006], [5, n, -0.006], C.grid, 1.1));
      marks.push(
        line(offset(g(n, 0), 0, -0.064), offset(g(n, 0), 0, 0.064), C.cyan),
        line(offset(g(0, n), -0.064, 0), offset(g(0, n), 0.064, 0), C.pink),
        label(String(n), 20, C.cyan, offset(g(n, 0), 0, -0.24), 0.30, 0.29, true),
        label(String(n), 20, C.pink, offset(g(0, n), -0.25, 0), 0.30, 0.29, true)
      );
    }
    return {
      grid: group(...grid),
      labels: group(
        arrow(g(0, 0), g(limit, 0), C.cyan),
        arrow(g(0, 0), g(0, limit), C.pink),
        ...marks,
        label("0", 20, C.muted, offset(g(0, 0), -0.24, -0.24), 0.30, 0.28, true),
        label(xName, 26, C.cyan, offset(g(2.5, 0), 0, -0.61), 5.2),
        label(yName, 26, C.pink, offset(g(0, 5), 1.47, 0.02), 2.62, 0.35)
      )
    };
  }

  function fill(vertices) {
    const area = new M.Polygon({ vertices: vertices.map(([x, y]) => g(x, y, -0.012)), color: teal, strokeWidth: 0 });
    area.setFill(teal, 0.22);
    return area;
  }

  function coordinate(x, y, ox, oy, color = C.ink) {
    return label(`(${x}, ${y})`, 20, color, offset(g(x, y), ox, oy), 0.92, 0.30, true);
  }

  const bakery = axes("x  Standard trays (trays)", "y  Rich trays (trays)");
  const region = fill([[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]]);
  const xLine = edge([4, 0], [4, 5], C.cyan, 2.8);
  const yLine = edge([0, 3], [5, 3], orange, 2.8);
  const mixerLine = edge([0, 5], [5, 0], green, 3.0);
  const xTag = tag("x = 4", C.cyan, offset(g(4, 5), 0.58, -0.16), 1.08);
  const yTag = tag("y = 3", orange, offset(g(5, 3), -0.12, 0.25), 1.08);
  const mTag = tag("x + y = 5", green, offset(g(1, 4), 0.12, 0.40), 1.80);
  const boundaries = group(xLine, yLine, mixerLine, xTag, yTag, mTag);
  const endpoints = group(
    ...[[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]].map(([x, y]) => dot(g(x, y, 0.01), teal)),
    coordinate(0, 0, 0.55, 0.24),
    coordinate(4, 0, 0.58, 0.21),
    coordinate(0, 3, 0.55, 0.25)
  );
  const bakeryObjects = [bakery.grid, region, bakery.labels, boundaries, endpoints];

  const panelX = P ? 0 : 4.55;
  const panelY = P ? -4.52 : -0.22;
  const panelW = P ? FW - 1.1 : 4.36;
  const panelH = P ? 1.62 : 2.06;
  const accentY = P ? 0.52 : 0.67;
  const rowOffset = P ? 0.43 : 0.52;

  function panel(title, rows, color = gold) {
    const frame = new M.RoundedRectangle({
      width: panelW, height: panelH, cornerRadius: 0.18, color, strokeWidth: 1.6
    });
    frame.setFill(C.card, 0.95);
    frame.moveTo(pt(panelX, panelY));
    return group(
      frame,
      label(title, 22, color, pt(panelX, panelY + accentY), panelW - 0.52, 0.35),
      ...rows.map(([s, ink = C.ink], i) =>
        label(s, rows.length === 1 ? 32 : 27, ink,
          pt(panelX, panelY - 0.20 + (rows.length - 1 - 2 * i) * rowOffset / 2),
          panelW - 0.48, 0.47, true))
    );
  }

  let readout = null;
  async function showPanel(title, rows, color = gold, ...animations) {
    const previous = readout;
    readout = panel(title, rows, color);
    if (previous) await play(exit(previous, 0.25), ...animations);
    await play(enter(readout), ...(previous ? [] : animations));
  }

  // YOUR TURN card with a countdown ring, in the panel place.
  function makeTurnCard(task, taskColor, question, qColor) {
    const h = P ? 1.9 : 2.46;
    const y = P ? panelY + 0.05 : panelY;
    const top = y + h / 2;
    const tx = P ? panelX - 0.55 : panelX;
    const tw = P ? panelW - 1.9 : panelW - 0.45;
    const ringC = P ? pt(panelX + panelW / 2 - 0.8, y - 0.05) : pt(panelX, y - 0.74);
    const radius = P ? 0.45 : 0.38;
    const frame = new M.RoundedRectangle({ width: panelW, height: h, cornerRadius: 0.18, color: gold, strokeWidth: 1.8 });
    frame.setFill(C.card, 0.99);
    frame.moveTo(pt(panelX, y));
    const card = group(
      frame,
      label("YOUR TURN", 30, gold, pt(tx, top - 0.34), tw, 0.39),
      label(task, 30, taskColor, pt(tx, top - (P ? 0.82 : 0.83)), tw, 0.41, true),
      label(question, 32, qColor, pt(tx, top - (P ? 1.32 : 1.25)), tw, 0.41, true),
      label("Think", 18, C.muted, ringC, radius * 1.6, 0.24)
    );
    const dots = [];
    for (let k = 0; k < 12; k++) {
      const a = Math.PI / 2 - 2 * Math.PI * k / 12;
      dots.push(disc(pt(ringC[0] + radius * Math.cos(a), ringC[1] + radius * Math.sin(a)), 0.048, gold, 0.95));
    }
    return { card, dots };
  }

  // the dashed equal-profit line x + y = c, clipped to the drawn window
  function profitLine(c) {
    const a = [Math.max(0, c - 5), Math.min(c, 5)];
    const b = [Math.min(c, 5), Math.max(0, c - 5)];
    const dashes = [];
    const count = 19;
    for (let i = 0; i < count; i++) {
      const s0 = i / count, s1 = (i + 0.61) / count;
      dashes.push(edge([a[0] + (b[0] - a[0]) * s0, a[1] + (b[1] - a[1]) * s0, 0.02],
        [a[0] + (b[0] - a[0]) * s1, a[1] + (b[1] - a[1]) * s1, 0.02], gold, 2.8));
    }
    return group(...dashes);
  }
  const push = c => arrow(g(c / 2 - 0.2, c / 2 - 0.2, 0.02), g(c / 2 + 0.35, c / 2 + 0.35, 0.02), gold, 3.2, 0.2);

  function glowingEdge(a, b) {
    const soft = edge([...a, 0.015], [...b, 0.015], gold, 16);
    soft.setStrokeOpacity(0.23);
    return group(soft, edge([...a, 0.02], [...b, 0.02], gold, 4.3));
  }

  const bestEdge = glowingEdge([2, 3], [4, 1]);
  const bestEnds = group(
    dot(g(2, 3, 0.03), gold, 0.10), dot(g(4, 1, 0.03), gold, 0.10),
    coordinate(2, 3, 0.55, 0.31, gold),
    coordinate(4, 1, 0.62, 0.11, gold)
  );
  const at = (x, y) => dot(g(x, y, 0.05), C.ink, 0.126);
  const middleLabel = coordinate(3, 2, -0.62, -0.3, gold);

  // 0-3: all limits back, new prices
  await until(S(0));
  await play(...bakeryObjects.map(m => enter(m, 0.80)));
  await showPanel("All three limits", [["x ≤ 4,  y ≤ 3", C.ink], ["x + y ≤ 5", green]]);

  await until(S(1));
  await showPanel("Blue line", [["x = 4", C.cyan]], C.cyan, pulse(xLine, C.cyan, 1.02));
  await until(S(1) + (E(1) - S(1)) * 0.36);
  await showPanel("Orange line", [["y = 3", orange]], orange, pulse(yLine, orange, 1.02));
  await until(S(1) + (E(1) - S(1)) * 0.68);
  await showPanel("Green mixer line", [["x + y = 5", green]], green, pulse(mixerLine, green, 1.02));

  await until(S(2));
  await showPanel("New prices", [["Standard: 2 coins", C.cyan], ["Rich: 2 coins", C.pink]]);

  await until(S(3));
  await showPanel("Profit", [["2x + 2y", gold]]);

  // 4-9: the profit line slides up
  await until(S(4));
  await showPanel("Find the best plan", [["Use a profit line", gold]]);

  await until(S(5));
  await showPanel("Profit line", [["Same profit on it", gold]]);

  const profit = profitLine(1);
  await until(S(6));
  await showPanel("Near zero", [["2x + 2y = 2", gold]], gold, enter(profit));
  await play(pulse(profit, gold, 1.0));

  const improvement = push(1.6);
  await until(S(7));
  await showPanel("Slide it up", [["Do not turn it", gold]], gold, enter(improvement, 0.32));
  await play(slide(profit, profitLine(2.5), 1.1), slide(improvement, push(3.1), 1.1));

  await until(S(8));
  await showPanel("Higher line", [["More profit", gold]], gold);
  await play(slide(profit, profitLine(4), 1.1), slide(improvement, push(4.6), 1.1));

  await until(S(9));
  await play(slide(profit, profitLine(5), 0.9), exit(improvement, 0.6));
  await showPanel("Last touch", [["2x + 2y = 10", gold]], gold);

  // 10-13: a whole edge, parallel lines
  await until(S(10));
  await showPanel("Look", [["Not just one corner", gold]], gold, enter(bestEdge));

  await until(S(11));
  await showPanel("A whole edge", [["(2, 3) to (4, 1)", gold]], gold, enter(bestEnds));
  await play(pulse(bestEdge, gold, 1.0));

  await until(S(12));
  await showPanel("Why?", [["Same direction", gold]], gold, pulse(profit, gold, 1.0));
  await play(pulse(mixerLine, green, 1.0));

  await until(S(13));
  await showPanel("Parallel", [["Never meet, like rails", gold]], gold);

  // 14-20: profit at both ends
  await until(S(14));
  await showPanel("Check both ends", [["(2, 3) and (4, 1)", gold]], gold, exit(profit));
  await play(pulse(bestEnds, gold, 1.15));

  const marker = at(2, 3);
  await until(S(15));
  await showPanel("(2, 3)", [["2 standard, 3 rich", C.ink]], gold, enter(marker));

  await until(S(16));
  await showPanel("(2, 3)", [["2 × 2 = 4", C.cyan], ["3 × 2 = 6", C.pink]]);

  await until(S(17));
  await showPanel("(2, 3)", [["4 + 6 = 10 coins", gold]]);

  await until(S(18));
  await showPanel("(4, 1)", [["4 standard, 1 rich", C.ink]], gold, slide(marker, at(4, 1)));

  await until(S(19));
  await showPanel("(4, 1)", [["4 × 2 = 8", C.cyan], ["1 × 2 = 2", C.pink]]);

  await until(S(20));
  await showPanel("(4, 1)", [["8 + 2 = 10 coins", gold], ["Same ten coins", gold]]);

  // 21-25: YOUR TURN with the middle plan
  await until(S(21));
  await showPanel("Your turn", [["Plan (3, 2)", gold], ["Profit = ?", gold]], gold, slide(marker, at(3, 2)));
  await play(enter(middleLabel));

  const turn = makeTurnCard("Plan (3, 2)", C.ink, "2x + 2y = ?", gold);
  await until(S(22));
  if (readout) await play(exit(readout, 0.22));
  readout = null;
  await play(enter(turn.card, 0.25), ...turn.dots.map(m => enter(m, 0.25)));
  const pause = Math.max(0.1, E(22) - S(22));
  const fade = Math.min(0.18, pause / 24);
  for (let k = 0; k < turn.dots.length; k++) {
    await until(S(22) + pause * (k + 1) / turn.dots.length - fade);
    await play(exit(turn.dots[k], fade));
  }

  await until(S(23));
  await play(exit(turn.card, 0.28));
  await showPanel("Let us check", [["3 × 2 = 6", C.cyan]]);

  await until(S(24));
  await showPanel("(3, 2)", [["2 × 2 = 4", C.pink], ["6 + 4 = 10 coins", gold]]);

  await until(S(25));
  await showPanel("Ten again!", [["Same as both ends", gold]], gold, pulse(bestEnds, gold, 1.12));

  // 26-29: why: a full mixer
  await until(S(26));
  await showPanel("Every plan on this edge", [["5 trays: a full mixer", green]], green, pulse(mixerLine, green, 1.0));

  await until(S(27));
  await showPanel("A full mixer", [["5 × 2 = 10 coins", gold]], gold, exit(marker));

  await until(S(28));
  await showPanel("Fractions allowed", [["Infinitely many plans", gold]], gold, pulse(bestEdge, gold, 1.0));

  const halfPlan = at(3.5, 1.5);
  await until(S(29));
  await showPanel("(3.5, 1.5)", [["3.5 + 1.5 = 5", C.ink]], gold, enter(halfPlan));

  // 30-36: the rule and the recap
  await until(S(30));
  await showPanel("The rule", [["Best line along an edge", gold], ["Infinitely many best", gold]], gold, exit(halfPlan));
  await play(pulse(bestEdge, gold, 1.0));

  await until(S(31));
  await showPanel("Multiple optimal solutions", [["Optimal = best", gold]]);

  await until(S(32));
  await showPanel("More than one plan", [["earns the best profit", gold]]);

  await until(S(33));
  await showPanel("Good news", [["The baker can choose", teal]], teal, pulse(bestEdge, teal, 1.0));

  await until(S(34));
  await showPanel("The mix customers like", [["Lose nothing", teal]], teal);

  await until(S(35));
  await showPanel("Remember", [["Profit line ∥ best edge", gold], ["A tie: many best plans", gold]]);

  await until(S(36));
  await showPanel("Next", [["A rule that changes nothing", C.violet]], C.violet);

  await until(Math.max(S(36), E(36) - 0.55));
  await play(...[...bakeryObjects, bestEdge, bestEnds, middleLabel, readout].map(m => exit(m, 0.48)));
}
