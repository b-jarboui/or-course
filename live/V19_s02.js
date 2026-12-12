// STEP 02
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
  const morph = (o, target, runTime = 0.9) => new M.Transform(o, target, { runTime });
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
  const eqAt = p(5.25, 2.2);
  const eqW = P ? 1.9 : 2.3;

  const dot41 = glow(p(4, 1), amber);
  const dot23 = glow(p(2, 3), amber);
  const dot32 = glow(p(3, 2), amber);
  const tag41 = tag("(4, 1)", p(P ? 4.9 : 4.74, 1.0), amber, 1.26);
  const tag23 = tag("(2, 3)", p(1.52, 2.45), amber, 1.25);
  const tag32 = tag("(3, 2)", p(2.45, 1.45), amber, 1.25);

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

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const line = (s, y, color = C.ink) => {
      const m = T(s, 44, color, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const a = line(line1, cy + 0.38);
    const b = line(line2, cy - 0.34);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { bg, head, a, b, track, dots, line, y2: cy - 0.34 };
  }

  async function countdown(card, i) {
    const t = Math.max(0.01, E(i) - S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }


  const prompt = (a, b) => turnCard(0, P ? -0.1 : 0.12, P ? 6.8 : 7.6, P ? 4.0 : 3.5, a, b);
  const cardParts = c => [c.bg, c.head, c.a, c.b, c.track];
  const showPrompt = (c, ...extra) => play(...extra, ...[...cardParts(c), ...c.dots].map(o => enter(o, 0.45)));
  const hidePrompt = c => play(...cardParts(c).map(o => exit(o, 0.32)));

  const profit = profitLine(3, 4, 1);
  const eq = tag("3x + 2y = 14", eqAt, amber, eqW);
  const edge = line(p(4, 1), p(2, 3), amber, 8);
  const marker = glow(p(4, 1), ink, 0.065);
  const question = prompt("3 standard + 2 rich", "3 × 2 + 2 × 2 = ?");
  const flour = label("Flour cost ↑", pt(P ? -1.85 : -4.0, P ? 0.4 : 0.2), 38, cyan, 3.4, 0.6);
  const discount = label("Selling price ↓", pt(P ? 1.85 : -0.4, P ? 0.4 : 0.2), 38, pink, 3.4, 0.6);

  // Why would a margin change? In real life, prices move all the time.
  await until(S(0));
  await explain("Margins can change", "", amber);

  // Flour gets more expensive, or a shop asks for a discount.
  await until(S(1));
  await play(enter(flour), enter(discount));

  // So let us imagine that the standard margin falls from three coins to two.
  await until(S(2));
  await explain("Standard: 3 → 2", "coins per tray", cyan, exit(flour), exit(discount));

  // The rich margin stays at two coins. Nothing else changes.
  await until(S(3));
  await explain("Rich: 2", "coins per tray", pink, enter(base), enter(xAxis), enter(yAxis), enter(xLimit), enter(yLimit), enter(mixer), enter(xTag), enter(yTag), enter(mixerTag), enter(region));

  // Now look at the golden line through the point four, one.
  await until(S(4));
  await explain("Profit line", "", amber, draw(profit), enter(dot41), enter(tag41));

  // It is called the profit line. It joins plans that earn the same total profit.
  await until(S(5));
  await play(pulse(profit, amber));

  // Before the change, every plan on this line earns fourteen coins.
  await until(S(6));
  await explain("14 coins along the line", "", amber, enter(eq));

  // Watch the line turn as the standard margin falls.
  await until(S(7));
  await play(morph(profit, profitLine(2, 4, 1), 1.3), morph(eq, tag("2x + 2y = 10", eqAt, amber, eqW), 1.3));

  // Now it lies along the slanted edge, where the mixer holds exactly five trays.
  await until(S(8));
  await explain("x + y = 5", "Every mixer space is used", violet, draw(edge));

  // Why does it turn? A standard tray is now worth less, so the line becomes less steep.
  await until(S(9));
  await play(pulse(profit, amber));

  // Let us check our best plan with the new margins.
  await until(S(10));
  await play(pulse(dot41, amber));

  // Four standard trays earn four times two, which is eight coins.
  await until(S(11));
  await explain("4 × 2 = 8", "Standard trays", cyan);

  // One rich tray earns one times two, which is two coins.
  await until(S(12));
  await explain("1 × 2 = 2", "Rich trays", pink);

  // Eight plus two equals ten coins.
  await until(S(13));
  await explain("8 + 2 = 10", "coins at (4, 1)", amber);

  // Now the other corner, two, three.
  await until(S(14));
  await explain("(2, 3)", "The other mixer-edge corner", amber, enter(dot23), enter(tag23));

  // Two standard trays earn two times two, which is four coins.
  await until(S(15));
  await explain("2 × 2 = 4", "Standard trays", cyan);

  // Three rich trays earn three times two, which is six coins.
  await until(S(16));
  await explain("3 × 2 = 6", "Rich trays", pink);

  // Four plus six also equals ten coins.
  await until(S(17));
  await explain("4 + 6 = 10", "coins at (2, 3)", amber);

  // Ten and ten. The two corners now earn exactly the same.
  await until(S(18));
  await play(pulse(dot41, amber), pulse(dot23, amber));

  // What about a plan in the middle of the edge? Look at the point three, two.
  await until(S(19));
  await explain("(3, 2)", "A plan in the middle", amber, enter(dot32), enter(tag32));

  // Your turn. Plan three standard trays and two rich trays. Each tray earns two coins now. What is the profit?
  await until(S(20));
  await showPrompt(question, exit(readout), exit(eq), exit(tag41), exit(tag23));
  readout = null;

  // ⏸ Your turn: work out three times two, plus two times two.
  await until(S(21));
  await countdown(question, 21);

  // Let us check together. Three times two equals six.
  await until(S(22));
  await hidePrompt(question);
  await explain("3 × 2 = 6", "Standard trays", cyan);

  // Two times two equals four. Six plus four equals ten.
  await until(S(23));
  await explain("2 × 2 = 4", "6 + 4 = 10 coins", amber);

  // Ten again. So the middle plan is just as good.
  await until(S(24));
  await play(pulse(dot32, amber));

  // Every plan on this edge now earns ten coins.
  await until(S(25));
  await explain("10 coins", "Every plan on this edge", amber, exit(tag32), enter(marker));
  await play(morph(marker, glow(p(2, 3), ink, 0.065), 0.9));

  // Why? Each tray earns two coins, and every plan on the edge uses all five mixer spaces.
  await until(S(26));
  await play(pulse(mixerTag, violet), pulse(edge, amber));

  // Five trays times two coins is always ten coins.
  await until(S(27));
  await explain("5 trays × 2 coins", "10 coins", amber);

  // So several different production plans are equally good.
  await until(S(28));
  await play(morph(marker, glow(p(3, 2), ink, 0.065), 0.8));

  // This is important. The best plan is not always one single point.
  await until(S(29));
  await play(pulse(edge, amber));

  // So, remember: when a margin changes, the profit line turns.
  await until(S(30));
  await play(pulse(profit, amber));

  // If it turns enough, it can lie on a whole edge, with many best plans.
  await until(S(31));
  await play(pulse(edge, amber));

  // Next, we ask how far the margin can move before the best plan changes.
  await until(S(32));
  await play(pulse(dot41, amber), pulse(dot23, amber));

  const fade = Math.min(0.5, (E(LAST) - S(LAST)) * 0.22);
  await until(Math.max(S(LAST), E(LAST) - fade));
  await play(...[...live].map(o => exit(o, fade)));
}
