// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V13 — Build the Order Rows
  // All 65 narration sentences have synchronized beats.
  // Physical flour colours: blue and green.
  // Mathematical variables: x cyan, y pink.
  // Artificial variables: orange. Surplus: violet.
  // Authored against the supplied engine API; browser rendering not tested.

  const X = C.cyan || "#42DDF5";
  const Y = C.pink || "#F78BC6";
  const BLUE = "#579FFF";
  const GREEN = "#77CB91";
  const TEAL = "#36CDB2";
  const ORANGE = "#FFAD66";
  const GOLD = "#FFD166";
  const CORAL = "#FF746F";
  const VIOLET = C.violet || "#B49AFA";
  const INK = C.ink || "#F4F7FC";
  const MUTED = C.muted || "#91A2B8";
  const CARD = C.card || "#152237";
  const WOOD = "#AD8056";
  const CREAM = "#D9BFA0";

  const live = new Set();
  const group = (...items) => new M.VGroup(...items);

  const p = (x, y) => [x, y, 0];

  function text(s, size, color, pos, maxW = FW - 1.1) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }

    t.moveTo(pos);
    return t;
  }

  function line(a, b, color, width = 3) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function rect(w, h, pos, color, fill = CARD, opacity = 0.96) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.14,
      color,
      strokeWidth: 1.6
    });

    r.setFill(fill, opacity);
    r.moveTo(pos);
    return r;
  }

  function poly(vertices, color, fill, opacity, width = 2) {
    const r = new M.Polygon({
      vertices,
      color,
      strokeWidth: width
    });

    r.setFill(fill, opacity);
    return r;
  }

  function dot(pos, radius, color, opacity = 1) {
    const d = new M.Dot({
      point: pos,
      radius,
      color
    });

    d.setFill(color, opacity);
    return d;
  }

  function tip(pos, dx, dy, color, size = 0.17) {
    const length = Math.hypot(dx, dy);
    const ux = dx / length;
    const uy = dy / length;

    return group(
      line(
        pos,
        p(
          pos[0] - size * ux + size * 0.48 * uy,
          pos[1] - size * uy - size * 0.48 * ux
        ),
        color,
        3
      ),
      line(
        pos,
        p(
          pos[0] - size * ux - size * 0.48 * uy,
          pos[1] - size * uy + size * 0.48 * ux
        ),
        color,
        3
      )
    );
  }

  function arrow(a, b, color, width = 3.2) {
    return group(
      line(a, b, color, width),
      tip(b, b[0] - a[0], b[1] - a[1], color)
    );
  }

  async function add(...objects) {
    const fresh = objects.filter(o => o && !live.has(o));
    if (!fresh.length) return;

    fresh.forEach(o => live.add(o));

    await play(...fresh.map(o =>
      new M.FadeIn(o, { runTime: 0.45 })
    ));
  }

  async function remove(...objects) {
    const visible = objects.filter(o => o && live.has(o));
    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.35 })
    ));

    visible.forEach(o => live.delete(o));
  }

  async function replace(oldObjects, newObjects) {
    const outgoing = oldObjects.filter(o => o && live.has(o));
    const incoming = newObjects.filter(o => o && !live.has(o));

    const animations = [
      ...outgoing.map(o =>
        new M.FadeOut(o, { runTime: 0.35 })
      ),
      ...incoming.map(o =>
        new M.FadeIn(o, { runTime: 0.5 })
      )
    ];

    if (!animations.length) return;

    await play(...animations);

    outgoing.forEach(o => live.delete(o));
    incoming.forEach(o => live.add(o));
  }

  async function clear() {
    await remove(...Array.from(live));
  }

  async function pulse(...objects) {
    const visible = objects.filter(o => o && live.has(o));
    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.Indicate(o, {
        scaleFactor: 1.025,
        runTime: 0.7
      })
    ));
  }

  // Individually measured, colour-coded mathematical tokens.

  function formula(tokens, size, pos, maxW = FW - 1.2) {
    const glyphs = tokens.map(token => {
      const [s, color] = Array.isArray(token)
        ? token
        : [token, INK];

      return T(s, size, color, true);
    });

    const gap = size >= 32 ? 0.095 : 0.065;
    const widths = glyphs.map(t => t.getWidth());

    const total =
      widths.reduce((sum, w) => sum + w, 0) +
      gap * (glyphs.length - 1);

    const scale = Math.min(1, maxW / total);
    let left = pos[0] - total * scale / 2;
    glyphs.forEach((t, i) => {
      if (scale < 1) t.scale(scale);
      t.moveTo([left + widths[i] * scale / 2, pos[1], pos[2]]);
      left += (widths[i] + gap) * scale;
    });

    return new M.VGroup(...glyphs);
  }

  function tag(s, color, pos, maxW = 3.2, size = 17) {
    const t = text(s, size, color, pos, maxW - 0.28);

    return group(
      rect(
        t.getWidth() + 0.28,
        0.4,
        pos,
        color
      ),
      t
    );
  }

  function formulaTag(tokens, pos, color, maxW = 3.2, size = 22) {
    const f = formula(tokens, size, pos, maxW - 0.3);

    return group(
      rect(
        f.getWidth() + 0.3,
        0.48,
        pos,
        color
      ),
      f
    );
  }

  function star(pos, radius, color = GOLD) {
    const vertices = [];

    for (let i = 0; i < 10; i++) {
      const angle = Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 === 0 ? radius : radius * 0.44;

      vertices.push(p(
        pos[0] + r * Math.cos(angle),
        pos[1] + r * Math.sin(angle)
      ));
    }

    return poly(vertices, color, color, 0.95, 1);
  }

  // ------------------------------------------------------------
  // THE MILL: present the physical case before the model.
  // ------------------------------------------------------------

  const benchY = P ? 0.5 : -0.3;
  const binX = P ? 2.35 : 3.65;
  const binW = P ? 1.85 : 2.65;
  const binH = P ? 3.55 : 2.4;

  function flourBin(cx, physicalColor, name) {
    const cy = benchY + binH / 2 + 0.12;

    const container = rect(
      binW,
      binH,
      p(cx, cy),
      physicalColor,
      CARD,
      1
    );

    const flour = rect(
      binW - 0.35,
      binH * 0.55,
      p(cx, benchY + binH * 0.29 + 0.25),
      physicalColor,
      physicalColor,
      0.34
    );

    const rim = rect(
      binW + 0.16,
      0.24,
      p(cx, cy + binH / 2 - 0.04),
      physicalColor,
      physicalColor,
      0.3
    );

    const flecks = [];

    for (let i = 0; i < 11; i++) {
      const fx =
        cx - binW * 0.28 +
        (i % 4) * binW * 0.17;

      const fy =
        benchY + 0.45 +
        Math.floor(i / 4) * 0.3;

      flecks.push(
        dot(p(fx, fy), 0.035, physicalColor, 0.7)
      );
    }

    return group(
      container,
      flour,
      rim,
      ...flecks,
      text(
        name,
        22,
        INK,
        p(cx, cy + binH * 0.25),
        binW - 0.22
      )
    );
  }

  const table = group(
    rect(
      P ? 7 : 10.8,
      0.22,
      p(0, benchY),
      WOOD,
      WOOD,
      0.65
    ),
    line(
      p(P ? -3.15 : -4.95, benchY - 0.12),
      p(P ? -3.15 : -4.95, benchY - (P ? 1.85 : 1.15)),
      WOOD,
      6
    ),
    line(
      p(P ? 3.15 : 4.95, benchY - 0.12),
      p(P ? 3.15 : 4.95, benchY - (P ? 1.85 : 1.15)),
      WOOD,
      6
    )
  );

  const blueBin = flourBin(-binX, BLUE, "Blue flour");
  const greenBin = flourBin(binX, GREEN, "Green flour");

  const bowlW = P ? 1.7 : 2.45;
  const bowlTop = benchY + 1.04;

  const bowl = group(
    poly([
      p(-bowlW / 2, bowlTop),
      p(bowlW / 2, bowlTop),
      p(bowlW * 0.27, benchY + 0.2),
      p(-bowlW * 0.27, benchY + 0.2)
    ], CREAM, CREAM, 0.18, 2.5),
    line(
      p(-bowlW / 2, bowlTop),
      p(bowlW / 2, bowlTop),
      "#F5DDC0",
      4
    )
  );

  const emptyLabel = text(
    "Empty bowl",
    18,
    MUTED,
    p(0, bowlTop + 0.37),
    P ? 1.9 : 2.8
  );

  const partTag = tag(
    "Simplex · Part 5",
    MUTED,
    p(0, P ? 4.65 : 2.23),
    3.5,
    18
  );

  const cheapMixTag = tag(
    "Lowest-cost mix",
    GOLD,
    p(0, P ? 4.65 : 2.23),
    3.5,
    19
  );

  const slipY = P ? -2.65 : -1.94;
  const slipW = P ? 6.5 : 6.3;
  const slipH = P ? 2.2 : 1.45;

  const orderSlip = group(
    rect(slipW, slipH, p(0, slipY), GOLD),
    text(
      "CUSTOMER ORDER",
      18,
      GOLD,
      p(0, slipY + slipH * 0.27),
      slipW - 0.5
    ),
    text(
      "One bowl of mixed flour",
      P ? 29 : 28,
      INK,
      p(0, slipY - slipH * 0.08),
      slipW - 0.6
    )
  );

  const flowBlue = arrow(
    p(-binX + binW * 0.48, benchY + 1.45),
    p(-bowlW * 0.35, bowlTop + 0.04),
    BLUE,
    3.5
  );

  const flowGreen = arrow(
    p(binX - binW * 0.48, benchY + 1.45),
    p(bowlW * 0.35, bowlTop + 0.04),
    GREEN,
    3.5
  );

  const mixedFlour = group(
    poly([
      p(-bowlW * 0.41, bowlTop - 0.13),
      p(0, bowlTop - 0.13),
      p(0, benchY + 0.3),
      p(-bowlW * 0.24, benchY + 0.3)
    ], BLUE, BLUE, 0.45, 0.5),
    poly([
      p(0, bowlTop - 0.13),
      p(bowlW * 0.41, bowlTop - 0.13),
      p(bowlW * 0.24, benchY + 0.3),
      p(0, benchY + 0.3)
    ], GREEN, GREEN, 0.45, 0.5)
  );

  const mixLabel = text(
    "Mixed flour",
    18,
    INK,
    p(0, bowlTop + 0.37),
    P ? 1.9 : 2.8
  );

  const bigMTag = tag(
    "The Big M method",
    ORANGE,
    p(0, P ? 4.65 : 2.6),
    3.7,
    19
  );

  const priceY = P ? 3.91 : 2.57;

  const bluePrice = tag(
    "3 coins / kg",
    BLUE,
    p(-binX, priceY),
    P ? 2.9 : 3.1,
    23
  );

  const greenPrice = tag(
    "2 coins / kg",
    GREEN,
    p(binX, priceY),
    P ? 2.9 : 3.1,
    23
  );

  const decisionY = P ? -0.46 : -0.87;

  const xDecision = formulaTag(
    [["x", X], "kg blue"],
    p(-binX, decisionY),
    X,
    P ? 2.7 : 3.3,
    25
  );

  const yDecision = formulaTag(
    [["y", Y], "kg green"],
    p(binX, decisionY),
    Y,
    P ? 2.7 : 3.3,
    25
  );

  const billY = P ? -2.7 : -2.02;
  const billW = P ? 6.6 : 5.7;
  const billH = P ? 2.5 : 1.48;

  const billFrame = rect(
    billW,
    billH,
    p(0, billY),
    GOLD
  );

  const billHeading = text(
    "TOTAL BILL",
    18,
    MUTED,
    p(0, billY + billH * 0.3),
    billW - 0.5
  );

  const billFormula = formula(
    [["3x", X], "+", ["2y", Y], "coins"],
    P ? 43 : 38,
    p(0, billY),
    billW - 0.65
  );

  const minimizeNote = text(
    "As small as possible",
    P ? 25 : 20,
    GOLD,
    p(0, billY - billH * 0.32),
    billW - 0.5
  );

  const cheaperNote = tag(
    "1 coin / kg cheaper",
    GREEN,
    P ? p(binX - 0.35, -1.23) : p(4.55, -1.98),
    P ? 3.1 : 2.85,
    18
  );

  // 0 — Look at this mill.

  await until(S(0));
  await add(table, blueBin, greenBin, bowl, emptyLabel);

  // 1 — Simplex, part 5.

  await until(S(1));
  await add(partTag);

  // 2 — Fill the bowl with the cheapest mix.

  await until(S(2));
  await replace([partTag], [cheapMixTag]);
  await pulse(bowl);

  // 3 — The customer's order.

  await until(S(3));
  await add(orderSlip);

  // 4 — Buy and mix the two flours.

  await until(S(4));
  await replace(
    [emptyLabel],
    [flowBlue, flowGreen, mixedFlour, mixLabel]
  );

  // 5 — Introduce Big M by name.

  await until(S(5));
  await replace([cheapMixTag], [bigMTag]);

  // 6 — Meet the two flours.

  await until(S(6));
  await remove(orderSlip, flowBlue, flowGreen);
  await pulse(blueBin, greenBin);

  // 7 — Blue flour costs 3 coins per kilogram.

  await until(S(7));
  await add(bluePrice);
  await pulse(blueBin);

  // 8 — Define x.

  await until(S(8));
  await add(xDecision);

  // 9 — Green flour costs 2 coins per kilogram.

  await until(S(9));
  await add(greenPrice);
  await pulse(greenBin);

  // 10 — Define y.

  await until(S(10));
  await add(yDecision);

  // 11 — The two decisions.

  await until(S(11));
  await pulse(xDecision, yDecision);

  // 12 — Total bill.

  await until(S(12));
  await add(billFrame, billHeading, billFormula);

  // 13 — Minimize the bill.

  await until(S(13));
  await add(minimizeNote);
  await pulse(billFormula);

  // 14 — Green flour is cheaper by one coin.

  await until(S(14));
  await add(cheaperNote);
  await pulse(greenPrice);

  // ------------------------------------------------------------
  // THE TWO ORDER RULES
  // ------------------------------------------------------------

  const ruleW = P ? 6.65 : 5.8;
  const ruleH = P ? 4.4 : 4.9;

  const rule1X = P ? 0 : -3.05;
  const rule2X = P ? 0 : 3.05;

  const rule1Y = P ? 2.55 : 0.0;
  const rule2Y = P ? -2.25 : 0.0;

  const rule1Frame = rect(
    ruleW, ruleH,
    p(rule1X, rule1Y),
    TEAL
  );

  const rule2Frame = rect(
    ruleW, ruleH,
    p(rule2X, rule2Y),
    BLUE
  );

  const rule1Heading = text(
    "FIRST RULE · WEIGHT",
    19,
    TEAL,
    p(rule1X, rule1Y + ruleH * 0.39),
    ruleW - 0.45
  );

  const rule2Heading = text(
    "SECOND RULE · STRENGTH",
    19,
    BLUE,
    p(rule2X, rule2Y + ruleH * 0.39),
    ruleW - 0.45
  );

  const weightTitle = text(
    "At least 3 kg",
    P ? 38 : 39,
    INK,
    p(rule1X, rule1Y + ruleH * 0.2),
    ruleW - 0.55
  );

  function flourBag(cx, cy, color, w = 0.82, h = 0.98) {
    return group(
      poly([
        p(cx - w * 0.34, cy + h * 0.49),
        p(cx + w * 0.34, cy + h * 0.49),
        p(cx + w * 0.27, cy + h * 0.27),
        p(cx + w * 0.49, cy - h * 0.37),
        p(cx + w * 0.36, cy - h * 0.49),
        p(cx - w * 0.36, cy - h * 0.49),
        p(cx - w * 0.49, cy - h * 0.37),
        p(cx - w * 0.27, cy + h * 0.27)
      ], color, color, 0.23, 2),
      line(
        p(cx - w * 0.26, cy + h * 0.27),
        p(cx + w * 0.26, cy + h * 0.27),
        color,
        2
      ),
      text("1 kg", 18, INK, p(cx, cy - 0.05), w - 0.1)
    );
  }

  const weightBags = group(
    flourBag(rule1X - 1.06, rule1Y + 0.12, TEAL),
    flourBag(rule1X, rule1Y + 0.12, TEAL),
    flourBag(rule1X + 1.06, rule1Y + 0.12, TEAL)
  );

  const lessNote = text(
    "Less: too little",
    19,
    CORAL,
    p(rule1X, rule1Y - ruleH * 0.17),
    ruleW - 0.5
  );

  const moreNote = text(
    "More: fine",
    19,
    GREEN,
    p(rule1X, rule1Y - ruleH * 0.26),
    ruleW - 0.5
  );

  const minimumFormula = formula(
    [["x", X], "+", ["y", Y], "≥", "3"],
    39,
    p(rule1X, rule1Y - ruleH * 0.38),
    ruleW - 0.65
  );

  const strengthIntro = text(
    "Green counts twice",
    P ? 28 : 30,
    INK,
    p(rule2X, rule2Y + ruleH * 0.22),
    ruleW - 0.5
  );

  const strengthBagY = rule2Y + 0.15;

  const strengthBlueBag = flourBag(
    rule2X - 1.2,
    strengthBagY,
    BLUE,
    0.92,
    1.02
  );

  const strengthGreenBag = flourBag(
    rule2X + 1.2,
    strengthBagY,
    GREEN,
    0.92,
    1.02
  );

  const blueStrength = group(
    star(p(rule2X - 1.2, strengthBagY - 0.75), 0.15),
    text(
      "1 unit",
      17,
      BLUE,
      p(rule2X - 1.2, strengthBagY - 1.05),
      1.7
    )
  );

  const greenStrength = group(
    star(
      p(rule2X + 1.2 - 0.19, strengthBagY - 0.75),
      0.15
    ),
    star(
      p(rule2X + 1.2 + 0.19, strengthBagY - 0.75),
      0.15
    ),
    text(
      "2 units",
      17,
      GREEN,
      p(rule2X + 1.2, strengthBagY - 1.05),
      1.7
    )
  );

  const exactFive = text(
    "Exactly 5 strength units",
    23,
    GOLD,
    p(rule2X, rule2Y - ruleH * 0.29),
    ruleW - 0.45
  );

  const exactFormula = formula(
    [["x", X], "+", ["2y", Y], "=", "5"],
    39,
    p(rule2X, rule2Y - ruleH * 0.41),
    ruleW - 0.6
  );

  // 15 — Two rules govern the order.

  await until(S(15));
  await clear();
  await add(
    rule1Frame,
    rule2Frame,
    rule1Heading,
    rule2Heading
  );

  // 16 — At least three kilograms.

  await until(S(16));
  await add(weightTitle, weightBags);

  // 17 — Less is too little; more is fine.

  await until(S(17));
  await add(lessNote, moreNote);

  // 18 — Express the minimum weight mathematically.

  await until(S(18));
  await add(minimumFormula);

  // 19 — Green kilograms count twice.

  await until(S(19));
  await add(
    strengthIntro,
    strengthBlueBag,
    strengthGreenBag
  );

  // 20 — Green flour is stronger.

  await until(S(20));
  await pulse(strengthGreenBag);

  // 21 — One unit from blue; two from green.

  await until(S(21));
  await add(blueStrength, greenStrength);

  // 22 — Exactly five units are required.

  await until(S(22));
  await add(exactFive);

  // 23 — The second rule is an equality.

  await until(S(23));
  await replace([exactFive], [exactFormula]);

  // ------------------------------------------------------------
  // A CONCRETE MIX: 3 kg BLUE AND 1 kg GREEN
  // ------------------------------------------------------------

  const exampleBagY = P ? 2.15 : 0.75;
  const exampleSpacing = P ? 1.4 : 2.1;

  const exampleHeading = text(
    "Let us try one mix",
    P ? 37 : 36,
    INK,
    p(0, P ? 4.25 : 2.2),
    FW - 1.4
  );

  const exampleBags = [];

  for (let i = 0; i < 4; i++) {
    const cx = (i - 1.5) * exampleSpacing;
    const color = i < 3 ? BLUE : GREEN;

    exampleBags.push(
      flourBag(
        cx,
        exampleBagY,
        color,
        P ? 1.02 : 1.24,
        P ? 1.55 : 1.42
      )
    );

    const sy = exampleBagY - (P ? 1.02 : 0.94);

    if (i < 3) {
      exampleBags.push(star(p(cx, sy), 0.17));
    } else {
      exampleBags.push(
        star(p(cx - 0.19, sy), 0.17),
        star(p(cx + 0.19, sy), 0.17)
      );
    }
  }

  const examplePicture = group(...exampleBags);

  const exampleBlueLabel = text(
    "3 kg blue",
    26,
    X,
    p(-exampleSpacing * 0.5, exampleBagY + 1.03),
    P ? 3.7 : 4.6
  );

  const exampleGreenLabel = text(
    "1 kg green",
    23,
    Y,
    p(exampleSpacing * 1.5, exampleBagY + 1.03),
    P ? 1.7 : 2.6
  );

  const exampleStrengthY = P ? -0.55 : -1.16;
  const exampleWeightY = P ? -2.95 : -2.21;

  const exampleStrengthW = P ? 6.6 : 10.4;
  const exampleCardH = P ? 1.75 : 0.86;

  const strengthCard = rect(
    exampleStrengthW,
    exampleCardH,
    p(0, exampleStrengthY),
    BLUE
  );

  const strengthExpression = formula(
    [
      "Strength:",
      ["3", X],
      "+",
      ["2", Y]
    ],
    P ? 35 : 31,
    p(0, exampleStrengthY),
    exampleStrengthW - 0.65
  );

  const strengthResult = formula(
    [
      "Strength:",
      ["3", X],
      "+",
      ["2", Y],
      "=",
      "5",
      ["✓", GREEN]
    ],
    P ? 35 : 31,
    p(0, exampleStrengthY),
    exampleStrengthW - 0.65
  );

  const weightResult = group(
    rect(
      exampleStrengthW,
      exampleCardH,
      p(0, exampleWeightY),
      TEAL
    ),
    formula(
      [
        "Weight:",
        ["3", X],
        "+",
        ["1", Y],
        "=",
        "4",
        "≥",
        "3",
        ["✓", GREEN]
      ],
      P ? 33 : 31,
      p(0, exampleWeightY),
      exampleStrengthW - 0.65
    )
  );

  // 24 — Three blue kilograms and one green kilogram.

  await until(S(24));
  await clear();
  await add(
    exampleHeading,
    examplePicture,
    exampleBlueLabel,
    exampleGreenLabel,
    strengthCard,
    strengthExpression
  );

  // 25 — Three plus two gives five strength units.

  await until(S(25));
  await replace([strengthExpression], [strengthResult]);

  // 26 — Four kilograms also meets the minimum weight.

  await until(S(26));
  await add(weightResult);

  // ------------------------------------------------------------
  // BUILD THE MATHEMATICAL MODEL, ONE ROW AT A TIME
  // ------------------------------------------------------------

  const modelW = P ? 6.7 : 10.5;
  const modelH = P ? 9.0 : 4.95;
  const modelCY = P ? 0.15 : 0.05;

  const modelFrame = rect(
    modelW,
    modelH,
    p(0, modelCY),
    TEAL
  );

  const modelHeading = text(
    "THE MILL'S MODEL",
    P ? 28 : 24,
    TEAL,
    p(0, modelCY + modelH * 0.405),
    modelW - 0.6
  );

  const modelSize = P ? 35 : 37;

  const modelPositions = P
    ? [2.5, 0.95, -0.55, -2.05, -3.55]
    : [1.25, 0.36, -0.44, -1.25, -2.05];

  const modelVariables = formula(
    [
      ["x", X], "= kg blue",
      "   ",
      ["y", Y], "= kg green"
    ],
    P ? 29 : 31,
    p(0, modelPositions[0]),
    modelW - 0.7
  );

  const modelGoal = formula(
    [
      ["Minimize", GOLD],
      ["3x", X],
      "+",
      ["2y", Y]
    ],
    modelSize,
    p(0, modelPositions[1]),
    modelW - 0.8
  );

  const modelRule1 = formula(
    [["x", X], "+", ["y", Y], "≥", "3"],
    modelSize,
    p(0, modelPositions[2]),
    modelW - 0.8
  );

  const modelRule2 = formula(
    [["x", X], "+", ["2y", Y], "=", "5"],
    modelSize,
    p(0, modelPositions[3]),
    modelW - 0.8
  );

  const modelNonnegative = formula(
    [["x", X], "≥", "0", "     ", ["y", Y], "≥", "0"],
    modelSize,
    p(0, modelPositions[4]),
    modelW - 0.8
  );

  // 27 — Build the model step by step.

  await until(S(27));
  await clear();
  await add(modelFrame, modelHeading);

  // 28 — Decision variables.

  await until(S(28));
  await add(modelVariables);

  // 29 — Minimize the cost.

  await until(S(29));
  await add(modelGoal);

  // 30 — Minimum weight.

  await until(S(30));
  await add(modelRule1);

  // 31 — Exact strength.

  await until(S(31));
  await add(modelRule2);

  // 32 — Nonnegative amounts.

  await until(S(32));
  await add(modelNonnegative);

  // 33 — Recap: goal, order rules, nonnegativity.

  await until(S(33));
  await pulse(modelGoal);
  await pulse(modelRule1, modelRule2);
  await pulse(modelNonnegative);

  // ------------------------------------------------------------
  // GRAPH OF THE ORIGINAL FEASIBLE MIXES
  // ------------------------------------------------------------

  const U = P ? 1.06 : 1.04;

  const O = P
    ? [-2.8, -3.8]
    : [-5.8, -2.13];

  const q = (x, y) => p(
    O[0] + x * U,
    O[1] + y * U
  );

  const graphPanel = P
    ? p(0, 3.04)
    : p(3.52, 0.0);

  const graphPanelW = P ? 6.65 : 4.75;
  const graphPanelH = P ? 2.7 : 2.25;

  const gridParts = [];

  for (let x = 1; x <= 5; x++) {
    const g = line(q(x, 0), q(x, 4), MUTED, 0.7);
    g.setStrokeOpacity(0.14);
    gridParts.push(g);
  }

  for (let y = 1; y <= 4; y++) {
    const g = line(q(0, y), q(5.3, y), MUTED, 0.7);
    g.setStrokeOpacity(0.14);
    gridParts.push(g);
  }

  const grid = group(...gridParts);

  const xAxisParts = [
    arrow(q(0, 0), q(5.55, 0), X, 3)
  ];

  const yAxisParts = [
    arrow(q(0, 0), q(0, 4.2), Y, 3)
  ];

  for (let x = 0; x <= 5; x++) {
    xAxisParts.push(
      line(
        p(q(x, 0)[0], O[1] - 0.07),
        p(q(x, 0)[0], O[1] + 0.07),
        X,
        1.6
      ),
      text(
        String(x),
        17,
        X,
        p(q(x, 0)[0], O[1] - 0.27),
        0.55
      )
    );
  }

  for (let y = 1; y <= 4; y++) {
    yAxisParts.push(
      line(
        p(O[0] - 0.07, q(0, y)[1]),
        p(O[0] + 0.07, q(0, y)[1]),
        Y,
        1.6
      ),
      text(
        String(y),
        17,
        Y,
        p(O[0] - 0.28, q(0, y)[1]),
        0.55
      )
    );
  }

  const axes = group(...xAxisParts, ...yAxisParts);

  const xLabel = formula(
    ["Blue flour,", ["x", X], "(kg)"],
    23,
    p(q(2.65, 0)[0], O[1] - 0.73),
    P ? 6.4 : 5.8
  );

  const yLabel = formula(
    ["Green flour,", ["y", Y], "(kg)"],
    23,
    p(q(2.5, 4)[0], q(0, 4)[1] + 0.47),
    P ? 6.4 : 5.8
  );

  let graphCard = null;

  async function graphNote(
    heading,
    tokens,
    detail,
    color
  ) {
    const [cx, cy] = graphPanel;

    const next = group(
      rect(
        graphPanelW,
        graphPanelH,
        graphPanel,
        color
      ),
      text(
        heading,
        19,
        MUTED,
        p(cx, cy + graphPanelH * 0.32),
        graphPanelW - 0.5
      ),
      formula(
        tokens,
        P ? 36 : 32,
        p(cx, cy + 0.03),
        graphPanelW - 0.55
      ),
      text(
        detail,
        18,
        INK,
        p(cx, cy - graphPanelH * 0.31),
        graphPanelW - 0.55
      )
    );

    await replace([graphCard], [next]);
    graphCard = next;
  }

  const weightRegion = poly(
    [
      [0, 3],
      [0, 4],
      [5.3, 4],
      [5.3, 0],
      [3, 0]
    ].map(([x, y]) => q(x, y)),
    TEAL,
    TEAL,
    0.22,
    0
  );

  const weightBoundary = line(
    q(0, 3),
    q(3, 0),
    TEAL,
    3.6
  );

  const weightLineTag = formulaTag(
    [["x", X], "+", ["y", Y], "=", "3"],
    q(1.12, 3.36),
    TEAL,
    2.5,
    18
  );

  const orderBoundary = line(
    q(0, 2.5),
    q(5, 0),
    BLUE,
    4.4
  );

  const orderLineTag = formulaTag(
    [["x", X], "+", ["2y", Y], "=", "5"],
    q(3.7, 1.45),
    BLUE,
    2.7,
    18
  );

  const orderTagLeader = line(
    q(3.7, 0.65),
    q(3.7, 1.2),
    BLUE,
    1.5
  );

  const allowedSegment = line(
    q(1, 2),
    q(5, 0),
    "#93C9FF",
    7.2
  );

  const allowedEndpoints = group(
    dot(q(1, 2), 0.15, BLUE, 0.2),
    dot(q(1, 2), 0.075, INK),
    dot(q(5, 0), 0.15, BLUE, 0.2),
    dot(q(5, 0), 0.075, INK)
  );

  // 34 — Graph axes.

  await until(S(34));
  await clear();
  await add(grid, axes, xLabel, yLabel);

  await graphNote(
    "Two decisions",
    [["x", X], "and", ["y", Y]],
    "Each point is a possible mix",
    MUTED
  );

  // 35 — Minimum-weight region.

  await until(S(35));
  await add(weightRegion, weightBoundary, weightLineTag);

  await graphNote(
    "Minimum weight",
    [["x", X], "+", ["y", Y], "≥", "3"],
    "At least three kilograms",
    TEAL
  );

  // 36 — Exact-strength line.

  await until(S(36));
  await add(orderBoundary, orderTagLeader, orderLineTag);

  await graphNote(
    "Exact strength",
    [["x", X], "+", ["2y", Y], "=", "5"],
    "Exactly five strength units",
    BLUE
  );

  // 37 — Only the segment inside the shaded side is allowed.

  await until(S(37));
  await add(allowedSegment, allowedEndpoints);

  await graphNote(
    "Both rules",
    [["Allowed mixes", TEAL]],
    "The line inside the shaded side",
    TEAL
  );

  // 38 — The cheapest feasible mix.

  await until(S(38));

  await graphNote(
    "Lowest cost",
    [["3x", X], "+", ["2y", Y]],
    "Both rules must be satisfied",
    GOLD
  );

  await pulse(allowedSegment);

  // ------------------------------------------------------------
  // WHY THE ORDINARY SIMPLEX START FAILS
  // ------------------------------------------------------------

  const originMark = group(
    dot(q(0, 0), 0.2, CORAL, 0.18),
    dot(q(0, 0), 0.085, CORAL),
    line(
      q(0.12, 0.12),
      q(0.65, 0.7),
      CORAL,
      1.5
    ),
    tag(
      "No flour",
      CORAL,
      q(1.1, 0.86),
      1.9,
      17
    )
  );

  // 39 — Why can we not start immediately?

  await until(S(39));

  await graphNote(
    "A starting problem",
    ["Where do we start?"],
    "We need a valid starting plan",
    ORANGE
  );

  // 40 — Recall the simplex method.

  await until(S(40));
  await pulse(graphCard);

  // 41 — The usual starting point is the empty plan.

  await until(S(41));
  await add(originMark);

  await graphNote(
    "Usual starting plan",
    [["x", X], "=", ["y", Y], "=", "0"],
    "The empty bowl",
    CORAL
  );

  // 42 — Simplex improves a valid plan step by step.

  await until(S(42));

  await graphNote(
    "Simplex method",
    ["Start", "→", "Improve"],
    "One step at a time",
    VIOLET
  );

  await pulse(allowedSegment);

  // ------------------------------------------------------------
  // LARGE EQUATION STAGE
  // ------------------------------------------------------------

  const eqW = P ? 6.7 : 10.45;
  const eqH = P ? 8.0 : 4.7;
  const eqCY = P ? 0.25 : 0.05;
  const eqCenter = p(0, eqCY);

  let equationNow = null;

  async function equationStage(
    heading,
    tokens,
    detail = "",
    accent = TEAL,
    extra = null
  ) {
    const objects = [
      rect(eqW, eqH, eqCenter, accent),

      text(
        heading,
        P ? 27 : 25,
        MUTED,
        p(0, eqCY + eqH * 0.37),
        eqW - 0.65
      ),

      formula(
        tokens,
        P ? 44 : 49,
        p(
          0,
          eqCY + (extra ? eqH * 0.14 : eqH * 0.035)
        ),
        eqW - 0.8
      )
    ];

    if (extra) {
      objects.push(
        formula(
          extra,
          P ? 42 : 45,
          p(0, eqCY - eqH * 0.12),
          eqW - 0.8
        )
      );
    }

    if (detail) {
      objects.push(
        text(
          detail,
          P ? 24 : 23,
          accent,
          p(0, eqCY - eqH * 0.35),
          eqW - 0.7
        )
      );
    }

    const next = group(...objects);

    await replace([equationNow], [next]);
    equationNow = next;
  }

  // 43 — Every constraint needs to be an equation.

  await until(S(43));
  await clear();

  await equationStage(
    "Simplex needs equations",
    [["x", X], "+", ["y", Y], "≥", "3"],
    "Every row needs an equals sign",
    VIOLET,
    [["x", X], "+", ["2y", Y], ["=", GOLD], "5"]
  );

  // 44 — Begin with the minimum-weight rule.

  await until(S(44));

  await equationStage(
    "First order rule",
    [["x", X], "+", ["y", Y], "≥", "3"],
    "At least three kilograms",
    TEAL
  );

  // 45 — Define the surplus and calculate the example.

  await until(S(45));

  await equationStage(
    "Kilograms above the minimum",
    [
      ["s", VIOLET],
      "=",
      ["x", X],
      "+",
      ["y", Y],
      "−",
      "3"
    ],
    "Four kilograms gives one extra kilogram",
    VIOLET,
    [["s", VIOLET], "=", "4", "−", "3", "=", "1"]
  );

  // 46 — Name and explain the surplus.

  await until(S(46));

  await equationStage(
    "Surplus",
    [["s", VIOLET], "=", "extra kilograms"],
    "More than the required minimum",
    VIOLET,
    [["s", VIOLET], "≥", "0"]
  );

  // 47 — Subtract the surplus to obtain an equality.

  await until(S(47));

  await equationStage(
    "First equation",
    [
      ["x", X],
      "+",
      ["y", Y],
      "−",
      ["s", VIOLET],
      "=",
      "3"
    ],
    "Subtract the surplus",
    VIOLET
  );

  // 48 — Try the usual start: x = y = 0.

  await until(S(48));

  await equationStage(
    "Try the empty bowl",
    [
      ["x", X],
      "+",
      ["y", Y],
      "−",
      ["s", VIOLET],
      "=",
      "3"
    ],
    "No flour has been bought",
    MUTED,
    [["x", X], "=", ["y", Y], "=", "0"]
  );

  // 49 — The surplus would be negative.

  await until(S(49));

  await equationStage(
    "Substitute zero",
    ["0", "−", ["s", VIOLET], "=", "3"],
    "The surplus would be negative",
    CORAL,
    [["s", VIOLET], "=", ["−3", CORAL]]
  );

  // 50 — Negative extra kilograms make no sense.

  await until(S(50));

  await equationStage(
    "A negative surplus is not allowed",
    [["s", VIOLET], "=", ["−3", CORAL]],
    "Extra kilograms cannot be negative",
    CORAL,
    [["s", VIOLET], "≥", "0"]
  );

  // 51 — The empty bowl cannot be our feasible start.

  await until(S(51));

  await equationStage(
    "The starting problem",
    [["x", X], "=", ["y", Y], "=", "0"],
    "The empty plan breaks the first rule",
    CORAL,
    [["s", VIOLET], "=", ["−3", CORAL]]
  );

  // 52 — Add a temporary number.

  await until(S(52));

  await equationStage(
    "A temporary helper",
    [
      ["x", X],
      "+",
      ["y", Y],
      "−",
      ["s", VIOLET],
      "+",
      ["?", ORANGE],
      "=",
      "3"
    ],
    "Add a number to make a starting row",
    ORANGE
  );

  // 53 — Introduce the artificial variable.

  await until(S(53));

  await equationStage(
    "A number made by us",
    [["Artificial variable", ORANGE]],
    "Temporary — not real flour",
    ORANGE
  );

  // 54 — Add a to the first row.

  await until(S(54));

  await equationStage(
    "First starting equation",
    [
      ["x", X],
      "+",
      ["y", Y],
      "−",
      ["s", VIOLET],
      "+",
      ["a", ORANGE],
      "=",
      "3"
    ],
    "Add the artificial variable a",
    ORANGE
  );

  // 55 — With no flour and no surplus, a = 3.

  await until(S(55));

  await equationStage(
    "The first starting value",
    [
      ["x", X],
      "=",
      ["y", Y],
      "=",
      ["s", VIOLET],
      "=",
      "0"
    ],
    "The artificial variable makes the row work",
    ORANGE,
    [["a", ORANGE], "=", ["3", ORANGE]]
  );

  // 56 — Consider the second constraint.

  await until(S(56));

  await equationStage(
    "Second order rule",
    [["x", X], "+", ["2y", Y], "=", "5"],
    "Exactly five strength units",
    BLUE
  );

  // 57 — There is no surplus, and zero does not equal five.

  await until(S(57));

  await equationStage(
    "Try the empty bowl again",
    [["x", X], "+", ["2y", Y], "=", "5"],
    "This equality has no surplus",
    CORAL,
    [["0", CORAL], ["≠", CORAL], "5"]
  );

  // 58 — Introduce a second artificial variable, b.

  await until(S(58));

  await equationStage(
    "Another temporary helper",
    [["b", ORANGE]],
    "A second artificial variable",
    ORANGE
  );

  // 59 — Add b to the second row.

  await until(S(59));

  await equationStage(
    "Second starting equation",
    [
      ["x", X],
      "+",
      ["2y", Y],
      "+",
      ["b", ORANGE],
      "=",
      "5"
    ],
    "Add the artificial variable b",
    ORANGE
  );

  // 60 — With no flour, b = 5.

  await until(S(60));

  await equationStage(
    "The second starting value",
    [["x", X], "=", ["y", Y], "=", "0"],
    "The second row now has a starting value",
    ORANGE,
    [["b", ORANGE], "=", ["5", ORANGE]]
  );

  // ------------------------------------------------------------
  // RECAP: TWO ARTIFICIAL STARTING VALUES
  // ------------------------------------------------------------

  const finalW = P ? 6.7 : 10.45;

  const finalHeadingY = P ? 4.2 : 2.48;
  const row1Y = P ? 2.95 : 1.63;
  const row2Y = P ? 1.65 : 0.81;
  const zeroY = P ? 0.45 : -0.02;

  const finalHeading = text(
    "OUR STARTING EQUATIONS",
    P ? 26 : 24,
    MUTED,
    p(0, finalHeadingY),
    finalW - 0.4
  );

  const finalRow1 = formula(
    [
      ["x", X],
      "+",
      ["y", Y],
      "−",
      ["s", VIOLET],
      "+",
      ["a", ORANGE],
      "=",
      "3"
    ],
    P ? 39 : 42,
    p(0, row1Y),
    finalW - 0.5
  );

  const finalRow2 = formula(
    [
      ["x", X],
      "+",
      ["2y", Y],
      "+",
      ["b", ORANGE],
      "=",
      "5"
    ],
    P ? 39 : 42,
    p(0, row2Y),
    finalW - 0.5
  );

  const finalZeros = formula(
    [
      ["x", X],
      "=",
      ["y", Y],
      "=",
      ["s", VIOLET],
      "=",
      "0"
    ],
    P ? 30 : 28,
    p(0, zeroY),
    finalW - 0.6
  );

  const counterX = P ? 1.72 : 2.2;
  const counterY = P ? -2.04 : -1.27;
  const counterW = P ? 2.95 : 3.55;
  const counterH = P ? 2.55 : 1.65;

  function startingCounter(variable, value, pos) {
    const [px, py] = pos;

    const halo = rect(
      counterW + 0.13,
      counterH + 0.13,
      pos,
      ORANGE,
      ORANGE,
      0.08
    );

    const body = rect(
      counterW,
      counterH,
      pos,
      ORANGE,
      CARD,
      1
    );

    return group(
      halo,
      body,
      text(
        "Artificial",
        19,
        MUTED,
        p(px, py + counterH * 0.29),
        counterW - 0.35
      ),
      formula(
        [
          [variable, ORANGE],
          "=",
          [String(value), ORANGE]
        ],
        P ? 43 : 41,
        p(px, py - counterH * 0.07),
        counterW - 0.45
      )
    );
  }

  const counterA = startingCounter(
    "a",
    3,
    p(-counterX, counterY)
  );

  const counterB = startingCounter(
    "b",
    5,
    p(counterX, counterY)
  );

  const finalNoteY = P ? -4.2 : -2.58;

  const questionNote = text(
    "Is a real flour?",
    P ? 31 : 25,
    GOLD,
    p(0, finalNoteY),
    finalW - 0.6
  );

  const answerNote = text(
    "Temporary numbers — not flour",
    P ? 28 : 24,
    ORANGE,
    p(0, finalNoteY),
    finalW - 0.6
  );

  const nextNote = text(
    "Next: remove the artificial variables",
    P ? 28 : 24,
    GOLD,
    p(0, finalNoteY),
    finalW - 0.6
  );

  // 61 — Is a something the mill can actually buy?

  await until(S(61));
  await clear();

  await add(
    finalHeading,
    finalRow1,
    finalRow2,
    finalZeros,
    counterA,
    counterB,
    questionNote
  );

  await pulse(counterA);

  // 62 — No. It only fills the gap in the row.

  await until(S(62));
  await replace([questionNote], [answerNote]);

  // 63 — Recap both artificial starting values.

  await until(S(63));
  await pulse(counterA);
  await pulse(counterB);

  // 64 — Lead into the next step: remove the artificial units.

  await until(S(64));
  await replace([answerNote], [nextNote]);

  // Hold the recap until the final narration finishes.
  // Fade out every remaining object before the next step.

  await until(E(64));
  await clear();
}
