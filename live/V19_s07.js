// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, card, grid } = C;
  const green = "#4ade80";
  const orange = "#fb923c";
  const blue = "#60a5fa";
  const LAST = 68;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();
  const enter = (o, runTime = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime }); };
  const exit = (o, runTime = 0.4) => { live.delete(o); return new M.FadeOut(o, { runTime }); };
  const morph = (o, target, runTime = 0.9) => new M.Transform(o, target, { runTime });
  const pulse = (o, color, runTime = 0.8) => new M.Indicate(o, { color, scaleFactor: 1.08, runTime });
  const clearAll = (rt = 0.5) => play(...[...live].map(o => exit(o, rt)));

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
    object.scale(Math.min(1, width / object.getWidth(), 0.48 / object.getHeight()));
    return object.moveTo(position);
  }
  function rect(w, h, x, y, stroke, fill, opacity, sw = 2, r = 0.08) {
    const b = new M.RoundedRectangle({ width: w, height: h, cornerRadius: r, color: stroke, strokeWidth: sw });
    b.setFill(fill, opacity);
    return b.moveTo(pt(x, y));
  }
  function glow(position, color, radius = 0.1) {
    const halo = new M.Dot({ point: position, radius: radius * 2.2, color });
    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: position, radius, color }));
  }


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
  // ===== part B: the print shop =====
  const XS = P ? [-2.4, 0, 2.4] : [-5.0, -3.0, -1.0];
  const CW = P ? 1.5 : 1.15, CH = P ? 0.46 : 0.42, PITCH = P ? 0.56 : 0.52;
  const BY = P ? 0.9 : -1.4;
  const cellY = k => BY + PITCH * k + CH / 2;
  const TAGY = P ? 3.9 : 1.72;
  function makeCol(k, cap, color, name) {
    const c = { cx: XS[k], cap, used: 0, color, outlines: [], fills: [], useLabel: null, price: null };
    for (let j = 0; j < 4; j++) {
      c.outlines.push(rect(CW, CH, c.cx, cellY(j), j < cap ? color : amber, card, 0.6, j < cap ? 2 : 3));
      c.fills.push(rect(CW - 0.1, CH - 0.1, c.cx, cellY(j), color, color, 0.8, 0, 0.05));
    }
    c.name = label(name, pt(c.cx, BY - 0.38), 24, color, CW + 0.6, 0.42);
    c.cap = 0;
    c.base = cap;
    return c;
  }
  const cols = [makeCol(0, 2, cyan, "Poster resource"), makeCol(1, 2, pink, "Card resource"), makeCol(2, 3, violet, "Machine")];
  const [posterCol, cardCol, machCol] = cols;
  function state(c, cap, used) {
    const a = [];
    for (let j = 0; j < 4; j++) {
      const was = j < c.cap, now = j < cap;
      if (now && !was) a.push(enter(c.outlines[j], 0.5));
      if (was && !now) a.push(exit(c.outlines[j], 0.4));
      const wasU = j < c.used, nowU = j < used;
      if (nowU && !wasU) a.push(enter(c.fills[j], 0.5));
      if (wasU && !nowU) a.push(exit(c.fills[j], 0.4));
    }
    c.cap = cap; c.used = used;
    if (c.useLabel) a.push(exit(c.useLabel, 0.3));
    c.useLabel = label(`${used} / ${cap}`, pt(c.cx, cellY(cap - 1) + CH / 2 + 0.28), 24, ink, CW + 0.4, 0.38, true);
    a.push(enter(c.useLabel, 0.5));
    return a;
  }
  const priceTag = (c, s) => { c.price = tag(s, pt(c.cx, TAGY), amber, CW + 0.5); return enter(c.price, 0.6); };

  const PX = P ? 0 : 3.8;
  const KY = P ? -0.4 : 1.3, IY = P ? -1.45 : 0.3;
  const SLOT = P ? 1.25 : 1.05;
  const slotX = k => PX + (k - 1.5) * SLOT;
  const counter = v => label(`Profit: ${v} coins`, pt(PX, KY), 36, amber, P ? 6 : 4.6, 0.6);
  function poster(x, y) {
    return group(rect(0.5, 0.72, x, y, cyan, cyan, 0.85, 2, 0.05),
      rect(0.32, 0.22, x, y + 0.12, "#ffffff", cyan, 0, 1.2, 0.03));
  }
  function cardIcon(x, y) {
    return group(rect(0.62, 0.4, x, y, pink, pink, 0.85, 2, 0.05),
      line(pt(x - 0.18, y), pt(x + 0.18, y), "#ffffff", 1.5));
  }
  const items = [poster(slotX(0), IY), poster(slotX(1), IY), cardIcon(slotX(2), IY)];
  let profit = counter(13);

  const RX = P ? 0 : 3.8, RY = P ? -3.72 : -1.2, RW = P ? 7.0 : 5.0;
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

  const CY0 = P ? 0.8 : 0.3;
  function bigCard(heading, detail, color, x = 0, w = P ? 7.0 : 9.0) {
    const h = P ? 2.3 : 2.0;
    return group(rect(w, h, x, CY0, color, card, 0.95, 2.5, 0.2),
      label(heading, pt(x, CY0 + 0.35), 38, color, w - 0.6, 0.64),
      label(detail, pt(x, CY0 - 0.4), 27, ink, w - 0.6, 0.5));
  }
  const WW = P ? 7.0 : 9.6, WH = P ? 6.4 : 3.9, WX = 0, WY = P ? 0.7 : 0.05;
  const win = rect(WW, WH, WX, WY, cyan, card, 0.97, 2.5, 0.2);
  const bar = rect(WW - 0.1, 0.4, WX, WY + WH / 2 - 0.25, cyan, cyan, 0.18, 0, 0.12);
  const dots = [0, 1, 2].map(k => glow(pt(WX - WW / 2 + 0.35 + k * 0.3, WY + WH / 2 - 0.25), [orange, amber, green][k], 0.05));
  // mini graph
  const gx = P ? WX - 2.4 : WX - 4.2, gy = P ? WY + 0.2 : WY - 1.45, gs = P ? 0.55 : 0.5;
  const g = (x, y) => pt(gx + x * gs, gy + y * gs);
  const mini = group(
    (() => { const r = new M.Polygon({ vertices: [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]].map(([x, y]) => g(x, y)), color: blue, strokeWidth: 0 }); r.setFill(blue, 0.32); return r; })(),
    line(g(0, 0), g(5.4, 0), cyan, 2.5), line(g(0, 0), g(0, 4.4), pink, 2.5),
    line(g(4, 1), g(2, 3), amber, 5), glow(g(4, 1), amber, 0.08));
  // sliders
  const sx0 = P ? WX - 2.6 : WX + 0.6, sx1 = P ? WX + 2.6 : WX + 4.2;
  const sy = k => P ? WY - 0.6 - k * 0.75 : WY + 0.75 - k * 0.85;
  const knobAt = [0.6, 0.35, 0.75];
  const sliders = group(...[0, 1, 2].flatMap(k => [
    line(pt(sx0, sy(k)), pt(sx1, sy(k)), muted, 3),
    glow(pt(sx0 + (sx1 - sx0) * knobAt[k], sy(k)), [cyan, pink, green][k], 0.1)
  ]));
  const appName = label("Practice application", pt(WX, WY + WH / 2 - 0.25), 22, ink, 4, 0.34);
  const link = tag("Link in the description", pt(0, P ? WY - WH / 2 - 0.6 : WY - WH / 2 - 0.45), green, P ? 6.0 : 5.0);

  const shop = storefront("Print shop", violet);
  const displayX = P ? 2.32 : 3.75;
  const displayY = P ? 1.10 : 0.23;
  const priceY = P ? 2.35 : 1.25;
  const caseY = P ? -2.18 : -1.82;
  const displayPoster = group(
    rect(1.20, 1.34, -displayX, displayY, cyan, cyan, 0.78, 2, 0.09),
    rect(0.82, 0.53, -displayX, displayY + 0.20, ink, cyan, 0, 2),
    line(pt(-displayX - 0.32, displayY - 0.22), pt(-displayX + 0.32, displayY - 0.22), ink, 2),
    label("Posters", pt(-displayX, displayY - 0.87), 28, cyan, 2.2, 0.42)
  );
  const displayCard = group(
    rect(1.48, 0.88, displayX, displayY, pink, pink, 0.78, 2, 0.09),
    line(pt(displayX - 0.43, displayY), pt(displayX + 0.43, displayY), ink, 2),
    label("Cards", pt(displayX, displayY - 0.87), 28, pink, 2.2, 0.42)
  );
  const posterPrice = tag("5 coins / poster", pt(-displayX, priceY), cyan, 2.8);
  const cardPrice = tag("3 coins / card", pt(displayX, priceY), pink, 2.8);
  const printer = group(
    rect(1.28, 0.93, 0, displayY + 0.02, violet, C.card, 0.95),
    rect(0.79, 0.12, 0, displayY + 0.04, ink, ink, 0.8, 0),
    rect(0.64, 0.41, 0, displayY - 0.24, muted, ink, 0.85),
    label("Printing machine", pt(0, displayY + 0.78), 22, violet, 1.90, 0.37)
  );
  const supplies = (x, color) => group(
    rect(0.8, 0.22, x - 0.22, P ? -1.28 : -1.13, color, ink, 0.8),
    rect(0.27, 0.40, x + 0.50, P ? -1.23 : -1.13, color, color, 0.85)
  );
  const suppliesP = supplies(-displayX, cyan), suppliesC = supplies(displayX, pink);
  const posterCap = tag("2 posters / day", pt(-displayX, caseY), cyan, P ? 2.55 : 3.1);
  const cardCap = tag("2 cards / day", pt(displayX, caseY), pink, P ? 2.55 : 3.1);
  const machineCap = tag("3 orders / day", pt(0, P ? -3.1 : caseY), violet, 2.9);
  const modelRows = [
    ["x = posters", cyan],
    ["Maximize 5x + 3y", amber],
    ["x ≤ 2", cyan],
    ["x + y ≤ 3", violet],
    ["x ≥ 0", cyan]
  ].map(([value, color], k) => {
    const y = (P ? 3.17 : 1.89) - k * (P ? 1.40 : 0.87);
    const right = { 0: "y = cards", 2: "y ≤ 2", 4: "y ≥ 0" }[k];
    const width = P ? 6.85 : 8.1;
    const box = rect(width, P ? 1.1 : 0.73, 0, y, right ? grid : color, card, 0.94, 1.5, 0.12);
    if (!right) return group(box, label(value, pt(0, y), 32, color, width - 0.6, 0.49, true));
    return group(box,
      label(value, pt(-width / 4, y), 32, cyan, width / 2 - 0.34, 0.49, true),
      label(right, pt(width / 4, y), 32, pink, width / 2 - 0.34, 0.49, true));
  });
  const plotLeft = P ? -2.69 : -5.52, plotBottom = -2.05;
  const plotW = P ? 5.88 : 7.36, plotH = P ? 6.0 : 4.3;
  const p = (x, y, z) => pt(plotLeft + x * plotW / 3.5, plotBottom + y * plotH / 3.5, z);
  const cardsAxis = label("Cards, y", pt(0, 0), 24, pink, plotH - 0.3, 0.42);
  cardsAxis.rotate(Math.PI / 2);
  cardsAxis.moveTo(pt(plotLeft - 0.56, plotBottom + plotH / 2));
  const chart = group(
    ...[1, 2, 3].flatMap(n => [
      line(p(n, 0), p(n, 3.5), grid),
      line(p(0, n), p(3.5, n), grid),
      label(String(n), pt(p(n, 0)[0], plotBottom - 0.24), 20, cyan, 0.43, 0.3, true),
      label(String(n), pt(plotLeft - 0.24, p(0, n)[1]), 20, pink, 0.43, 0.3, true)
    ]),
    line(p(0, 0), p(3.5, 0), cyan, 3), line(p(0, 0), p(0, 3.5), pink, 3),
    label("0", pt(plotLeft - 0.23, plotBottom - 0.24), 20, muted, 0.4, 0.3, true),
    label("Posters, x", pt(plotLeft + plotW / 2, plotBottom - 0.65), 26, cyan, 4.2, 0.42),
    cardsAxis
  );
  const region = new M.Polygon({ vertices: [[0, 0], [2, 0], [2, 1], [1, 2], [0, 2]].map(([x, y]) => p(x, y, -0.01)), color: blue, strokeWidth: 0 });
  region.setFill(blue, 0.32);
  const boundaries = [
    line(p(2, 0), p(2, 3.5), cyan, 3), line(p(0, 2), p(3.5, 2), pink, 3),
    line(p(0, 3), p(3, 0), violet, 3)
  ];
  const tags = [
    tag("x = 2", p(2.43, 3.23), cyan, 1.23),
    tag("y = 2", p(3.04, 2.25), pink, 1.22),
    tag("x + y = 3", p(0.75, 2.69), violet, 1.67)
  ];
  const vertices = [[0, 0], [0, 2], [1, 2], [2, 0], [2, 1]].map(([x, y]) => glow(p(x, y), ink, 0.058));
  const optimum = glow(p(2, 1), amber, 0.10);
  const objective = new M.DashedLine({ start: p(0.50, 3.5), end: p(2.60, 0), color: amber, strokeWidth: 3.2, dashLength: 0.14 });
  const direction = group(line(p(2.13, 1.07), p(2.50, 1.40), amber, 3),
    line(p(2.50, 1.40), p(2.24, 1.37), amber, 3),
    line(p(2.50, 1.40), p(2.43, 1.16), amber, 3));
  function calendar(w, x, y) {
    return group(
      rect(w, w * 0.88, x, y, green, card, 0.98, 2, 0.07),
      rect(w * 0.9, w * 0.15, x, y + w * 0.30, green, green, 0.75, 1.5, 0.04),
      line(pt(x - w * 0.29, y), pt(x + w * 0.29, y), green, 1.5),
      line(pt(x - w * 0.29, y - w * 0.16), pt(x + w * 0.29, y - w * 0.16), green, 1.5),
      line(pt(x, y + w * 0.14), pt(x, y - w * 0.28), green, 1.5)
    );
  }
  const displayCalendar = calendar(P ? 1.65 : 1.30, -displayX, P ? 1.3 : 0.10);
  const calendarName = label("Calendars", pt(-displayX, P ? 2.52 : 1.05), 30, green, 3.4, 0.46);
  const calendarCap = [
    tag("2 poster units", pt(-displayX, caseY), cyan, 2.62),
    tag("2 card units", pt(displayX, caseY), pink, 2.62),
    machineCap
  ];
  const zRows = [
    ["z = calendars per day", green], ["x + z ≤ 2", cyan], ["y + z ≤ 2", pink],
    ["x + y + z ≤ 3     z ≥ 0", violet]
  ].map(([value, color], k) => {
    const y = (P ? 3.17 : 1.86) - k * (P ? 1.44 : 0.89);
    return group(rect(P ? 6.82 : 8.1, P ? 1.05 : 0.73, 0, y, color, card, 0.94, 1.5, 0.12),
      label(value, pt(0, y), 30, color, P ? 6.3 : 7.55, 0.48, true));
  });
  const marginOpen = label("Calendar margin: ?", pt(0, P ? -3.12 : -1.85), 32, green, 5.8, 0.50);
  const newOrder = calendar(0.72, slotX(3), IY);
  const question = prompt("1 poster + 1 card + 1 calendar", "5 + 3 + 6 = ?");
  const warn1 = bigCard("Common mistake", "Changing several numbers at once", orange);
  const warn2 = bigCard("One change at a time", "Sensitivity report safe ranges", green);
  const warn3 = bigCard("Several changes?", "Solve the problem again", amber);
  const recapTitle = label("Two questions, two answers", pt(0, P ? 4.2 : 1.84), 34, ink, FW - 1.4, 0.6);
  const cardW = P ? 6.6 : 5.8;
  const posA = P ? [0, 2.2] : [-3.2, 0.0];
  const posB = P ? [0, -0.6] : [3.2, 0.0];
  function recap(pos, heading, detail, color) {
    const h = P ? 2.1 : 2.2;
    return group(rect(cardW, h, pos[0], pos[1], color, card, 0.95, 2.5, 0.2),
      label(heading, pt(pos[0], pos[1] + 0.35), 34, color, cardW - 0.5, 0.6),
      label(detail, pt(pos[0], pos[1] - 0.4), 25, ink, cardW - 0.5, 0.48));
  }

  const recapA = recap(posA, "Safe margin range", "Keep the current best plan", green);
  const recapB = recap(posB, "Unused product", "Margin vs resource charge", amber);
  const recapC = recap(posB, "Positive reduced cost", "Consider adding the product", green);

  // Imagine a small print shop. It makes posters and cards.
  await until(S(0));
  await play(enter(shop), enter(displayPoster), enter(displayCard));

  // Each day, the owner must decide how many posters and how many cards to print.
  await until(S(1));
  await play(pulse(displayPoster, cyan), pulse(displayCard, pink));

  // Each poster earns five coins. Each card earns three coins.
  await until(S(2));
  await play(enter(posterPrice), enter(cardPrice));

  // Now the limits. There are three of them, just like in the bakery.
  await until(S(3));
  await play(pulse(shop, violet));

  // Poster resources are the special paper and ink for posters.
  await until(S(4));
  await play(enter(suppliesP));

  // Poster resources allow at most two posters.
  await until(S(5));
  await play(enter(posterCap));

  // In the same way, card resources are the paper and ink for cards.
  await until(S(6));
  await play(enter(suppliesC));

  // Card resources allow at most two cards.
  await until(S(7));
  await play(enter(cardCap));

  // The printing machine handles at most three orders in total.
  await until(S(8));
  await play(enter(printer), enter(machineCap));

  // Each order uses one matching resource and one machine space.
  await until(S(9));
  await play(pulse(suppliesP, cyan), pulse(suppliesC, pink), pulse(printer, violet));

  // Now let us build its model, step by step.
  await until(S(10));
  await clearAll();

  // Let x be the number of posters per day, and y the number of cards per day.
  await until(S(11));
  await play(enter(modelRows[0]));

  // The goal: maximize five x plus three y coins.
  await until(S(12));
  await play(enter(modelRows[1]));

  // The poster limit says x is at most two. The card limit says y is at most two.
  await until(S(13));
  await play(enter(modelRows[2]));

  // The machine limit says x plus y is at most three.
  await until(S(14));
  await play(enter(modelRows[3]));

  // And we cannot print a negative amount. So x and y are at least zero.
  await until(S(15));
  await play(enter(modelRows[4]));

  // Look at the small graph. The blue area holds every plan that obeys these limits.
  await until(S(16));
  await clearAll();
  await play(enter(chart), enter(region), ...boundaries.map(o => enter(o)), ...tags.map(o => enter(o)));

  // Let us find the best plan. We check the corners of the blue area.
  await until(S(17));
  await play(...vertices.map(o => enter(o)));

  // One poster and two cards earn five plus six, which is eleven coins.
  await until(S(18));
  await explain("5 + 6 = 11", "coins at (1, 2)", amber, pulse(vertices[2], amber));

  // Two posters and no cards earn two times five, which is ten coins.
  await until(S(19));
  await explain("2 × 5 = 10", "coins at (2, 0)", amber, pulse(vertices[3], amber));

  // Its best plan is two posters and one card.
  await until(S(20));
  await explain("(2, 1)", "2 posters, 1 card", amber, enter(optimum));

  // The current profit is two times five plus one times three.
  await until(S(21));
  await explain("2 × 5 + 1 × 3", "", amber);

  // Ten plus three equals thirteen coins.
  await until(S(22));
  await explain("10 + 3 = 13", "coins", amber, enter(objective), enter(direction));

  // Thirteen is the largest. So two posters and one card is the best plan.
  await until(S(23));
  await play(pulse(optimum, amber), pulse(readout, amber));

  // Now let us find the shadow prices, in the same way as in the bakery.
  await until(S(24));
  await clearAll();
  readout = null;
  await explain("Shadow prices", "", amber, ...cols.flatMap(c => [enter(c.name), ...state(c, c.base, c === cardCol ? 1 : c.base)]), ...items.map(o => enter(o)), enter(profit));

  // First, imagine one extra poster-resource unit.
  await until(S(25));
  await explain("+1 poster unit", "", cyan, ...state(posterCol, 3, 2));

  // We can replace the card with a third poster. The machine still has three orders.
  await until(S(26));
  await explain("Card → poster", "3 posters, 3 machine orders", cyan, morph(items[2], poster(slotX(2), IY)), ...state(posterCol, 3, 3), ...state(cardCol, 2, 0));

  // Three times five equals fifteen coins.
  await until(S(27));
  await explain("3 × 5 = 15", "coins", amber, morph(profit, counter(15)));

  // Fifteen minus thirteen equals two. So this resource is worth two coins.
  await until(S(28));
  await explain("15 − 13 = 2", "Poster resource shadow price", amber, priceTag(posterCol, "2 coins"));

  // Next, one extra machine space lets us make two posters and two cards.
  await until(S(29));
  items.push(cardIcon(slotX(3), IY));
  await explain("+1 machine space", "2 posters + 2 cards", violet, ...state(posterCol, 2, 2), ...state(machCol, 4, 4), ...state(cardCol, 2, 2), morph(items[2], cardIcon(slotX(2), IY)), enter(items[3]));

  // Two times five is ten. Two times three is six.
  await until(S(30));
  await explain("2 × 5 = 10", "2 × 3 = 6", amber);

  // Ten plus six equals sixteen coins, an increase of three.
  await until(S(31));
  await explain("10 + 6 = 16", "16 − 13 = 3 coins more", amber, morph(profit, counter(16)));

  // So one machine space is worth three coins.
  await until(S(32));
  await explain("Shadow price = 3", "Machine space", violet, priceTag(machCol, "3 coins"));

  // And card resources? One card-resource unit is already unused.
  await until(S(33));
  await explain("1 card unit unused", "", pink, exit(items.pop()), ...state(machCol, 3, 3), ...state(cardCol, 2, 1), morph(profit, counter(13)));

  // So an extra card resource adds nothing. Its shadow price is zero.
  await until(S(34));
  await explain("Shadow price = 0", "Card resource", pink, pulse(cardCol.outlines[1], amber), priceTag(cardCol, "0 coins"));

  // The three shadow prices are two, zero and three.
  await until(S(35));
  await explain("2, 0 and 3", "Poster resource · card resource · machine", amber, ...cols.map(c => pulse(c.price, amber)));

  // Now a new case in the same print shop.
  await until(S(36));
  await clearAll();
  readout = null;
  await play(enter(shop), enter(printer));

  // A customer asks for a new product: calendars.
  await until(S(37));
  await play(enter(displayCalendar), enter(calendarName));

  // One calendar uses one unit of poster resources and one unit of card resources.
  await until(S(38));
  await play(enter(suppliesP), enter(suppliesC));

  // Each calendar is one new order. It takes one machine space, like any other order.
  await until(S(39));
  await play(pulse(printer, violet));

  // The owner must decide: should we print calendars, and how many?
  await until(S(40));
  await play(pulse(displayCalendar, green));

  // The limits stay the same: two poster units, two card units and three machine orders.
  await until(S(41));
  await play(...calendarCap.map(o => enter(o)));

  // Let us add it to the model. We call the number of calendars per day z.
  await until(S(42));
  await clearAll();
  await play(enter(zRows[0]));

  // Poster resources: x plus z is at most two.
  await until(S(43));
  await play(enter(zRows[1]));

  // Card resources: y plus z is at most two.
  await until(S(44));
  await play(enter(zRows[2]));

  // The machine: x plus y plus z is at most three. And z is at least zero.
  await until(S(45));
  await play(enter(zRows[3]));

  // The margin of a calendar is still open. We first ask what its resources are worth.
  await until(S(46));
  await play(enter(marginOpen));

  // Now a new order arrives. It uses one unit of each resource.
  await until(S(47));
  await clearAll();
  await explain("1 unit of each resource", "", green, ...cols.flatMap(c => [enter(c.name), ...c.outlines.slice(0, c.cap).map(o => enter(o)), ...c.fills.slice(0, c.used).map(o => enter(o)), enter(c.useLabel), enter(c.price)]), ...items.map(o => enter(o)), enter(newOrder));

  // Its resource charge is two plus zero plus three, which equals five coins.
  await until(S(48));
  await explain("2 + 0 + 3 = 5", "Resource charge", amber, ...cols.map(c => pulse(c.price, amber)));

  // Suppose the new order earns six coins.
  await until(S(49));
  await explain("6 coins per calendar", "", green, pulse(newOrder, green));

  // So the goal becomes: maximize five x plus three y plus six z.
  await until(S(50));
  await explain("Maximize 5x + 3y + 6z", "", amber);

  // Six minus five equals one. So its reduced cost is plus one.
  await until(S(51));
  await explain("6 − 5 = +1", "Reduced cost", green);

  // Positive, so the new order should improve the profit. Let us test it.
  await until(S(52));
  await play(pulse(newOrder, green));

  // Swap one poster for one new order. The new plan: one poster, one card, one new order.
  await until(S(53));
  await explain("1 poster, 1 card, 1 calendar", "", green, exit(items[0]), morph(newOrder, calendar(0.72, slotX(0), IY)));

  // Poster resources: one plus one is two. Card resources: one plus one is two. Both fit.
  await until(S(54));
  await explain("1 + 1 = 2 for each", "Poster and card resources", ink, ...state(posterCol, 2, 2), ...state(cardCol, 2, 2));

  // The machine: one plus one plus one equals three. It fits too.
  await until(S(55));
  await explain("1 + 1 + 1 = 3", "Machine orders", violet, pulse(machCol.useLabel, violet));

  // Your turn. One poster at five coins, one card at three, one new order at six. What is the profit?
  await until(S(56));
  await showPrompt(question, exit(readout));
  readout = null;

  // ⏸ Your turn: add the three margins, then compare with thirteen.
  await until(S(57));
  await countdown(question, 57);

  // Let us check together. Five plus three plus six equals fourteen coins.
  await until(S(58));
  await hidePrompt(question);
  await explain("5 + 3 + 6 = 14", "coins", amber, enter(counter(14)));

  // Fourteen minus thirteen equals one extra coin, just as the reduced cost predicted.
  await until(S(59));
  await explain("14 − 13 = 1", "Matches the reduced cost", green);

  // So the same method works in the print shop, too.
  await until(S(60));
  await play(pulse(readout, green));

  // Careful: a common mistake is changing several numbers together while trusting the old sensitivity report.
  await until(S(61));
  await clearAll();
  readout = null;
  await play(enter(warn1));

  // The usual safe ranges describe one change at a time.
  await until(S(62));
  await play(exit(warn1), enter(warn2));

  // If several things change together, solve the problem again.
  await until(S(63));
  await play(exit(warn2), enter(warn3));

  // Let us remember the two questions we have answered today.
  await until(S(64));
  await play(exit(warn3), enter(recapTitle));

  // First: a margin can change safely while it stays inside its safe range.
  await until(S(65));
  await play(enter(recapA));

  // Second: for an unused product, compare its margin with its resource charge.
  await until(S(66));
  await play(enter(recapB));

  // A positive reduced cost shows that adding the product can improve profit.
  await until(S(67));
  await play(exit(recapB), enter(recapC));

  // To practise this yourself, open the application with the link in the description.
  await until(S(68));
  await clearAll(0.42);
  await play(enter(win), enter(bar), ...dots.map(d => enter(d)), enter(appName), enter(mini), enter(sliders), enter(link));

  const fade = Math.min(0.5, (E(LAST) - S(LAST)) * 0.22);
  await until(Math.max(S(LAST), E(LAST) - fade));
  await play(...[...live].map(o => exit(o, fade)));
}
