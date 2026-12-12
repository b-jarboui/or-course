// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid } = C;
  const blue = "#60a5fa";
  const LAST = 32;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();
  const enter = (o, runTime = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime }); };
  const exit = (o, runTime = 0.4) => { live.delete(o); return new M.FadeOut(o, { runTime }); };
  const draw = (o, runTime = 0.7) => { live.add(o); return new M.Create(o, { runTime }); };
  const pulse = (o, color, runTime = 0.8) => new M.Indicate(o, { color, scaleFactor: 1.08, runTime });

  function line(start, end, color, strokeWidth = 2) {
    return new M.Line({ start, end, color, strokeWidth });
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
  function glow(position, color, radius = 0.1) {
    const halo = new M.Dot({ point: position, radius: radius * 2.2, color });
    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: position, radius, color }));
  }

  // ---- graph (same frame as the approved bakery graphs) ----
  const left = P ? -2.78 : -5.85;
  const bottom = P ? -3.45 : -2.04;
  const width = P ? 6.10 : 8.55;
  const height = P ? 7.55 : 4.20;
  const limit = 6.3;
  const p = (x, y, z) => pt(left + x * width / limit, bottom + y * height / limit, z);

  const guides = [], xTicks = [], yTicks = [];
  for (let n = 1; n <= 6; n++) {
    const v = line(p(n, 0, -0.006), p(n, limit, -0.006), grid);
    const h = line(p(0, n, -0.006), p(limit, n, -0.006), grid);
    v.setStrokeOpacity(0.78); h.setStrokeOpacity(0.78);
    guides.push(v, h);
    xTicks.push(line(p(n, -0.10), p(n, 0.10), cyan));
    xTicks.push(label(String(n), pt(p(n, 0)[0], bottom - 0.25), 22, cyan, 0.48, 0.37, true));
    yTicks.push(line(p(-0.06, n), p(0.06, n), pink));
    yTicks.push(label(String(n), pt(left - 0.25, p(0, n)[1]), 22, pink, 0.40, 0.37, true));
  }
  const base = group(...guides, line(p(0, 0), p(limit, 0), cyan, 3.2), line(p(0, 0), p(0, limit), pink, 3.2),
    label("0", pt(left - 0.23, bottom - 0.25), 22, muted, 0.4, 0.37, true));
  const xAxis = group(...xTicks,
    label("Standard trays, x", pt(left + width / 2, bottom - 0.70), 28, cyan, width, 0.55));
  const yName = label("Rich trays, y", pt(0, 0), 28, pink, height - 0.35, 0.55);
  yName.rotate(Math.PI / 2);
  yName.moveTo(pt(left - 0.81, bottom + height / 2));
  const yAxis = group(...yTicks, yName);

  const region = new M.Polygon({
    vertices: [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]].map(([x, y]) => p(x, y, -0.012)), color: blue, strokeWidth: 0
  });
  region.setFill(blue, 0.30);

  const xLimit = line(p(4, 0), p(4, limit), cyan, 3.5);
  const yLimit = line(p(0, 3), p(limit, 3), pink, 3.5);
  const mixer = line(p(0, 5), p(5, 0), violet, 3.8);
  const xTag = tag("x = 4", p(4, 5.72), cyan, 1.42);
  const yTag = tag("y = 3", p(5.60, 3.48), pink, 1.28);
  const mixerTag = tag("x + y = 5", p(1.04, 4.79), violet, P ? 1.90 : 2.12);

  // profit line c*x + 2*y = const through a pivot corner, clipped to the plot
  function profitLine(c, px, py, half = 3.2) {
    let dx = 2, dy = -c;
    const n = Math.hypot(dx, dy); dx /= n; dy /= n;
    let t0 = -half, t1 = half;
    for (const [p0, d] of [[px, dx], [py, dy]]) {
      if (Math.abs(d) < 1e-9) continue;
      let ta = (0 - p0) / d, tb = (limit - 0.15 - p0) / d;
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
    }
    return new M.DashedLine({
      start: p(px + dx * t0, py + dy * t0), end: p(px + dx * t1, py + dy * t1),
      color: amber, strokeWidth: 4.2, dashLength: 0.15
    });
  }
  
  const dot41 = glow(p(4, 1), amber);
  const dot23 = glow(p(2, 3), amber);
  const tag41 = tag("(4, 1)", p(P ? 4.9 : 4.74, 1.0), amber, 1.26);
  const tag23 = tag("(2, 3)", p(1.52, 2.45), amber, 1.25);

  // ---- readout: one heading + one detail line beside (or under) the graph ----
  const RX = P ? 0 : 4.92, RY = P ? -5.12 : 0.10, RW = P ? 7.0 : 3.78;
  let readout = null;
  async function explain(heading, detail, color, ...extra) {
    const anims = [...extra];
    if (readout) anims.push(exit(readout, 0.3));
    const anchor = new M.Rectangle({ width: 0.04, height: 0.04, strokeWidth: 0 });
    anchor.setFill(color, 0);
    anchor.moveTo(pt(RX, RY));
    readout = group(anchor,
      label(heading, pt(RX, RY + (detail ? 0.31 : 0)), 37, color, RW, 0.66, true),
      ...(detail ? [label(detail, pt(RX, RY - 0.34), 25, ink, RW, 0.48)] : [])
    );
    anims.push(enter(readout, 0.5));
    await play(...anims);
  }

  const clearAll = (rt = 0.5) => play(...[...live].map(o => exit(o, rt)));

  function shape(w, h, x, y, color, opacity = 0.9, stroke = color) {
    const box = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.10, color: stroke, strokeWidth: 2 });
    box.setFill(color, opacity);
    return box.moveTo(pt(x, y));
  }

  function storefront(name, accent, width = P ? 7.1 : 11.5) {
    const h = P ? 7.8 : 4.8;
    const top = h / 2;
    const shelf = P ? -0.8 : -0.86;
    return group(
      shape(width, h, 0, 0, C.card, 0.92, C.grid),
      shape(width - 0.4, P ? 0.85 : 0.67, 0, top - (P ? 0.52 : 0.41), accent, 0.22, accent),
      ...Array.from({ length: 12 }, (_, k) =>
        shape((width - 0.65) / 12, 0.21, (k - 5.5) * (width - 0.5) / 12, top - (P ? 1.13 : 0.89), k % 2 ? C.card : accent)),
      label(name, pt(0, top - (P ? 0.49 : 0.38)), 32, ink, width - 1, 0.5),
      shape(width - 0.52, 0.24, 0, shelf, "#ae7957", 0.95)
    );
  }

  const shop = storefront("Bakery", amber);
  const counterX = P ? 2.25 : 3.8;
  const counterY = P ? 1.10 : 0.03;
  const trayX = P ? 2.25 : 3.65;
  function displayTray(x, color, name) {
    return group(
      shape(1.65, 0.82, x, counterY, color, 0.78),
      shape(1.28, 0.52, x, counterY, color, 0, ink),
      label(name, pt(x, counterY + 0.72), 25, color, 2.35, 0.42)
    );
  }
  const standard = displayTray(-trayX, cyan, "Standard trays");
  const rich = displayTray(trayX, "#fb923c", "Rich trays");
  const oven = group(
    shape(1.32, 1.08, 0, counterY + 0.05, "#475569", 1, muted),
    shape(1.04, 0.49, 0, counterY - 0.09, "#172033", 1, muted),
    label("Bakery oven", pt(0, counterY + 0.77), 19, ink, 1.65, 0.28)
  );
  const tagY = P ? 2.52 : 1.27;
  const prices = [
    tag("3 coins / tray", pt(-counterX, tagY), cyan, P ? 2.65 : 3.0),
    tag("2 coins / tray", pt(counterX, tagY), "#fb923c", P ? 2.65 : 3.0)
  ];
  const limitsY = P ? -2.26 : -1.63;
  const limitTags = [
    tag("Standard dough · 4 trays", pt(-counterX, limitsY), cyan, P ? 2.92 : 3.4),
    tag("Rich dough · 3 trays", pt(counterX, limitsY), pink, P ? 2.92 : 3.4),
    tag("Mixer · 5 trays total", pt(0, P ? -3.15 : limitsY), violet, 3.0)
  ];
  const objective = profitLine(3, 4, 1);
  const tip = p(3.20, 2.82);
  const direction = group(
    line(p(2.74, 2.43), tip, amber, 3),
    line(p(2.90, 2.79), tip, amber, 3),
    line(p(3.10, 2.58), tip, amber, 3)
  );

  // Today we learn when a price can change, and when to add a new product.
  await until(S(0));
  await explain("Margins", "When to add a product", amber);

  // This is part 4 of duality and sensitivity analysis. If you have not watched part 1, watch it first: the link is in the description.
  await until(S(1));
  await play(pulse(readout, amber, 0.55));

  // Let us remember our case.
  await until(S(2));
  await play(exit(readout), enter(shop));
  readout = null;

  // Look at this small bakery. It makes two types of trays.
  await until(S(3));
  await play(enter(oven));

  // The blue trays are standard trays. The orange trays are rich trays.
  await until(S(4));
  await play(enter(standard), enter(rich));

  // Each standard tray earns three coins, after costs. Each rich tray earns two coins.
  await until(S(5));
  await play(...prices.map(o => enter(o)));

  // The money one tray earns is called its margin.
  await until(S(6));
  await play(pulse(prices[0], cyan), pulse(prices[1], "#fb923c"));

  // Remember this word: margin. We will change margins many times today.
  await until(S(7));
  await play(pulse(prices[0], amber), pulse(prices[1], amber));

  // Now the limits. The bakery cannot make as many trays as it likes.
  await until(S(8));
  await play(pulse(oven, violet));

  // Standard dough is enough for at most four standard trays each day.
  await until(S(9));
  await play(enter(limitTags[0]));

  // Rich dough is enough for at most three rich trays each day.
  await until(S(10));
  await play(enter(limitTags[1]));

  // And the mixer can hold at most five trays in total, of both types.
  await until(S(11));
  await play(enter(limitTags[2]));

  // So what does the baker decide? How many standard trays and how many rich trays to make each day.
  await until(S(12));
  await play(pulse(standard, cyan), pulse(rich, "#fb923c"));

  // Now look at the graph. Standard trays are counted across the bottom.
  await until(S(13));
  await clearAll();
  await play(enter(base), enter(xAxis));

  // Rich trays are counted up the side.
  await until(S(14));
  await play(enter(yAxis));

  // We call the number of standard trays x, and the number of rich trays y.
  await until(S(15));
  await play(pulse(xAxis, cyan, 0.52), pulse(yAxis, pink, 0.52));

  // See the three lines. There is one line for each limit.
  await until(S(16));
  await play(draw(xLimit), draw(yLimit), draw(mixer));

  // The first line says x is at most four. The second says y is at most three.
  await until(S(17));
  await play(enter(xTag), enter(yTag));

  // The third one, the slanted line, says x plus y is at most five.
  await until(S(18));
  await play(enter(mixerTag), pulse(mixer, violet));

  // We also cannot make a negative number of trays. So x and y are at least zero.
  await until(S(19));
  await explain("x ≥ 0, y ≥ 0", "Trays per day", ink);

  // Look at the blue area. It shows every plan that obeys all three limits.
  await until(S(20));
  await explain("Feasible plans", "", blue, enter(region));

  // The profit of a plan is three x plus two y coins.
  await until(S(21));
  await explain("Profit = 3x + 2y", "coins", amber);

  // Our goal is to make this profit as large as possible. We write: maximize three x plus two y.
  await until(S(22));
  await explain("Maximize 3x + 2y", "", amber, draw(objective), enter(direction));

  // Look at the gold point at four, one. Four standard trays and one rich tray.
  await until(S(23));
  await explain("(4, 1)", "4 standard trays, 1 rich tray", amber, enter(dot41), enter(tag41));

  // Its profit: four times three equals twelve. One times two equals two.
  await until(S(24));
  await explain("4 × 3 = 12", "1 × 2 = 2", amber);

  // Twelve plus two equals fourteen coins.
  await until(S(25));
  await explain("12 + 2 = 14", "coins", amber);

  // This is our best plan. No plan in the blue area earns more than fourteen.
  await until(S(26));
  await play(pulse(dot41, amber), pulse(readout, amber));

  // Now look at the second point, at two, three. Two standard trays and three rich trays.
  await until(S(27));
  await explain("(2, 3)", "2 standard trays, 3 rich trays", ink, enter(dot23), enter(tag23));

  // Two times three equals six. Three times two equals six.
  await until(S(28));
  await explain("2 × 3 = 6", "3 × 2 = 6", amber);

  // Six plus six equals twelve coins. That is two coins less than the best plan.
  await until(S(29));
  await explain("6 + 6 = 12", "2 coins less than 14", amber);

  // So, remember: the best plan is four and one, and it earns fourteen coins.
  await until(S(30));
  await explain("(4, 1) earns 14 coins", "Best plan", amber, pulse(dot41, amber));

  // Now we start.
  await until(S(31));
  await play(pulse(tag41, amber, 0.55));

  // Our first question: what happens to this best plan if a margin changes?
  await until(S(32));
  await play(pulse(objective, amber, 0.55));

  const fade = Math.min(0.5, (E(LAST) - S(LAST)) * 0.22);
  await until(Math.max(S(LAST), E(LAST) - fade));
  await play(...[...live].map(o => exit(o, fade)));
}
