// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Layout and palette.
  // Uses the supplied engine contract; runtime rendering has not been tested.
  const BLUE = "#38BDF8";
  const ORANGE = "#FB923C";
  const GOLD = "#FACC15";
  const GREEN = "#4ADE80";
  const WHITE = "#F1F5F9";
  const MUTED = "#94A3B8";
  const EDGE = "#64748B";
  const PANEL = "#142338";
  const RED = "#FB7185";

  const visible = new Set();

  const pt = (x, y) => [x, y, 0];

  function txt(value, size, color, x, y) {
    const obj = new M.Text({
      text: String(value),
      fontSize: size,
      color
    });
    obj.moveTo(pt(x, y));
    return obj;
  }

  function rect(x, y, w, h, color, opacity = 0.94, stroke = 2) {
    const obj = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: stroke
    });
    obj.setFill(PANEL, opacity);
    obj.moveTo(pt(x, y));
    return obj;
  }

  function line(x1, y1, x2, y2, color, stroke = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: stroke
    });
  }

  function group(...objects) {
    return new M.VGroup(...objects);
  }

  function fadeIn(obj) {
    visible.add(obj);
    return new M.FadeIn(obj, { duration: 0.42 });
  }

  function fadeOut(obj) {
    visible.delete(obj);
    return new M.FadeOut(obj, { duration: 0.35 });
  }

  function pulse(obj, color = GOLD) {
    return new M.Indicate(obj, {
      color,
      scaleFactor: 1.035,
      duration: 0.75
    });
  }

  async function replace(oldObj, newObj, ...extra) {
    await play(
      fadeOut(oldObj),
      fadeIn(newObj),
      ...extra
    );
    return newObj;
  }

  async function changeScene(...objects) {
    const previous = Array.from(visible);
    await play(
      ...previous.map(fadeOut),
      ...objects.map(fadeIn)
    );
  }

  // ------------------------------------------------------------
  // PROJECT NETWORK
  // Landscape: left-to-right diamond.
  // Portrait: top-to-bottom diamond.
  // ------------------------------------------------------------

  const NW = P ? 2.65 : 2.85;
  const NH = P ? 1.48 : 1.26;

  const pos = P
    ? {
        layout: [0, 4.65],
        wiring: [-2.05, 2.55],
        benches: [2.05, 2.55],
        inspection: [0, 0.45]
      }
    : {
        layout: [-4.75, 1.10],
        wiring: [0, 2.04],
        benches: [0, 0.10],
        inspection: [4.75, 1.10]
      };

  function activity(name, duration, position, color, estimated = false) {
    const [x, y] = position;

    const box = rect(x, y, NW, NH, color);

    const nameText = txt(
      name,
      P ? 29 : 31,
      WHITE,
      x,
      y + NH * 0.26
    );

    const durationText = txt(
      duration,
      P ? 35 : 37,
      color,
      x,
      y - NH * 0.08
    );

    const qualifier = txt(
      estimated ? "Estimated mean" : "Fixed duration",
      17,
      MUTED,
      x,
      y - NH * 0.36
    );

    return group(box, nameText, durationText, qualifier);
  }

  const layoutNode = activity(
    "Layout",
    "2 days",
    pos.layout,
    WHITE
  );

  const wiringNode = activity(
    "Wiring",
    "4 days",
    pos.wiring,
    BLUE,
    true
  );

  const benchesNode = activity(
    "Benches",
    "3 days",
    pos.benches,
    ORANGE
  );

  const inspectionNode = activity(
    "Inspection",
    "1 day",
    pos.inspection,
    WHITE
  );

  // Connect the outside boundaries of the activity rectangles.
  function boundary(from, toward, padding = 0.06) {
    const dx = toward[0] - from[0];
    const dy = toward[1] - from[1];

    const tx = Math.abs(dx) > 0.00001
      ? (NW / 2 + padding) / Math.abs(dx)
      : Infinity;

    const ty = Math.abs(dy) > 0.00001
      ? (NH / 2 + padding) / Math.abs(dy)
      : Infinity;

    const t = Math.min(tx, ty);

    return [
      from[0] + dx * t,
      from[1] + dy * t,
      0
    ];
  }

  function connector(from, to, color, width = 2.5) {
    return new M.Arrow({
      start: boundary(from, to),
      end: boundary(to, from),
      color,
      strokeWidth: width,
      buff: 0
    });
  }

  function pathConnectors(branch, color, width) {
    return group(
      connector(pos.layout, pos[branch], color, width),
      connector(pos[branch], pos.inspection, color, width)
    );
  }

  const baseWiring = pathConnectors("wiring", EDGE, 2);
  const baseBenches = pathConnectors("benches", EDGE, 2);

  const bluePath = pathConnectors("wiring", BLUE, 4);
  const orangePath = pathConnectors("benches", ORANGE, 4);

  const network = [
    baseWiring,
    baseBenches,
    layoutNode,
    wiringNode,
    benchesNode,
    inspectionNode
  ];

  const networkMessageY = P ? -0.72 : -0.76;

  let networkMessage = txt(
    "Both branches must finish before inspection.",
    P ? 24 : 26,
    MUTED,
    0,
    networkMessageY
  );

  // Calculation rows occupy a separate area below the network.
  const rowY = P ? [-1.95, -3.65] : [-1.35, -2.24];

  function calculationRow(name, expression, index, color) {
    const y = rowY[index];

    if (P) {
      return group(
        rect(0, y, 6.75, 1.30, color, 0.76),
        txt(name, 25, color, 0, y + 0.32),
        txt(expression, 39, WHITE, 0, y - 0.23)
      );
    }

    return group(
      rect(0, y, 12.0, 0.76, color, 0.76),
      txt(name, 27, color, -4.15, y),
      txt(expression, 37, WHITE, 1.25, y)
    );
  }

  let wiringRow;
  let benchesRow;
  let selection;

  // 0: Return to the whole workshop project.
  await until(S(0));
  await play(...network.map(fadeIn));

  // 1: Wiring is only one part of the work.
  await until(S(1));
  await play(pulse(wiringNode, BLUE));

  // 2: The owner needs a completion time for the entire project.
  await until(S(2));
  await play(
    pulse(inspectionNode, GOLD),
    fadeIn(networkMessage)
  );

  // 3: Look at the two paths.
  await until(S(3));
  await play(
    pulse(baseWiring, BLUE),
    pulse(baseBenches, ORANGE)
  );

  // 4: Layout -> Wiring -> Inspection.
  await until(S(4));
  await play(
    fadeIn(bluePath),
    pulse(layoutNode, BLUE),
    pulse(wiringNode, BLUE),
    pulse(inspectionNode, BLUE)
  );

  // 5: Layout -> Benches -> Inspection.
  await until(S(5));
  await play(
    fadeIn(orangePath),
    pulse(benchesNode, ORANGE)
  );

  // 6: Compare their estimated average durations.
  await until(S(6));

  networkMessage = await replace(
    networkMessage,
    txt(
      "Compare estimated mean durations",
      P ? 27 : 29,
      GOLD,
      0,
      networkMessageY
    ),
    fadeOut(orangePath)
  );

  // 7: Start with two days for layout.
  await until(S(7));

  wiringRow = calculationRow(
    "Wiring path",
    "2",
    0,
    BLUE
  );

  await play(
    fadeIn(wiringRow),
    pulse(layoutNode, BLUE)
  );

  // 8: Add the estimated mean of four days for wiring.
  await until(S(8));

  wiringRow = await replace(
    wiringRow,
    calculationRow("Wiring path", "2 + 4", 0, BLUE),
    pulse(wiringNode, BLUE)
  );

  // 9: Two plus four equals six.
  await until(S(9));

  wiringRow = await replace(
    wiringRow,
    calculationRow("Wiring path", "2 + 4 = 6", 0, BLUE)
  );

  // 10: Add one day for inspection.
  await until(S(10));

  wiringRow = await replace(
    wiringRow,
    calculationRow("Wiring path", "6 + 1", 0, BLUE),
    pulse(inspectionNode, BLUE)
  );

  // 11: Six plus one equals seven days.
  await until(S(11));

  wiringRow = await replace(
    wiringRow,
    calculationRow("Wiring path", "6 + 1 = 7 days", 0, BLUE)
  );

  // 12: Estimated mean duration of the wiring path.
  await until(S(12));

  wiringRow = await replace(
    wiringRow,
    calculationRow(
      "Wiring path",
      "2 + 4 + 1 = 7 days",
      0,
      BLUE
    )
  );

  // 13: Now look at the benches path.
  await until(S(13));
  await play(
    fadeOut(bluePath),
    fadeIn(orangePath),
    pulse(benchesNode, ORANGE)
  );

  // 14: Layout takes two days; benches take three days.
  await until(S(14));

  benchesRow = calculationRow(
    "Benches path",
    "2 + 3",
    1,
    ORANGE
  );

  await play(
    fadeIn(benchesRow),
    pulse(layoutNode, ORANGE),
    pulse(benchesNode, ORANGE)
  );

  // 15: Two plus three equals five.
  await until(S(15));

  benchesRow = await replace(
    benchesRow,
    calculationRow("Benches path", "2 + 3 = 5", 1, ORANGE)
  );

  // 16: Add one day for inspection.
  await until(S(16));

  benchesRow = await replace(
    benchesRow,
    calculationRow("Benches path", "5 + 1", 1, ORANGE),
    pulse(inspectionNode, ORANGE)
  );

  // 17: Five plus one equals six days.
  await until(S(17));

  benchesRow = await replace(
    benchesRow,
    calculationRow(
      "Benches path",
      "2 + 3 + 1 = 6 days",
      1,
      ORANGE
    )
  );

  // 18: Which path has the longer estimated mean duration?
  await until(S(18));

  networkMessage = await replace(
    networkMessage,
    txt(
      "Which estimated mean is longer?",
      P ? 28 : 30,
      GOLD,
      0,
      networkMessageY
    ),
    pulse(wiringRow, BLUE),
    pulse(benchesRow, ORANGE)
  );

  // 19: Wiring, because seven is greater than six.
  await until(S(19));

  networkMessage = await replace(
    networkMessage,
    txt(
      "7 days > 6 days",
      P ? 33 : 34,
      GOLD,
      0,
      networkMessageY
    ),
    fadeOut(orangePath),
    fadeIn(bluePath),
    pulse(wiringRow, BLUE)
  );

  // 20: Select the wiring path for the first PERT calculation.
  await until(S(20));

  selection = txt(
    "Selected path: Wiring",
    P ? 29 : 30,
    GREEN,
    0,
    networkMessageY
  );

  networkMessage = await replace(
    networkMessage,
    selection,
    pulse(wiringNode, BLUE)
  );

  // ------------------------------------------------------------
  // PATH VARIANCE
  // ------------------------------------------------------------

  const varianceTitleY = P ? 4.70 : 2.55;
  const cardY = P ? 2.65 : 1.02;
  const formulaY = P ? -0.18 : -0.68;
  const resultY = P ? -2.25 : -1.82;
  const noteY = P ? -4.28 : -2.72;

  const cardW = P ? 1.93 : 3.15;
  const cardH = P ? 2.16 : 1.72;
  const cardX = P ? 2.40 : 3.90;

  let varianceTitle = txt(
    "Uncertainty of the selected path",
    P ? 31 : 39,
    WHITE,
    0,
    varianceTitleY
  );

  function varianceCard(name, value, condition, x, color) {
    const parts = [
      rect(x, cardY, cardW, cardH, color),
      txt(
        name,
        P ? 24 : 31,
        WHITE,
        x,
        cardY + cardH * 0.31
      ),
      txt(
        condition,
        P ? 19 : 22,
        MUTED,
        x,
        cardY + cardH * 0.08
      )
    ];

    if (value === "4/9") {
      const fy = cardY - cardH * 0.23;

      parts.push(
        txt("4", P ? 35 : 38, color, x, fy + 0.22),
        line(x - 0.29, fy, x + 0.29, fy, color, 2.5),
        txt("9", P ? 35 : 38, color, x, fy - 0.23)
      );
    } else {
      parts.push(
        txt(
          value,
          P ? 45 : 49,
          color,
          x,
          cardY - cardH * 0.23
        )
      );
    }

    return group(...parts);
  }

  let layoutVariance = varianceCard(
    "Layout", "?", "Fixed time", -cardX, MUTED
  );

  let wiringVariance = varianceCard(
    "Wiring", "?", "Uncertain time", 0, BLUE
  );

  let inspectionVariance = varianceCard(
    "Inspection", "?", "Fixed time", cardX, MUTED
  );

  function varianceEquation(expression, color = WHITE) {
    return txt(
      expression,
      P ? 40 : 48,
      color,
      0,
      formulaY
    );
  }

  let varianceFormula;
  let independenceNote;
  let varianceResult;
  let sqrtEquation;
  let deviationResult;
  let ruleNote;

  // 21: Now we need the uncertainty.
  await until(S(21));
  await changeScene(
    varianceTitle,
    layoutVariance,
    wiringVariance,
    inspectionVariance
  );

  // 22: For independent activity times, add their variances.
  await until(S(22));

  varianceFormula = varianceEquation(
    "Path variance = sum of variances",
    GOLD
  );

  independenceNote = txt(
    "For independent activity times",
    P ? 27 : 28,
    MUTED,
    0,
    resultY
  );

  await play(
    fadeIn(varianceFormula),
    fadeIn(independenceNote)
  );

  // 23: Independence means one activity time gives
  // no information about another activity time.
  await until(S(23));

  independenceNote = await replace(
    independenceNote,
    group(
      txt(
        "Knowing one activity time",
        P ? 28 : 29,
        WHITE,
        0,
        resultY + 0.24
      ),
      txt(
        "does not tell us another activity time.",
        P ? 25 : 28,
        MUTED,
        0,
        resultY - 0.30
      )
    )
  );

  // 24: Layout and inspection times are fixed.
  await until(S(24));
  await play(
    pulse(layoutVariance, GREEN),
    pulse(inspectionVariance, GREEN)
  );

  // 25: Their variances are both zero.
  await until(S(25));

  const zeroLayout = varianceCard(
    "Layout", "0", "Fixed time", -cardX, GREEN
  );

  const zeroInspection = varianceCard(
    "Inspection", "0", "Fixed time", cardX, GREEN
  );

  const zeroFormula = varianceEquation(
    "0 + ? + 0",
    WHITE
  );

  await play(
    fadeOut(layoutVariance),
    fadeOut(inspectionVariance),
    fadeOut(varianceFormula),
    fadeOut(independenceNote),
    fadeIn(zeroLayout),
    fadeIn(zeroInspection),
    fadeIn(zeroFormula)
  );

  layoutVariance = zeroLayout;
  inspectionVariance = zeroInspection;
  varianceFormula = zeroFormula;

  // 26: The wiring variance is four ninths.
  await until(S(26));

  const knownWiring = varianceCard(
    "Wiring", "4/9", "Uncertain time", 0, BLUE
  );

  const allVariances = varianceEquation(
    "0 + 4/9 + 0"
  );

  await play(
    fadeOut(wiringVariance),
    fadeOut(varianceFormula),
    fadeIn(knownWiring),
    fadeIn(allVariances)
  );

  wiringVariance = knownWiring;
  varianceFormula = allVariances;

  // 27: Zero plus four ninths equals four ninths.
  await until(S(27));

  varianceFormula = await replace(
    varianceFormula,
    varianceEquation("0 + 4/9 = 4/9"),
    pulse(layoutVariance, GREEN),
    pulse(wiringVariance, BLUE)
  );

  // 28: Adding the final zero leaves four ninths.
  await until(S(28));

  varianceFormula = await replace(
    varianceFormula,
    varianceEquation("4/9 + 0 = 4/9"),
    pulse(inspectionVariance, GREEN)
  );

  // 29: Path variance is four ninths of a day squared.
  await until(S(29));

  varianceResult = group(
    rect(
      0,
      resultY,
      P ? 6.60 : 7.60,
      P ? 1.32 : 1.02,
      BLUE,
      0.95
    ),
    txt(
      "Path variance",
      P ? 27 : 26,
      MUTED,
      0,
      resultY + 0.26
    ),
    txt(
      "4/9 day²",
      P ? 40 : 42,
      BLUE,
      0,
      resultY - 0.23
    )
  );

  const completeVariance = varianceEquation(
    "0 + 4/9 + 0 = 4/9"
  );

  await play(
    fadeOut(varianceFormula),
    fadeIn(completeVariance),
    fadeIn(varianceResult)
  );

  varianceFormula = completeVariance;

  // ------------------------------------------------------------
  // STANDARD DEVIATION
  // ------------------------------------------------------------

  const sqrtY = P ? 1.58 : 0.72;

  function fraction(numerator, denominator, x, y, color, size = 55) {
    const distance = P ? 0.52 : 0.43;

    return group(
      txt(numerator, size, color, x, y + distance),
      line(x - 0.46, y, x + 0.46, y, color, 3),
      txt(denominator, size, color, x, y - distance)
    );
  }

  function sqrtStage(topSolved, bottomSolved) {
    const leftX = P ? -2.10 : -3.12;
    const rightX = P ? 2.10 : 3.12;

    const left = fraction(
      "√4",
      "√9",
      leftX,
      sqrtY,
      BLUE,
      P ? 49 : 55
    );

    const right = fraction(
      topSolved ? "2" : "?",
      bottomSolved ? "3" : "?",
      rightX,
      sqrtY,
      GOLD,
      P ? 53 : 59
    );

    return group(
      left,
      txt("=", 51, WHITE, 0, sqrtY),
      right
    );
  }

  let sqrtTitle = txt(
    "Standard deviation",
    P ? 40 : 44,
    WHITE,
    0,
    P ? 4.65 : 2.57
  );

  const sqrtRule = txt(
    "Take the square root of the path variance.",
    P ? 25 : 31,
    MUTED,
    0,
    P ? 3.48 : 1.80
  );

  // 30: Take the square root to return to ordinary days.
  await until(S(30));

  sqrtEquation = group(
    txt(
      "√(4/9)",
      P ? 66 : 77,
      BLUE,
      0,
      sqrtY
    ),
    txt(
      "From day² to days",
      P ? 31 : 35,
      GOLD,
      0,
      P ? -0.12 : -0.55
    )
  );

  await changeScene(
    sqrtTitle,
    sqrtRule,
    sqrtEquation
  );

  // 31: Square root of four equals two.
  await until(S(31));

  let numeratorNote = txt(
    "√4 = 2",
    P ? 39 : 43,
    GREEN,
    0,
    P ? -0.48 : -0.72
  );

  const numeratorSolved = sqrtStage(true, false);

  await play(
    fadeOut(sqrtEquation),
    fadeIn(numeratorSolved),
    fadeIn(numeratorNote)
  );

  sqrtEquation = numeratorSolved;

  // 32: Square root of nine equals three.
  await until(S(32));

  const fractionSolved = sqrtStage(true, true);

  const denominatorNote = txt(
    "√9 = 3",
    P ? 39 : 43,
    GREEN,
    0,
    P ? -0.48 : -0.72
  );

  await play(
    fadeOut(sqrtEquation),
    fadeOut(numeratorNote),
    fadeIn(fractionSolved),
    fadeIn(denominatorNote)
  );

  sqrtEquation = fractionSolved;

  // 33: Path standard deviation is two thirds of a day.
  await until(S(33));

  deviationResult = group(
    rect(
      0,
      P ? -2.03 : -1.48,
      P ? 6.65 : 8.40,
      P ? 1.55 : 1.12,
      GREEN
    ),
    txt(
      "Path standard deviation",
      P ? 27 : 30,
      WHITE,
      0,
      P ? -1.67 : -1.20
    ),
    txt(
      "2/3 day",
      P ? 47 : 46,
      GREEN,
      0,
      P ? -2.38 : -1.74
    )
  );

  await play(
    fadeOut(denominatorNote),
    fadeIn(deviationResult),
    pulse(sqrtEquation, GOLD)
  );

  // 34: Add variances, not standard deviations.
  await until(S(34));

  const warningY = P ? -4.03 : -2.62;

  ruleNote = group(
    txt(
      "Add variances",
      P ? 27 : 28,
      GREEN,
      P ? -1.70 : -2.76,
      warningY
    ),
    txt(
      "Not standard deviations",
      P ? 23 : 27,
      RED,
      P ? 1.68 : 2.55,
      warningY
    )
  );

  await play(
    fadeIn(ruleNote),
    pulse(deviationResult, GREEN)
  );

  // ------------------------------------------------------------
  // FINAL SELECTED-PATH SUMMARY
  // ------------------------------------------------------------

  const summaryTitleY = P ? 4.65 : 2.60;
  const summaryPathY = P ? 3.10 : 1.48;

  const summaryTitle = txt(
    "Selected wiring path",
    P ? 39 : 45,
    BLUE,
    0,
    summaryTitleY
  );

  function summaryPath() {
    const x = P ? 2.34 : 3.65;
    const w = P ? 1.86 : 2.85;
    const h = P ? 0.94 : 0.89;

    return group(
      rect(-x, summaryPathY, w, h, WHITE),
      rect(0, summaryPathY, w, h, BLUE),
      rect(x, summaryPathY, w, h, WHITE),

      txt(
        "Layout",
        P ? 25 : 30,
        WHITE,
        -x,
        summaryPathY
      ),

      txt(
        "Wiring",
        P ? 25 : 30,
        BLUE,
        0,
        summaryPathY
      ),

      txt(
        "Inspection",
        P ? 22 : 28,
        WHITE,
        x,
        summaryPathY
      ),

      new M.Arrow({
        start: pt(-x + w / 2 + 0.06, summaryPathY),
        end: pt(-w / 2 - 0.06, summaryPathY),
        color: BLUE,
        strokeWidth: 3,
        buff: 0
      }),

      new M.Arrow({
        start: pt(w / 2 + 0.06, summaryPathY),
        end: pt(x - w / 2 - 0.06, summaryPathY),
        color: BLUE,
        strokeWidth: 3,
        buff: 0
      })
    );
  }

  const selectedPath = summaryPath();

  function resultCard(label, symbol, value, meaning, x, y, color) {
    const w = P ? 6.60 : 5.72;
    const h = P ? 2.28 : 2.34;

    return group(
      rect(x, y, w, h, color),
      txt(
        label,
        P ? 31 : 32,
        WHITE,
        x,
        y + 0.76
      ),
      txt(
        symbol + " = " + value,
        P ? 55 : 56,
        color,
        x,
        y - 0.02
      ),
      txt(
        meaning,
        P ? 24 : 24,
        MUTED,
        x,
        y - 0.78
      )
    );
  }

  const meanCard = resultCard(
    "Estimated mean",
    "μ",
    "7 days",
    "Estimated average duration",
    P ? 0 : -3.15,
    P ? 0.65 : -0.55,
    BLUE
  );

  const sdCard = resultCard(
    "Standard deviation",
    "σ",
    "2/3 day",
    "Scale of time uncertainty",
    P ? 0 : 3.15,
    P ? -2.10 : -0.55,
    GREEN
  );

  // 35: Remember the two results for the selected wiring path.
  await until(S(35));
  await changeScene(
    summaryTitle,
    selectedPath
  );

  // 36: Mean = seven days; standard deviation = two thirds of a day.
  await until(S(36));
  await play(
    fadeIn(meanCard),
    fadeIn(sdCard)
  );

  // 37: Next, compare the path with the owner's deadline.
  await until(S(37));

  const nextY = P ? -4.25 : -2.48;

  const nextMessage = group(
    line(
      P ? -2.65 : -4.35,
      nextY + 0.47,
      P ? 2.65 : 4.35,
      nextY + 0.47,
      EDGE,
      1.5
    ),
    txt(
      "Next: Compare with the owner's deadline",
      P ? 26 : 31,
      GOLD,
      0,
      nextY
    )
  );

  await play(
    fadeIn(nextMessage),
    pulse(meanCard, BLUE),
    pulse(sdCard, GREEN)
  );

  // Clear all scene objects before the next step.
  await until(Math.max(S(37), E(37) - 0.38));

  const remaining = Array.from(visible);

  if (remaining.length > 0) {
    await play(...remaining.map(fadeOut));
  }

  await until(E(37));
}
