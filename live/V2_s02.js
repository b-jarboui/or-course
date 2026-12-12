// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const CYAN = C.cyan;
  const PINK = C.pink || "#f472b6";
  const AMBER = C.amber;
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;
  const GREEN = C.green || "#4ade80";

  const LENTIL = "#dc793e";
  const OAT = "#dec59b";
  const CREAM = "#fff4df";
  const PAPER = "#fff8e9";
  const DARK = "#263043";
  const PAPER_MUTED = "#968673";

  const COIN_GOLD = "#edb63e";
  const COIN_LIGHT = "#ffe39a";
  const COIN_DARK = "#b88024";

  const PI = Math.PI;

  const v = (x, y) => [x, y, 0];
  const add = (a, b) => v(a[0] + b[0], a[1] + b[1]);
  const group = (...items) => new M.VGroup(...items);

  const active = new Set();

  const TOP = P ? v(0, 4.98) : v(0, 2.22);

  let currentNote = null;

  // ------------------------------------------------------------
  // Drawing and animation helpers
  // ------------------------------------------------------------

  function fit(m, width) {
    if (m.getWidth() > width) m.scale(width / m.getWidth());
    return m;
  }

  function text(s, size, color, pos, maxWidth = FW - 1.1) {
    const t = T(s, size, color, true);
    fit(t, maxWidth);
    t.moveTo(pos);
    return t;
  }

  function tag(s, color, size, pos, maxWidth = FW - 1.1) {
    const t = pill(s, color, size);
    fit(t, maxWidth);
    t.moveTo(pos);
    return t;
  }

  function circle(r, stroke, fill, opacity = 1, sw = 1) {
    const c = new M.Circle({ radius: r, color: stroke, strokeWidth: sw });
    c.setFill(fill, opacity);
    return c;
  }

  function rect(w, h, r, stroke, fill, opacity = 1, sw = 1) {
    const b = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: r, color: stroke, strokeWidth: sw
    });
    b.setFill(fill, opacity);
    return b;
  }

  function line(a, b, color, sw = 2) {
    return new M.Line({ start: a, end: b, color, strokeWidth: sw });
  }

  function dashed(a, b, color, sw = 1.4) {
    return new M.DashedLine({ start: a, end: b, color, strokeWidth: sw });
  }

  function arc(radius, startAngle, angle, color, sw = 2) {
    return new M.Arc({ radius, startAngle, angle, color, strokeWidth: sw });
  }

  function z(m, index) {
    if (typeof m.setZIndex === "function") m.setZIndex(index);
    return m;
  }

  function row(items, gap, center) {
    const widths = items.map(m => m.getWidth());
    const total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let x = center[0] - total / 2;
    items.forEach((m, i) => {
      m.moveTo(v(x + widths[i] / 2, center[1]));
      x += widths[i] + gap;
    });
    return group(...items);
  }

  function timing(i, preferred = 0.9) {
    return Math.min(preferred, Math.max(0.06, E(i) - S(i) - 0.08));
  }

  function indicate(m, color, rt = 0.65) {
    return new M.Indicate(m, { color, scaleFactor: 1.045, runTime: rt });
  }

  async function enter(items, rt = 0.65, extra = []) {
    const animations = items.map(m => {
      active.add(m);
      return new M.FadeIn(m, { runTime: rt });
    });
    if (animations.length || extra.length) await play(...animations, ...extra);
  }

  async function leave(items, rt = 0.40) {
    const visible = items.filter(m => m && active.has(m));
    if (!visible.length) return;
    await play(...visible.map(m => new M.FadeOut(m, { runTime: rt })));
    visible.forEach(m => active.delete(m));
  }

  function noteObject(message, color = CYAN, size = 22) {
    return tag(message, color, size, TOP, FW - 1.3);
  }

  async function note(message, color = CYAN, size = 22, rt = 0.65, additions = [], extra = []) {
    if (currentNote) await leave([currentNote], rt * 0.30);
    currentNote = noteObject(message, color, size);
    await enter([currentNote, ...additions], rt * 0.70, extra);
  }

  async function replace(oldObject, newObject, rt = 0.8, extra = []) {
    await leave([oldObject], rt * 0.30);
    await enter([newObject], rt * 0.70, extra);
  }

  function rng(seed) {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  // ------------------------------------------------------------
  // Shared kitchen artwork
  // ------------------------------------------------------------

  function grain(kind, radius, angle) {
    if (kind === "lentils") {
      const body = circle(radius, "#b6582e", LENTIL, 1, 0.6);
      const highlight = circle(radius * 0.30, "#f7ba7b", "#f7ba7b", 0.75, 0)
        .moveTo(v(-radius * 0.23, radius * 0.26));
      return group(body, highlight);
    }
    let body;
    if (typeof M.Ellipse === "function") {
      body = new M.Ellipse({
        width: radius * 2.4, height: radius * 1.05, color: "#b89c70", strokeWidth: 0.65
      });
      body.setFill(OAT, 1);
    } else {
      body = rect(radius * 2.4, radius * 1.05, radius * 0.5, "#b89c70", OAT, 1, 0.65);
    }
    const crease = line(v(-radius * 0.58, 0), v(radius * 0.58, 0), "#af9167", 0.7);
    const g = group(body, crease);
    if (typeof g.rotate === "function") g.rotate(angle);
    return g;
  }

  function grainField(kind, radius, n, seed) {
    const random = rng(seed);
    const grains = [];
    for (let k = 0; k < n; k++) {
      const a = k * 2.399963 + (random() - 0.5) * 0.20;
      const r = radius * Math.sqrt((k + 0.5) / n);
      const size = 0.045 + random() * 0.027;
      const g = grain(kind, size, random() * 2 * PI);
      g.moveTo(v(r * Math.cos(a), r * Math.sin(a)));
      grains.push(g);
    }
    return group(...grains);
  }

  function jar(kind, color, seed) {
    const foodColor = kind === "lentils" ? "#a64b2b" : "#b99e74";
    const rimColor = kind === "lentils" ? "#e9eff3" : "#5599c9";
    const shadow = circle(1.12, "#000000", "#000000", 0.26, 0).moveTo(v(0.06, -0.08));
    const glass = circle(1.08, "#e4eef5", "#c3d4dc", 0.25, 3);
    const interior = circle(0.91, foodColor, foodColor, 1, 0);
    const food = grainField(kind, 0.83, 105, seed);
    const rim = circle(0.99, rimColor, rimColor, 0, 8);
    const innerRim = circle(0.91, "#edf4f8", "#edf4f8", 0, 1.3);
    const reflection = arc(1.04, 0.65 * PI, 0.47 * PI, "#ffffff", 4);
    const identity = circle(0.10, DARK, color, 1, 1.5).moveTo(v(0, -0.99));
    return group(shadow, glass, interior, food, rim, innerRim, reflection, identity);
  }

  function plate(radius = 0.91) {
    const shadow = circle(radius + 0.025, "#000000", "#000000", 0.25, 0).moveTo(v(0.04, -0.04));
    const outer = circle(radius, "#e1d7c9", CREAM, 1, 2.5);
    const inner = circle(radius * 0.82, "#d9cbb8", "#eae4d9", 1, 1.5);
    const well = circle(radius * 0.73, "#f6f0e6", "#f6f0e6", 1, 0);
    const highlight = arc(radius * 0.94, 0.55 * PI, 0.58 * PI, "#ffffff", 3.5);
    return group(shadow, outer, inner, well, highlight);
  }

  function portion(kind, seed, scale = 0.63) {
    const baseColor = kind === "lentils" ? "#c86a36" : "#d2b58a";
    const mound = circle(0.43, baseColor, baseColor, 0.95, 0);
    const g = group(mound, grainField(kind, 0.39, 45, seed));
    g.scale(scale);
    return g;
  }

  function scoop(kind) {
    const handle = rect(0.64, 0.15, 0.065, "#edf7ff", "#b9cbd5", 1, 1).moveTo(v(0.49, 0));
    const cup = circle(0.30, "#f0f8ff", "#65717c", 1, 2);
    const food = grainField(kind, 0.24, 27, 93);
    const rim = arc(0.28, 0.55 * PI, 0.63 * PI, "#ffffff", 2);
    const g = group(handle, cup, food, rim);
    g.scale(0.85);
    return g;
  }

  function countertop(width, height, center) {
    const base = rect(width, height, 0.28, "#8a6c50", "#594339", 1, 1.5).moveTo(center);
    const grainLines = [];
    for (let i = 0; i < 6; i++) {
      const y = center[1] - height / 2 + 0.32 + i * (height - 0.64) / 5;
      grainLines.push(line(
        v(center[0] - width / 2 + 0.24, y),
        v(center[0] + width / 2 - 0.24, y),
        "#715444", 0.8
      ));
    }
    return group(base, ...grainLines);
  }

  function amounts(x, y, pos, size = 23, width = 3.2) {
    const g = row([pill(`x = ${x}`, CYAN, size), pill(`y = ${y}`, PINK, size)], 0.20, pos);
    fit(g, width);
    g.moveTo(pos);
    return g;
  }

  // ------------------------------------------------------------
  // Coin artwork
  // ------------------------------------------------------------

  function coin(radius = 0.165) {
    const shadow = circle(radius, COIN_DARK, COIN_DARK, 0.45, 0).moveTo(v(0.019, -0.019));
    const outer = circle(radius, COIN_DARK, COIN_GOLD, 1, 1.4);
    const inner = circle(radius * 0.72, "#ffe29a", "#ffe29a", 0, 1.4);
    const stamp = circle(radius * 0.23, COIN_DARK, COIN_LIGHT, 1, 1.1);
    const highlight = arc(radius * 0.90, 0.55 * PI, 0.55 * PI, COIN_LIGHT, 2);
    return group(shadow, outer, inner, stamp, highlight);
  }

  function coinRow(numberOfScoops, price, center, radius = 0.165) {
    const pitch = radius * 2 + 0.045;
    const bundleWidth = (price - 1) * pitch + 2 * radius;
    const bundleGap = 0.26;
    const totalWidth = numberOfScoops * bundleWidth + (numberOfScoops - 1) * bundleGap;
    const bundles = [];
    let left = center[0] - totalWidth / 2;
    for (let k = 0; k < numberOfScoops; k++) {
      const bundle = [];
      for (let j = 0; j < price; j++) {
        const destination = v(left + radius + j * pitch, center[1]);
        const c = coin(radius);
        c.moveTo(add(destination, v(0, 0.20)));
        bundle.push({ object: c, destination, radius });
      }
      bundles.push(bundle);
      left += bundleWidth + bundleGap;
    }
    return bundles;
  }

  function allCoins(bundles) {
    return bundles.flat().map(c => c.object);
  }

  async function drop(bundle, rt = 0.65, extra = []) {
    const coins = bundle.map(c => c.object);
    coins.forEach(c => active.add(c));
    await play(
      new M.LaggedStart(coins.map(c => new M.FadeIn(c)), { lagRatio: 0.12, runTime: rt * 0.38 }),
      ...extra
    );
    const movements = bundle.map(c => {
      const target = coin(c.radius);
      target.moveTo(c.destination);
      return new M.Transform(c.object, target);
    });
    await play(new M.LaggedStart(movements, { lagRatio: 0.12, runTime: rt * 0.62 }));
  }

  // ------------------------------------------------------------
  // Responsive kitchen layout
  // ------------------------------------------------------------

  const KITCHEN_C = P ? v(0, 2.09) : v(-3.70, -0.56);
  const JAR_L = P ? v(-1.83, 3.10) : v(-5.20, 0.61);
  const JAR_O = P ? v(1.83, 3.10) : v(-2.25, 0.61);
  const BOWL_C = P ? v(0, 0.75) : v(-3.72, -1.51);
  const AMOUNT_C = P ? v(0, -0.43) : v(-3.72, -2.65);

  const kitchen = countertop(P ? 6.94 : 6.30, P ? 4.70 : 4.40, KITCHEN_C);

  const lentils = jar("lentils", CYAN, 21);
  const oats = jar("oats", PINK, 22);
  lentils.scale(P ? 0.70 : 0.68);
  oats.scale(P ? 0.70 : 0.68);
  lentils.moveTo(JAR_L);
  oats.moveTo(JAR_O);

  const lentilName = text("LENTILS", 21, CYAN, add(JAR_L, v(0, 0.94)));
  const oatName = text("OATS", 21, PINK, add(JAR_O, v(0, 0.94)));

  function priceTag(message, color, source) {
    return tag(message, color, 21, add(source, v(0, -1.02)), P ? 3.08 : 2.65);
  }

  let tagL = priceTag("Price per scoop", CYAN, JAR_L);
  let tagO = priceTag("Price per scoop", PINK, JAR_O);

  const offsets = [v(-0.32, 0.255), v(-0.32, -0.255), v(0.32, 0.255), v(0.32, -0.255)];
  const foodKinds = ["lentils", "lentils", "oats", "oats"];
  const foodSeeds = [31, 32, 33, 34];

  const bowl = plate();
  bowl.moveTo(BOWL_C);

  const foodPortions = foodKinds.map((kind, k) => {
    const m = portion(kind, foodSeeds[k]);
    m.moveTo(add(BOWL_C, offsets[k]));
    return m;
  });

  let bowlAmounts = amounts(2, 2, AMOUNT_C, 23);

  // ------------------------------------------------------------
  // 00 | The kitchen, the jars and the price tags.
  // ------------------------------------------------------------

  await until(S(0));

  const openingRT = timing(0, 1.5);

  await enter([kitchen], openingRT * 0.24);

  const openingObjects = [
    lentils, oats, bowl, ...foodPortions, lentilName, oatName, tagL, tagO, bowlAmounts
  ];
  openingObjects.forEach(m => active.add(m));

  currentNote = noteObject("The price of each scoop");
  active.add(currentNote);

  await play(
    new M.LaggedStart(openingObjects.map(m => new M.FadeIn(m)), {
      lagRatio: 0.055, runTime: openingRT * 0.76
    }),
    new M.FadeIn(currentNote, { runTime: openingRT * 0.76 })
  );

  // 01 | Why prices: our goal is the cheapest bowl.
  await until(S(1));
  await note(
    "Goal: the cheapest bowl",
    AMBER, 24, timing(1, 0.9), [],
    [indicate(tagL, CYAN, timing(1, 0.6)), indicate(tagO, PINK, timing(1, 0.6))]
  );

  // 02 | Lentil price.
  await until(S(2));
  const newTagL = priceTag("3 coins / scoop", CYAN, JAR_L);
  await replace(tagL, newTagL, timing(2, 0.95), [indicate(lentilName, CYAN, timing(2, 0.6))]);
  tagL = newTagL;

  // 03 | Oat price.
  await until(S(3));
  const newTagO = priceTag("2 coins / scoop", PINK, JAR_O);
  await replace(tagO, newTagO, timing(3, 0.95), [indicate(oatName, PINK, timing(3, 0.6))]);
  tagO = newTagO;

  // 04 | Made-up prices.
  await until(S(4));
  await note("Made-up prices, small numbers", MUTED, 22, timing(4, 0.8));

  // ------------------------------------------------------------
  // Receipt artwork
  // ------------------------------------------------------------

  const RC = P ? v(0, -3.00) : v(2.95, -0.53);
  const RW = P ? 6.90 : 6.12;
  const RH = 4.08;

  function rp(x, y) {
    return add(RC, v(x, y));
  }

  const lineLeft = -RW / 2 + 0.34;
  const lineRight = RW / 2 - 0.34;

  function foodBadge(message, color, position) {
    const back = rect(1.55, 0.42, 0.12, DARK, DARK, 1, 0).moveTo(position);
    const name = text(message, 20, color, position, 1.38);
    return group(back, name);
  }

  function makeReceipt() {
    const paperShadow = rect(RW, RH, 0.19, "#000000", "#000000", 0.25, 0)
      .moveTo(rp(0.055, -0.055));
    const paper = rect(RW, RH, 0.19, "#d5c6ad", PAPER, 1, 2).moveTo(RC);
    const receiptTitle = text("RECEIPT", 28, DARK, rp(0, 1.70));
    const topRule = dashed(rp(lineLeft, 1.43), rp(lineRight, 1.43), PAPER_MUTED);
    const middleRule = line(rp(lineLeft, 0.33), rp(lineRight, 0.33), "#d4c7b2", 1);
    const totalRule = dashed(rp(lineLeft, -0.78), rp(lineRight, -0.78), PAPER_MUTED);
    const badgeL = foodBadge("Lentils", CYAN, rp(-RW / 2 + 1.18, 1.12));
    const badgeO = foodBadge("Oats", PINK, rp(-RW / 2 + 1.18, 0.01));
    return group(paperShadow, paper, receiptTitle, topRule, middleRule, totalRule, badgeL, badgeO);
  }

  const CALC_X = RW / 2 - 2.30;

  function multiplication(message, y) {
    return text(message, 32, DARK, rp(CALC_X, y), RW - 2.65);
  }

  function receiptTotal(message) {
    const position = rp(0, -1.36);
    const background = rect(RW - 0.78, 0.77, 0.12, "#dfbd71", "#f6e6bd", 1, 1.5)
      .moveTo(position);
    const label = text(message, 31, DARK, position, RW - 1.12);
    return group(background, label);
  }

  const COIN_ROW_L = rp(0.18, 0.65);
  const COIN_ROW_O = rp(0.18, -0.46);

  const receipt1 = makeReceipt();

  const coinsL1 = coinRow(2, 3, COIN_ROW_L);
  const coinsO1 = coinRow(2, 2, COIN_ROW_O);

  const calcL1 = multiplication("2 × 3 = 6", 1.12);
  const calcO1 = multiplication("2 × 2 = 4", 0.01);

  const total1 = receiptTotal("6 + 4 = 10 coins");

  // ------------------------------------------------------------
  // 05–10 | The ten-coin receipt for bowl (2, 2).
  // ------------------------------------------------------------

  await until(S(5));
  await note(
    "Count the cost of bowl (2, 2)",
    AMBER, 24, timing(5, 1.0),
    [receipt1],
    [indicate(bowlAmounts, AMBER, timing(5, 0.7))]
  );

  await until(S(6));
  const watchRT = timing(6, 1.4);
  await note("Watch the coins", AMBER, 24, watchRT * 0.4);
  await drop(coinsL1[0], watchRT * 0.6);

  await until(S(7));
  const lentilRT = timing(7, 1.5);
  await enter([calcL1], lentilRT * 0.35, [indicate(tagL, CYAN, lentilRT * 0.35)]);
  await drop(coinsL1[1], lentilRT * 0.65);

  await until(S(8));
  const oatRT = timing(8, 1.7);
  await enter([calcO1], oatRT * 0.26, [indicate(tagO, PINK, oatRT * 0.26)]);
  await drop(coinsO1[0], oatRT * 0.37);
  await drop(coinsO1[1], oatRT * 0.37);

  await until(S(9));
  await note("Add the two rows", AMBER, 24, timing(9, 1.0), [total1]);

  await until(S(10));
  await note(
    "Bowl (2, 2) costs 10 coins",
    AMBER, 25, timing(10, 1.0), [],
    [indicate(total1, AMBER, timing(10, 0.7))]
  );

  // ------------------------------------------------------------
  // 11 | Swap one lentil scoop for one oat scoop.
  // ------------------------------------------------------------

  await until(S(11));

  const swapRT = timing(11, 3.4);

  await leave(
    [receipt1, calcL1, calcO1, total1, ...allCoins(coinsL1), ...allCoins(coinsO1), bowlAmounts, currentNote],
    swapRT * 0.15
  );

  currentNote = noteObject("Swap a lentil scoop for an oat scoop", INK, 22);
  await enter([currentNote], swapRT * 0.10);

  const oldPortion = foodPortions[1];
  const swapDestination = add(BOWL_C, offsets[1]);

  const outgoing = z(scoop("lentils"), 8);
  outgoing.moveTo(add(swapDestination, v(0, 0.10)));
  active.add(outgoing);

  await play(
    new M.FadeOut(oldPortion, { runTime: swapRT * 0.12 }),
    new M.FadeIn(outgoing, { runTime: swapRT * 0.12 })
  );
  active.delete(oldPortion);

  const outgoingTarget = scoop("lentils");
  outgoingTarget.moveTo(add(JAR_L, v(0, 0.12)));

  await play(new M.Transform(outgoing, outgoingTarget, { pathArc: -0.35, runTime: swapRT * 0.19 }));
  await leave([outgoing], swapRT * 0.07);

  const incoming = z(scoop("oats"), 8);
  incoming.moveTo(add(JAR_O, v(0, 0.15)));
  await enter([incoming], swapRT * 0.08);

  const incomingTarget = scoop("oats");
  incomingTarget.moveTo(add(swapDestination, v(0, 0.12)));

  await play(new M.Transform(incoming, incomingTarget, { pathArc: 0.35, runTime: swapRT * 0.19 }));

  const newOatPortion = portion("oats", 35);
  newOatPortion.moveTo(swapDestination);
  active.add(newOatPortion);

  await play(
    new M.FadeOut(incoming, { runTime: swapRT * 0.10 }),
    new M.FadeIn(newOatPortion, { runTime: swapRT * 0.10 })
  );
  active.delete(incoming);

  foodPortions[1] = newOatPortion;
  foodKinds[1] = "oats";
  foodSeeds[1] = 35;

  // 12 | Still four scoops: x = 1, y = 3.
  await until(S(12));
  bowlAmounts = amounts(1, 3, AMOUNT_C, 23);
  await note("Still 4 scoops: 1 lentil, 3 oats", INK, 24, timing(12, 1.0), [bowlAmounts]);

  // ------------------------------------------------------------
  // 13 | Set the task: the bowl (1, 3) grows big in the free stage.
  // ------------------------------------------------------------

  const YT_SCALE = P ? 1.60 : 1.55;
  const YT_BOWL = P ? v(0, 2.10) : v(-3.55, -0.45);
  const YT_TAGS = P ? v(0, 4.20) : v(-3.55, 1.45);
  const YT_AMOUNT = P ? v(0, 0.12) : v(-3.55, -2.40);

  await until(S(13));
  const yourRT = timing(13, 1.8);

  await leave(
    [kitchen, lentils, oats, lentilName, oatName, tagL, tagO, bowlAmounts, currentNote],
    yourRT * 0.22
  );

  currentNote = noteObject("Your turn: what does bowl (1, 3) cost?", AMBER, 24);

  const bigBowl = plate();
  bigBowl.scale(YT_SCALE);
  bigBowl.moveTo(YT_BOWL);

  const grow = [new M.Transform(bowl, bigBowl, { runTime: yourRT * 0.50 })];
  foodPortions.forEach((m, i) => {
    const target = portion(foodKinds[i], foodSeeds[i], 0.63 * YT_SCALE);
    target.moveTo(add(YT_BOWL, v(offsets[i][0] * YT_SCALE, offsets[i][1] * YT_SCALE)));
    grow.push(new M.Transform(m, target, { runTime: yourRT * 0.50 }));
  });

  const tagRow = row(
    [pill("Lentil scoop: 3 coins", CYAN, 20), pill("Oat scoop: 2 coins", PINK, 20)],
    0.28, YT_TAGS
  );
  fit(tagRow, P ? 7.0 : 5.6);
  tagRow.moveTo(YT_TAGS);
  tagL = tagRow;
  tagO = null;

  bowlAmounts = amounts(1, 3, YT_AMOUNT, 25, 3.6);

  await enter([currentNote, tagRow, bowlAmounts], yourRT * 0.50, grow);
  await play(indicate(bowlAmounts, AMBER, yourRT * 0.26));

  // ------------------------------------------------------------
  // 14 | ⏸ YOUR TURN card with a countdown ring (big, beside / below the bowl).
  // ------------------------------------------------------------

  await until(S(14));

  const cardBack = rect(RW, RH, 0.22, AMBER, "#111a30", 0.97, 2.4).moveTo(RC);
  const cardTitle = text("YOUR TURN", 38, AMBER, rp(0, 1.45), RW - 0.8);
  const cardTask1 = text("Bowl (1, 3): cost =", 32, INK, rp(0, 0.74), RW - 0.8);
  const cardTask2 = text("1 × 3 + 3 × 2 = ?", 44, INK, rp(0, 0.0), RW - 0.8);

  const RING_C = rp(0, -1.22);
  const DOTS = 12;
  const dots = [];
  for (let k = 0; k < DOTS; k++) {
    const a = PI / 2 - (2 * PI * k) / DOTS;
    const d = circle(0.08, AMBER, AMBER, 1, 0);
    d.moveTo(add(RING_C, v(0.55 * Math.cos(a), 0.55 * Math.sin(a))));
    dots.push(d);
  }

  await enter([cardBack, cardTitle, cardTask1, cardTask2, ...dots], 0.55);

  const t0 = S(14) + 0.7;
  const span = Math.max(0.6, E(14) - 0.3 - t0);
  const dt = span / DOTS;

  for (let k = 0; k < DOTS; k++) {
    await until(t0 + k * dt);
    await play(new M.FadeOut(dots[k], { runTime: Math.min(0.35, dt * 0.8) }));
    active.delete(dots[k]);
  }

  // ------------------------------------------------------------
  // 15–17 | Solve together on a second receipt.
  // ------------------------------------------------------------

  const receipt2 = makeReceipt();

  const coinsL2 = coinRow(1, 3, COIN_ROW_L);
  const coinsO2 = coinRow(3, 2, COIN_ROW_O);

  const calcL2 = multiplication("1 × 3 = 3", 1.12);
  const calcO2 = multiplication("3 × 2 = 6", 0.01);

  const total2 = receiptTotal("3 + 6 = 9 coins");

  await until(S(15));
  const checkRT = timing(15, 1.8);
  await leave([cardBack, cardTitle, cardTask1, cardTask2, ...dots], checkRT * 0.18);
  await note("Let us check together", CYAN, 24, checkRT * 0.30, [receipt2, calcL2],
    [indicate(bowlAmounts.submobjects[0], CYAN, checkRT * 0.30)]);
  await drop(coinsL2[0], checkRT * 0.45);

  await until(S(16));
  const newOatRT = timing(16, 1.8);
  await enter([calcO2], newOatRT * 0.25, [indicate(bowlAmounts.submobjects[1], PINK, newOatRT * 0.25)]);
  await drop(coinsO2[0], newOatRT * 0.25);
  await drop(coinsO2[1], newOatRT * 0.25);
  await drop(coinsO2[2], newOatRT * 0.25);

  await until(S(17));
  await note("Total cost: 9 coins", AMBER, 25, timing(17, 1.0), [total2]);

  // ------------------------------------------------------------
  // 18–22 | Compare the two bowls.
  // ------------------------------------------------------------

  const LEFT_C = P ? v(-1.87, 1.66) : v(-3.20, 0.30);
  const RIGHT_C = P ? v(1.87, 1.66) : v(3.20, 0.30);
  const COMPARE_SCALE = P ? 1.18 : 1.26;

  function completeBowl(kinds, seeds, center, scale) {
    const dish = plate();
    dish.scale(scale);
    dish.moveTo(center);
    const contents = kinds.map((kind, i) => {
      const m = portion(kind, seeds[i], 0.63 * scale);
      m.moveTo(add(center, v(offsets[i][0] * scale, offsets[i][1] * scale)));
      return m;
    });
    return group(dish, ...contents);
  }

  const originalBowl = completeBowl(
    ["lentils", "lentils", "oats", "oats"], [31, 32, 33, 34], LEFT_C, COMPARE_SCALE
  );

  const oldHeading = text("Bowl (2, 2)", 25, INK, add(LEFT_C, v(0, 1.43)), P ? 3.20 : 4.5);
  const newHeading = text("Bowl (1, 3)", 25, INK, add(RIGHT_C, v(0, 1.43)), P ? 3.20 : 4.5);

  const oldAmounts = amounts(2, 2, P ? v(LEFT_C[0], 0.12) : v(LEFT_C[0], -1.13), 24, P ? 3.15 : 3.65);
  const newAmounts = amounts(1, 3, P ? v(RIGHT_C[0], 0.12) : v(RIGHT_C[0], -1.13), 24, P ? 3.15 : 3.65);

  function costTag(cost, x) {
    const center = v(x, P ? -0.70 : -1.78);
    const label = T(`${cost} coins`, 31, AMBER, true);
    const content = row([coin(0.16), label], 0.16, center);
    fit(content, P ? 2.72 : 3.30);
    content.moveTo(center);
    const back = rect(content.getWidth() + 0.50, 0.62, 0.15, AMBER, "#211e1b", 0.96, 1.5).moveTo(center);
    return group(back, content);
  }

  const costOld = costTag(10, LEFT_C[0]);
  const costNew = costTag(9, RIGHT_C[0]);

  const SAVINGS_C = P ? v(0, -2.08) : v(0, -2.47);
  const savingsPaper = rect(P ? 6.80 : 6.20, 0.78, 0.17, "#dfbd71", PAPER, 1, 2).moveTo(SAVINGS_C);
  const savingsText = text("10 − 9 = 1 coin less", 32, DARK, SAVINGS_C, P ? 6.32 : 5.78);
  const savings = group(savingsPaper, savingsText);

  await until(S(18));

  const compareRT = timing(18, 2.6);

  await leave(
    [
      kitchen, lentils, oats, lentilName, oatName, tagL, tagO, bowlAmounts,
      receipt2, calcL2, calcO2, ...allCoins(coinsL2), ...allCoins(coinsO2), total2, currentNote
    ],
    compareRT * 0.28
  );

  currentNote = noteObject("Side by side: 10 coins and 9 coins", AMBER, 24);

  const bowlTarget = plate();
  bowlTarget.scale(COMPARE_SCALE);
  bowlTarget.moveTo(RIGHT_C);

  const movements = [new M.Transform(bowl, bowlTarget, { runTime: compareRT * 0.62 })];

  foodPortions.forEach((m, i) => {
    const target = portion(foodKinds[i], foodSeeds[i], 0.63 * COMPARE_SCALE);
    target.moveTo(add(RIGHT_C, v(offsets[i][0] * COMPARE_SCALE, offsets[i][1] * COMPARE_SCALE)));
    movements.push(new M.Transform(m, target, { runTime: compareRT * 0.62 }));
  });

  await enter(
    [currentNote, originalBowl, oldHeading, newHeading, oldAmounts, newAmounts, costOld, costNew],
    compareRT * 0.62,
    movements
  );

  await until(S(19));
  await note("The new bowl costs 1 coin less", AMBER, 24, timing(19, 1.0), [savings]);

  await until(S(20));
  await note(
    "A better choice? Not yet",
    INK, 25, timing(20, 1.0), [],
    [indicate(costNew, AMBER, timing(20, 0.65))]
  );

  await until(S(21));
  await note(
    "Cheap is no good without enough nutrients",
    VIOLET, 23, timing(21, 1.0), [],
    [indicate(bowl, VIOLET, timing(21, 0.65))]
  );

  await until(S(22));
  await note(
    "Next step: what does the bowl give us?",
    VIOLET, 23, timing(22, 1.0), [],
    [indicate(newAmounts, VIOLET, timing(22, 0.65))]
  );

  // ------------------------------------------------------------
  // 23–34 | One rule for any bowl: the objective function.
  // ------------------------------------------------------------

  const FORMULA_C = P ? v(0, -1.00) : v(0, -0.75);
  const FORMULA_W = P ? 7.20 : 9.80;

  const CARD_L = P ? v(0, 3.00) : v(-3.10, 1.05);
  const CARD_O = P ? v(0, 1.15) : v(3.10, 1.05);
  const CARD_W = P ? 6.60 : 5.50;
  const CARD_H = P ? 1.50 : 1.40;

  const OBJ_C = P ? v(0, 1.85) : v(0, 1.05);
  const BOT_C = P ? v(0, -3.20) : v(0, -2.25);

  function expression(parts, size, center, gap = 0.08) {
    return row(parts.map(([value, color]) => T(value, size, color, true)), gap, center);
  }

  // The frame is sized from the text, with padding all around.
  function formulaCard(content, color = AMBER) {
    fit(content, FORMULA_W - 1.0);
    content.moveTo(add(FORMULA_C, v(0, 0.16)));   // big text renders below its measured box: lift it, taller frame
    const w = Math.min(FW - 0.5, content.getWidth() + 1.0);
    const h = content.getHeight() + 1.5;
    const frame = rect(w, h, 0.20, color, "#111a30", 0.98, 2.3).moveTo(FORMULA_C);
    return group(frame, content);
  }

  function productCard(label, color, parts, center) {
    const frame = rect(CARD_W, CARD_H, 0.18, color, "#111a30", 0.98, 2).moveTo(center);
    const name = text(label, 24, color, add(center, v(0, 0.36)), CARD_W - 0.5);
    const expr = expression(parts, 40, add(center, v(0, -0.24)));
    fit(expr, CARD_W - 0.5);
    expr.moveTo(add(center, v(0, -0.24)));
    return group(frame, name, expr);
  }

  const bigSize = P ? 46 : 52;

  const formulaUnknown = formulaCard(
    expression([["Total cost", INK], ["=", MUTED], ["?", AMBER]], bigSize, FORMULA_C, 0.16)
  );

  const formulaFull = formulaCard(
    expression(
      [["Total cost", INK], ["=", MUTED], ["3", INK], ["x", CYAN], ["+", INK], ["2", INK], ["y", PINK]],
      bigSize, FORMULA_C, 0.12
    )
  );

  const formulaMin = formulaCard(
    expression(
      [["Minimise", AMBER], ["3", INK], ["x", CYAN], ["+", INK], ["2", INK], ["y", PINK]],
      bigSize, FORMULA_C, 0.14
    )
  );

  const cardLentil = productCard(
    "x lentil scoops", CYAN,
    [["3", INK], ["×", MUTED], ["x", CYAN], ["=", MUTED], ["3", INK], ["x", CYAN]],
    CARD_L
  );

  const cardOat = productCard(
    "y oat scoops", PINK,
    [["2", INK], ["×", MUTED], ["y", PINK], ["=", MUTED], ["2", INK], ["y", PINK]],
    CARD_O
  );

  await until(S(23));
  const ruleRT = timing(23, 1.4);
  await leave(Array.from(active), ruleRT * 0.35);
  currentNote = null;
  await note("One rule for any bowl", CYAN, 24, ruleRT * 0.65, [formulaUnknown]);

  await until(S(24));
  await note("Lentil cost: 3x", CYAN, 24, timing(24, 1.0), [cardLentil]);

  await until(S(25));
  await note("Oat cost: 2y", PINK, 24, timing(25, 1.0), [cardOat]);

  await until(S(26));
  const sumRT = timing(26, 1.2);
  await note("Add the two costs", AMBER, 24, sumRT * 0.35);
  await replace(formulaUnknown, formulaFull, sumRT * 0.65);

  await until(S(27));
  const testLine = expression(
    [["3", INK], ["×", MUTED], ["2", CYAN], ["+", INK], ["2", INK], ["×", MUTED], ["2", PINK], ["=", MUTED], ["10", AMBER]],
    P ? 36 : 38, BOT_C, 0.10
  );
  fit(testLine, P ? 6.6 : 8.0);
  testLine.moveTo(BOT_C);
  await note("Test on bowl (2, 2): it works", GREEN, 24, timing(27, 1.0), [testLine]);

  await until(S(28));
  const nameRT = timing(28, 1.3);
  const objLabel = tag("Objective function", AMBER, 30, OBJ_C, P ? 6.6 : 8.0);
  await leave([cardLentil, cardOat], nameRT * 0.3);
  await note(
    "This cost rule has a name",
    AMBER, 24, nameRT * 0.7, [objLabel],
    [new M.Indicate(formulaFull, { color: AMBER, scaleFactor: 1.03, runTime: nameRT * 0.7 })]
  );

  await until(S(29));
  await note(
    "Objective = goal",
    AMBER, 26, timing(29, 1.0), [],
    [indicate(objLabel, AMBER, timing(29, 0.65))]
  );

  await until(S(30));
  const smallLine = tag("Goal: as small as possible", AMBER, 28, BOT_C, P ? 6.6 : 8.0);
  await note("Our goal: a low cost", AMBER, 24, timing(30, 0.5));
  await replace(testLine, smallLine, timing(30, 0.9));

  await until(S(31));
  const minRT = timing(31, 1.6);
  const minLine = tag("Minimise = make as small as possible", AMBER, 26, BOT_C, P ? 6.6 : 8.0);
  await replace(formulaFull, formulaMin, minRT * 0.55);
  await replace(smallLine, minLine, minRT * 0.45);

  await until(S(32));
  const protPill = pill("Protein ≥ 6", VIOLET, 28);
  const fibrePill = pill("Fibre ≥ 6", GREEN, 28);
  const targets = row([protPill, fibrePill], 0.40, BOT_C);
  fit(targets, P ? 6.6 : 8.0);
  targets.moveTo(BOT_C);
  const targetRT = timing(32, 1.2);
  await note("Only bowls that meet both targets", VIOLET, 24, targetRT * 0.4);
  await replace(minLine, targets, targetRT * 0.6);

  await until(S(33));
  await note(
    "Cost = 3x + 2y, as small as possible",
    AMBER, 24, timing(33, 1.0), [],
    [new M.Indicate(formulaMin, { color: AMBER, scaleFactor: 1.04, runTime: timing(33, 0.7) })]
  );

  await until(S(34));
  await note(
    "Next: the protein target",
    VIOLET, 24, timing(34, 1.0), [],
    [indicate(protPill, VIOLET, timing(34, 0.7))]
  );

  await until(Math.max(S(34), E(34) - 0.5));
  await leave(Array.from(active), 0.42);
}
