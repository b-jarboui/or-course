// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const { cyan, pink, amber, ink, muted, grid } = C;
  const teal = "#46e2be";
  const coral = "#ff827f";
  const orange = "#ffad63";
  const green = "#79dc94";
  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const enter = (object, runTime = 0.6) => new M.FadeIn(object, { runTime });
  const exit = (object, runTime = 0.4) => new M.FadeOut(object, { runTime });
  const draw = (object, runTime = 0.65) => new M.Create(object, { runTime });
  const pulse = (object, color, scaleFactor = 1.03, runTime = 0.85) =>
    new M.Indicate(object, { color, scaleFactor, runTime });

  function line(start, end, color, strokeWidth = 2) {
    return new M.Line({ start, end, color, strokeWidth });
  }

  function arrow(start, end, color, width = 3.5, tip = 0.20) {
    const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
    const wing = offset => pt(end[0] - tip * Math.cos(angle + offset), end[1] - tip * Math.sin(angle + offset));
    return group(line(start, end, color, width),
      line(wing(0.62), end, color, width), line(wing(-0.62), end, color, width));
  }

  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);
    text.scale(Math.min(1, width / text.getWidth(), height / text.getHeight()));
    return text.moveTo(position);
  }

  function tag(value, position, color, width) {
    const object = pill(value, color, P ? 23 : 21);
    object.scale(Math.min(1, width / object.getWidth(), 0.54 / object.getHeight()));
    return object.moveTo(position);
  }

  function glow(position, color) {
    const halo = new M.Dot({ point: position, radius: 0.21, color });
    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: position, radius: 0.10, color }));
  }

  const left = P ? -2.78 : -5.85;
  const bottom = P ? -3.72 : -2.04;
  const width = P ? 6.10 : 8.55;
  const height = P ? 7.85 : 4.20;
  const maxX = 11.2;
  const maxY = 6.3;
  const p = (x, y, z) => pt(left + x * width / maxX, bottom + y * height / maxY, z);
  const guides = [];
  const ticks = [];
  for (let n = 1; n <= 11; n++) {
    const vertical = line(p(n, 0, -0.006), p(n, maxY, -0.006), grid);
    vertical.setStrokeOpacity(0.78);
    guides.push(vertical);
    if (n === 1 || n % 2 === 0) {
      ticks.push(line(p(n, -0.10), p(n, 0.10), cyan));
      ticks.push(label(String(n), pt(p(n, 0)[0], bottom - 0.25), 22, cyan, 0.47, 0.37, true));
    }
  }
  for (let n = 1; n <= 6; n++) {
    const horizontal = line(p(0, n, -0.006), p(maxX, n, -0.006), grid);
    horizontal.setStrokeOpacity(0.78);
    guides.push(horizontal);
    ticks.push(line(p(-0.10, n), p(0.10, n), pink));
    ticks.push(label(String(n), pt(left - 0.25, p(0, n)[1]), 22, pink, 0.40, 0.37, true));
  }
  const richLabel = label("Rich trays, y (trays)", pt(0, 0), 28, pink, height - 0.35, 0.55);
  richLabel.rotate(Math.PI / 2);
  richLabel.moveTo(pt(left - 0.81, bottom + height / 2));
  const axes = group(...guides, ...ticks, richLabel,
    line(p(0, 0), p(maxX, 0), cyan, 3.2),
    line(p(0, 0), p(0, maxY), pink, 3.2),
    label("0", pt(left - 0.23, bottom - 0.25), 22, muted, 0.4, 0.37, true),
    label("Standard trays, x (trays)", pt(left + width / 2, bottom - 0.70), 28, cyan, width, 0.55)
  );

  function shade(vertices, color, opacity) {
    const region = new M.Polygon({
      vertices: vertices.map(([x, y]) => p(x, y, -0.012)), color, strokeWidth: 0
    });
    region.setFill(color, opacity);
    return region;
  }

  const feasible = shade([[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]], teal, 0.29);
  const extension = shade([[4, 0], [maxX, 0], [maxX, 3], [2, 3], [4, 1]], teal, 0.29);
  const orderRegion = shade([[0, 6], [6, 0], [maxX, 0], [maxX, maxY], [0, maxY]], coral, 0.28);
  const stockX = group(line(p(4, 0), p(4, maxY), cyan, 3.5), tag("x = 4", p(4, 5.72), cyan, 1.35));
  const stockYLine = line(p(0, 3), p(maxX, 3), orange, 3.5);
  const stockYTag = tag("y = 3", p(9.75, 3.57), orange, 1.30);
  const stockY = group(stockYLine, stockYTag);
  const mixer = group(line(p(0, 5), p(5, 0), green, 3.8),
    tag("x + y = 5", p(1.32, 4.78), green, P ? 1.40 : 1.86));
  const order = group(line(p(0, 6), p(6, 0), coral, 3.8),
    tag("x + y = 6", p(2.90, 3.82), coral, P ? 1.50 : 1.90));
  const stripArrows = group(...[0.95, 2.05].map(y => arrow(p(10.14, y), p(maxX, y), teal, 2.6)));

  const readoutX = P ? 0 : 4.93;
  const readoutY = P ? -5.12 : 0.10;
  const readoutWidth = P ? 7.0 : 3.80;
  let readout = null;
  async function explain(heading, detail, color) {
    if (readout) await play(exit(readout, 0.22));
    readout = group(
      label(heading, pt(readoutX, readoutY + 0.31), 37, color, readoutWidth, 0.66),
      label(detail, pt(readoutX, readoutY - 0.34), 25, ink, readoutWidth, 0.48)
    );
    await play(enter(readout, 0.5));
  }

  const decision = glow(p(0, 0, 0.03), amber);
  const move = (object, position, runTime) =>
    new M.Transform(object, glow(position, amber), { runTime });
  const path = line(p(0, 0, 0.02), p(1, 0, 0.02), amber, 5.4);
  const rayHead = arrow(p(10.35, 0, 0.02), p(maxX, 0, 0.02), amber, 5.0, 0.23);
  const origin = new M.Dot({ point: p(0, 0, 0.03), radius: 0.071, color: amber });
  const extendPath = (x, runTime) => new M.Transform(path, line(p(0, 0, 0.02), p(x, 0, 0.02), amber, 5.4), { runTime });
  const half = i => S(i) + 0.5 * (E(i) - S(i));

  // 0: the order line and its shading disappear
  await until(S(0));
  await play(enter(feasible), enter(orderRegion), enter(axes), enter(stockX), enter(stockY), enter(mixer), enter(order));
  await play(exit(order, 0.7), exit(orderRegion, 0.7));
  await explain("Order removed", "No 6-tray order now", coral);

  // 1-6: two limits fade, an endless strip is left
  await until(S(1));
  await explain("A new question", "What if a region has no end?", teal);

  await until(S(2));
  await explain("Two limits fade", "Watch the blue and green lines", ink);

  await until(S(3));
  await play(pulse(stockX, cyan, 1.02));
  await play(exit(stockX, 0.7));
  await explain("Standard dough", "Now unlimited", cyan);

  await until(S(4));
  await play(pulse(mixer, green, 1.02));
  await play(exit(mixer, 0.7));
  await explain("A huge mixer", "The total is not limited", green);

  await until(S(5));
  await explain("y ≤ 3", "At most 3 rich trays", orange);
  await play(pulse(stockY, orange, 1.02));

  await until(S(6));
  await play(enter(extension, 0.8), enter(stripArrows, 0.8));
  await explain("The teal strip", "Under the orange line, no end", teal);
  await play(pulse(stripArrows, teal, 1.1));

  // 7-9: prices and the objective
  await until(S(7));
  await explain("Prices", "Standard 3 coins · Rich 2 coins", amber);

  await until(S(8));
  await explain("Profit = 3x + 2y", "The profit of a plan", amber);

  await until(S(9));
  await explain("Objective", "What we improve: the profit", amber);

  // 10-16: walk right along the bottom axis
  await until(S(10));
  await play(enter(decision));
  await explain("0 coins", "Plan (0, 0)", amber);

  await until(S(11));
  await play(draw(path), move(decision, p(1, 0, 0.03), 0.75), enter(origin));
  await explain("y = 0", "No rich trays", cyan);

  await until(S(12));
  await explain("1 × 3 = 3", "coins", amber);

  await until(S(13));
  await play(extendPath(2, 0.55), move(decision, p(2, 0, 0.03), 0.55));
  await explain("2 × 3 = 6", "coins", amber);

  await until(S(14));
  await explain("10 trays?", "Ask yourself", amber);
  await until(half(14));
  await play(extendPath(10, 1.3), move(decision, p(10, 0, 0.03), 1.3));
  await explain("10 × 3 = 30", "coins", amber);

  await until(S(15));
  await explain("Profit counter", "3 → 6 → ... → 30", amber);
  await play(pulse(path, amber, 1.0));

  await until(S(16));
  await play(extendPath(maxX, 0.62), enter(rayHead, 0.62), exit(decision, 0.5));
  await explain("+ 3 coins", "for every extra tray", amber);

  // 17-24: the ray and the unbounded objective
  await until(S(17));
  await explain("A ray", "R, A, Y", amber);
  await play(pulse(rayHead, amber, 1.15));

  await until(S(18));
  await explain("One start point", "One direction, forever", amber);

  await until(S(19));
  await explain("From (0, 0)", "To the right, no end", amber);
  await play(pulse(origin, amber, 1.6));

  function profitLine(xIntercept) {
    return new M.DashedLine({
      start: p(xIntercept, 0, 0.01), end: p(xIntercept - maxY * 2 / 3, maxY, 0.01),
      color: amber, strokeWidth: 3.5, dashLength: 0.14
    });
  }
  const direction = xIntercept => arrow(
    p(xIntercept - 1.41, 2.2, 0.01), p(xIntercept - 0.34, 2.85, 0.01), amber, 3.8, 0.23
  );
  const level = profitLine(5.1);
  const improve = direction(5.1);
  await until(S(20));
  await play(draw(level), enter(improve));
  await play(
    new M.Transform(level, profitLine(10), { runTime: 1.25 }),
    new M.Transform(improve, direction(10), { runTime: 1.25 })
  );
  await explain("Profit grows", "Without any limit", amber);

  await until(S(21));
  await explain("No best plan", "Another plan always earns more", coral);

  await until(S(22));
  await explain("Unbounded objective", "No limit, no upper bound", amber);

  await until(S(23));
  await explain("In real life", "We forgot a limit", coral);

  await until(S(24));
  await explain("No real bakery", "has unlimited dough or mixer", ink);
  await play(pulse(stripArrows, coral, 1.1));

  // 25-33: the trap: an endless region with a limited profit
  await until(S(25));
  await play(...[path, rayHead, origin, level, improve].map(m => exit(m, 0.45)));
  await explain("Careful", "A common trap", coral);

  await until(S(26));
  await explain("Region with no end", "≠ profit with no end", teal);
  await play(pulse(extension, teal, 1.0));

  await until(S(27));
  await explain("New price", "Standard tray: 0 coins", cyan);

  await until(S(28));
  await explain("Profit = 2y", "2 coins per rich tray", orange);

  const best = new M.DashedLine({
    start: p(0, 3, 0.02), end: p(maxX, 3, 0.02), color: amber, strokeWidth: 5.5, dashLength: 0.16
  });
  const upward = arrow(p(7.0, 1.64, 0.02), p(7.0, 2.75, 0.02), amber, 3.8, 0.23);
  const topDecision = glow(p(0, 3, 0.03), amber);
  await until(S(29));
  await play(draw(best), enter(upward), enter(topDecision));
  await explain("3 × 2 = 6 coins", "At most 3 rich trays", amber);

  await until(S(30));
  await play(exit(upward, 0.3));
  await explain("Along the top edge", "3 rich trays", amber);
  const travel = Math.max(0.6, Math.min(2.5, E(30) - S(30) - 1.2));
  await play(move(topDecision, p(10, 3, 0.03), travel));

  await until(S(31));
  await explain("Still 6 coins", "Standard trays earn 0", amber);
  await play(pulse(topDecision, amber, 1.3));

  await until(S(32));
  await explain("Best profit: 6 coins", "Not unbounded", teal);

  await until(S(33));
  await explain("Unbounded means", "The profit has no limit", amber);

  await until(S(34));
  await explain("Next", "All limits back: many best plans", teal);

  await until(Math.max(S(34), E(34) - 0.55));
  await play(...[
    axes, feasible, extension, stockY, stripArrows, best, topDecision, readout
  ].map(object => exit(object, 0.55)));
}
