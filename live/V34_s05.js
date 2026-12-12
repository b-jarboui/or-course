// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const WHITE = "#F1F5F9";
  const MUTED = "#94A3B8";
  const CYAN = "#38BDF8";
  const PINK = "#F472B6";
  const BLUE = "#38BDF8";
  const GOLD = "#FBBF24";
  const GREEN = "#4ADE80";
  const ORANGE = "#FB923C";
  const PANEL = "#111E30";
  const GRID = "#34465D";

  const W = P ? 8 : 14.22;
  const H = P ? 14.22 : 8;

  // The supplied engine header does not include the complete helper
  // implementations. This module uses standard manim-web Mobjects.
  // Project-specific browser rendering has not been tested.

  const active = new Set();
  const pending = [];

  const point = (x, y) => [x, y, 0];

  function text(value, x, y, size = 30, color = WHITE,
                maxWidth = W - 1.1, maxHeight = 0.6) {
    const obj = new M.Text({
      text: value,
      fontSize: size,
      color
    });

    obj.moveTo(point(x, y));

    pending.push(async () => {
      if (typeof obj.waitForRender === "function") {
        await obj.waitForRender();
      }

      const w = typeof obj.getWidth === "function"
        ? obj.getWidth()
        : 0;

      const h = typeof obj.getHeight === "function"
        ? obj.getHeight()
        : 0;

      const factor = Math.min(
        1,
        w > 0 ? maxWidth / w : 1,
        h > 0 ? maxHeight / h : 1
      );

      if (factor < 1) obj.scale(factor);
      obj.moveTo(point(x, y));
    });

    return obj;
  }

  function line(x1, y1, x2, y2, color = WHITE, width = 2) {
    return new M.Line({
      start: point(x1, y1),
      end: point(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function rect(x, y, w, h, color = GRID, fill = 0, stroke = 2) {
    const obj = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: stroke
    });

    obj.setFill(fill > 0 ? PANEL : color, fill);
    obj.moveTo(point(x, y));
    return obj;
  }

  function dot(x, y, r = 0.06, color = GOLD) {
    const obj = new M.Circle({
      radius: r,
      color,
      strokeWidth: 0
    });

    obj.setFill(color, 1);
    obj.moveTo(point(x, y));
    return obj;
  }

  function group(...objects) {
    return new M.VGroup(...objects);
  }

  function fadeIn(obj, duration = 0.42) {
    return new M.FadeIn(obj, { duration });
  }

  function fadeOut(obj, duration = 0.35) {
    return new M.FadeOut(obj, { duration });
  }

  function indicate(obj, color = GOLD) {
    return new M.Indicate(obj, {
      color,
      scaleFactor: 1.035,
      duration: 0.65
    });
  }

  async function change(add = [], remove = [], emphasis = []) {
    const outgoing = remove.filter(obj => active.has(obj));
    const incoming = add.filter(obj => !active.has(obj));

    const animations = [
      ...outgoing.map(obj => fadeOut(obj)),
      ...incoming.map(obj => fadeIn(obj)),
      ...emphasis
    ];

    if (animations.length) await play(...animations);

    outgoing.forEach(obj => active.delete(obj));
    incoming.forEach(obj => active.add(obj));
  }

  async function pulse(obj, color = GOLD) {
    await play(indicate(obj, color));
  }

  // ------------------------------------------------------------
  // Opening question
  // ------------------------------------------------------------

  const openingBox = rect(
    0, 0,
    P ? 6.7 : 10.8,
    P ? 5.2 : 3.8,
    GRID, 0.96
  );

  const openingLabel = text(
    "SELECTED WIRING PATH",
    0, P ? 1.85 : 1.27,
    27, MUTED
  );

  const openingDeadline = text(
    "8 days",
    0, P ? 0.72 : 0.53,
    72, GOLD,
    P ? 5.8 : 8.5,
    P ? 1.05 : 0.82
  );

  const openingQuestion = text(
    "What is the chance?",
    0, P ? -0.65 : -0.49,
    42, WHITE,
    P ? 6.0 : 9.5,
    0.72
  );

  const openingProbability = text(
    "?",
    0, P ? -1.8 : -1.24,
    60, CYAN,
    2, 0.74
  );

  const opening = group(
    openingBox,
    openingLabel,
    openingDeadline,
    openingQuestion,
    openingProbability
  );

  // ------------------------------------------------------------
  // Normal distribution: mean = 7, standard deviation = 2/3
  // ------------------------------------------------------------

  const mean = 7;
  const sigma = 2 / 3;

  const minDay = 4.25;
  const maxDay = 9.75;

  const graphWidth = P ? 6.35 : 11.35;
  const graphCenter = P ? 0.02 : 0.0;
  const graphBase = P ? 0.70 : -0.91;
  const graphHeight = P ? 4.05 : 2.91;

  const graphLeft = graphCenter - graphWidth / 2;
  const graphRight = graphCenter + graphWidth / 2;
  const graphTop = graphBase + graphHeight;

  function gx(day) {
    return graphLeft
      + (day - minDay) / (maxDay - minDay) * graphWidth;
  }

  function density(day) {
    const z = (day - mean) / sigma;
    return Math.exp(-0.5 * z * z) /
      (sigma * Math.sqrt(2 * Math.PI));
  }

  const peakDensity = density(mean);

  function gy(day) {
    return graphBase + graphHeight * density(day) / peakDensity;
  }

  function curvePoints(from, to, samples = 100) {
    const points = [];

    for (let i = 0; i <= samples; i++) {
      const day = from + (to - from) * i / samples;
      points.push(point(gx(day), gy(day)));
    }

    return points;
  }

  function area(from, to, color, opacity) {
    const vertices = [
      point(gx(from), graphBase),
      ...curvePoints(from, to, 100),
      point(gx(to), graphBase)
    ];

    const obj = new M.Polygon({
      vertices,
      color,
      strokeWidth: 0
    });

    obj.setFill(color, opacity);
    return obj;
  }

  const curveVertices = curvePoints(minDay, maxDay, 140);
  const curveSegments = [];

  for (let i = 0; i < curveVertices.length - 1; i++) {
    const a = curveVertices[i];
    const b = curveVertices[i + 1];

    curveSegments.push(
      line(a[0], a[1], b[0], b[1], WHITE, 3.2)
    );
  }

  const bellCurve = group(...curveSegments);

  const xAxis = group(
    line(graphLeft - 0.08, graphBase,
         graphRight + 0.13, graphBase, MUTED, 2),

    line(graphRight + 0.13, graphBase,
         graphRight - 0.04, graphBase + 0.09, MUTED, 2),

    line(graphRight + 0.13, graphBase,
         graphRight - 0.04, graphBase - 0.09, MUTED, 2)
  );

  const yAxis = group(
    line(graphLeft, graphBase,
         graphLeft, graphTop + 0.12, MUTED, 1.5),

    line(graphLeft, graphTop + 0.12,
         graphLeft - 0.09, graphTop - 0.05, MUTED, 1.5),

    line(graphLeft, graphTop + 0.12,
         graphLeft + 0.09, graphTop - 0.05, MUTED, 1.5)
  );

  const densityLabel = text(
    "Probability density",
    graphLeft + (P ? 1.28 : 1.45),
    graphTop + 0.34,
    22, MUTED,
    P ? 2.55 : 3.2,
    0.3
  );

  const axisLabel = text(
    "Completion time (days)",
    graphCenter,
    graphBase - (P ? 0.92 : 0.73),
    25, WHITE,
    P ? 5.9 : 7.0,
    0.38
  );

  const axes = group(xAxis, yAxis, densityLabel);

  const graphCaption = text(
    "Approximate completion-time distribution",
    0,
    P ? 5.53 : 2.73,
    26, MUTED,
    W - 1.25,
    0.39
  );

  const wholeArea = area(minDay, maxDay, BLUE, 0.17);

  const totalAreaLabel = group(
    text(
      "All possible outcomes",
      gx(mean),
      graphBase + graphHeight * 0.43,
      28, WHITE,
      P ? 3.7 : 5.0,
      0.4
    ),

    text(
      "Total probability = 1",
      gx(mean),
      graphBase + graphHeight * 0.29,
      25, CYAN,
      P ? 3.3 : 4.3,
      0.36
    )
  );

  function marker(day, color, width = 3, height = graphHeight) {
    const x = gx(day);

    return group(
      line(x, graphBase, x, graphBase + height, color, width),
      line(x, graphBase - 0.09, x, graphBase + 0.09, color, width)
    );
  }

  const meanMarker = marker(mean, CYAN, 2.3);
  const meanNumber = text(
    "7", gx(7), graphBase - 0.29,
    31, CYAN, 0.55, 0.35
  );

  const meanLabel = text(
    "Mean: 7 days",
    gx(mean) - (P ? 0.65 : 0.85),
    graphTop + 0.24,
    27, CYAN,
    P ? 2.25 : 3.0,
    0.34
  );

  const meanGroup = group(meanMarker, meanNumber, meanLabel);

  const deadline8 = marker(8, GOLD, 3.7);

  const deadline8Number = text(
    "8", gx(8), graphBase - 0.29,
    31, GOLD, 0.55, 0.35
  );

  const deadline8Label = text(
    "Deadline: 8",
    gx(8) + (P ? 0.60 : 0.78),
    graphTop - (P ? 0.43 : 0.21),
    28, GOLD,
    P ? 2.15 : 3.0,
    0.4
  );

  const deadline8Group = group(
    deadline8,
    deadline8Number,
    deadline8Label
  );

  const left8 = area(minDay, 8, BLUE, 0.49);
  const right8 = area(8, maxDay, ORANGE, 0.46);

  const onTimeLabel = text(
    "Finish by day 8",
    gx(mean) - (P ? 0.50 : 1.15),
    graphBase + graphHeight * 0.38,
    27, WHITE,
    P ? 2.6 : 4.2,
    0.40
  );

  const lateX = gx(8) + (P ? 0.95 : 1.48);
  const lateY = graphBase + graphHeight * 0.52;

  const lateLabel = text(
    "After day 8",
    lateX, lateY,
    25, ORANGE,
    P ? 1.85 : 2.8,
    0.38
  );

  const lateLeader = group(
    line(
      lateX - (P ? 0.22 : 0.43),
      lateY - 0.25,
      gx(8.16),
      graphBase + graphHeight * 0.20,
      ORANGE, 1.5
    ),

    dot(
      gx(8.16),
      graphBase + graphHeight * 0.20,
      0.045,
      ORANGE
    )
  );

  const lateAnnotation = group(lateLabel, lateLeader);

  // ------------------------------------------------------------
  // Distance from the mean and standardisation
  // ------------------------------------------------------------

  const lowerY = P ? -2.35 : -2.32;
  const lowerSubY = P ? -3.47 : -2.79;

  const bracketY = graphBase - 0.49;

  const distanceBracket = group(
    line(gx(7), bracketY, gx(8), bracketY, GOLD, 2.5),

    line(gx(7), bracketY - 0.07,
         gx(7), bracketY + 0.07, GOLD, 2.5),

    line(gx(8), bracketY - 0.07,
         gx(8), bracketY + 0.07, GOLD, 2.5)
  );

  const distanceQuestion = text(
    "Distance from the mean",
    0, lowerY,
    36, WHITE,
    W - 1.4,
    0.55
  );

  const deadlineValue = text(
    "Deadline = 8 days",
    P ? 0 : -2.7,
    P ? -1.92 : lowerY,
    34, GOLD,
    P ? 6.1 : 5.0,
    0.5
  );

  const meanValue = text(
    "Mean = 7 days",
    P ? 0 : 2.7,
    P ? -2.86 : lowerY,
    34, CYAN,
    P ? 6.1 : 5.0,
    0.5
  );

  const distanceResult = text(
    "8 − 7 = 1 day",
    0, lowerY,
    49, GOLD,
    W - 1.25,
    P ? 0.75 : 0.59
  );

  const distanceMeaning = text(
    "Is one extra day a lot?",
    0, lowerSubY,
    27, MUTED,
    W - 1.3,
    0.36
  );

  const sigmaLabel = text(
    "Standard deviation = 2/3 day",
    0, lowerY,
    37, CYAN,
    W - 1.25,
    0.58
  );

  const scaleMeaning = text(
    "Measure the distance using uncertainty",
    0, lowerSubY,
    25, MUTED,
    W - 1.25,
    0.36
  );

  const sigmaBracketY = graphBase + graphHeight * 0.12;

  const sigmaBracket = group(
    line(gx(7), sigmaBracketY,
         gx(7 + sigma), sigmaBracketY, CYAN, 2.5),

    line(gx(7), sigmaBracketY - 0.08,
         gx(7), sigmaBracketY + 0.08, CYAN, 2.5),

    line(gx(7 + sigma), sigmaBracketY - 0.08,
         gx(7 + sigma), sigmaBracketY + 0.08, CYAN, 2.5)
  );

  const sigmaBracketLabel = text(
    "2/3 day",
    (gx(7) + gx(7 + sigma)) / 2,
    sigmaBracketY + 0.26,
    23, CYAN,
    P ? 1.2 : 1.65,
    0.32
  );

  const sigmaVisual = group(sigmaBracket, sigmaBracketLabel);

  const formulaY = P ? -2.52 : -2.17;

  const formulaName = text(
    "z =",
    P ? -2.35 : -3.35,
    formulaY,
    44, WHITE,
    1.1, 0.57
  );

  const fractionCenter = P ? 0.30 : 0.35;

  const fractionNumerator = text(
    "Deadline − Mean",
    fractionCenter,
    formulaY + (P ? 0.56 : 0.35),
    31, GOLD,
    P ? 4.3 : 5.1,
    P ? 0.47 : 0.34
  );

  const fractionBar = line(
    fractionCenter - (P ? 2.15 : 2.55),
    formulaY,
    fractionCenter + (P ? 2.15 : 2.55),
    formulaY,
    WHITE, 2.1
  );

  const fractionDenominator = text(
    "Standard deviation",
    fractionCenter,
    formulaY - (P ? 0.56 : 0.35),
    30, CYAN,
    P ? 4.3 : 5.1,
    P ? 0.47 : 0.34
  );

  const generalFormula = group(
    formulaName,
    fractionNumerator,
    fractionBar,
    fractionDenominator
  );

  function arithmetic(main, secondary = "", color = WHITE) {
    const parts = [
      text(
        main, 0, lowerY,
        50, color,
        W - 1.3,
        P ? 0.84 : 0.65
      )
    ];

    if (secondary) {
      parts.push(
        text(
          secondary, 0, lowerSubY,
          26, MUTED,
          W - 1.4,
          0.37
        )
      );
    }

    return group(...parts);
  }

  const calc17 = arithmetic(
    "z = 1 ÷ (2/3)",
    "Divide by the path standard deviation"
  );

  const calc18 = arithmetic(
    "z = 1 × (3/2)",
    "Turn the fraction upside down"
  );

  const calc19 = arithmetic(
    "z = 3/2"
  );

  const calc20 = arithmetic(
    "z = 1.5",
    "",
    GOLD
  );

  const zDistance = arithmetic(
    "1.5 standard deviations",
    "Above the estimated mean",
    GOLD
  );

  const zDefinition = group(
    text(
      "z-score = 1.5",
      0, lowerY,
      47, GOLD,
      W - 1.35,
      0.68
    ),

    text(
      "Distance measured in standard deviations",
      0, lowerSubY,
      26, WHITE,
      W - 1.35,
      0.38
    )
  );

  // ------------------------------------------------------------
  // Magnified standard normal cumulative probability table
  // ------------------------------------------------------------

  const tableW = P ? 6.55 : 10.55;
  const tableH = P ? 5.50 : 3.45;

  const tableX = 0;
  const tableY = P ? 0.85 : 0.12;

  const cols = 4;
  const rows = 4;
  const cw = tableW / cols;
  const rh = tableH / rows;

  const tableLeft = tableX - tableW / 2;
  const tableTop = tableY + tableH / 2;

  function cellX(c) {
    return tableLeft + cw * (c + 0.5);
  }

  function cellY(r) {
    return tableTop - rh * (r + 0.5);
  }

  const tableTitle = text(
    "Standard normal probability table",
    0,
    P ? 4.75 : 2.47,
    39, WHITE,
    W - 1.05,
    P ? 0.65 : 0.5
  );

  const tableSubtitle = text(
    "Cumulative area to the left of z",
    0,
    P ? 4.04 : 1.96,
    26, MUTED,
    W - 1.2,
    0.36
  );

  const tableBackground = rect(
    tableX, tableY,
    tableW, tableH,
    GRID, 0.95, 2
  );

  const gridLines = [];

  for (let c = 1; c < cols; c++) {
    const x = tableLeft + c * cw;

    gridLines.push(
      line(x, tableTop, x, tableTop - tableH, GRID, 1.4)
    );
  }

  for (let r = 1; r < rows; r++) {
    const y = tableTop - r * rh;

    gridLines.push(
      line(tableLeft, y, tableLeft + tableW, y, GRID, 1.4)
    );
  }

  const tableGrid = group(...gridLines);

  // Genuine cumulative normal probabilities.
  // The requested entry remains hidden until sentence 26.
  const values = [
    ["z",   "0.00",   "0.01",   "0.02"],
    ["1.4", "0.9192", "0.9207", "0.9222"],
    ["1.5", "",       "0.9345", "0.9357"],
    ["1.6", "0.9452", "0.9463", "0.9474"]
  ];

  const cellTexts = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const value = values[r][c];
      if (!value) continue;

      const color = r === 0 || c === 0
        ? CYAN
        : WHITE;

      cellTexts.push(
        text(
          value, cellX(c), cellY(r),
          P ? 30 : 36,
          color,
          cw - 0.22,
          rh * 0.54
        )
      );
    }
  }

  const table = group(
    tableBackground,
    tableGrid,
    ...cellTexts
  );

  const tableHeading = group(tableTitle, tableSubtitle);

  const rowHighlight = rect(
    tableX,
    cellY(2),
    tableW - 0.09,
    rh - 0.08,
    CYAN, 0, 2.7
  );

  const columnHighlight = rect(
    cellX(1),
    tableY,
    cw - 0.09,
    tableH - 0.09,
    GOLD, 0, 2.7
  );

  const targetCell = rect(
    cellX(1),
    cellY(2),
    cw - 0.14,
    rh - 0.13,
    GREEN, 0.93, 3
  );

  const targetValue = text(
    "0.9332",
    cellX(1),
    cellY(2),
    P ? 36 : 44,
    GREEN,
    cw - 0.25,
    rh * 0.57
  );

  const tableAnswer = group(targetCell, targetValue);

  const tableLookup = text(
    "Row 1.5  •  Column 0.00",
    0,
    P ? -2.75 : -2.03,
    30, GOLD,
    W - 1.15,
    0.45
  );

  const percentConversion = group(
    text(
      "0.9332 × 100",
      0,
      P ? -3.32 : -2.12,
      48, WHITE,
      W - 1.3,
      0.63
    ),

    text(
      "Convert probability into a percentage",
      0,
      P ? -4.18 : -2.70,
      25, MUTED,
      W - 1.3,
      0.36
    )
  );

  // ------------------------------------------------------------
  // Eight-day probability result
  // ------------------------------------------------------------

  const percent93 = group(
    text(
      "93.32%",
      gx(mean) - (P ? 0.55 : 1.10),
      graphBase + graphHeight * 0.44,
      62, WHITE,
      P ? 2.45 : 3.8,
      P ? 0.72 : 0.64
    ),

    text(
      "By day 8",
      gx(mean) - (P ? 0.55 : 1.10),
      graphBase + graphHeight * 0.25,
      25, WHITE,
      P ? 2.25 : 3.4,
      0.35
    )
  );

  const result93 = group(
    text(
      "About 93% chance",
      0, lowerY,
      44, GREEN,
      W - 1.35,
      0.65
    ),

    text(
      "Normal estimate for the selected wiring path",
      0, lowerSubY,
      25, MUTED,
      W - 1.35,
      0.36
    )
  );

  // ------------------------------------------------------------
  // Seven-day student exercise
  // ------------------------------------------------------------

  const deadline7 = marker(7, GOLD, 3.7);

  const deadline7Number = text(
    "7", gx(7), graphBase - 0.29,
    31, GOLD, 0.55, 0.35
  );

  const deadline7Label = text(
    "Deadline: 7",
    gx(7) + (P ? 0.93 : 1.35),
    graphTop + 0.24,
    27, GOLD,
    P ? 2.05 : 2.8,
    0.35
  );

  const deadline7MeanLabel = text(
    "Mean: 7",
    gx(7) - (P ? 1.10 : 1.45),
    graphTop + 0.24,
    26, CYAN,
    P ? 1.75 : 2.6,
    0.35
  );

  const deadline7Group = group(
    deadline7,
    deadline7Number,
    deadline7Label,
    deadline7MeanLabel
  );

  const yourTurnIntro = text(
    "YOUR TURN",
    0, lowerY,
    46, GOLD,
    W - 1.5,
    0.67
  );

  const question7 = group(
    text(
      "What if the deadline is 7 days?",
      0, lowerY,
      37, WHITE,
      W - 1.25,
      0.59
    ),

    text(
      "Find the new z-score",
      0, lowerSubY,
      27, GOLD,
      W - 1.3,
      0.37
    )
  );

  const cardY = P ? -3.03 : -2.35;
  const cardW = P ? 6.65 : 10.75;
  const cardH = P ? 4.25 : 1.39;
  const cardTextX = P ? 0 : -0.68;

  const turnCard = group(
    rect(0, cardY, cardW, cardH, GOLD, 0.98, 2.2),

    text(
      "YOUR TURN",
      cardTextX,
      cardY + (P ? 1.45 : 0.42),
      30, GOLD,
      P ? 5.8 : 7.3,
      0.42
    ),

    text(
      "z = (7 − 7) ÷ (2/3) = ?",
      cardTextX,
      cardY + (P ? 0.38 : -0.02),
      42, WHITE,
      P ? 5.85 : 7.65,
      P ? 0.71 : 0.47
    ),

    text(
      "Work it out on paper",
      cardTextX,
      cardY - (P ? 0.43 : 0.43),
      23, MUTED,
      P ? 5.8 : 7.2,
      0.31
    )
  );

  const ringX = P ? 0 : 4.39;
  const ringY = P ? cardY - 1.37 : cardY;
  const ringRadius = P ? 0.51 : 0.43;

  const countdownDots = [];

  for (let k = 0; k < 7; k++) {
    const angle = Math.PI / 2 - k * 2 * Math.PI / 7;

    countdownDots.push(
      dot(
        ringX + ringRadius * Math.cos(angle),
        ringY + ringRadius * Math.sin(angle),
        P ? 0.076 : 0.062,
        GOLD
      )
    );
  }

  const countdownCenter = text(
    "Think",
    ringX, ringY,
    16, MUTED,
    P ? 0.66 : 0.55,
    0.23
  );

  const checkTogether = text(
    "Let us check together",
    0, lowerY,
    39, WHITE,
    W - 1.35,
    0.57
  );

  const calc7a = arithmetic(
    "7 − 7 = 0",
    "Subtract the estimated mean"
  );

  const calc7b = arithmetic(
    "z = 0 ÷ (2/3) = 0",
    "",
    GOLD
  );

  const zeroLabel = text(
    "z = 0",
    gx(mean) + (P ? 1.30 : 2.05),
    graphBase + graphHeight * 0.73,
    39, GOLD,
    P ? 1.7 : 2.8,
    0.50
  );

  const zeroLeader = line(
    gx(mean) + (P ? 0.79 : 1.37),
    graphBase + graphHeight * 0.73,
    gx(mean) + 0.05,
    graphBase + graphHeight * 0.73,
    GOLD, 1.8
  );

  const zeroAnnotation = group(zeroLabel, zeroLeader);

  const left7 = area(minDay, 7, BLUE, 0.49);

  const right7 = area(7, maxDay, ORANGE, 0.21);

  const halfLeftLabel = text(
    "50%",
    gx(7) - (P ? 0.54 : 0.98),
    graphBase + graphHeight * 0.36,
    52, WHITE,
    P ? 1.13 : 2.2,
    0.65
  );

  const halfRightLabel = text(
    "50%",
    gx(7) + (P ? 0.54 : 0.98),
    graphBase + graphHeight * 0.36,
    47, MUTED,
    P ? 1.13 : 2.2,
    0.59
  );

  const result50 = group(
    text(
      "Normal estimate: 50%",
      0, lowerY,
      44, GREEN,
      W - 1.35,
      0.67
    ),

    text(
      "Finishing by day 7",
      0, lowerSubY,
      27, MUTED,
      W - 1.3,
      0.38
    )
  );

  const comparison = group(
    text(
      "Day 7: 50%   →   Day 8: 93.32%",
      0, lowerY,
      39, WHITE,
      W - 1.25,
      0.64
    ),

    text(
      "A later deadline increases the area to its left",
      0, lowerSubY,
      25, MUTED,
      W - 1.3,
      0.37
    )
  );

  // ------------------------------------------------------------
  // Final recap and limitations
  // ------------------------------------------------------------

  const recapRule = group(
    text(
      "z = (Deadline − Mean) ÷ Standard deviation",
      0, lowerY,
      36, WHITE,
      W - 1.3,
      0.57
    ),

    text(
      "Measure the distance in standard deviations",
      0, lowerSubY,
      25, MUTED,
      W - 1.3,
      0.36
    )
  );

  const recapArea = group(
    text(
      "Find the area to the left of z",
      0, lowerY,
      39, CYAN,
      W - 1.3,
      0.59
    ),

    text(
      "Use the standard normal probability table",
      0, lowerSubY,
      25, MUTED,
      W - 1.3,
      0.36
    )
  );

  const warningEstimate = group(
    text(
      "Estimate, not a guarantee",
      0, lowerY,
      40, GOLD,
      W - 1.3,
      0.62
    ),

    text(
      "93.32% is a normal approximation",
      0, lowerSubY,
      25, MUTED,
      W - 1.3,
      0.36
    )
  );

  const warningActivity = group(
    text(
      "Only one uncertain activity",
      0, lowerY,
      38, GOLD,
      W - 1.3,
      0.58
    ),

    text(
      "The normal approximation may be inaccurate",
      0, lowerSubY,
      25, WHITE,
      W - 1.3,
      0.37
    )
  );

  const finalNote = group(
    text(
      "Normal approximation for selected path",
      0, lowerY,
      35, WHITE,
      W - 1.3,
      0.56
    ),

    text(
      "Next: check the path assumption",
      0, lowerSubY,
      27, GOLD,
      W - 1.3,
      0.38
    )
  );

  await Promise.all(pending.map(prepare => prepare()));

  // ============================================================
  // SENTENCE-SYNCHRONISED BEATS
  // ============================================================

  // 0: Now we reach the main question of this lesson.
  await until(S(0));
  await change([opening]);

  // 1: What is the approximate chance of meeting the eight-day deadline?
  await until(S(1));
  await pulse(openingDeadline, GOLD);

  // 2: Look at this smooth curve.
  await until(S(2));
  await change(
    [axes, bellCurve],
    [opening]
  );

  // 3: It represents an approximate distribution of completion times
  // for our selected wiring path.
  await until(S(3));
  await change([graphCaption]);

  // 4: The horizontal axis shows completion time in days.
  await until(S(4));
  await change(
    [axisLabel],
    [],
    [indicate(xAxis, CYAN)]
  );

  // 5: The area under the whole curve represents all possible
  // outcomes in this approximation.
  await until(S(5));
  await change([wholeArea, totalAreaLabel]);

  // 6: The centre is at seven days, our estimated mean.
  await until(S(6));
  await change(
    [meanGroup],
    [totalAreaLabel]
  );

  // 7: Now look at the gold vertical line at day eight.
  await until(S(7));
  await change([deadline8Group]);

  // 8: The area to its left represents finishing by day eight.
  await until(S(8));
  await change(
    [left8, onTimeLabel],
    [wholeArea]
  );

  // 9: The area to its right represents finishing after day eight.
  await until(S(9));
  await change([right8, lateAnnotation]);

  // 10: To calculate the area, we first measure the distance
  // from the mean.
  await until(S(10));
  await change(
    [distanceBracket, distanceQuestion],
    [onTimeLabel, lateAnnotation, left8, right8]
  );

  // 11: Our deadline is eight days.
  await until(S(11));
  await change(
    [deadlineValue],
    [distanceQuestion],
    [indicate(deadline8Label, GOLD)]
  );

  // 12: Our mean is seven days.
  await until(S(12));
  await change(
    [meanValue],
    [],
    [indicate(meanLabel, CYAN)]
  );

  // 13: Eight minus seven equals one day.
  await until(S(13));
  await change(
    [distanceResult],
    [deadlineValue, meanValue],
    [indicate(distanceBracket, GOLD)]
  );

  // 14: But is one extra day a large or small amount?
  await until(S(14));
  await change(
    [distanceMeaning],
    [],
    [indicate(distanceResult, GOLD)]
  );

  // 15: That depends on the uncertainty of the path duration.
  await until(S(15));
  await change(
    [sigmaLabel, sigmaVisual, scaleMeaning],
    [distanceResult, distanceMeaning, distanceBracket]
  );

  // 16: So we divide this distance by the standard deviation.
  await until(S(16));
  await change(
    [generalFormula],
    [sigmaLabel, scaleMeaning]
  );

  // 17: We calculate one divided by two thirds.
  await until(S(17));
  await change(
    [calc17],
    [generalFormula]
  );

  // 18: Dividing by two thirds means multiplying by three halves.
  await until(S(18));
  await change(
    [calc18],
    [calc17]
  );

  // 19: One times three halves equals three halves.
  await until(S(19));
  await change(
    [calc19],
    [calc18]
  );

  // 20: Three divided by two equals one point five.
  await until(S(20));
  await change(
    [calc20],
    [calc19]
  );

  // 21: So the deadline is one point five standard deviations
  // above the mean.
  await until(S(21));
  await change(
    [zDistance, distanceBracket],
    [calc20, sigmaVisual],
    [indicate(deadline8, GOLD)]
  );

  // 22: This number is called the z-score.
  await until(S(22));
  await change(
    [zDefinition],
    [zDistance]
  );

  // 23: It tells us the distance from the mean in standard deviations.
  await until(S(23));
  await play(
    indicate(distanceBracket, GOLD),
    indicate(zDefinition, CYAN)
  );

  // 24: Now we use a standard normal probability table.
  await until(S(24));
  await change(
    [tableHeading, table],
    [
      axes,
      bellCurve,
      graphCaption,
      axisLabel,
      meanGroup,
      deadline8Group,
      distanceBracket,
      zDefinition
    ]
  );

  // 25: Look at the row for one point five and the column
  // for zero point zero.
  await until(S(25));
  await change(
    [rowHighlight, columnHighlight, tableLookup]
  );

  // 26: The table gives zero point nine three three two.
  await until(S(26));
  await change(
    [tableAnswer],
    [],
    [indicate(tableLookup, GREEN)]
  );

  // 27: Multiply this number by one hundred to express it
  // as a percentage.
  await until(S(27));
  await change(
    [percentConversion],
    [tableLookup]
  );

  // 28: The result is ninety-three point three two percent.
  await until(S(28));
  await change(
    [
      left8,
      right8,
      axes,
      bellCurve,
      graphCaption,
      axisLabel,
      meanGroup,
      deadline8Group,
      percent93
    ],
    [
      tableHeading,
      table,
      rowHighlight,
      columnHighlight,
      tableAnswer,
      percentConversion
    ]
  );

  // 29: So our approximate chance of finishing the selected path
  // by day eight is about ninety-three percent.
  await until(S(29));
  await change([result93]);

  // 30: Your turn.
  await until(S(30));
  await change(
    [yourTurnIntro],
    [result93]
  );

  // 31: If we keep the same path, what is the estimated chance
  // of finishing by day seven?
  await until(S(31));
  await change(
    [deadline7Group, question7],
    [
      deadline8Group,
      meanGroup,
      left8,
      right8,
      percent93,
      yourTurnIntro
    ]
  );

  // 32: Seven seconds of silence.
  // Keep the graph visible, but do not reveal the answer.
  await until(S(32));
  await change(
    [turnCard, countdownCenter, ...countdownDots],
    [question7]
  );

  const pauseStart = S(32);
  const pauseEnd = E(32);
  const pauseLength = pauseEnd - pauseStart;

  for (let k = 0; k < countdownDots.length; k++) {
    const scheduled = pauseStart + pauseLength * (k + 0.82) / 7;

    await until(scheduled);
    await play(
      fadeOut(
        countdownDots[k],
        Math.min(0.18, pauseLength / 14)
      )
    );

    active.delete(countdownDots[k]);
  }

  await until(E(32));

  // 33: Let us check together.
  await until(S(33));
  await change(
    [checkTogether],
    [turnCard, countdownCenter]
  );

  // 34: Seven minus seven equals zero.
  await until(S(34));
  await change(
    [calc7a],
    [checkTogether]
  );

  // 35: Zero divided by two thirds equals zero.
  await until(S(35));
  await change(
    [calc7b],
    [calc7a]
  );

  // 36: A z-score of zero is at the centre of the normal curve.
  await until(S(36));
  await change(
    [zeroAnnotation],
    [],
    [indicate(deadline7, GOLD)]
  );

  // 37: Exactly half of the area lies to its left.
  await until(S(37));
  await change(
    [left7, right7, halfLeftLabel, halfRightLabel],
    [zeroAnnotation]
  );

  // 38: So the normal estimate is fifty percent.
  await until(S(38));
  await change(
    [result50],
    [calc7b],
    [indicate(halfLeftLabel, GREEN)]
  );

  // 39: Notice how moving the deadline changes the shaded area.
  await until(S(39));
  await change(
    [
      meanGroup,
      deadline8Group,
      left8,
      right8,
      percent93,
      comparison
    ],
    [
      deadline7Group,
      left7,
      right7,
      halfLeftLabel,
      halfRightLabel,
      result50
    ]
  );

  // 40: Remember, subtract the path mean from the deadline
  // and divide by the path standard deviation.
  await until(S(40));
  await change(
    [recapRule],
    [comparison]
  );

  // 41: Then find the probability to the left of that z-score.
  await until(S(41));
  await change(
    [recapArea],
    [recapRule],
    [indicate(percent93, CYAN)]
  );

  // 42: These percentages are estimates, not guarantees.
  await until(S(42));
  await change(
    [warningEstimate],
    [recapArea]
  );

  // 43: With only one uncertain activity here, the normal
  // approximation may be inaccurate.
  await until(S(43));
  await change(
    [warningActivity],
    [warningEstimate]
  );

  // 44: Next, we check another important assumption
  // behind our calculation.
  await until(S(44));
  await change(
    [finalNote],
    [warningActivity]
  );

  // Clear every remaining Mobject before the next step.
  await until(Math.max(S(44), E(44) - 0.45));

  const remaining = [...active];

  if (remaining.length) {
    await play(
      ...remaining.map(obj => fadeOut(obj, 0.38))
    );
  }

  active.clear();
}
