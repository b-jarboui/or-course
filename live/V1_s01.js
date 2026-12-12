// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // The Bakery Problem
  // Faithful conversion of the supplied Manim scene.
  // Portrait composition is independently arranged, not cropped.
  // Browser rendering still needs verification against the installed engine.

  const BLUE = "#60a5fa";
  const ORANGE = "#fb923c";
  const GOLD = "#fbbf24";
  const WOOD = "#94603e";
  const DARK_WOOD = "#513626";
  const CREAM = "#ffe4ba";
  const GLASS = "#a9c5dc";
  const PANEL = "#151e32";
  const WHITE = "#ffffff";
  const BLACK = "#000000";

  const INK = C.ink || "#eef4ff";
  const MUTED = C.muted || "#94a3b8";
  const CYAN = C.cyan || "#22d3ee";
  const GREEN = C.green || "#4ade80";

  const p = (x, y) => [x, y, 0];
  const G = (...objects) => new M.VGroup(...objects);
  const live = new Set();

  // ------------------------------------------------------------
  // Timeline and scene ownership
  // ------------------------------------------------------------

  function duration(i, preferred) {
    const end = i < 25 ? Math.min(E(i), S(i + 1)) : E(i);
    return Math.min(preferred, Math.max(0.05, (end - S(i)) * 0.90));
  }

  function on(...objects) {
    return objects.map(o => {
      live.add(o);
      return new M.FadeIn(o);
    });
  }

  function off(...objects) {
    return objects.filter(o => live.has(o)).map(o => {
      live.delete(o);
      return new M.FadeOut(o);
    });
  }

  async function run(anims, seconds = 1.0, lagRatio = 0) {
    if (!anims.length) return;

    await play(
      new M.LaggedStart(anims, {
        lagRatio,
        runTime: seconds
      })
    );
  }

  // Teacher beat: a calm pulse on items that are already on screen.
  async function calm(i, targets, color = GOLD, cap = 1.1) {
    await until(S(i));
    const list = targets.filter(o => o && live.has(o));
    if (!list.length) return;
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      list.map(o => new M.Indicate(o, { color, scaleFactor: 1.06 })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  // ------------------------------------------------------------
  // Drawing primitives
  // All component parts are positioned before entering the stage.
  // ------------------------------------------------------------

  function rr(w, h, r, fill, stroke, opacity = 1, sw = 2, x = 0, y = 0) {
    const o = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color: stroke,
      strokeWidth: sw
    });

    o.setFill(fill, opacity);
    o.moveTo(p(x, y));
    return o;
  }

  function ellipse(w, h, fill, opacity = 1, stroke = fill, sw = 0, x = 0, y = 0) {
    const o = new M.Ellipse({
      width: w,
      height: h,
      color: stroke,
      strokeWidth: sw
    });

    o.setFill(fill, opacity);
    o.moveTo(p(x, y));
    return o;
  }

  function circle(r, fill, opacity = 1, stroke = fill, sw = 0, x = 0, y = 0) {
    const o = new M.Circle({
      radius: r,
      color: stroke,
      strokeWidth: sw
    });

    o.setFill(fill, opacity);
    o.moveTo(p(x, y));
    return o;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: p(x1, y1),
      end: p(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function fit(o, maxWidth) {
    const width = o.getWidth();

    if (width > maxWidth) {
      o.scale(maxWidth / width);
    }

    return o;
  }

  function text(s, size, color, x, y, maxWidth = FW - 1.0, mono = false) {
    const o = T(s, size, color, mono);
    fit(o, maxWidth);
    o.moveTo(p(x, y));
    return o;
  }

  function tag(s, color, size, x, y, maxWidth = FW - 1.0) {
    const o = pill(s, color, size);
    fit(o, maxWidth);
    o.moveTo(p(x, y));
    return o;
  }

  // ------------------------------------------------------------
  // ART DIRECTION
  // Warm wood, golden pastries and illuminated glass.
  // Blue/orange describe physical products, not variable colours.
  // ------------------------------------------------------------

  function ambientGlow() {
    return G(
      ...Array.from({ length: 9 }, (_, j) =>
        ellipse(
          (P ? 7.1 : 11.9) - j * (P ? 0.38 : 0.65),
          (P ? 8.0 : 4.25) - j * (P ? 0.40 : 0.23),
          "#b97940",
          0.018,
          "#b97940",
          0,
          0,
          -0.10
        )
      )
    );
  }

  function worktop(y) {
    const w = P ? FW - 0.65 : 12.45;

    return G(
      rr(w + 0.10, 0.52, 0.14, BLACK, BLACK, 0.19, 0, 0, y - 0.08),

      rr(w, 0.46, 0.12, WOOD, "#c69262", 1, 2, 0, y),

      ...[0.16, 0.08, 0.01].map(d =>
        line(
          -w / 2 + 0.28, y + d,
          w / 2 - 0.28, y + d,
          "#b4825e", 1
        )
      ),

      rr(
        w - 0.17, 0.22, 0.06,
        DARK_WOOD, DARK_WOOD, 1, 0,
        0, y - 0.11
      )
    );
  }

  // ------------------------------------------------------------
  // Coin graphics
  // ------------------------------------------------------------

  function coin(radius, x = 0, y = 0) {
    return G(
      circle(radius * 1.55, GOLD, 0.09, GOLD, 0, x, y),

      circle(radius, "#ad731d", 1, GOLD, 2.5, x, y),

      circle(radius * 0.76, GOLD, 1, "#ffe9a0", 1.2, x, y),

      line(
        x - radius * 0.20, y + radius * 0.35,
        x - radius * 0.20, y - radius * 0.05,
        "#fff2b8", 3
      )
    );
  }

  function coinTag(amount, x, y, maxWidth = 3.2) {
    const wording = amount === null
      ? "coins per tray"
      : `${amount} coins / tray`;

    const label = T(wording, amount === null ? 24 : 29, GOLD);
    const symbol = coin(0.18);
    const gap = 0.15;

    const rowWidth = symbol.getWidth() + gap + label.getWidth();
    const rowHeight = Math.max(symbol.getHeight(), label.getHeight());

    symbol.moveTo(p(-rowWidth / 2 + symbol.getWidth() / 2, 0));
    label.moveTo(p(rowWidth / 2 - label.getWidth() / 2, 0));

    const background = rr(
      rowWidth + 0.44,
      rowHeight + 0.27,
      0.17,
      "#30251b",
      GOLD,
      0.97,
      2
    );

    const result = G(background, symbol, label);

    fit(result, maxWidth);
    result.moveTo(p(x, y));

    return result;
  }

  // ------------------------------------------------------------
  // Pastries and product trays
  // ------------------------------------------------------------

  function pastry(rich, x, y, k = 1) {
    const crust = rich ? "#a85a32" : "#c88842";
    const top = rich ? "#dc9254" : "#f4c47b";
    const scoring = rich ? "#f5bc82" : "#fff0c4";

    return G(
      ellipse(
        0.58 * k, 0.39 * k,
        BLACK, 0.16, BLACK, 0,
        x, y - 0.06 * k
      ),

      ellipse(
        0.53 * k, 0.37 * k,
        crust, 1, top, 1.5,
        x, y
      ),

      ellipse(
        0.45 * k, 0.26 * k,
        top, 1, top, 0,
        x, y + 0.045 * k
      ),

      ...[-0.10, 0.03, 0.15].map(dx =>
        line(
          x + (dx - 0.045) * k, y - 0.035 * k,
          x + (dx + 0.045) * k, y + 0.09 * k,
          scoring, 2.2
        )
      )
    );
  }

  function tray(color, rich, x, y, k = 1) {
    return G(
      rr(
        3.20 * k, 1.20 * k, 0.24 * k,
        BLACK, BLACK, 0.19, 0,
        x, y - 0.12 * k
      ),

      ...[-1.59, 1.59].map(dx =>
        rr(
          0.19 * k, 0.43 * k, 0.08 * k,
          color, color, 0.85, 0,
          x + dx * k, y
        )
      ),

      rr(
        3.12 * k, 1.15 * k, 0.22 * k,
        "#25354d", color, 1, 3,
        x, y
      ),

      rr(
        2.88 * k, 0.91 * k, 0.15 * k,
        color, color, 0.30, 1.5,
        x, y + 0.045 * k
      ),

      ...[-0.19, 0.20].flatMap(dy =>
        [-0.85, 0, 0.85].map(dx =>
          pastry(rich, x + dx * k, y + dy * k, k)
        )
      ),

      line(
        x - 1.23 * k, y + 0.48 * k,
        x + 1.23 * k, y + 0.48 * k,
        "#d0deed", 1.7
      )
    );
  }

  function product(color, name, rich, x, y, k = 1) {
    const graphic = tray(color, rich, x, y, k);

    const label = text(
      name,
      P ? 26 : 29,
      color,
      x,
      y - 0.86 * k,
      3.45 * k
    );

    return { graphic, label };
  }

  // ------------------------------------------------------------
  // Ingredient containers
  // ------------------------------------------------------------

  function ingredientContainer(color, name, x, y) {
    const shell = G(
      rr(
        2.22, 1.48, 0.19,
        color, GLASS, 0.07, 2.2,
        x, y
      ),

      line(
        x - 0.92, y - 0.49,
        x - 0.92, y + 0.55,
        "#718ba5", 2.5
      ),

      line(
        x - 0.84, y - 0.60,
        x + 0.84, y - 0.60,
        color, 1.5
      ),

      rr(
        2.38, 0.19, 0.07,
        "#34445b", GLASS, 1, 1.5,
        x, y + 0.78
      )
    );

    const label = text(
      name,
      23,
      color,
      x,
      y + 1.14,
      P ? 3.15 : 3.65
    );

    return G(shell, label);
  }

  function ingredientPortions(color, count, x, y) {
    return Array.from({ length: count }, (_, j) => {
      const yy = y - 0.49 + j * 0.29;

      return G(
        rr(
          1.70, 0.245, 0.065,
          color, color, 0.73, 1,
          x, yy
        ),

        line(
          x - 0.73, yy + 0.065,
          x + 0.73, yy + 0.065,
          "#d9e8f5", 1.1
        )
      );
    });
  }

  // ------------------------------------------------------------
  // Shared mixer
  // Exactly five tray-equivalent capacity spaces.
  // ------------------------------------------------------------

  function mixer(x, y) {
    const shell = G(
      ...[-1.05, 1.05].map(dx =>
        rr(
          0.45, 0.16, 0.055,
          "#43536a", "#71849d", 1, 1,
          x + dx, y - 0.48
        )
      ),

      rr(
        3.45, 1.48, 0.26,
        PANEL, "#a7b8ce", 1, 2.5,
        x, y + 0.34
      ),

      rr(
        3.02, 0.78, 0.13,
        "#0c1220", "#52637b", 1, 1.7,
        x, y + 0.20
      ),

      rr(
        1.40, 0.43, 0.14,
        "#697c96", GLASS, 1, 1.8,
        x, y + 1.00
      ),

      circle(
        0.12, GOLD, 0.70, "#ffe9a0", 1.5,
        x, y + 1.00
      ),

      text(
        "Shared mixer",
        24, INK,
        x, y + 1.68,
        3.15
      )
    );

    const slots = Array.from({ length: 5 }, (_, j) => {
      const xx = x + (j - 2) * 0.55;

      return G(
        rr(
          0.53, 0.64, 0.11,
          GOLD, GOLD, 0.065, 0,
          xx, y + 0.20
        ),

        rr(
          0.43, 0.51, 0.08,
          GOLD, GOLD, 0.21, 1.8,
          xx, y + 0.20
        ),

        circle(
          0.041, GOLD, 1, GOLD, 0,
          xx, y + 0.20
        )
      );
    });

    const capacity = tag(
      "5 trays / day",
      GOLD, 24,
      x, y - 0.93,
      3.1
    );

    return { shell, slots, capacity };
  }

  // ------------------------------------------------------------
  // Adjustable production controls
  // No production amounts are assumed in this step.
  // ------------------------------------------------------------

  function adjustmentControl(color, x, y) {
    return G(
      rr(
        0.63, 1.30, 0.21,
        PANEL, color, 1, 1.8,
        x, y
      ),

      text("▲", 24, color, x, y + 0.30, 0.35),

      line(
        x - 0.19, y,
        x + 0.19, y,
        color, 1.2
      ),

      text("▼", 24, color, x, y - 0.30, 0.35)
    );
  }

  // ------------------------------------------------------------
  // Layout: initial bakery
  // ------------------------------------------------------------

  const initialX = P ? 1.93 : 3.12;
  const initialY = P ? -0.85 : -0.95;
  const initialK = P ? 0.91 : 1.0;

  const resourceX = P ? 1.93 : 4.12;
  const resourceY = P ? 2.65 : 0.94;
  const resourceTrayY = P ? -3.20 : -1.61;
  const resourceCoinY = P ? -2.28 : -0.80;
  const resourceK = P ? 0.73 : 0.72;

  const ambient = ambientGlow();
  const counter = worktop(P ? -2.40 : -2.65);

  const standard = product(
    BLUE, "Standard trays", false,
    -initialX, initialY, initialK
  );

  const rich = product(
    ORANGE, "Rich trays", true,
    initialX, initialY, initialK
  );

  // ------------------------------------------------------------
  // 0 — Establish the bakery.
  // ------------------------------------------------------------

  await until(S(0));

  await run(
    on(ambient, counter, standard.graphic, rich.graphic),
    duration(0, 2.0),
    0.12
  );

  // ------------------------------------------------------------
  // 1 — Identify the two products.
  // ------------------------------------------------------------

  await until(S(3));

  await run(
    on(standard.label, rich.label),
    duration(3, 1.2),
    0.24
  );

  // ------------------------------------------------------------
  // 2 — Introduce the gold coin tags.
  // ------------------------------------------------------------

  const coinY = P ? 0.85 : 0.83;

  let blueTag = coinTag(
    null, -initialX, coinY,
    P ? 3.25 : 3.65
  );

  let orangeTag = coinTag(
    null, initialX, coinY,
    P ? 3.25 : 3.65
  );

  await until(S(4));

  await run(
    on(blueTag, orangeTag),
    duration(4, 1.5),
    0.20
  );

  await calm(5, [blueTag, orangeTag]);

  // ------------------------------------------------------------
  // 3 — Exact margins: three and two coins per tray.
  // ------------------------------------------------------------

  const blueValue = coinTag(
    3, -initialX, coinY,
    P ? 3.25 : 3.65
  );

  const orangeValue = coinTag(
    2, initialX, coinY,
    P ? 3.25 : 3.65
  );

  await until(S(6));

  {
    const d = duration(6, 1.8);

    await run(off(blueTag, orangeTag), d * 0.30);

    blueTag = blueValue;
    orangeTag = orangeValue;

    await run(on(blueTag, orangeTag), d * 0.70, 0.18);
  }

  await calm(7, [blueTag], GOLD);

  // ------------------------------------------------------------
  // 4 — Name the goal.
  // ------------------------------------------------------------

  const margin = tag(
    "GOAL: MAXIMIZE MARGIN",
    GOLD,
    P ? 25 : 24,
    0,
    P ? 2.65 : 1.88,
    P ? 6.9 : 8.5
  );

  await until(S(8));

  await run(on(margin), duration(8, 1.0));

  await calm(9, [margin]);
  await calm(10, [standard.graphic, rich.graphic], INK);

  // ------------------------------------------------------------
  // 5 — Reveal the ingredient containers.
  //
  // Landscape: products move down and outward.
  // Portrait: products move below the central mixer area.
  // ------------------------------------------------------------

  const blueContainer = ingredientContainer(
    BLUE,
    "Standard ingredients",
    -resourceX,
    resourceY
  );

  const orangeContainer = ingredientContainer(
    ORANGE,
    "Rich ingredients",
    resourceX,
    resourceY
  );

  const standardSmall = product(
    BLUE, "Standard trays", false,
    -resourceX, resourceTrayY, resourceK
  );

  const richSmall = product(
    ORANGE, "Rich trays", true,
    resourceX, resourceTrayY, resourceK
  );

  const blueTagSmall = coinTag(
    3, -resourceX, resourceCoinY, 2.60
  );

  const orangeTagSmall = coinTag(
    2, resourceX, resourceCoinY, 2.60
  );

  await until(S(11));

  {
    const d = duration(11, 2.3);

    const movement = [
      ...off(margin),

      new M.Transform(standard.graphic, standardSmall.graphic),
      new M.Transform(standard.label, standardSmall.label),

      new M.Transform(rich.graphic, richSmall.graphic),
      new M.Transform(rich.label, richSmall.label),

      new M.Transform(blueTag, blueTagSmall),
      new M.Transform(orangeTag, orangeTagSmall)
    ];

    if (P) {
      movement.push(
        new M.Transform(counter, worktop(-4.30))
      );
    }

    await run(movement, d * 0.52);

    await run(
      on(blueContainer, orangeContainer),
      d * 0.48,
      0.16
    );
  }

  // ------------------------------------------------------------
  // 6 — Standard ingredients: exactly four portions.
  // ------------------------------------------------------------

  const blueStock = ingredientPortions(
    BLUE, 4, -resourceX, resourceY
  );

  const blueCapacity = tag(
    "4 standard trays",
    BLUE, 23,
    -resourceX,
    resourceY - 1.08,
    P ? 3.20 : 3.30
  );

  await until(S(12));

  await run(
    on(...blueStock, blueCapacity),
    duration(12, 1.8),
    0.14
  );

  // ------------------------------------------------------------
  // 7 — Rich ingredients: exactly three portions.
  // ------------------------------------------------------------

  const orangeStock = ingredientPortions(
    ORANGE, 3, resourceX, resourceY
  );

  const orangeCapacity = tag(
    "3 rich trays",
    ORANGE, 23,
    resourceX,
    resourceY - 1.08,
    P ? 3.20 : 3.30
  );

  await until(S(13));

  await run(
    on(...orangeStock, orangeCapacity),
    duration(13, 1.6),
    0.14
  );

  // ------------------------------------------------------------
  // 8 — Shared mixer: exactly five illuminated spaces.
  // ------------------------------------------------------------

  const sharedMixer = mixer(0, P ? -0.60 : 0);

  await until(S(14));

  {
    const d = duration(14, 2.4);

    await run(
      on(sharedMixer.shell),
      d * 0.44
    );

    await run(
      on(...sharedMixer.slots, sharedMixer.capacity),
      d * 0.56,
      0.12
    );
  }

  await calm(15, [...sharedMixer.slots], GOLD);
  await calm(16, [blueContainer, orangeContainer, sharedMixer.shell], INK);

  // ------------------------------------------------------------
  // 9 — The production decision.
  //
  // Remove the resource display completely before introducing
  // the central question. Preserve only the ambient lighting.
  // ------------------------------------------------------------

  const oldScene = [
    standard.graphic,
    standard.label,
    rich.graphic,
    rich.label,
    blueTag,
    orangeTag,
    blueContainer,
    orangeContainer,
    ...blueStock,
    ...orangeStock,
    blueCapacity,
    orangeCapacity,
    sharedMixer.shell,
    ...sharedMixer.slots,
    sharedMixer.capacity,
    counter
  ];

  const decisionBlueX = P ? -0.35 : -3.45;
  const decisionBlueY = P ? 1.45 : -0.46;

  const decisionOrangeX = P ? -0.35 : 3.45;
  const decisionOrangeY = P ? -2.10 : -0.46;

  const decisionBlue = product(
    BLUE, "Standard trays", false,
    decisionBlueX, decisionBlueY,
    P ? 1.0 : 0.91
  );

  const decisionOrange = product(
    ORANGE, "Rich trays", true,
    decisionOrangeX, decisionOrangeY,
    P ? 1.0 : 0.91
  );

  const controlBlue = adjustmentControl(
    BLUE,
    P ? 2.12 : -5.49,
    P ? decisionBlueY : -0.30
  );

  const controlOrange = adjustmentControl(
    ORANGE,
    P ? 2.12 : 5.49,
    P ? decisionOrangeY : -0.30
  );

  const questionY = P ? -0.36 : -0.20;

  const questionGlow = G(
    circle(1.03, GOLD, 0.025, GOLD, 0, 0, questionY),
    circle(0.85, GOLD, 0.045, GOLD, 0, 0, questionY),
    circle(0.66, GOLD, 0.075, GOLD, 0, 0, questionY)
  );

  const question = text(
    "?",
    P ? 110 : 120,
    GOLD,
    0,
    questionY,
    1.45
  );

  const decisionLabel = text(
    "What should we make?",
    P ? 32 : 34,
    INK,
    0,
    P ? 3.55 : 1.73,
    P ? 7.0 : 10.5
  );

  const mixture = text(
    "Or a mixture of both?",
    25,
    MUTED,
    0,
    P ? -4.12 : -1.96,
    P ? 6.8 : 9.0
  );

  const decisionCounter = worktop(P ? -3.52 : -2.65);

  await until(S(17));

  {
    const d = duration(17, 2.5);

    await run(off(...oldScene), d * 0.34);

    await run(
      on(
        decisionCounter,
        decisionBlue.graphic,
        decisionBlue.label,
        decisionOrange.graphic,
        decisionOrange.label,
        controlBlue,
        controlOrange,
        questionGlow,
        question,
        decisionLabel,
        mixture
      ),
      d * 0.66,
      0.07
    );
  }

  await calm(18, [decisionBlue.graphic], BLUE);
  await calm(19, [question], GOLD);

  // ------------------------------------------------------------
  // 10 — Introduce operations research.
  // ------------------------------------------------------------

  const orLabel = tag(
    "OPERATIONS RESEARCH",
    GREEN, 26,
    0,
    P ? 3.95 : 1.84,
    P ? 6.9 : 8.5
  );

  const resourceLabel = text(
    "Better decisions with limited resources",
    P ? 24 : 25,
    INK,
    0,
    P ? 3.18 : 1.12,
    P ? 6.9 : 10.8
  );

  await until(S(21));

  {
    const d = duration(21, 1.6);

    await run(
      off(decisionLabel, mixture),
      d * 0.30
    );

    await run(
      on(orLabel, resourceLabel),
      d * 0.70,
      0.10
    );
  }

  // ------------------------------------------------------------
  // 11 — Introduce linear programming.
  // ------------------------------------------------------------

  const lpLabel = tag(
    "LINEAR PROGRAMMING",
    CYAN, 28,
    0,
    P ? 3.95 : 1.84,
    P ? 6.9 : 8.5
  );

  const modelLabel = text(
    "Build a mathematical model",
    28,
    INK,
    0,
    P ? 3.18 : 1.12,
    P ? 6.9 : 10.8
  );

  await until(S(22));

  {
    const span = Math.max(0.05, E(22) - S(22));
    const d = Math.min(1.8, span * 0.65);

    await run(
      off(orLabel, resourceLabel),
      d * 0.35
    );

    await run(
      [
        ...on(lpLabel, modelLabel),
        new M.Indicate(question, {
          color: GOLD,
          scaleFactor: 1.10
        })
      ],
      d * 0.65
    );
  }

  // Teacher beats: what a model is, recap, lead to Step 02.
  await calm(23, [modelLabel], CYAN);
  await calm(24, [decisionBlue.graphic, decisionOrange.graphic], GOLD);
  await calm(25, [controlBlue, controlOrange], INK);

  // ------------------------------------------------------------
  // END — Clean stage for Step 02.
  // ------------------------------------------------------------

  const fadeTime = Math.min(
    0.75,
    Math.max(0.05, (E(25) - S(25)) * 0.22)
  );

  await until(Math.max(S(25), E(25) - fadeTime));

  await run(
    off(...Array.from(live)),
    fadeTime
  );

  await until(E(25));
}
