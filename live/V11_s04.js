// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Move to the Next Corner
  // Sentence beats: 0–27.
  // Preserves the approved graph, tray cards and resource meters.
  // The graph remains visible during the seven-second exercise.
  // Browser rendering and engine timing have not been independently tested.

  const CYAN = C.cyan;
  const PINK = C.pink || '#F472B6';
  const GREEN = C.green;
  const MINT = '#6EE7B7';
  const GOLD = C.amber;
  const PURPLE = C.violet || '#A78BFA';
  const ORANGE = '#FB923C';
  const WHITE = C.ink;
  const MUTED = C.muted;

  const pt = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, maxW = 20) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }

    t.moveTo(pt(x, y));
    return t;
  }

  function box(x, y, w, h, color, opacity = 0.06, sw = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.14,
      color,
      strokeWidth: sw
    });

    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(a, b, color, sw = 1.5) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: sw
    });
  }

  const fadeIn = (m, rt = 0.4) =>
    new M.FadeIn(m, { runTime: rt });

  const fadeOut = (m, rt = 0.35) =>
    new M.FadeOut(m, { runTime: rt });

  const indicate = (m, color = GOLD, rt = 0.75) =>
    new M.Indicate(m, { color, runTime: rt });

  function arrowParts(a, b, color, width = 2.5, head = 0.14) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const d = Math.hypot(dx, dy);

    const ux = dx / d;
    const uy = dy / d;

    const left = pt(
      b[0] - head * ux + head * 0.48 * uy,
      b[1] - head * uy - head * 0.48 * ux
    );

    const right = pt(
      b[0] - head * ux - head * 0.48 * uy,
      b[1] - head * uy + head * 0.48 * ux
    );

    return [
      line(a, b, color, width),
      line(b, left, color, width),
      line(b, right, color, width)
    ];
  }

  // ============================================================
  // RESPONSIVE STAGE
  // ============================================================

  // Landscape: large graph on the left, teaching card on the right.
  // Portrait: graph above, teaching card below.
  // Equal axis units preserve the exact constraint geometry.

  const OX = P ? -2.75 : -6.05;
  const OY = P ? 0.10 : -2.10;
  const U = P ? 0.96 : 0.91;

  const G = (x, y) =>
    pt(OX + U * x, OY + U * y);

  const GX = OX + U * 2.65;

  const PX = P ? 0 : 3.48;
  const PY = P ? -3.05 : -0.12;
  const PW = P ? 6.95 : 5.45;
  const PH = P ? 4.30 : 4.65;

  const PANEL_TOP = PY + PH / 2;
  const PANEL_BOTTOM = PY - PH / 2;

  function graphText(s, size, color, x, y, maxW = 20) {
    const p = G(x, y);
    return txt(s, size, color, p[0], p[1], maxW);
  }

  // ============================================================
  // GRAPH GRID AND AXES
  // ============================================================

  const grid = [];

  for (let x = 1; x <= 5; x++) {
    grid.push(
      line(G(x, 0), G(x, 4.35), MUTED, 0.65)
    );
  }

  for (let y = 1; y <= 4; y++) {
    grid.push(
      line(G(0, y), G(5.30, y), MUTED, 0.65)
    );
  }

  const gridGroup = new M.VGroup(...grid);

  const axisX = new M.VGroup(
    ...arrowParts(
      G(-0.08, 0),
      G(5.48, 0),
      CYAN,
      2.8,
      0.17
    )
  );

  const axisY = new M.VGroup(
    ...arrowParts(
      G(0, -0.08),
      G(0, 4.48),
      PINK,
      2.8,
      0.17
    )
  );

  const ticks = [];
  const numbers = [];

  for (let x = 1; x <= 5; x++) {
    ticks.push(
      line(
        G(x, -0.065),
        G(x, 0.065),
        CYAN,
        1.5
      )
    );

    numbers.push(
      graphText(String(x), 18, CYAN, x, -0.25)
    );
  }

  for (let y = 1; y <= 4; y++) {
    ticks.push(
      line(
        G(-0.065, y),
        G(0.065, y),
        PINK,
        1.5
      )
    );

    numbers.push(
      graphText(String(y), 18, PINK, -0.24, y)
    );
  }

  numbers.push(
    graphText('0', 18, MUTED, -0.23, -0.24)
  );

  const axisTicks = new M.VGroup(...ticks, ...numbers);

  const xLabel = txt(
    'x = Standard trays',
    23,
    CYAN,
    GX,
    OY - 0.62,
    P ? 6.0 : 5.8
  );

  const yLabel = txt(
    'y = Rich trays',
    23,
    PINK,
    GX,
    OY + U * 4.48 + 0.28,
    P ? 6.0 : 5.8
  );

  // ============================================================
  // CONSTRAINTS AND EXACT FEASIBLE REGION
  // ============================================================

  const vertices = [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [0, 3]
  ];

  const feasible = new M.Polygon({
    vertices: vertices.map(([x, y]) => G(x, y)),
    color: MINT,
    strokeWidth: 1.4
  });

  feasible.setFill(MINT, 0.19);

  const constraintX = line(
    G(4, 0),
    G(4, 4.30),
    CYAN,
    3
  );

  const constraintY = line(
    G(0, 3),
    G(5.30, 3),
    PINK,
    3
  );

  const constraintMixer = line(
    G(0.65, 4.35),
    G(5, 0),
    PURPLE,
    3
  );

  const labelX = graphText(
    'x = 4',
    20,
    CYAN,
    4.64,
    3.92,
    1.10
  );

  const labelY = graphText(
    'y = 3',
    20,
    PINK,
    0.72,
    3.25,
    1.10
  );

  const labelMixer = graphText(
    'x + y = 5',
    20,
    PURPLE,
    2.34,
    4.10,
    1.90
  );

  const regionLabel = graphText(
    'Feasible plans',
    21,
    MINT,
    1.78,
    1.40,
    2.45
  );

  // Reserve a separate clear area for each coordinate label.

  const cornerLabelPositions = [
    [0.53, 0.32],
    [3.46, 0.31],
    [4.65, 1.22],
    [1.86, 2.67],
    [0.55, 2.67]
  ];

  function corner(x, y, lx, ly) {
    const halo = new M.Dot({
      point: G(x, y),
      radius: 0.145,
      color: MINT
    });

    halo.setFill(MINT, 0.18);

    const core = new M.Dot({
      point: G(x, y),
      radius: 0.058,
      color: MINT
    });

    const label = graphText(
      `(${x},${y})`,
      17,
      MINT,
      lx,
      ly,
      0.95
    );

    return {
      group: new M.VGroup(halo, core, label),
      core,
      label
    };
  }

  const corners = vertices.map(([x, y], i) =>
    corner(
      x,
      y,
      cornerLabelPositions[i][0],
      cornerLabelPositions[i][1]
    )
  );

  // ============================================================
  // GOLD CURRENT-PLAN MARKER
  // ============================================================

  function activeHalo(x, y) {
    const d = new M.Dot({
      point: G(x, y),
      radius: 0.23,
      color: GOLD
    });

    d.setFill(GOLD, 0.17);
    return d;
  }

  function activeRing(x, y) {
    const c = new M.Circle({
      radius: 0.135,
      color: GOLD,
      strokeWidth: 2.8
    });

    c.moveTo(G(x, y));
    return c;
  }

  function activeCore(x, y) {
    return new M.Dot({
      point: G(x, y),
      radius: 0.085,
      color: GOLD
    });
  }

  const currentHalo = activeHalo(0, 0);
  const currentRing = activeRing(0, 0);
  const currentDot = activeCore(0, 0);

  // ============================================================
  // CONSTRAINT TEACHING CARD
  // ============================================================

  const limitBg = box(
    PX, PY, PW, PH,
    MUTED, 0.035, 1.4
  );

  const limitHeading = txt(
    'The three limits',
    P ? 28 : 29,
    WHITE,
    PX,
    PANEL_TOP - 0.43,
    PW - 0.5
  );

  const limitBase = new M.VGroup(
    limitBg,
    limitHeading
  );

  function limitRow(y, name, equation, color) {
    const bg = box(
      PX,
      y,
      PW - 0.55,
      0.86,
      color,
      0.045,
      1.3
    );

    const nameText = txt(
      name,
      19,
      color,
      PX - PW * 0.21,
      y,
      PW * 0.43
    );

    const formula = txt(
      equation,
      26,
      WHITE,
      PX + PW * 0.23,
      y,
      PW * 0.40
    );

    return new M.VGroup(bg, nameText, formula);
  }

  const limitStandard = limitRow(
    PY + 1.02,
    'Standard dough',
    'x ≤ 4',
    CYAN
  );

  const limitRich = limitRow(
    PY,
    'Rich dough',
    'y ≤ 3',
    PINK
  );

  const limitMixer = limitRow(
    PY - 1.02,
    'Mixer',
    'x + y ≤ 5',
    PURPLE
  );

  const feasibleNote = txt(
    'All three limits obeyed',
    20,
    MINT,
    PX,
    PANEL_BOTTOM + 0.30,
    PW - 0.5
  );

  // ============================================================
  // BEAT 0 — WHY WE USE A GRAPH
  // ============================================================

  await until(S(0));

  await play(
    fadeIn(gridGroup, 0.75),
    fadeIn(axisX, 0.65),
    fadeIn(axisY, 0.65),
    fadeIn(axisTicks, 0.75)
  );

  // ============================================================
  // BEAT 1 — STANDARD TRAYS AND RICH TRAYS
  // ============================================================

  await until(S(1));

  await play(
    fadeIn(xLabel, 0.55),
    indicate(axisX, CYAN)
  );

  await play(
    fadeIn(yLabel, 0.55),
    indicate(axisY, PINK)
  );

  // ============================================================
  // BEAT 2 — STANDARD-DOUGH BOUNDARY
  // ============================================================

  await until(S(2));

  await play(
    fadeIn(limitBase, 0.45),
    new M.Create(constraintX, { runTime: 0.75 }),
    fadeIn(labelX, 0.55),
    fadeIn(limitStandard, 0.65)
  );

  // ============================================================
  // BEAT 3 — RICH DOUGH AND MIXER
  // ============================================================

  await until(S(3));

  await play(
    new M.Create(constraintY, { runTime: 0.75 }),
    fadeIn(labelY, 0.45),
    fadeIn(limitRich, 0.65)
  );

  await play(
    new M.Create(constraintMixer, { runTime: 0.90 }),
    fadeIn(labelMixer, 0.55),
    fadeIn(limitMixer, 0.65)
  );

  // ============================================================
  // BEAT 4 — THE FEASIBLE REGION
  // ============================================================

  await until(S(4));

  await play(
    fadeIn(feasible, 0.85),
    fadeIn(regionLabel, 0.65),
    fadeIn(feasibleNote, 0.65)
  );

  await play(
    indicate(regionLabel, MINT)
  );

  // ============================================================
  // BEAT 5 — REVEAL THE FIVE CORNERS IN NARRATION ORDER
  // ============================================================

  await until(S(5));

  const cornerTime = Math.min(
    0.85,
    Math.max(0.20, (E(5) - S(5) - 0.15) / 5)
  );

  for (let i = 0; i < corners.length; i++) {
    await play(
      fadeIn(corners[i].group, cornerTime)
    );
  }

  // ============================================================
  // PRODUCT TRAY ICON
  // ============================================================

  function tray(x, y, color, scale = 1) {
    const base = box(
      x,
      y,
      0.70 * scale,
      0.47 * scale,
      color,
      0.14,
      1.6
    );

    const pieces = [];

    for (let j = 0; j < 3; j++) {
      pieces.push(
        box(
          x + (j - 1) * 0.17 * scale,
          y,
          0.12 * scale,
          0.25 * scale,
          color,
          0.85,
          0.8
        )
      );
    }

    return new M.VGroup(base, ...pieces);
  }

  // ============================================================
  // CURRENT-PLAN CARD
  // ============================================================

  const planBg = box(
    PX, PY, PW, PH,
    MUTED, 0.035, 1.4
  );

  const planHeading = txt(
    'Current plan',
    P ? 28 : 29,
    WHITE,
    PX,
    PANEL_TOP - 0.43,
    PW - 0.5
  );

  const planDivider = line(
    pt(PX - PW / 2 + 0.35, PY - 0.02),
    pt(PX + PW / 2 - 0.35, PY - 0.02),
    MUTED,
    1
  );

  const XROW_Y = PY + 0.65;
  const YROW_Y = PY - 0.77;

  const xCountPosition = [
    PX - PW / 2 + 0.82,
    XROW_Y + 0.12
  ];

  const yCountPosition = [
    PX - PW / 2 + 0.82,
    YROW_Y + 0.12
  ];

  const xCount = txt(
    'x = 0',
    29,
    CYAN,
    xCountPosition[0],
    xCountPosition[1],
    1.42
  );

  const yCount = txt(
    'y = 0',
    29,
    PINK,
    yCountPosition[0],
    yCountPosition[1],
    1.42
  );

  const standardLabel = txt(
    'Standard',
    16,
    CYAN,
    xCountPosition[0],
    XROW_Y - 0.28,
    1.45
  );

  const richLabel = txt(
    'Rich',
    16,
    PINK,
    yCountPosition[0],
    YROW_Y - 0.28,
    1.45
  );

  const TRAY_START = PX - 0.62;
  const TRAY_SP = P ? 0.91 : 0.78;

  const emptyStandard = Array.from(
    { length: 4 },
    (_, j) => box(
      TRAY_START + j * TRAY_SP,
      XROW_Y,
      0.63,
      0.42,
      CYAN,
      0.025,
      1.2
    )
  );

  const emptyRich = box(
    TRAY_START,
    YROW_Y,
    0.65,
    0.43,
    PINK,
    0.025,
    1.2
  );

  const noRich = txt(
    'No rich trays',
    19,
    PINK,
    PX + (P ? 1.20 : 1.05),
    YROW_Y,
    P ? 3.20 : 2.65
  );

  const planStatic = new M.VGroup(
    planBg,
    planHeading,
    planDivider,
    standardLabel,
    richLabel,
    emptyRich,
    noRich,
    ...emptyStandard
  );

  const planPosition = txt(
    '(0,0)',
    P ? 29 : 31,
    GOLD,
    PX,
    PANEL_BOTTOM + 0.43
  );

  const bakedTrays = Array.from(
    { length: 4 },
    (_, j) => tray(
      TRAY_START + j * TRAY_SP,
      XROW_Y,
      CYAN,
      P ? 0.90 : 0.85
    )
  );

  // ============================================================
  // BEAT 6 — START AT THE ORIGIN
  // ============================================================

  await until(S(6));

  await play(
    fadeOut(limitBase),
    fadeOut(limitStandard),
    fadeOut(limitRich),
    fadeOut(limitMixer),
    fadeOut(feasibleNote)
  );

  await play(
    fadeIn(currentHalo),
    fadeIn(currentRing),
    fadeIn(currentDot),
    fadeIn(planStatic, 0.50),
    fadeIn(xCount),
    fadeIn(yCount),
    fadeIn(planPosition)
  );

  await play(
    indicate(currentRing, GOLD)
  );

  // ============================================================
  // BEAT 7 — X ENTERS, Y STAYS ZERO
  // ============================================================

  await until(S(7));

  await play(
    indicate(xCount, CYAN),
    indicate(axisX, CYAN)
  );

  await play(
    indicate(yCount, PINK)
  );

  // ============================================================
  // BEAT 8 — MOVE ALONG THE BOTTOM EDGE
  // ============================================================

  await until(S(8));

  // Four successive unit movements keep the graph marker,
  // tray count and bakery picture synchronized.

  const movementTraces = [];

  const moveTime = Math.min(
    0.85,
    Math.max(0.25, (E(8) - S(8) - 0.15) / 4)
  );

  for (let k = 1; k <= 4; k++) {
    const trace = line(
      G(k - 1, 0),
      G(k, 0),
      CYAN,
      4.5
    );

    movementTraces.push(trace);

    const nextX = txt(
      `x = ${k}`,
      29,
      CYAN,
      xCountPosition[0],
      xCountPosition[1],
      1.42
    );

    const nextPosition = txt(
      `(${k},0)`,
      P ? 29 : 31,
      GOLD,
      PX,
      PANEL_BOTTOM + 0.43
    );

    await play(
      new M.Create(trace, { runTime: moveTime }),

      new M.Transform(
        currentHalo,
        activeHalo(k, 0),
        { runTime: moveTime }
      ),

      new M.Transform(
        currentRing,
        activeRing(k, 0),
        { runTime: moveTime }
      ),

      new M.Transform(
        currentDot,
        activeCore(k, 0),
        { runTime: moveTime }
      ),

      new M.Transform(
        xCount,
        nextX,
        { runTime: moveTime }
      ),

      new M.Transform(
        planPosition,
        nextPosition,
        { runTime: moveTime }
      ),

      fadeIn(bakedTrays[k - 1], moveTime)
    );
  }

  // ============================================================
  // BEAT 9 — THE STANDARD-DOUGH LIMIT STOPS THE MOVE
  // ============================================================

  await until(S(9));

  await play(
    indicate(constraintX, CYAN),
    indicate(labelX, CYAN),
    indicate(xCount, CYAN)
  );

  // ============================================================
  // BEAT 10 — REACH THE CORNER (4,0)
  // ============================================================

  await until(S(10));

  await play(
    new M.Indicate(currentDot, {
      color: GOLD,
      runTime: 0.75
    }),
    indicate(planPosition, GOLD)
  );

  // ============================================================
  // BEAT 11 — SIMPLEX MOVES BETWEEN CORNERS
  // ============================================================

  await until(S(11));

  await play(
    indicate(corners[0].label, MINT)
  );

  await play(
    ...movementTraces.map(m => indicate(m, CYAN, 0.85))
  );

  await play(
    indicate(currentRing, GOLD),
    indicate(planPosition, GOLD)
  );

  // ============================================================
  // UNUSED RESOURCE PANEL
  // ============================================================

  const slackBg = box(
    PX, PY, PW, PH,
    MUTED, 0.035, 1.4
  );

  const slackHeading = txt(
    'What remains unused?',
    27,
    WHITE,
    PX,
    PANEL_TOP - 0.35,
    PW - 0.55
  );

  const slackBase = new M.VGroup(
    slackBg,
    slackHeading
  );

  const SLACK_Y = [
    PY + 1.00,
    PY - 0.08,
    PY - 1.16
  ];

  const SLACK_W = PW - 0.55;
  const SLACK_H = 0.96;

  function resourceRow(i, name, formula, color, total) {
    const y = SLACK_Y[i];

    const bg = box(
      PX,
      y,
      SLACK_W,
      SLACK_H,
      color,
      0.035,
      1.2
    );

    const label = txt(
      name,
      18,
      color,
      PX - SLACK_W * 0.26,
      y + 0.23,
      SLACK_W * 0.43
    );

    const eq = txt(
      formula,
      23,
      WHITE,
      PX + SLACK_W * 0.23,
      y + 0.23,
      SLACK_W * 0.49
    );

    const outlines = [];
    const centers = [];

    const sp = P ? 0.62 : 0.59;

    for (let j = 0; j < total; j++) {
      const x = PX + (j - (total - 1) / 2) * sp;
      const sy = y - 0.18;

      centers.push(pt(x, sy));

      outlines.push(
        box(
          x,
          sy,
          0.45,
          0.30,
          color,
          0.02,
          1.1
        )
      );
    }

    return {
      base: new M.VGroup(bg, label, eq, ...outlines),
      centers,
      equation: eq,
      label,
      color
    };
  }

  function fillResource(center, color) {
    return box(
      center[0],
      center[1],
      0.35,
      0.22,
      color,
      0.87,
      0.8
    );
  }

  const standardRow = resourceRow(
    0,
    'Standard · s₁',
    '4 − 4 = 0',
    CYAN,
    4
  );

  const richRow = resourceRow(
    1,
    'Rich dough · s₂',
    '3 − 0 = 3',
    ORANGE,
    3
  );

  const mixerRow = resourceRow(
    2,
    'Mixer · s₃',
    '5 − 4 − 0 = 1',
    PURPLE,
    5
  );

  const temporaryStandard = standardRow.centers.map(p =>
    fillResource(p, CYAN)
  );

  const remainingRich = richRow.centers.map(p =>
    fillResource(p, ORANGE)
  );

  const occupiedMixer = mixerRow.centers
    .slice(0, 4)
    .map(p => fillResource(p, CYAN));

  const lastMixerCenter = mixerRow.centers[4];

  const freeMixerOutline = box(
    lastMixerCenter[0],
    lastMixerCenter[1],
    0.51,
    0.36,
    GREEN,
    0,
    2.5
  );

  const slackSummary = txt(
    's₁ = 0     s₂ = 3     s₃ = 1',
    22,
    GREEN,
    PX,
    PANEL_BOTTOM + 0.26,
    PW - 0.50
  );

  // ============================================================
  // BEAT 12 — WHAT REMAINS UNUSED?
  // ============================================================

  await until(S(12));

  await play(
    fadeOut(planStatic),
    fadeOut(xCount),
    fadeOut(yCount),
    fadeOut(planPosition),
    ...bakedTrays.map(m => fadeOut(m)),
    fadeOut(regionLabel)
  );

  await play(
    fadeIn(slackBase, 0.50)
  );

  // ============================================================
  // BEAT 13 — STANDARD DOUGH: 4 − 4 = 0
  // ============================================================

  await until(S(13));

  await play(
    fadeIn(standardRow.base, 0.45),
    ...temporaryStandard.map(m => fadeIn(m, 0.35))
  );

  await play(
    new M.LaggedStart(
      temporaryStandard.map(m => fadeOut(m, 0.35)),
      {
        lagRatio: 0.22,
        runTime: 0.95
      }
    )
  );

  await play(
    indicate(standardRow.equation, CYAN),
    indicate(labelX, CYAN)
  );

  // ============================================================
  // BEAT 14 — RICH DOUGH: 3 − 0 = 3
  // ============================================================

  await until(S(14));

  await play(
    fadeIn(richRow.base, 0.45),
    new M.LaggedStart(
      remainingRich.map(m => fadeIn(m, 0.35)),
      {
        lagRatio: 0.18,
        runTime: 0.85
      }
    )
  );

  await play(
    indicate(richRow.equation, ORANGE)
  );

  // ============================================================
  // BEAT 15 — MIXER: 5 − 4 − 0 = 1
  // ============================================================

  await until(S(15));

  await play(
    fadeIn(mixerRow.base, 0.45),
    new M.LaggedStart(
      occupiedMixer.map(m => fadeIn(m, 0.30)),
      {
        lagRatio: 0.20,
        runTime: 0.95
      }
    )
  );

  await play(
    new M.Create(freeMixerOutline, {
      runTime: 0.50
    }),
    indicate(mixerRow.equation, PURPLE)
  );

  // ============================================================
  // BEAT 16 — THE THREE SLACK VALUES
  // ============================================================

  await until(S(16));

  await play(
    fadeIn(slackSummary, 0.55)
  );

  await play(
    indicate(slackSummary, GREEN)
  );

  // ============================================================
  // BEAT 17 — INTERPRET THE SLACK VALUES IN THE BAKERY
  // ============================================================

  await until(S(17));

  await play(
    indicate(standardRow.base, CYAN, 0.85)
  );

  await play(
    ...remainingRich.map(m => indicate(m, ORANGE, 0.85))
  );

  await play(
    indicate(freeMixerOutline, GREEN, 0.85)
  );

  // ============================================================
  // YOUR TURN — EXERCISE CARD
  // ============================================================

  const exerciseBg = box(
    PX,
    PY,
    PW,
    PH,
    GOLD,
    0.045,
    1.6
  );

  const exerciseHeading = txt(
    'YOUR TURN',
    P ? 33 : 35,
    GOLD,
    PX,
    PANEL_TOP - 0.43,
    PW - 0.55
  );

  const exerciseStandard = txt(
    '4 standard trays',
    21,
    CYAN,
    PX,
    PY + 1.20,
    PW - 0.55
  );

  const exerciseRich = txt(
    '0 rich trays',
    21,
    PINK,
    PX,
    PY + 0.82,
    PW - 0.55
  );

  const exerciseQuestion = txt(
    '3 × 4 + 2 × 0 = ?',
    P ? 37 : 39,
    WHITE,
    PX,
    PY + 0.15,
    PW - 0.65
  );

  const exerciseInstruction = txt(
    'Work it out on paper',
    20,
    MUTED,
    PX,
    PANEL_BOTTOM + 0.29,
    PW - 0.55
  );

  const exerciseCard = new M.VGroup(
    exerciseBg,
    exerciseHeading,
    exerciseStandard,
    exerciseRich,
    exerciseQuestion,
    exerciseInstruction
  );

  // Countdown dots are independent Mobjects.
  // They can fade separately without detaching a displayed group.

  const COUNTDOWN_N = 14;
  const COUNTDOWN_R = 0.58;
  const COUNTDOWN_X = PX;
  const COUNTDOWN_Y = PY - 0.88;

  const countdownDots = [];

  for (let j = 0; j < COUNTDOWN_N; j++) {
    const angle =
      Math.PI / 2 - 2 * Math.PI * j / COUNTDOWN_N;

    countdownDots.push(
      new M.Dot({
        point: pt(
          COUNTDOWN_X + COUNTDOWN_R * Math.cos(angle),
          COUNTDOWN_Y + COUNTDOWN_R * Math.sin(angle)
        ),
        radius: 0.060,
        color: GOLD
      })
    );
  }

  const countdownCenter = txt(
    'Think',
    18,
    MUTED,
    COUNTDOWN_X,
    COUNTDOWN_Y,
    0.95
  );

  // ============================================================
  // BEAT 18 — ASK THE STUDENT TO CALCULATE THE PROFIT
  // ============================================================

  await until(S(18));

  await play(
    fadeOut(slackBase),
    fadeOut(standardRow.base),
    fadeOut(richRow.base),
    fadeOut(mixerRow.base),
    ...remainingRich.map(m => fadeOut(m)),
    ...occupiedMixer.map(m => fadeOut(m)),
    fadeOut(slackSummary),
    fadeOut(freeMixerOutline)
  );

  await play(
    fadeIn(exerciseCard, 0.65)
  );

  // No numerical answer appears during the exercise.

  // ============================================================
  // BEAT 19 — SEVEN SECONDS OF SILENT STUDENT WORK
  // ============================================================

  await until(S(19));

  await play(
    ...countdownDots.map(m => fadeIn(m, 0.20)),
    fadeIn(countdownCenter, 0.20)
  );

  const countdownStart = S(19);
  const countdownEnd = E(19);
  const countdownDuration = countdownEnd - countdownStart;
  const countdownInterval = countdownDuration / COUNTDOWN_N;

  const dotFadeTime = Math.min(
    0.25,
    countdownInterval * 0.55
  );

  for (let j = 0; j < COUNTDOWN_N; j++) {
    const fadeAt =
      countdownStart +
      (j + 1) * countdownInterval -
      dotFadeTime;

    await until(fadeAt);

    await play(
      fadeOut(countdownDots[j], dotFadeTime)
    );
  }

  // The question and graph stay visible until the teacher resumes.

  await until(E(19));

  // ============================================================
  // PROFIT CALCULATION PANEL
  // ============================================================

  const profitBg = box(
    PX, PY, PW, PH,
    GOLD, 0.035, 1.6
  );

  const profitHeading = txt(
    'Profit',
    P ? 30 : 32,
    GOLD,
    PX,
    PANEL_TOP - 0.35
  );

  const profitFormula = txt(
    '3x + 2y',
    25,
    MUTED,
    PX,
    PANEL_TOP - 0.78
  );

  const profitBase = new M.VGroup(
    profitBg,
    profitHeading,
    profitFormula
  );

  function calculationRow(y, label, equation, color) {
    const bg = box(
      PX,
      y,
      PW - 0.60,
      0.77,
      color,
      0.04,
      1.2
    );

    const tag = txt(
      label,
      18,
      color,
      PX - PW * 0.22,
      y,
      PW * 0.40
    );

    const eq = txt(
      equation,
      P ? 27 : 26,
      WHITE,
      PX + PW * 0.21,
      y,
      PW * 0.47
    );

    return {
      group: new M.VGroup(bg, tag, eq),
      equation: eq,
      label: tag
    };
  }

  const standardProfit = calculationRow(
    PY + 0.62,
    'Standard trays',
    '4 × 3 = 12',
    CYAN
  );

  const richProfit = calculationRow(
    PY - 0.28,
    'Rich trays',
    '0 × 2 = 0',
    PINK
  );

  const totalProfit = txt(
    '12 + 0 = 12 coins',
    P ? 32 : 31,
    GOLD,
    PX,
    PY - 1.12,
    PW - 0.65
  );

  const counterBg = box(
    PX,
    PANEL_BOTTOM + 0.35,
    PW - 0.60,
    0.48,
    GOLD,
    0.04,
    1.2
  );

  const counterLabel = txt(
    'Profit earned',
    17,
    MUTED,
    PX - PW * 0.23,
    PANEL_BOTTOM + 0.35,
    PW * 0.41
  );

  const counterBase = new M.VGroup(
    counterBg,
    counterLabel
  );

  const profitCounter = txt(
    '0 coins',
    23,
    GOLD,
    PX + PW * 0.23,
    PANEL_BOTTOM + 0.35,
    PW * 0.41
  );

  // ============================================================
  // BEAT 20 — FOUR STANDARD TRAYS EARN TWELVE COINS
  // ============================================================

  await until(S(20));

  await play(
    fadeOut(exerciseCard, 0.30),
    fadeOut(countdownCenter, 0.30)
  );

  await play(
    fadeIn(profitBase, 0.50),
    fadeIn(counterBase, 0.45),
    fadeIn(profitCounter, 0.45),
    fadeIn(standardProfit.group, 0.60)
  );

  await play(
    indicate(standardProfit.equation, CYAN)
  );

  // ============================================================
  // BEAT 21 — ZERO RICH TRAYS EARN ZERO COINS
  // ============================================================

  await until(S(21));

  await play(
    fadeIn(richProfit.group, 0.60)
  );

  await play(
    indicate(richProfit.equation, PINK)
  );

  // ============================================================
  // BEAT 22 — ADD THE TWO PROFITS
  // ============================================================

  await until(S(22));

  await play(
    fadeIn(totalProfit, 0.60),
    indicate(standardProfit.equation, CYAN),
    indicate(richProfit.equation, PINK)
  );

  // ============================================================
  // BEAT 23 — PROFIT RISES FROM ZERO TO TWELVE
  // ============================================================

  await until(S(23));

  const counterDuration = Math.min(
    0.20,
    Math.max(
      0.08,
      (E(23) - S(23) - 0.25) / 12
    )
  );

  for (let value = 1; value <= 12; value++) {
    const nextValue = txt(
      `${value} coins`,
      23,
      GOLD,
      PX + PW * 0.23,
      PANEL_BOTTOM + 0.35,
      PW * 0.41
    );

    await play(
      new M.Transform(
        profitCounter,
        nextValue,
        { runTime: counterDuration }
      )
    );
  }

  // ============================================================
  // BEAT 24 — ONE SIMPLEX STEP, A REAL IMPROVEMENT
  // ============================================================

  await until(S(24));

  const improvementText = txt(
    '0 → 12 coins',
    P ? 32 : 34,
    GOLD,
    PX,
    PY - 1.12,
    PW - 0.65
  );

  await play(
    new M.Transform(
      totalProfit,
      improvementText,
      { runTime: 0.55 }
    ),
    indicate(currentRing, GOLD)
  );

  await play(
    indicate(profitCounter, GOLD)
  );

  // The objective line is deliberately omitted here:
  // this narration explains the corner move and profit,
  // not objective-line geometry.

  // ============================================================
  // FINAL RESULT CARD
  // ============================================================

  const resultBg = box(
    PX, PY, PW, PH,
    GOLD, 0.035, 1.6
  );

  const resultHeading = txt(
    'Current corner',
    P ? 26 : 27,
    MUTED,
    PX,
    PANEL_TOP - 0.35
  );

  const resultCorner = txt(
    '(4,0)',
    P ? 43 : 47,
    GOLD,
    PX,
    PANEL_TOP - 1.00
  );

  const resultProfit = txt(
    '12 coins',
    P ? 38 : 42,
    GOLD,
    PX,
    PY + 0.32
  );

  const resultMixerLabel = txt(
    'Mixer space',
    22,
    PURPLE,
    PX,
    PY - 0.43
  );

  const finalMixerY = PY - 1.02;
  const mixerSpacing = P ? 0.80 : 0.72;

  const finalMixerSlots = [];

  for (let j = 0; j < 5; j++) {
    const x = PX + (j - 2) * mixerSpacing;

    finalMixerSlots.push(
      box(
        x,
        finalMixerY,
        0.58,
        0.47,
        j < 4 ? PURPLE : GREEN,
        0.045,
        j < 4 ? 1.4 : 2.7
      )
    );

    if (j < 4) {
      finalMixerSlots.push(
        box(
          x,
          finalMixerY,
          0.43,
          0.31,
          CYAN,
          0.88,
          1
        )
      );
    }
  }

  const freeLabel = txt(
    '1 slot still free',
    23,
    GREEN,
    PX,
    PANEL_BOTTOM + 0.35
  );

  const resultCard = new M.VGroup(
    resultBg,
    resultHeading,
    resultCorner,
    resultProfit,
    resultMixerLabel,
    ...finalMixerSlots,
    freeLabel
  );

  const freePulse = box(
    PX + 2 * mixerSpacing,
    finalMixerY,
    0.70,
    0.59,
    GREEN,
    0,
    2.8
  );

  // ============================================================
  // BEAT 25 — ONE MIXER SLOT IS STILL AVAILABLE
  // ============================================================

  await until(S(25));

  await play(
    fadeOut(profitBase),
    fadeOut(standardProfit.group),
    fadeOut(richProfit.group),
    fadeOut(totalProfit),
    fadeOut(counterBase),
    fadeOut(profitCounter)
  );

  await play(
    fadeIn(resultCard, 0.65)
  );

  await play(
    new M.Create(freePulse, {
      runTime: 0.45
    }),
    indicate(freeLabel, GREEN, 0.85)
  );

  // ============================================================
  // BEAT 26 — RECAP THE CURRENT PLAN AND PROFIT
  // ============================================================

  await until(S(26));

  await play(
    indicate(currentRing, GOLD),
    indicate(resultCorner, GOLD)
  );

  await play(
    indicate(resultProfit, GOLD)
  );

  // ============================================================
  // BEAT 27 — PREPARE TO UPDATE THE TABLEAU
  // ============================================================

  await until(S(27));

  // Keep the graph and final result visible.
  // Only introduce the next action, not the pivot calculation.

  const tableauNext = txt(
    'Next: update the tableau',
    P ? 23 : 24,
    WHITE,
    PX,
    PANEL_TOP - 0.35,
    PW - 0.60
  );

  await play(
    new M.Transform(
      resultHeading,
      tableauNext,
      { runTime: 0.55 }
    ),
    fadeOut(freePulse, 0.35)
  );

  await play(
    indicate(resultCorner, GOLD),
    indicate(currentRing, GOLD)
  );

  // ============================================================
  // CLEAN EXIT
  // ============================================================

  await until(
    E(27)
  );

  await play(
    fadeOut(gridGroup, 0.40),
    fadeOut(axisX, 0.40),
    fadeOut(axisY, 0.40),
    fadeOut(axisTicks, 0.40),
    fadeOut(xLabel, 0.40),
    fadeOut(yLabel, 0.40),

    fadeOut(feasible, 0.40),
    fadeOut(constraintX, 0.40),
    fadeOut(constraintY, 0.40),
    fadeOut(constraintMixer, 0.40),

    fadeOut(labelX, 0.40),
    fadeOut(labelY, 0.40),
    fadeOut(labelMixer, 0.40),

    ...corners.map(c => fadeOut(c.group, 0.40)),
    ...movementTraces.map(m => fadeOut(m, 0.40)),

    fadeOut(currentHalo, 0.40),
    fadeOut(currentRing, 0.40),
    fadeOut(currentDot, 0.40),

    fadeOut(resultCard, 0.40)
  );
}
