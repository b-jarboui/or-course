// STEP 02
// V13 — Give the Artificial Variables a Cost
// All 30 narration sentences are synchronized.
// M stays symbolic throughout.
// Uses the supplied engine API; browser rendering has not been tested.

export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan || "#42DDF5";
  const Y = C.pink || "#F78BC6";
  const ORANGE = "#FFAD66";
  const TEAL = "#36CDB2";
  const GOLD = "#FFD166";
  const INK = C.ink || "#F4F7FC";
  const MUTED = C.muted || "#91A2B8";
  const CARD = C.card || "#152237";
  const WOOD = "#AD8056";

  const live = new Set();
  const group = (...items) => new M.VGroup(...items);
  const stageW = P ? 6.85 : 11.5;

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

  function rect(
    w, h, pos, color,
    fill = CARD,
    opacity = 0.96,
    strokeWidth = 1.5
  ) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.16,
      color,
      strokeWidth
    });

    r.setFill(fill, opacity);
    r.moveTo(pos);
    return r;
  }

  function circle(radius, pos, color, opacity = 0.08) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1.8
    });

    c.setFill(color, opacity);
    c.moveTo(pos);
    return c;
  }

  function formula(tokens, size, pos, maxW = stageW - 0.7) {
    const glyphs = tokens.map(token => {
      const [s, color] = Array.isArray(token)
        ? token
        : [token, INK];

      return T(s, size, color, true);
    });

    const gap = size >= 34 ? 0.105 : 0.075;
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

  async function add(...objects) {
    if (!objects.length) return;

    objects.forEach(o => live.add(o));

    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.45 })
    ));
  }

  async function remove(...objects) {
    const visible = objects.filter(o => live.has(o));

    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.35 })
    ));

    visible.forEach(o => live.delete(o));
  }

  async function clear() {
    await remove(...Array.from(live));
  }

  async function pulse(object, color = GOLD, runTime = 0.85) {
    await play(new M.Indicate(object, {
      color,
      runTime
    }));
  }

  function note(label, color, y, w = stageW, h = 0.85) {
    return group(
      rect(w, h, [0, y, 0], color),

      text(label, P ? 24 : 27, color,
        [0, y, 0], w - 0.5)
    );
  }

  function arrowDown(x, top, bottom, color) {
    return group(
      line(
        [x, top, 0],
        [x, bottom, 0],
        color, 3
      ),

      line(
        [x, bottom, 0],
        [x - 0.13, bottom + 0.19, 0],
        color, 3
      ),

      line(
        [x, bottom, 0],
        [x + 0.13, bottom + 0.19, 0],
        color, 3
      )
    );
  }

  // ------------------------------------------------------------
  // A. The artificial counters at the mill.
  // ------------------------------------------------------------

  const benchY = P ? -3.15 : -1.75;
  const benchW = P ? 6.75 : 11.3;
  const bowlW = P ? 3.35 : 3.1;
  const bowlH = P ? 1.45 : 1.15;
  const bowlTop = benchY + bowlH;

  const bench = group(
    rect(
      benchW, 0.23,
      [0, benchY, 0],
      WOOD, WOOD, 0.65
    ),

    line(
      [-benchW / 2 + 0.45, benchY - 0.12, 0],
      [-benchW / 2 + 0.45, benchY - 0.95, 0],
      WOOD, 5
    ),

    line(
      [benchW / 2 - 0.45, benchY - 0.12, 0],
      [benchW / 2 - 0.45, benchY - 0.95, 0],
      WOOD, 5
    )
  );

  const bowlShape = new M.Polygon({
    vertices: [
      [-bowlW / 2, bowlTop, 0],
      [bowlW / 2, bowlTop, 0],
      [bowlW * 0.29, benchY + 0.17, 0],
      [-bowlW * 0.29, benchY + 0.17, 0]
    ],
    color: "#E8D2B6",
    strokeWidth: 2.5
  });

  bowlShape.setFill("#E8D2B6", 0.15);

  const emptyBowl = group(
    bowlShape,

    line(
      [-bowlW / 2, bowlTop, 0],
      [bowlW / 2, bowlTop, 0],
      "#F2DCC0", 4
    ),

    text(
      "Empty bowl", 21, MUTED,
      [0, bowlTop + 0.43, 0],
      bowlW + 0.3
    )
  );

  const counterW = P ? 2.85 : 3.35;
  const counterH = P ? 2.8 : 2.75;
  const counterX = P ? 1.72 : 3.92;
  const counterY = P ? 1.45 : -0.20;

  function counter(variable, value, pos) {
    const [cx, cy] = pos;

    const glow = rect(
      counterW + 0.12,
      counterH + 0.12,
      pos, ORANGE, ORANGE, 0.055, 1
    );

    const body = rect(
      counterW, counterH,
      pos, ORANGE, CARD, 1, 2
    );

    const units = [];
    const tokenW = P ? 0.30 : 0.37;
    const spacing = P ? 0.43 : 0.49;

    for (let i = 0; i < value; i++) {
      const px = cx + (i - (value - 1) / 2) * spacing;

      units.push(
        rect(
          tokenW, 0.40,
          [px, cy - 0.56, 0],
          ORANGE, ORANGE, 0.78, 1
        )
      );
    }

    return group(
      glow,
      body,

      text(
        "Artificial", 19, MUTED,
        [cx, cy + 0.96, 0],
        counterW - 0.35
      ),

      formula([
        [variable, ORANGE],
        "=",
        [String(value), ORANGE]
      ], P ? 43 : 48,
      [cx, cy + 0.25, 0],
      counterW - 0.45),

      ...units,

      text(
        "Temporary", 17, ORANGE,
        [cx, cy - 1.06, 0],
        counterW - 0.3
      )
    );
  }

  const counterA = counter(
    "a", 3,
    [-counterX, counterY, 0]
  );

  const counterB = counter(
    "b", 5,
    [counterX, counterY, 0]
  );

  const openingNoteY = P ? 4.05 : 2.0;

  // 0 — Look at the two orange counters beside the empty bowl.
  await until(S(0));
  await add(bench, emptyBowl, counterA, counterB);

  // 1 — The first shows three; the second shows five.
  await until(S(1));
  await pulse(counterA, ORANGE);

  await until(S(1) + 0.48 * (E(1) - S(1)));
  await pulse(counterB, ORANGE);

  // 2 — They are not flour.
  await until(S(2));

  const distinction = note(
    "Temporary, not flour",
    ORANGE,
    openingNoteY,
    P ? 6.55 : 7.6,
    P ? 0.95 : 0.85
  );

  await add(distinction);

  // 3 — They only help the simplex method start.
  await until(S(3));
  await pulse(distinction, ORANGE);

  // 4 — Both artificial variables must be zero at the end.
  await until(S(4));

  await remove(distinction);

  const zeroGoal = group(
    rect(
      P ? 6.55 : 8.4,
      P ? 1.65 : 1.25,
      [0, openingNoteY, 0],
      TEAL
    ),

    text(
      "Required at the end",
      18, MUTED,
      [0, openingNoteY + (P ? 0.44 : 0.32), 0]
    ),

    formula([
      ["a", ORANGE], "=", ["0", TEAL],
      "     ",
      ["b", ORANGE], "=", ["0", TEAL]
    ], P ? 39 : 43,
    [0, openingNoteY - (P ? 0.26 : 0.21), 0],
    P ? 5.9 : 7.7)
  );

  await add(zeroGoal);

  // The counters still show their starting values.
  // Zero is the goal, not a result already reached.

  // 5 — Give the artificial units a price.
  await until(S(5));

  await remove(zeroGoal);

  const priceNotice = note(
    "Give each artificial unit a cost",
    ORANGE,
    openingNoteY,
    P ? 6.55 : 9.2,
    P ? 1.0 : 0.85
  );

  await add(priceNotice);

  // 6 — Charge a very large cost for each artificial unit.
  await until(S(6));

  await remove(priceNotice);

  const largeCostNotice = note(
    "A very large cost per unit",
    ORANGE,
    openingNoteY,
    P ? 6.55 : 8.8,
    P ? 1.0 : 0.85
  );

  await add(largeCostNotice);

  // ------------------------------------------------------------
  // B. Introduce symbolic M and compare it with ordinary prices.
  // ------------------------------------------------------------

  // 7 — We call that cost M: the Big M method.
  await until(S(7));
  await clear();

  const methodHeadingY = P ? 4.15 : 2.05;
  const methodCenterY = P ? 0.95 : 0.25;
  const methodRadius = P ? 2.0 : 1.48;

  const methodTitle = text(
    "The Big M method",
    P ? 36 : 39,
    INK,
    [0, methodHeadingY, 0],
    stageW - 0.4
  );

  const mSymbol = group(
    circle(
      methodRadius,
      [0, methodCenterY, 0],
      ORANGE, 0.055
    ),

    text(
      "M", P ? 132 : 125,
      ORANGE,
      [0, methodCenterY, 0],
      methodRadius * 1.45
    )
  );

  const methodDetail = text(
    "A huge cost per artificial unit",
    P ? 24 : 26,
    ORANGE,
    [0, P ? -2.0 : -1.65, 0],
    stageW - 0.6
  );

  await add(methodTitle, mSymbol, methodDetail);

  // 8 — Think of M as a huge fine, much larger than flour prices.
  await until(S(8));

  await clear();

  const compareTitle = text(
    "A huge fine",
    P ? 37 : 39,
    INK,
    [0, P ? 4.4 : 2.1, 0]
  );

  const baselineY = P ? -2.65 : -1.75;
  const coinX = P ? -1.65 : -3.1;
  const fineX = P ? 1.6 : 3.1;
  const fineH = P ? 5.25 : 3.0;
  const fineW = P ? 1.65 : 2.25;

  const comparisonBase = line(
    [P ? -3.2 : -5.2, baselineY, 0],
    [P ? 3.2 : 5.2, baselineY, 0],
    MUTED, 2
  );

  // A schematic coin pile, not a numerical comparison.
  const coins = [];

  for (let i = 0; i < 4; i++) {
    coins.push(
      rect(
        P ? 1.10 : 1.25,
        0.19,
        [coinX, baselineY + 0.13 + i * 0.20, 0],
        GOLD, GOLD, 0.72, 1
      )
    );
  }

  const ordinaryPrices = group(
    ...coins,

    text(
      "Flour prices", 21, GOLD,
      [coinX, baselineY + 1.20, 0],
      P ? 2.8 : 3.5
    ),

    formula([
      ["3", X], "or", ["2", Y]
    ], P ? 38 : 44,
    [coinX, baselineY + 1.85, 0],
    P ? 2.8 : 3.5),

    text(
      "coins per kg", 17, MUTED,
      [coinX, baselineY - 0.4, 0],
      P ? 2.9 : 3.6
    )
  );

  const fineColumn = group(
    rect(
      fineW, fineH,
      [fineX, baselineY + fineH / 2, 0],
      ORANGE, ORANGE, 0.19, 2
    ),

    text(
      "M", P ? 79 : 82,
      ORANGE,
      [fineX, baselineY + fineH / 2, 0],
      fineW - 0.35
    ),

    text(
      "Artificial fine", 19, ORANGE,
      [fineX, baselineY + fineH + 0.48, 0],
      P ? 3.1 : 3.7
    ),

    text(
      "per artificial unit", 17, MUTED,
      [fineX, baselineY - 0.4, 0],
      P ? 3.2 : 3.9
    )
  );

  await add(
    compareTitle,
    comparisonBase,
    ordinaryPrices,
    fineColumn
  );

  // 9 — Do not choose a numerical value for M.
  await until(S(9));

  await pulse(fineColumn, ORANGE);

  // 10 — M takes priority over ordinary numbers.
  await until(S(10));

  await remove(compareTitle);

  const symbolicRule = note(
    "Keep M as a letter",
    ORANGE,
    P ? 4.4 : 2.1,
    P ? 6.55 : 8.2,
    P ? 1.0 : 0.8
  );

  await add(symbolicRule);

  // ------------------------------------------------------------
  // C. Two levels of the Big M method.
  // ------------------------------------------------------------

  // 11 — The method thinks in two levels.
  await until(S(11));
  await clear();

  const priorityTop = P ? 2.2 : 0.95;
  const priorityBottom = P ? -2.0 : -1.35;
  const priorityH = P ? 2.65 : 1.65;

  const priorityTitle = text(
    "Two levels of the Big M method",
    P ? 33 : 36,
    INK,
    [0, P ? 4.45 : 2.35, 0],
    stageW - 0.35
  );

  const firstFrame = rect(
    stageW, priorityH,
    [0, priorityTop, 0],
    ORANGE, CARD, 1, 2
  );

  const secondFrame = rect(
    stageW, priorityH,
    [0, priorityBottom, 0],
    TEAL, CARD, 1, 2
  );

  const firstNumber = circle(
    P ? 0.36 : 0.29,
    [-stageW / 2 + 0.60, priorityTop, 0],
    ORANGE, 0.15
  );

  const secondNumber = circle(
    P ? 0.36 : 0.29,
    [-stageW / 2 + 0.60, priorityBottom, 0],
    TEAL, 0.15
  );

  const firstLabel = text(
    "1", 26, ORANGE,
    [-stageW / 2 + 0.60, priorityTop, 0]
  );

  const secondLabel = text(
    "2", 26, TEAL,
    [-stageW / 2 + 0.60, priorityBottom, 0]
  );

  const firstPriorityFrame = group(
    firstFrame,
    firstNumber,
    firstLabel
  );

  const secondPriorityFrame = group(
    secondFrame,
    secondNumber,
    secondLabel
  );

  const firstBottom = priorityTop - priorityH / 2;
  const secondTop = priorityBottom + priorityH / 2;

  const priorityArrow = arrowDown(
    0,
    firstBottom - 0.10,
    secondTop + 0.10,
    MUTED
  );

  await add(
    priorityTitle,
    firstPriorityFrame,
    secondPriorityFrame,
    priorityArrow
  );

  // 12 — First minimize the total artificial amount.
  await until(S(12));

  const priorityContentX = P ? 0.35 : 0.15;

  const firstRule = group(
    text(
      "Remove artificial units",
      P ? 25 : 29,
      ORANGE,
      [priorityContentX, priorityTop + (P ? 0.65 : 0.43), 0],
      stageW - 1.65
    ),

    formula([
      "Minimize", ["a", ORANGE], "+", ["b", ORANGE]
    ], P ? 37 : 42,
    [priorityContentX, priorityTop + (P ? -0.05 : -0.05), 0],
    stageW - 1.65),

    text(
      "As small as possible",
      19, MUTED,
      [priorityContentX, priorityTop - (P ? 0.80 : 0.53), 0],
      stageW - 1.65
    )
  );

  await add(firstRule);

  // 13 — Among equal artificial amounts, minimize the real bill.
  await until(S(13));

  const secondRule = group(
    text(
      "Choose the lowest real bill",
      P ? 24 : 28,
      TEAL,
      [priorityContentX, priorityBottom + (P ? 0.65 : 0.43), 0],
      stageW - 1.65
    ),

    formula([
      "Minimize", ["3x", X], "+", ["2y", Y]
    ], P ? 37 : 42,
    [priorityContentX, priorityBottom + (P ? -0.05 : -0.05), 0],
    stageW - 1.65),

    text(
      "For the same artificial amount",
      18, MUTED,
      [priorityContentX, priorityBottom - (P ? 0.80 : 0.53), 0],
      stageW - 1.65
    )
  );

  await add(secondRule);

  // 14 — This is the key rule.
  await until(S(14));
  await pulse(priorityTitle, GOLD);

  // 15 — First remove artificial units; only then save flour coins.
  await until(S(15));
  await pulse(firstRule, ORANGE);

  await until(S(15) + 0.50 * (E(15) - S(15)));
  await pulse(secondRule, TEAL);

  // ------------------------------------------------------------
  // D. Build the complete cost expression term by term.
  // ------------------------------------------------------------

  const fullCost = [
    "C", "=",
    ["3x", X], "+",
    ["2y", Y], "+",
    ["Ma", ORANGE], "+",
    ["Mb", ORANGE]
  ];

  const equationTitleY = P ? 4.25 : 2.05;
  const equationY = P ? 0.0 : -0.05;
  const equationH = P ? 2.55 : 1.75;

  let equation = null;

  async function setEquation(tokens, size = P ? 46 : 58) {
    if (equation) await remove(equation);

    equation = formula(
      tokens,
      size,
      [0, equationY, 0],
      stageW - 0.65
    );

    await add(equation);
  }

  // 16 — Now write the full cost.
  await until(S(16));
  await clear();

  const costHeading = text(
    "Build the full cost",
    P ? 36 : 39,
    INK,
    [0, equationTitleY, 0]
  );

  const equationFrame = rect(
    stageW, equationH,
    [0, equationY, 0],
    GOLD, CARD, 1, 2
  );

  const costIntroduction = text(
    "C = total cost",
    P ? 29 : 30,
    MUTED,
    [0, P ? 3.3 : 1.25, 0]
  );

  await add(
    costHeading,
    equationFrame,
    costIntroduction
  );

  await setEquation(["C", "="], P ? 55 : 65);

  // 17 — Blue flour costs 3x; green flour costs 2y.
  await until(S(17));

  const flourTagY = P ? -2.5 : -1.70;
  const flourTagW = P ? 3.15 : 4.7;
  const flourTagX = P ? 1.7 : 2.65;

  function flourTag(name, variable, price, color, x) {
    const h = P ? 1.65 : 1.20;

    return group(
      rect(
        flourTagW, h,
        [x, flourTagY, 0],
        color, CARD, 1, 1.5
      ),

      text(
        name, 19, color,
        [x, flourTagY + (P ? 0.47 : 0.32), 0],
        flourTagW - 0.35
      ),

      formula([
        [variable, color], ":", [price, color], "coins/kg"
      ], P ? 26 : 30,
      [x, flourTagY - (P ? 0.22 : 0.18), 0],
      flourTagW - 0.4)
    );
  }

  const blueTag = flourTag(
    "Blue flour", "x", "3", X, -flourTagX
  );

  const greenTag = flourTag(
    "Green flour", "y", "2", Y, flourTagX
  );

  await add(blueTag);

  await setEquation([
    "C", "=", ["3x", X]
  ]);

  await until(S(17) + 0.48 * (E(17) - S(17)));

  await add(greenTag);

  await setEquation([
    "C", "=",
    ["3x", X], "+", ["2y", Y]
  ]);

  // 18 — Add M times a, and M times b.
  await until(S(18));

  await remove(blueTag, greenTag);

  const artificialTag = note(
    "M per artificial unit",
    ORANGE,
    flourTagY,
    P ? 6.55 : 8.1,
    P ? 1.25 : 1.0
  );

  await add(artificialTag);

  await setEquation([
    "C", "=",
    ["3x", X], "+",
    ["2y", Y], "+",
    ["Ma", ORANGE]
  ]);

  await until(S(18) + 0.48 * (E(18) - S(18)));
  await setEquation(fullCost);

  // 19 — Read the full cost.
  await until(S(19));

  await remove(artificialTag);

  const costMeaning = note(
    "Real flour cost + artificial cost",
    GOLD,
    flourTagY,
    P ? 6.55 : 9.5,
    P ? 1.15 : 0.95
  );

  await add(costMeaning);

  // ------------------------------------------------------------
  // E. Calculate the cost of the artificial starting plan.
  // ------------------------------------------------------------

  const stripY = P ? 4.0 : 2.05;
  const stripH = P ? 1.25 : 0.85;

  const costStrip = group(
    rect(
      stageW, stripH,
      [0, stripY, 0],
      GOLD
    ),

    formula(
      fullCost,
      P ? 35 : 38,
      [0, stripY, 0],
      stageW - 0.55
    )
  );

  const valuesY = P ? 2.25 : 0.9;
  const valuesH = P ? 1.05 : 0.7;
  const valuesGap = P ? 0.14 : 0.25;
  const valuesW = (stageW - 3 * valuesGap) / 4;

  function valueTile(variable, value, color, index) {
    const cx =
      -stageW / 2 + valuesW / 2 +
      index * (valuesW + valuesGap);

    return group(
      rect(
        valuesW, valuesH,
        [cx, valuesY, 0],
        color, CARD, 1, 1.2
      ),

      formula([
        [variable, color], "=", [value, color]
      ], P ? 30 : 34,
      [cx, valuesY, 0],
      valuesW - 0.18)
    );
  }

  const valuesX = valueTile("x", "0", X, 0);
  const valuesYTile = valueTile("y", "0", Y, 1);
  const valuesA = valueTile("a", "3", ORANGE, 2);
  const valuesB = valueTile("b", "5", ORANGE, 3);

  const calcY = P ? -1.1 : -1.0;
  const calcH = P ? 4.55 : 2.55;

  let calcCard = null;

  async function calculationCard(
    heading,
    tokens,
    detail,
    color = GOLD,
    size = P ? 47 : 52
  ) {
    if (calcCard) await remove(calcCard);

    calcCard = group(
      rect(
        stageW, calcH,
        [0, calcY, 0],
        color, CARD, 1, 1.8
      ),

      text(
        heading, P ? 25 : 24, MUTED,
        [0, calcY + (P ? 1.48 : 0.84), 0],
        stageW - 0.5
      ),

      formula(
        tokens, size,
        [0, calcY + (P ? 0.10 : 0.02), 0],
        stageW - 0.7
      ),

      text(
        detail, P ? 22 : 21, color,
        [0, calcY - (P ? 1.48 : 0.84), 0],
        stageW - 0.55
      )
    );

    await add(calcCard);
  }

  // 20 — At the start, x = 0, y = 0, a = 3, b = 5.
  await until(S(20));
  await clear();

  await add(
    costStrip,
    valuesX,
    valuesYTile,
    valuesA,
    valuesB
  );

  const startPlan = group(
    rect(
      stageW, calcH,
      [0, calcY, 0],
      GOLD
    ),

    text(
      "Starting plan",
      P ? 26 : 25,
      MUTED,
      [0, calcY + (P ? 1.48 : 0.84), 0]
    ),

    formula([
      [String("3"), ORANGE],
      "+",
      [String("5"), ORANGE]
    ], P ? 64 : 66,
    [0, calcY + 0.04, 0],
    stageW - 0.7),

    text(
      "Artificial units only — no flour yet",
      P ? 22 : 21,
      ORANGE,
      [0, calcY - (P ? 1.48 : 0.84), 0],
      stageW - 0.55
    )
  );

  calcCard = startPlan;
  await add(calcCard);

  // 21 — Zero times three is zero; zero times two is zero.
  await until(S(21));

  await calculationCard(
    "Real flour bill",
    [
      ["0 × 3", X], "=",
      ["0", TEAL]
    ],
    "Blue flour",
    X,
    P ? 50 : 56
  );

  await until(S(21) + 0.50 * (E(21) - S(21)));

  await calculationCard(
    "Real flour bill",
    [
      ["0 × 3", X], "+",
      ["0 × 2", Y], "=",
      ["0", TEAL]
    ],
    "Blue flour and green flour",
    TEAL,
    P ? 42 : 49
  );

  // 22 — The real bill is zero coins.
  await until(S(22));
  await pulse(calcCard, TEAL);

  // 23 — Three times M gives three M.
  await until(S(23));

  await calculationCard(
    "Fine for the first artificial variable",
    [
      ["3", ORANGE], "×",
      ["M", ORANGE], "=",
      ["3M", ORANGE]
    ],
    "Cost of a",
    ORANGE,
    P ? 52 : 60
  );

  // 24 — Five times M gives five M.
  await until(S(24));

  await calculationCard(
    "Fine for the second artificial variable",
    [
      ["5", ORANGE], "×",
      ["M", ORANGE], "=",
      ["5M", ORANGE]
    ],
    "Cost of b",
    ORANGE,
    P ? 52 : 60
  );

  // 25 — Three M plus five M equals eight M.
  await until(S(25));

  await calculationCard(
    "Total artificial fine",
    [
      ["3M", ORANGE], "+",
      ["5M", ORANGE], "=",
      ["8M", GOLD]
    ],
    "Combine both artificial costs",
    ORANGE,
    P ? 49 : 59
  );

  // ------------------------------------------------------------
  // F. Hold the starting cost and recap the key rule.
  // ------------------------------------------------------------

  // 26 — Our starting cost is eight M.
  await until(S(26));

  await remove(
    calcCard,
    valuesX,
    valuesYTile,
    valuesA,
    valuesB
  );

  calcCard = null;

  const finalY = P ? -0.15 : -0.45;
  const finalW = P ? 6.55 : 9.8;
  const finalH = P ? 5.75 : 3.45;

  const finalHalo = rect(
    finalW + 0.14,
    finalH + 0.14,
    [0, finalY, 0],
    ORANGE, ORANGE, 0.055, 1
  );

  const finalBody = rect(
    finalW,
    finalH,
    [0, finalY, 0],
    GOLD, CARD, 1, 2
  );

  const finalFrame = group(
    finalHalo,
    finalBody
  );

  const finalHeading = text(
    "STARTING COST",
    P ? 26 : 23,
    MUTED,
    [0, finalY + (P ? 2.07 : 1.22), 0]
  );

  const finalBreakdown = formula([
    ["0", TEAL], "+", ["8M", ORANGE]
  ], P ? 42 : 45,
  [0, finalY + (P ? 1.12 : 0.61), 0],
  finalW - 0.6);

  const startingCost = formula([
    "C", "=", ["8M", ORANGE]
  ], P ? 88 : 91,
  [0, finalY - (P ? 0.10 : 0.18), 0],
  finalW - 0.75);

  const finalDetail = text(
    "A huge artificial cost",
    P ? 25 : 25,
    ORANGE,
    [0, finalY - (P ? 1.82 : 1.12), 0],
    finalW - 0.6
  );

  await add(
    finalFrame,
    finalHeading,
    finalBreakdown,
    startingCost,
    finalDetail
  );

  // 27 — This artificial start is very bad; we must leave it.
  await until(S(27));
  await pulse(startingCost, ORANGE);

  // 28 — Every artificial unit costs M, with priority over flour prices.
  await until(S(28));

  await remove(finalBreakdown, finalDetail);

  // Keep only the full cost expression and the starting-cost result.
  await pulse(costStrip, ORANGE);

  // 29 — Next, rewrite the cost to see which flour lowers it.
  await until(S(29));
  await pulse(costStrip, GOLD);

  await until(E(29));
  await clear();
}
