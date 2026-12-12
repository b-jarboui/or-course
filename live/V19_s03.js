// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid } = C;
  const blue = "#60a5fa";
  const green = "#4ade80";
  const orange = "#fb923c";
  const LAST = 41;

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

  // ---- graph (left in landscape, top in portrait; the slider sits beside / below it) ----
  const left = P ? -2.78 : -5.85;
  const bottom = P ? -2.30 : -2.04;
  const width = P ? 6.10 : 8.55;
  const height = P ? 6.30 : 4.20;
  const limit = 6.3;
  const p = (x, y, z) => pt(left + x * width / limit, bottom + y * height / limit, z);

  const guides = [], ticks = [];
  for (let n = 1; n <= 6; n++) {
    const v = line(p(n, 0, -0.006), p(n, limit, -0.006), grid);
    const h = line(p(0, n, -0.006), p(limit, n, -0.006), grid);
    v.setStrokeOpacity(0.78); h.setStrokeOpacity(0.78);
    guides.push(v, h);
    ticks.push(line(p(n, -0.10), p(n, 0.10), cyan));
    ticks.push(label(String(n), pt(p(n, 0)[0], bottom - 0.25), 22, cyan, 0.48, 0.37, true));
    ticks.push(line(p(-0.06, n), p(0.06, n), pink));
    ticks.push(label(String(n), pt(left - 0.25, p(0, n)[1]), 22, pink, 0.40, 0.37, true));
  }
  const yName = label("Rich trays, y", pt(0, 0), 28, pink, height - 0.35, 0.55);
  yName.rotate(Math.PI / 2);
  yName.moveTo(pt(left - 0.81, bottom + height / 2));
  const axes = group(...guides, ...ticks, yName,
    line(p(0, 0), p(limit, 0), cyan, 3.2), line(p(0, 0), p(0, limit), pink, 3.2),
    label("0", pt(left - 0.23, bottom - 0.25), 22, muted, 0.4, 0.37, true),
    label("Standard trays, x", pt(left + width / 2, bottom - 0.70), 28, cyan, width, 0.55));

  const region = new M.Polygon({
    vertices: [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]].map(([x, y]) => p(x, y, -0.012)), color: blue, strokeWidth: 0
  });
  region.setFill(blue, 0.30);
  const xLimit = group(line(p(4, 0), p(4, limit), cyan, 3.5), tag("x = 4", p(4, 5.72), cyan, 1.42));
  const yLimit = group(line(p(0, 3), p(limit, 3), pink, 3.5), tag("y = 3", p(5.60, 3.48), pink, 1.28));
  const mixerLine = line(p(0, 5), p(5, 0), violet, 3.8);
  const mixerTag = tag("x + y = 5", p(1.04, 4.79), violet, P ? 1.90 : 2.12);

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
  const eqAt = p(5.25, 2.2), eqW = P ? 1.9 : 2.3;
  const eqTag = s => tag(s, eqAt, amber, eqW);

  const edge = line(p(4, 1), p(2, 3), amber, 8);
  const dot41 = glow(p(4, 1), amber);
  const dot23 = glow(p(2, 3), amber);
  const tag41 = tag("(4, 1)", p(P ? 4.9 : 4.74, 1.0), amber, 1.26);
  const tag23 = tag("(2, 3)", p(1.52, 2.45), amber, 1.25);

  // ---- slider: standard margin, coins per tray (0 to 5) ----
  const SX0 = P ? -3.0 : 3.35, SX1 = P ? 3.0 : 6.55;
  const SY = P ? -3.95 : 1.05;
  const sx = v => SX0 + v * (SX1 - SX0) / 5;
  const sliderBar = group(
    line(pt(SX0, SY), pt(SX1, SY), muted, 3),
    ...[0, 1, 2, 3, 4, 5].flatMap(v => [
      line(pt(sx(v), SY - 0.09), pt(sx(v), SY + 0.09), muted, 2),
      label(String(v), pt(sx(v), SY - 0.32), 20, muted, 0.4, 0.32, true)
    ])
  );
  const sliderTitle = v => label(`Standard margin: ${v} coin${v === 1 ? "" : "s"}`,
    pt((SX0 + SX1) / 2, SY + 0.48), 24, cyan, (SX1 - SX0) + 0.2, 0.45);
  const knob = v => glow(pt(sx(v), SY), cyan, 0.12);
  const title = sliderTitle(2);
  const handle = knob(2);

  // ---- readout ----
  const RX = P ? 0 : 4.92, RY = P ? -5.12 : -0.75, RW = P ? 7.0 : 3.78;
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

  const profit = profitLine(2, 4, 1);
  const eqLabel = eqTag("2x + 2y = 10");

  const clearAll = (rt = 0.5) => play(...[...live].map(o => exit(o, rt)));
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
  const span = P ? 7.0 : 11.2;
  const NY = P ? -0.6 : -0.45;
  const nx = v => -span / 2 + v * span / 6;
  function band(a, b, color) {
    const bar = new M.Rectangle({ width: nx(b) - nx(a), height: 0.46, color, strokeWidth: 0 });
    bar.setFill(color, 0.30);
    return bar.moveTo(pt((nx(a) + nx(b)) / 2, NY));
  }
  const numberLine = group(
    line(pt(nx(0), NY), pt(nx(6), NY), muted, 3),
    ...[0, 1, 2, 3, 4, 5].flatMap(v => [
      line(pt(nx(v), NY - 0.1), pt(nx(v), NY + 0.1), muted, 2.5),
      label(String(v), pt(nx(v), NY - 0.5), 26, ink, 0.5, 0.42, true)
    ]),
    label("Standard margin (coins per tray)", pt(0, NY - 1.15), 26, muted, FW - 1.4, 0.48)
  );
  const safe = group(
    band(2, 6, green), line(pt(nx(2), NY), pt(nx(6), NY), green, 6),
    line(pt(nx(6) - 0.2, NY + 0.15), pt(nx(6), NY), green, 5),
    line(pt(nx(6) - 0.2, NY - 0.15), pt(nx(6), NY), green, 5),
    ...(P
      ? [label("Safe range for (4, 1)", pt(nx(4), NY + 1.08), 28, green, nx(6) - nx(2) - 0.4, 0.5),
         label("margin ≥ 2", pt(nx(4), NY + 0.6), 28, green, nx(6) - nx(2) - 0.4, 0.5, true)]
      : [label("Safe range for (4, 1): margin ≥ 2", pt(nx(4), NY + 0.62), 30, green, 6.6, 0.55)])
  );
  const turn = group(glow(pt(nx(2), NY), amber, 0.13),
    tag("Multiple best plans", pt(nx(2), NY + (P ? 1.75 : 1.45)), amber, P ? 2.6 : 3.4));
  const changes = group(band(0, 2, orange), line(pt(nx(0), NY), pt(nx(2), NY), orange, 6),
    label("Best plan changes", pt(nx(1), NY + 0.62), 28, orange, P ? 2.0 : 3.2, 0.5));


  const highEq = eqTag("5x + 2y = 22");
  const question = prompt("Standard margin = 1 coin", "Compare (4, 1) and (2, 3)");
  const safeFour = glow(pt(nx(4), NY), cyan, 0.12);

  // Here is our question. How far can the standard margin change before our best plan changes?
  await until(S(0));
  await explain("How far can the margin move?", "", ink, enter(axes), enter(region), enter(xLimit), enter(yLimit), enter(mixerLine), enter(mixerTag), enter(dot41), enter(tag41));

  // The range of margins where the best plan stays the same is called the safe range.
  await until(S(1));
  await explain("Safe range", "The current best plan remains best", green);

  // In other words, inside the safe range, we keep the same plan.
  await until(S(2));
  await play(pulse(dot41, amber));

  // Let us test it with numbers. Keep the rich margin fixed at two coins.
  await until(S(3));
  await explain("Rich margin = 2", "coins per tray", pink);

  // Look at the slider. It shows the standard margin, in coins per tray.
  await until(S(4));
  await play(enter(sliderBar), enter(title), enter(handle), enter(profit), enter(eqLabel));

  // First we raise the standard margin from two coins to five.
  await until(S(5));
  await play(morph(handle, knob(5), 0.65), morph(title, sliderTitle(5), 0.65));

  // Watch the profit line. It turns and becomes steeper.
  await until(S(6));
  await play(morph(profit, profitLine(5, 4, 1), 1.0), exit(eqLabel));

  // Our original plan makes four standard trays and one rich tray.
  await until(S(7));
  await explain("(4, 1)", "4 standard, 1 rich", amber, pulse(dot41, amber));

  // Four times five equals twenty. One times two equals two.
  await until(S(8));
  await explain("4 × 5 = 20", "1 × 2 = 2", amber);

  // Twenty plus two equals twenty-two coins.
  await until(S(9));
  await explain("20 + 2 = 22", "coins", amber, enter(highEq));

  // Now let us check the other corner, with two standard trays and three rich trays.
  await until(S(10));
  await explain("(2, 3)", "2 standard, 3 rich", amber, enter(dot23), enter(tag23));

  // Two times five equals ten. Three times two equals six.
  await until(S(11));
  await explain("2 × 5 = 10", "3 × 2 = 6", amber);

  // Ten plus six equals sixteen coins.
  await until(S(12));
  await explain("10 + 6 = 16", "coins", amber);

  // Which is larger? Twenty-two is greater than sixteen.
  await until(S(13));
  await explain("22 > 16", "", green);

  // So the gold point, four, one, is still the best plan.
  await until(S(14));
  await play(pulse(dot41, green), pulse(tag41, amber));

  // This makes sense. Standard trays now earn more, so we want as many as possible.
  await until(S(15));
  await play(pulse(xLimit, cyan));

  // Now let us go the other way. We lower the standard margin from two coins to one coin.
  await until(S(16));
  await play(exit(highEq), morph(handle, knob(2), 0.48), morph(title, sliderTitle(2), 0.48), morph(profit, profitLine(2, 4, 1), 0.48));
  await play(morph(handle, knob(1), 0.6), morph(title, sliderTitle(1), 0.6));

  // Nothing else changes. Watch the line turn the other way and become flatter.
  await until(S(17));
  await play(morph(profit, profitLine(1, 3, 2), 0.95));

  // Your turn. With a standard margin of one coin, what does each corner earn?
  await until(S(18));
  await showPrompt(question, exit(readout));
  readout = null;

  // ⏸ Your turn: compute the profit of four, one and of two, three.
  await until(S(19));
  await countdown(question, 19);

  // Let us check together. Our original plan earns four times one plus one times two.
  await until(S(20));
  await hidePrompt(question);
  await explain("4 × 1 + 1 × 2", "Plan (4, 1)", amber, pulse(dot41, amber));

  // Four plus two equals six coins.
  await until(S(21));
  await explain("4 + 2 = 6", "coins", amber);

  // The other corner earns two times one plus three times two.
  await until(S(22));
  await explain("2 × 1 + 3 × 2", "Plan (2, 3)", amber, pulse(dot23, amber));

  // Two plus six equals eight coins.
  await until(S(23));
  await explain("2 + 6 = 8", "coins", amber);

  // Which is larger? Eight is greater than six. So the best plan changes.
  await until(S(24));
  await explain("8 > 6", "The best plan changes", orange, morph(profit, profitLine(1, 2, 3), 0.8));

  // Now we should make fewer standard trays and more rich trays: two and three.
  await until(S(25));
  await play(pulse(dot23, orange), pulse(tag23, orange));

  // So the turning point lies somewhere between one coin and five coins. Where exactly?
  await until(S(26));
  await play(pulse(sliderBar, cyan));

  // This is the important part of this step. Let us find the turning point together.
  await until(S(27));
  await play(pulse(handle, cyan));

  // When the standard margin is two or more, every tray earns at least two coins.
  await until(S(28));
  await play(morph(handle, knob(2), 0.85), morph(title, sliderTitle(2), 0.85),
    morph(profit, profitLine(2, 4, 1), 0.85), enter(eqLabel));
  await explain("Standard margin ≥ 2", "Rich margin = 2", amber);

  // So we want to fill all five mixer spaces.
  await until(S(29));
  await explain("Fill the mixer", "x + y = 5", violet, pulse(mixerLine, violet));

  // When standard trays earn more than rich trays, we also want as many standard trays as possible.
  await until(S(30));
  await explain("Standard margin > 2", "Make as many standard trays as possible", cyan, pulse(xLimit, cyan));

  // The standard dough allows four. That leaves one mixer space for a rich tray.
  await until(S(31));
  await explain("x = 4, y = 1", "4 + 1 = 5 mixer spaces", cyan);

  // So four and one stays best whenever the standard margin is two coins or more.
  await until(S(32));
  await explain("Margin ≥ 2", "(4, 1) remains best", green, pulse(dot41, green));

  // At exactly two coins, we saw that the whole edge is equally good.
  await until(S(33));
  await explain("Margin = 2", "The whole edge is equally good", amber, draw(edge));

  // Below two coins, rich trays earn more, and the best plan moves to two and three.
  await until(S(34));
  await explain("Margin < 2", "(2, 3) is best", orange, pulse(dot23, orange));

  // Look at the number line. The green part, from two upwards, is the safe range.
  await until(S(35));
  await clearAll();
  readout = null;
  await play(enter(numberLine), enter(safe));

  // Let us say the rule again in other words. From two coins up, we keep four and one.
  await until(S(36));
  await play(enter(turn));

  // Below two coins, we must change the plan.
  await until(S(37));
  await play(enter(changes));

  // Before we go on, ask yourself: is a standard margin of four coins safe?
  await until(S(38));
  await play(enter(safeFour));

  // Yes. Four is more than two, so we keep four standard trays and one rich tray.
  await until(S(39));
  await play(pulse(safeFour, green), pulse(safe, green));

  // So, remember: the safe range for the standard margin is two coins or more.
  await until(S(40));
  await play(pulse(safe, green));

  // Now we leave prices and ask a second question, about a new product.
  await until(S(41));
  await play(pulse(turn, amber));

  const fade = Math.min(0.5, (E(LAST) - S(LAST)) * 0.22);
  await until(Math.max(S(LAST), E(LAST) - fade));
  await play(...[...live].map(o => exit(o, fade)));
}
