// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, card } = C;
  const green = "#4ade80";
  const LAST = 54;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();
  const enter = (o, runTime = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime }); };
  const exit = (o, runTime = 0.4) => { live.delete(o); return new M.FadeOut(o, { runTime }); };
  const morph = (o, target, runTime = 0.9) => new M.Transform(o, target, { runTime });
  const pulse = (o, color, runTime = 0.8) => new M.Indicate(o, { color, scaleFactor: 1.08, runTime });

  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);
    text.scale(Math.min(1, width / text.getWidth(), height / text.getHeight()));
    return text.moveTo(position);
  }
  function tag(value, position, color, width) {
    const object = pill(value, color, P ? 23 : 21);
    object.scale(Math.min(1, width / object.getWidth(), 0.48 / object.getHeight()));
    return object.moveTo(position);
  }
  function rect(w, h, x, y, stroke, fill, opacity, sw = 2, r = 0.08) {
    const b = new M.RoundedRectangle({ width: w, height: h, cornerRadius: r, color: stroke, strokeWidth: sw });
    b.setFill(fill, opacity);
    return b.moveTo(pt(x, y));
  }
  // a baking tray seen from above: a coloured tray with a lighter rim
  function tray(color, x, y, w = P ? 0.7 : 0.62) {
    const h = w * 0.58;
    return group(rect(w, h, x, y, color, color, 0.85, 2, 0.07),
      rect(w * 0.72, h * 0.5, x, y, "#ffffff", color, 0.0, 1.2, 0.05));
  }

  // ---- three resource columns: one cell = one unit ----
  const XS = P ? [-2.4, 0, 2.4] : [-5.0, -3.0, -1.0];
  const CW = P ? 1.5 : 1.15, CH = P ? 0.42 : 0.38, PITCH = P ? 0.5 : 0.46;
  const BY = P ? 0.2 : -1.75;
  const cellY = k => BY + PITCH * k + CH / 2;
  const TAGY = P ? 4.15 : 1.92;
  function makeCol(k, cap, color, name) {
    const c = { cx: XS[k], base: cap, cap, used: 0, color, showUse: false, outlines: [], fills: [], useLabel: null, price: null };
    for (let j = 0; j < 6; j++) {
      c.outlines.push(rect(CW, CH, c.cx, cellY(j), j < cap ? color : amber, card, 0.6, j < cap ? 2 : 3));
      c.fills.push(rect(CW - 0.1, CH - 0.1, c.cx, cellY(j), color, color, 0.8, 0, 0.05));
    }
    c.name = label(name, pt(c.cx, BY - 0.38), 24, color, CW + 0.6, 0.42);
    return c;
  }
  const cols = [makeCol(0, 4, cyan, "Standard dough"), makeCol(1, 3, pink, "Rich dough"), makeCol(2, 5, violet, "Mixer")];
  const [stdCol, richCol, mixCol] = cols;
  function useText(c) {
    const s = c.showUse ? `${c.used} / ${c.cap}` : `${c.cap}`;
    return label(s, pt(c.cx, cellY(c.cap - 1) + CH / 2 + 0.28), 24, ink, CW + 0.4, 0.38, true);
  }
  // set capacity and use of one column; returns the animations
  function state(c, cap, used, showUse = true) {
    const a = [];
    for (let j = 0; j < 6; j++) {
      const was = j < c.cap, now = j < cap;
      if (now && !was) a.push(enter(c.outlines[j], 0.5));
      if (was && !now) a.push(exit(c.outlines[j], 0.4));
      const wasU = j < c.used, nowU = j < used;
      if (nowU && !wasU) a.push(enter(c.fills[j], 0.5));
      if (wasU && !nowU) a.push(exit(c.fills[j], 0.4));
    }
    c.cap = cap; c.used = used; c.showUse = showUse;
    if (c.useLabel) a.push(exit(c.useLabel, 0.3));
    c.useLabel = useText(c);
    a.push(enter(c.useLabel, 0.5));
    return a;
  }
  function priceTag(c, s) {
    c.price = tag(s, pt(c.cx, TAGY), amber, CW + 0.5);
    return enter(c.price, 0.6);
  }

  // ---- plan panel: profit counter + a row of trays ----
  const PX = P ? 0 : 3.8;
  const CY = P ? -1.0 : 1.3, TY = P ? -1.95 : 0.35;
  const counter = v => label(`Profit: ${v} coins`, pt(PX, CY), 36, amber, P ? 6 : 4.6, 0.6);
  const SLOT = P ? 0.95 : 0.8;
  const slotX = k => PX + (k - 2.5) * SLOT;
  const trays = [];
  let profit = null;

  // ---- readout ----
  const RX = P ? 0 : 3.8, RY = P ? -3.45 : -1.1, RW = P ? 7.0 : 5.0;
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

  const shop = storefront("Bakery", amber);
  const bigTray = tray(green, P ? 0 : -2.6, P ? 1.65 : 0.18, P ? 2.8 : 2.2);
  const caseY = P ? -2.1 : -1.62;
  const capBadges = [
    tag("Standard dough · 4", pt(P ? -2.35 : -3.8, caseY), cyan, P ? 2.2 : 3.4),
    tag("Rich dough · 3", pt(0, caseY), pink, P ? 2.15 : 3.0),
    tag("Mixer · 5", pt(P ? 2.35 : 3.8, caseY), violet, P ? 2.2 : 3.0)
  ];
  const baseTrays = [0, 1, 2, 3, 4].map(k => tray(k < 4 ? cyan : pink, slotX(k), TY));
  const newTray = group(tray(green, PX, TY, P ? 1.1 : 1.0),
    label("New tray", pt(PX + 1.5, TY), 26, green, 2, 0.45));
  const question = prompt("4 standard + 2 rich", "4 × 3 + 2 × 2 = ?");

  // We have answered our first question: when can a margin change safely?
  await until(S(0));
  await explain("Safe range", "When a margin can change", green);

  // Now we ask a second question: should we add a new product?
  await until(S(1));
  await explain("Add a product?", "", amber);

  // Imagine a new kind of dough that could become a third tray type.
  await until(S(2));
  await play(exit(readout), enter(shop), enter(bigTray));
  readout = null;

  // It is the same bakery, with the same three limits.
  await until(S(3));
  await play(pulse(shop, amber, 0.55));

  // Standard dough allows four units, rich dough allows three units, and the mixer holds five trays.
  await until(S(4));
  await play(...capBadges.map(o => enter(o)));

  // Each standard tray uses one unit of standard dough. Each rich tray uses one unit of rich dough.
  await until(S(5));
  await play(pulse(capBadges[0], cyan), pulse(capBadges[1], pink));

  // So what does the baker decide now? How many new trays to make each day, maybe none.
  await until(S(6));
  await play(pulse(bigTray, green));

  // Look at the green tray. Each new tray uses one unit of standard dough.
  await until(S(7));
  await play(pulse(bigTray, green), pulse(capBadges[0], cyan));

  // It also uses one unit of rich dough, and one mixer space.
  await until(S(8));
  await play(pulse(capBadges[1], pink), pulse(capBadges[2], violet));

  // So the new tray takes resources away from our other trays.
  await until(S(9));
  await play(...capBadges.map((o, k) => pulse(o, cols[k].color)));

  // Let us add the new tray to our model, step by step.
  await until(S(10));
  await clearAll();
  await play(...cols.flatMap(c => { const cap = c.cap; c.cap = 0; return [enter(c.name), ...state(c, cap, 0, false)]; }));

  // We call the number of new trays per day z.
  await until(S(11));
  await explain("z = new trays per day", "", green);

  // The standard dough is now shared. So x plus z is at most four.
  await until(S(12));
  await explain("x + z ≤ 4", "Standard dough", cyan, pulse(stdCol.name, cyan));

  // The rich dough is shared too. So y plus z is at most three.
  await until(S(13));
  await explain("y + z ≤ 3", "Rich dough", pink, pulse(richCol.name, pink));

  // The mixer holds all three types. So x plus y plus z is at most five.
  await until(S(14));
  await explain("x + y + z ≤ 5", "Mixer", violet, pulse(mixCol.name, violet));

  // And we cannot make a negative number of new trays. So z is at least zero.
  await until(S(15));
  await explain("z ≥ 0", "New trays per day", green);

  // What will one new tray earn? We do not fix that yet. We will look at its margin in the next step.
  await until(S(16));
  await explain("New tray margin: ?", "", green, enter(newTray));

  // Before we add it, we must know how much each resource is worth to our bakery.
  await until(S(17));
  await play(exit(newTray), ...cols.map(c => pulse(c.name, c.color)));

  // The value of one extra unit of a resource is called its shadow price.
  await until(S(18));
  await explain("Shadow price", "Value of one extra unit", amber);

  // In other words, a shadow price tells us how much the best profit grows with one more unit.
  await until(S(19));
  await play(pulse(readout, amber));

  // Let us find the three shadow prices, one resource at a time.
  await until(S(20));
  await play(...cols.map(c => pulse(c.name, c.color)));

  // We start again from our original margins: three coins for standard trays, two for rich trays.
  await until(S(21));
  await explain("Margins: 3 and 2", "coins per standard / rich tray", ink);

  // Our best plan makes four standard trays and one rich tray, earning fourteen coins.
  await until(S(22));
  trays.push(...baseTrays);
  profit = counter(14);
  await explain("Plan (4, 1)", "", ink, ...state(stdCol, 4, 4), ...state(richCol, 3, 1), ...state(mixCol, 5, 5), ...trays.map(t => enter(t)), enter(profit));

  // First, look at the blue container of standard dough. Today we use all four units.
  await until(S(23));
  await play(pulse(stdCol.name, cyan), pulse(stdCol.useLabel, cyan));

  // Imagine receiving one extra unit of standard dough. Now we have five.
  await until(S(24));
  await explain("+1 standard dough", "5 units now", cyan, ...state(stdCol, 5, 4));

  // Now we can replace our rich tray with a fifth standard tray.
  await until(S(25));
  await explain("Rich tray → standard tray", "", cyan, morph(trays[4], tray(cyan, slotX(4), TY)), ...state(stdCol, 5, 5), ...state(richCol, 3, 0));

  // The mixer still holds five trays: five standard and zero rich.
  await until(S(26));
  await explain("5 standard, 0 rich", "5 of 5 mixer spaces", violet, pulse(mixCol.useLabel, violet));

  // Five times three equals fifteen coins.
  await until(S(27));
  await explain("5 × 3 = 15", "coins", amber, morph(profit, counter(15)));

  // Fifteen minus fourteen equals one.
  await until(S(28));
  await explain("15 − 14 = 1", "", amber);

  // So one extra unit of standard dough is worth one coin. Its shadow price is one.
  await until(S(29));
  await explain("Shadow price = 1", "Standard dough", cyan, priceTag(stdCol, "1 coin"));

  // Now look at the orange container of rich dough.
  await until(S(30));
  await play(morph(trays[4], tray(pink, slotX(4), TY), 0.6), ...state(stdCol, 4, 4), ...state(richCol, 3, 1), morph(profit, counter(14), 0.6));
  await play(pulse(richCol.name, pink, 0.5));

  // Our plan uses only one of the three available units.
  await until(S(31));
  await explain("1 of 3 used", "", pink, pulse(richCol.useLabel, pink));

  // Three minus one equals two unused units.
  await until(S(32));
  await explain("3 − 1 = 2", "units unused", pink, pulse(richCol.outlines[1], amber), pulse(richCol.outlines[2], amber));

  // We already have rich dough that nobody uses.
  await until(S(33));
  await play(pulse(richCol.outlines[1], amber), pulse(richCol.outlines[2], amber));

  // So one more unit of rich dough cannot improve our best profit.
  await until(S(34));
  await explain("Profit stays 14", "One more unused unit", ink, ...state(richCol, 4, 1));

  // Its shadow price is zero.
  await until(S(35));
  await explain("Shadow price = 0", "Rich dough", pink, priceTag(richCol, "0 coins"));

  // This is a good rule to remember. A resource with leftover units has a shadow price of zero.
  await until(S(36));
  await play(...state(richCol, 3, 1), pulse(richCol.price, amber));

  // Now look at the purple mixer. It is completely full, with five trays.
  await until(S(37));
  await explain("5 of 5 mixer spaces", "Mixer full", violet, pulse(mixCol.useLabel, violet));

  // Imagine receiving one extra mixer space. Now the mixer holds six trays.
  await until(S(38));
  await explain("+1 mixer space", "6 spaces now", violet, ...state(mixCol, 6, 5));

  // We cannot add a standard tray, because all the standard dough is used.
  await until(S(39));
  await play(pulse(stdCol.useLabel, cyan));

  // But we can add a rich tray. We make four standard trays and two rich trays.
  await until(S(40));
  trays.push(tray(pink, slotX(5), TY));
  await explain("Plan (4, 2)", "4 standard + 2 rich trays", ink, enter(trays[5]), ...state(mixCol, 6, 6), ...state(richCol, 3, 2));

  // Your turn. Plan four standard trays and two rich trays, with margins three and two. What is the profit?
  await until(S(41));
  await showPrompt(question, exit(readout), exit(profit));
  readout = null;

  // ⏸ Your turn: compute four times three plus two times two.
  await until(S(42));
  await countdown(question, 42);

  // Let us check together. Four times three equals twelve. Two times two equals four.
  await until(S(43));
  await hidePrompt(question);
  await explain("4 × 3 = 12", "2 × 2 = 4", amber);

  // Twelve plus four equals sixteen coins.
  await until(S(44));
  profit = counter(16);
  await explain("12 + 4 = 16", "coins", amber, enter(profit));

  // Sixteen minus fourteen equals two.
  await until(S(45));
  await explain("16 − 14 = 2", "", amber);

  // So one extra mixer space is worth two coins. Its shadow price is two.
  await until(S(46));
  await explain("Shadow price = 2", "Mixer space", violet, priceTag(mixCol, "2 coins"));

  // Look at the three price tags: one, zero and two coins.
  await until(S(47));
  await play(exit(trays.pop()), ...state(mixCol, 5, 5), ...state(richCol, 3, 1), morph(profit, counter(14), 0.55), ...cols.map(c => pulse(c.price, amber)));

  // Now back to the new tray. It uses one unit of each resource.
  await until(S(48));
  await explain("1 unit of each resource", "", green, ...trays.map(t => exit(t)), exit(profit), enter(newTray));

  // So it costs us the value of those units. Let us add them.
  await until(S(49));
  await play(...cols.map(c => pulse(c.price, amber)));

  // One plus zero plus two equals three coins.
  await until(S(50));
  await explain("1 + 0 + 2 = 3", "coins", amber);

  // We call this the resource charge of the new tray.
  await until(S(51));
  await explain("Resource charge = 3 coins", "", amber);

  // In other words, the resource charge is what its resources are worth in our bakery.
  await until(S(52));
  await play(pulse(newTray, green));

  // So, remember: the shadow prices are one, zero and two. The resource charge is three coins.
  await until(S(53));
  await play(...cols.map(c => pulse(c.price, amber)), pulse(readout, amber));

  // Next, we compare this charge with the money the new tray would earn.
  await until(S(54));
  await play(pulse(readout, amber));

  const fade = Math.min(0.5, (E(LAST) - S(LAST)) * 0.22);
  await until(Math.max(S(LAST), E(LAST) - fade));
  await play(...[...live].map(o => exit(o, fade)));
}
