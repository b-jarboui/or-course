// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Build the Objective Function
  // Native manim-web graphics; no external images or LaTeX.

  const GOLD = C.amber;
  const ORANGE = "#f6a04d";
  const PANEL = "#10182d";
  const DARK = "#0f1630";
  const WHITE = "#f8fafc";

  const pt = (x, y) => [x, y, 0];
  const G = (...items) => new M.VGroup(...items);
  const timing = t => ({ duration: t, runTime: t });

  const LEFT = P ? [0, 2.15] : [-3.25, 0.12];
  const RIGHT = P ? [0, -1.25] : [3.25, 0.12];
  const PANEL_W = P ? 6.35 : 6.02;
  const PANEL_H = P ? 3.18 : 3.32;

  const TOTAL_Y = P ? -3.83 : -2.28;
  const MAX_W = FW - (P ? 0.9 : 1.8);

  // ------------------------------------------------------------
  // GRAPHICS HELPERS
  // ------------------------------------------------------------

  function rr(w, h, r, stroke, fill, opacity, x, y, sw = 2) {
    const m = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color: stroke,
      strokeWidth: sw
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function circle(r, stroke, fill, opacity, x, y, sw = 1.5) {
    const m = new M.Circle({
      radius: r,
      color: stroke,
      strokeWidth: sw
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function fit(m, maxW, maxH = Infinity) {
    const w = m.getWidth();
    const h = m.getHeight();

    const k = Math.min(
      1,
      maxW / Math.max(w, 0.001),
      maxH / Math.max(h, 0.001)
    );

    if (k < 1) m.scale(k);
    return m;
  }

  function text(s, size, color, x, y, maxW = MAX_W, maxH = 0.6) {
    const m = T(s, size, color, true);
    fit(m, maxW, maxH);
    m.moveTo(pt(x, y));
    return m;
  }

  function tag(s, color, x, y, size = 23) {
    const m = pill(s, color, size);
    fit(m, MAX_W, 0.58);
    m.moveTo(pt(x, y));
    return m;
  }

  const fadeIn = (m, t = 0.65, dy = 0.10) =>
    new M.FadeIn(m, {
      ...timing(t),
      shift: pt(0, -dy)
    });

  const fadeOut = (m, t = 0.50) =>
    new M.FadeOut(m, timing(t));

  const stagger = (items, t = 1.2, lag = 0.15, dy = 0.12) =>
    new M.LaggedStart(
      items.map(m => fadeIn(m, 0.55, dy)),
      {
        lagRatio: lag,
        ...timing(t)
      }
    );

  async function remove(...items) {
    if (items.length) {
      await play(...items.map(m => fadeOut(m)));
    }
  }

  // Teacher beat: a calm pulse on items that are already on screen.
  async function calm(i, targets, color = GOLD, cap = 1.1) {
    await until(S(i));
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      targets.map(o => new M.Indicate(o, { color, scaleFactor: 1.06 })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  // YOUR TURN card: the task written big + a countdown ring of dots
  // that empties over the silent pause sentence.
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
    await until(S(i));
    const t = Math.max(0.5, E(i) - S(i) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
  }

  // ------------------------------------------------------------
  // COLOUR-CODED EQUATIONS
  // Each token is positioned individually.
  // ------------------------------------------------------------

  function rowParts(parts, size, maxW, maxH, x, y, gap = 0.12) {
    const items = parts.map(([s, color]) => T(s, size, color, true));

    const rawW =
      items.reduce((a, m) => a + m.getWidth(), 0) +
      gap * (items.length - 1);

    const rawH = Math.max(...items.map(m => m.getHeight()));

    const scale = Math.min(
      1,
      maxW / Math.max(rawW, 0.001),
      maxH / Math.max(rawH, 0.001)
    );

    items.forEach(m => {
      if (scale < 1) m.scale(scale);
    });

    gap *= scale;

    const width =
      items.reduce((a, m) => a + m.getWidth(), 0) +
      gap * (items.length - 1);

    let cursor = x - width / 2;

    items.forEach(m => {
      const w = m.getWidth();
      m.moveTo(pt(cursor + w / 2, y));
      cursor += w + gap;
    });

    return {
      items,
      width,
      height: Math.max(...items.map(m => m.getHeight()))
    };
  }

  function tokenRow(
    parts, size, x, y,
    maxW = PANEL_W - 0.60,
    maxH = 0.50
  ) {
    const r = rowParts(parts, size, maxW, maxH, x, y);
    return G(...r.items);
  }

  function formula(
    parts,
    {
      x = 0,
      y = TOTAL_Y,
      caption = "",
      color = GOLD,
      size = 44,
      large = false
    } = {}
  ) {
    const h = large ? 1.74 : 1.08;
    const eqY = caption
      ? y + (large ? 0.23 : 0.18)
      : y;

    const r = rowParts(
      parts,
      size,
      MAX_W - 0.95,
      large ? 0.83 : 0.44,
      x,
      eqY,
      large ? 0.17 : 0.11
    );

    const unit = caption
      ? text(
          caption,
          large ? 27 : 21,
          C.muted,
          x,
          y - (large ? 0.53 : 0.29),
          MAX_W - 1.1,
          large ? 0.30 : 0.23
        )
      : null;

    const w = Math.min(
      MAX_W - 0.14,
      Math.max(
        large ? 5.15 : 4.30,
        r.width + 0.80,
        unit ? unit.getWidth() + 0.80 : 0
      )
    );

    const glow = rr(
      w + 0.13, h + 0.13, 0.23,
      color, color, 0.075, x, y, 0
    );

    const frame = rr(
      w, h, 0.18,
      color, DARK, 0.98, x, y, 2
    );

    return G(
      glow,
      frame,
      ...r.items,
      ...(unit ? [unit] : [])
    );
  }

  // ------------------------------------------------------------
  // PRODUCT ILLUSTRATIONS
  // ------------------------------------------------------------

  function tray(x, y, color, foodColor, scale = 1) {
    const a = scale;

    const shadow = rr(
      1.30 * a, 0.67 * a, 0.15 * a,
      color, color, 0.09,
      x, y - 0.065 * a, 0
    );

    const shell = rr(
      1.20 * a, 0.58 * a, 0.12 * a,
      color, "#17233b", 1,
      x, y, 2.5
    );

    const inset = rr(
      1.02 * a, 0.40 * a, 0.09 * a,
      foodColor, foodColor, 0.28,
      x, y, 1
    );

    const portions = [-0.285, 0, 0.285].map(dx =>
      rr(
        0.23 * a, 0.25 * a, 0.065 * a,
        foodColor, foodColor, 0.82,
        x + dx * a, y, 0.8
      )
    );

    const shine = line(
      x - 0.40 * a, y + 0.235 * a,
      x + 0.40 * a, y + 0.235 * a,
      WHITE, 1.25
    );

    return G(shadow, shell, inset, ...portions, shine);
  }

  function polygon(vertices, color, fill, opacity, sw = 2) {
    const m = new M.Polygon({
      vertices,
      color,
      strokeWidth: sw
    });
    m.setFill(fill, opacity);
    return m;
  }

  function ellipse(w, h, color, fill, opacity, x, y, sw = 2) {
    const m = new M.Ellipse({
      width: w,
      height: h,
      color,
      strokeWidth: sw
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function glass(x, y, color, juiceColor) {
    const liquid = polygon([
      pt(x - 0.23, y - 0.23),
      pt(x + 0.23, y - 0.23),
      pt(x + 0.29, y + 0.15),
      pt(x - 0.29, y + 0.15)
    ], juiceColor, juiceColor, 0.78, 0);

    const surface = ellipse(
      0.58, 0.09,
      juiceColor, juiceColor, 0.90,
      x, y + 0.15, 1.4
    );

    const body = polygon([
      pt(x - 0.35, y + 0.38),
      pt(x + 0.35, y + 0.38),
      pt(x + 0.25, y - 0.32),
      pt(x - 0.25, y - 0.32)
    ], color, color, 0.08, 2.4);

    const rim = ellipse(
      0.70, 0.12,
      color, DARK, 0.28,
      x, y + 0.38, 2
    );

    const reflection = line(
      x - 0.23, y + 0.25,
      x - 0.16, y - 0.18,
      WHITE, 2
    );

    return G(liquid, surface, body, rim, reflection);
  }

  function coin(x, y, r = 0.20) {
    const halo = circle(
      r * 1.30, GOLD, GOLD, 0.09,
      x, y, 0
    );

    const face = circle(
      r, "#fde68a", "#c58b20", 1,
      x, y, 2
    );

    const inner = circle(
      r * 0.73, GOLD, GOLD, 0.30,
      x, y, 1.25
    );

    const d = r * 0.35;

    // Polygon replaces Python's Diamond primitive.
    const stamp = polygon([
      pt(x, y + d),
      pt(x + d * 0.72, y),
      pt(x, y - d),
      pt(x - d * 0.72, y)
    ], "#fef3c7", "#fef3c7", 0.90, 0.8);

    const shine = new M.Arc({
      radius: r * 0.84,
      startAngle: Math.PI * 0.55,
      angle: Math.PI * 0.55,
      color: "#fff4c2",
      strokeWidth: 1.8
    });

    shine.moveTo(pt(x - r * 0.30, y + r * 0.46));

    return G(halo, face, inner, stamp, shine);
  }

  function coinCluster(x, y, count, r, spacing) {
    return Array.from({ length: count }, (_, j) =>
      coin(
        x + (j - (count - 1) / 2) * spacing,
        y,
        r
      )
    );
  }

  function release(clusters, time = 1.4) {
    return new M.LaggedStart(
      clusters.map(cluster =>
        new M.LaggedStart(
          cluster.map(c => fadeIn(c, 0.55, -0.40)),
          {
            lagRatio: 0.15,
            ...timing(0.85)
          }
        )
      ),
      {
        lagRatio: 0.14,
        ...timing(time)
      }
    );
  }

  function panel(center, heading, color) {
    const [x, y] = center;

    const background = rr(
      PANEL_W, PANEL_H, 0.24,
      color, PANEL, 0.94,
      x, y, 1.5
    );

    const accent = line(
      x - 0.48, y + PANEL_H / 2 - 0.10,
      x + 0.48, y + PANEL_H / 2 - 0.10,
      color, 3.5
    );

    const headingMob = text(
      heading, 30, color,
      x, y + 1.17,
      PANEL_W - 0.65, 0.38
    );

    return G(background, accent, headingMob);
  }

  // ------------------------------------------------------------
  // 0. RETURN TO THE BAKERY
  // Two standard trays and two rich trays.
  // ------------------------------------------------------------

  const standardPanel = panel(LEFT, "Standard trays", C.cyan);
  const richPanel = panel(RIGHT, "Rich trays", C.pink);

  const standardPositions = [
    LEFT[0] - 1.35,
    LEFT[0] + 1.35
  ];

  const richPositions = [
    RIGHT[0] - 1.35,
    RIGHT[0] + 1.35
  ];

  const standardTrays = standardPositions.map(x =>
    tray(x, LEFT[1] + 0.39, C.cyan, C.cyan)
  );

  const richTrays = richPositions.map(x =>
    tray(x, RIGHT[1] + 0.39, C.pink, ORANGE)
  );

  await until(S(0));
  await play(
    fadeIn(standardPanel, 0.85),
    fadeIn(richPanel, 0.85),
    stagger([...standardTrays, ...richTrays], 1.45, 0.16)
  );

  // ------------------------------------------------------------
  // 1. STANDARD TRAYS: 2 × 3 = 6 COINS
  // ------------------------------------------------------------

  const standardCoins = standardPositions.map(x =>
    coinCluster(x, LEFT[1] - 0.38, 3, 0.205, 0.49)
  );

  const standardCalc = tokenRow([
    ["2", C.cyan],
    ["×", C.ink],
    ["3", GOLD],
    ["=", C.ink],
    ["6", GOLD]
  ], 40, LEFT[0], LEFT[1] - 1.15);

  await until(S(2));
  await play(
    ...standardTrays.map(m =>
      new M.Indicate(m, {
        color: C.cyan,
        scaleFactor: 1.055,
        ...timing(0.60)
      })
    )
  );

  await play(release(standardCoins, 1.35));
  await play(fadeIn(standardCalc, 0.55));

  // ------------------------------------------------------------
  // 2. RICH TRAYS: 2 × 2 = 4 COINS
  // ------------------------------------------------------------

  const richCoins = richPositions.map(x =>
    coinCluster(x, RIGHT[1] - 0.38, 2, 0.205, 0.49)
  );

  const richCalc = tokenRow([
    ["2", C.pink],
    ["×", C.ink],
    ["2", GOLD],
    ["=", C.ink],
    ["4", GOLD]
  ], 40, RIGHT[0], RIGHT[1] - 1.15);

  await until(S(3));
  await play(
    ...richTrays.map(m =>
      new M.Indicate(m, {
        color: C.pink,
        scaleFactor: 1.055,
        ...timing(0.60)
      })
    )
  );

  await play(release(richCoins, 1.20));
  await play(fadeIn(richCalc, 0.55));

  // ------------------------------------------------------------
  // 3. TOTAL MARGIN: 6 + 4 = 10 COINS
  // ------------------------------------------------------------

  const bakeryTotal = formula([
    ["6", C.cyan],
    ["+", C.ink],
    ["4", C.pink],
    ["=", C.ink],
    ["10", GOLD]
  ], {
    caption: "coins of total margin",
    color: GOLD
  });

  await until(S(4));
  await play(
    fadeIn(bakeryTotal, 0.85),
    new M.Indicate(standardCalc.submobjects[4], {
      color: GOLD,
      scaleFactor: 1.10
    }),
    new M.Indicate(richCalc.submobjects[4], {
      color: GOLD,
      scaleFactor: 1.10
    })
  );

  await play(
    new M.Indicate(bakeryTotal.submobjects[6], {
      color: GOLD,
      scaleFactor: 1.10,
      ...timing(0.70)
    })
  );

  // Read the answer back: two and two gives ten coins a day.
  await calm(5, [bakeryTotal.submobjects[6]], GOLD);

  // ------------------------------------------------------------
  // 4. GENERALISE FROM FIXED QUANTITIES TO VARIABLES
  // ------------------------------------------------------------

  const bakeryObjects = [
    standardPanel,
    richPanel,
    ...standardTrays,
    ...richTrays,
    ...standardCoins.flat(),
    ...richCoins.flat(),
    standardCalc,
    richCalc,
    bakeryTotal
  ];

  const VX = P ? [0, 2.05] : [-2.95, -0.10];
  const VY = P ? [0, -1.25] : [2.95, -0.10];

  const ruleTag = tag(
    "ANY PRODUCTION AMOUNT",
    C.violet,
    0,
    P ? 4.35 : 2.04,
    23
  );

  function variableCard(center, symbol, name, color, foodColor) {
    const [x, y] = center;

    const background = rr(
      P ? 6.10 : 5.30,
      3.05,
      0.24,
      color, PANEL, 0.95,
      x, y, 1.5
    );

    const letter = text(
      symbol, 66, color,
      x - 0.85, y + 0.75,
      0.90, 0.85
    );

    const product = tray(
      x + 0.80, y + 0.75,
      color, foodColor, 1.12
    );

    const nameMob = text(
      name, 27, color,
      x, y + 0.02,
      4.65, 0.35
    );

    return {
      group: G(background, letter, product, nameMob),
      letter
    };
  }

  const xCard = variableCard(
    VX, "x", "standard trays",
    C.cyan, C.cyan
  );

  const yCard = variableCard(
    VY, "y", "rich trays",
    C.pink, ORANGE
  );

  await until(S(6));
  await remove(...bakeryObjects);

  await play(
    fadeIn(ruleTag),
    fadeIn(xCard.group, 0.90),
    fadeIn(yCard.group, 0.90)
  );

  // ------------------------------------------------------------
  // 5. STANDARD MARGIN = 3x
  // ------------------------------------------------------------

  const xProduct = tokenRow([
    ["3", GOLD],
    ["×", C.ink],
    ["x", C.cyan]
  ], 43, VX[0], VX[1] - 0.89, 4.5, 0.55);

  const xTerm = text(
    "3x", 61, C.cyan,
    VX[0], VX[1] - 0.89,
    4.5, 0.75
  );

  await until(S(7));
  await play(
    fadeIn(xProduct, 0.70),
    new M.Indicate(xCard.letter, {
      color: C.cyan,
      scaleFactor: 1.12
    })
  );

  await play(fadeOut(xProduct, 0.30));
  await play(fadeIn(xTerm, 0.55, 0.04));

  // ------------------------------------------------------------
  // 6. RICH MARGIN = 2y
  // ------------------------------------------------------------

  const yProduct = tokenRow([
    ["2", GOLD],
    ["×", C.ink],
    ["y", C.pink]
  ], 43, VY[0], VY[1] - 0.89, 4.5, 0.55);

  const yTerm = text(
    "2y", 61, C.pink,
    VY[0], VY[1] - 0.89,
    4.5, 0.75
  );

  await until(S(8));
  await play(
    fadeIn(yProduct, 0.70),
    new M.Indicate(yCard.letter, {
      color: C.pink,
      scaleFactor: 1.12
    })
  );

  await play(fadeOut(yProduct, 0.30));
  await play(fadeIn(yTerm, 0.55, 0.04));

  // ------------------------------------------------------------
  // 7. COMBINE THE TWO MARGINS
  // Move the actual coloured terms into one expression.
  // ------------------------------------------------------------

  const combinedY = P ? 0.25 : -0.15;

  const combinedRow = rowParts([
    ["3x", C.cyan],
    ["+", C.ink],
    ["2y", C.pink]
  ], 75, MAX_W - 1.0, 0.85, 0, combinedY + 0.22, 0.20);

  const [targetX, plus, targetY] = combinedRow.items;

  const combinedUnit = text(
    "coins per day",
    27,
    C.muted,
    0,
    combinedY - 0.56,
    MAX_W - 1.2,
    0.30
  );

  const combinedWidth = Math.min(
    MAX_W - 0.2,
    Math.max(5.15, combinedRow.width + 0.85)
  );

  const combinedFrame = rr(
    combinedWidth, 1.78, 0.22,
    C.violet, C.violet, 0.035,
    0, combinedY, 2
  );

  await until(S(9));
  await remove(xCard.group, yCard.group, ruleTag);

  await play(
    new M.Transform(xTerm, targetX, {
      pathArc: P ? 0.20 : -0.15,
      ...timing(1.20)
    }),
    new M.Transform(yTerm, targetY, {
      pathArc: P ? -0.20 : 0.15,
      ...timing(1.20)
    }),
    fadeIn(plus, 0.85, 0)
  );

  await play(
    fadeIn(combinedFrame, 0.45, 0),
    fadeIn(combinedUnit, 0.45)
  );

  // Point at the formula: 3 belongs to x, 2 belongs to y.
  await calm(10, [xTerm], C.cyan);
  await calm(10, [yTerm], C.pink);

  // YOUR TURN: plan x = 1, y = 3. The formula stays visible.
  const card = P
    ? turnCard(0, combinedY - 3.05, 6.6, 3.5, "x = 1,  y = 3", "3x + 2y = ?")
    : turnCard(4.80, combinedY, 3.9, 3.5, "x = 1,  y = 3", "3x + 2y = ?");

  await until(S(11));
  await play(
    fadeIn(card.bg, 0.6, 0),
    fadeIn(card.head, 0.6),
    fadeIn(card.a, 0.6),
    fadeIn(card.b, 0.6),
    fadeIn(card.track, 0.6, 0),
    ...card.dots.map(d => fadeIn(d, 0.6, 0))
  );

  await countdown(card, 12);

  // Solve it together, one operation per sentence.
  const turnSteps = [
    [13, "3 × 1 = 3", C.cyan],
    [14, "2 × 3 = 6", C.pink],
    [15, "3 + 6 = 9", GOLD]
  ];

  for (const [i, s, color] of turnSteps) {
    const next = card.line(s, card.y2, color);
    await until(S(i));
    await play(fadeOut(card.b, 0.35), fadeIn(next, 0.55, 0.04));
    card.b = next;
  }

  await play(
    new M.Indicate(card.b, { color: GOLD, scaleFactor: 1.10, ...timing(0.7) })
  );

  // ------------------------------------------------------------
  // 8. MAXIMISE THE TOTAL MARGIN
  // ------------------------------------------------------------

  const bakeryObjective = formula([
    ["Maximize", C.ink],
    ["3x", C.cyan],
    ["+", C.ink],
    ["2y", C.pink]
  ], {
    y: combinedY,
    caption: "coins per day",
    color: GOLD,
    size: 63,
    large: true
  });

  await until(S(16));
  await remove(
    card.bg,
    card.head,
    card.a,
    card.b,
    card.track,
    combinedFrame,
    combinedUnit,
    xTerm,
    yTerm,
    plus
  );

  await play(fadeIn(bakeryObjective, 0.95));

  // ------------------------------------------------------------
  // 9. NAME THE OBJECTIVE FUNCTION
  // ------------------------------------------------------------

  const objectiveTag = tag(
    "OBJECTIVE FUNCTION",
    GOLD,
    0,
    combinedY + 1.64,
    27
  );

  const goalCaption = text(
    "Make the total margin as large as possible.",
    27,
    C.muted,
    0,
    combinedY - 1.55,
    MAX_W - 0.25,
    0.38
  );

  await until(S(17));
  await play(
    fadeIn(objectiveTag, 0.80),
    fadeIn(goalCaption, 0.80)
  );

  // ------------------------------------------------------------
  // 10. TEACHER BEATS: why "objective", recap, lead to Step 04.
  // (The juice-shop example now lives in Step 07.)
  // ------------------------------------------------------------

  await calm(18, [objectiveTag], GOLD);
  await calm(19, [bakeryObjective], GOLD);
  await calm(20, [bakeryObjective], C.ink);
  await calm(21, [goalCaption], C.ink);

  // ------------------------------------------------------------
  // END: LEAVE A COMPLETELY EMPTY STAGE
  // ------------------------------------------------------------

  await until(Math.max(S(21), E(21) - 0.65));

  await play(
    fadeOut(objectiveTag, 0.50),
    fadeOut(goalCaption, 0.50),
    fadeOut(bakeryObjective, 0.50)
  );

  // QA: Portrait uses stacked product panels rather than shrinking
  // the landscape layout. Production browser rendering and actual
  // narration timing have not been available for visual verification.
}
