// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = '#60A5FA';
  const ORANGE = '#FB923C';
  const GOLD = '#FBBF24';
  const GREEN = '#4ADE80';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const BASE = [7, 8, 6];
  const EXTRA = [4, 4, 4];
  const SAVED = [3, 4, 2];

  // Responsive layout: the table occupies the main viewing area.
  const W = P ? FW - 0.85 : FW - 2.15;
  const LEFT = -W / 2;
  const RIGHT = W / 2;

  const CX = [0.125, 0.375, 0.625, 0.875]
    .map(f => LEFT + W * f);

  const COL_W = W / 4;
  const TOP_Y = P ? 4.65 : 2.55;
  const HEADER_Y = P ? 3.35 : 1.67;
  const ROW_H = P ? 1.12 : 0.77;

  const RY = Array.from(
    { length: 3 },
    (_, i) => HEADER_Y - ROW_H * (i + 1)
  );

  const TABLE_TOP = HEADER_Y + ROW_H / 2;
  const TABLE_BOTTOM = RY[2] - ROW_H / 2;
  const TABLE_H = TABLE_TOP - TABLE_BOTTOM;
  const TABLE_Y = (TABLE_TOP + TABLE_BOTTOM) / 2;

  const FY = P ? -2.45 : -2.18;

  function txt(s, size, color, x, y, maxWidth = W, bold = false) {
    const t = T(s, size, color, bold);

    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }

    t.moveTo([x, y, 0]);
    return t;
  }

  function line(xa, ya, xb, yb, color, width = 2) {
    return new M.Line({
      start: [xa, ya, 0],
      end: [xb, yb, 0],
      color,
      strokeWidth: width
    });
  }

  function outline(w, h, x, y, color) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.12,
      color,
      strokeWidth: 2.2
    });
    r.setFill(color, 0);
    r.moveTo([x, y, 0]);
    return r;
  }

  function filledRect(w, h, x, y, color, opacity) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: 0
    });

    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  // ------------------------------------------------------------
  // MAIN VISUAL: paired comparison table.
  // ------------------------------------------------------------

  const tableBg = new M.RoundedRectangle({
    width: W,
    height: TABLE_H,
    cornerRadius: 0.20,
    color: MUTED,
    strokeWidth: 1.5
  });

  tableBg.setFill(CARD, 0.82);
  tableBg.moveTo([0, TABLE_Y, 0]);

  const columnTints = [
    filledRect(
      COL_W - 0.06, TABLE_H - 0.12,
      CX[1], TABLE_Y, BLUE, 0.055
    ),
    filledRect(
      COL_W - 0.06, TABLE_H - 0.12,
      CX[2], TABLE_Y, ORANGE, 0.055
    ),
    filledRect(
      COL_W - 0.06, TABLE_H - 0.12,
      CX[3], TABLE_Y, GOLD, 0.045
    )
  ];

  const hLines = Array.from({ length: 3 }, (_, i) => {
    const y = HEADER_Y - ROW_H * (i + 0.5);
    return line(LEFT + 0.10, y, RIGHT - 0.10, y, MUTED, 1);
  });

  const vLines = Array.from({ length: 3 }, (_, i) => {
    const x = LEFT + COL_W * (i + 1);
    return line(
      x, TABLE_BOTTOM + 0.13,
      x, TABLE_TOP - 0.13,
      MUTED, 1
    );
  });

  const headers = [
    ['Day', MUTED],
    ['Base roster', BLUE],
    ['Extra roster', ORANGE],
    ['Saved', GOLD]
  ].map(([s, c], i) => txt(
    s,
    P ? 21 : 25,
    c,
    CX[i],
    HEADER_Y,
    COL_W - 0.20,
    true
  ));

  const dayLabels = [1, 2, 3].map((v, i) => txt(
    `Day ${v}`,
    P ? 24 : 29,
    INK,
    CX[0],
    RY[i],
    COL_W - 0.23,
    true
  ));

  const units = txt(
    'Waits and savings · minutes',
    P ? 24 : 24,
    MUTED,
    0,
    TOP_Y,
    W - 0.2
  );

  const table = new M.VGroup(
    tableBg,
    ...columnTints,
    ...hLines,
    ...vLines,
    ...headers,
    ...dayLabels,
    units
  );

  const sharedInputs = txt(
    'Same arrivals and service times within each day',
    P ? 20 : 20,
    GREEN,
    0,
    P ? 4.02 : 2.15,
    W - 0.25,
    true
  );

  function value(v, column, row, color) {
    return txt(
      String(v),
      P ? 40 : 39,
      color,
      CX[column],
      RY[row],
      COL_W - 0.28,
      true
    );
  }

  const baseValues = BASE.map(
    (v, i) => value(v, 1, i, BLUE)
  );

  const extraValues = EXTRA.map(
    (v, i) => value(v, 2, i, ORANGE)
  );

  const savedValues = SAVED.map(
    (v, i) => value(v, 3, i, GOLD)
  );

  const rowOutlines = RY.map(y => outline(
    W - 0.15,
    ROW_H - 0.11,
    0,
    y,
    GOLD
  ));

  function columnOutline(i, color) {
    return outline(
      COL_W - 0.10,
      ROW_H * 3 - 0.09,
      CX[i],
      RY[1],
      color
    );
  }

  const baseOutline = columnOutline(1, BLUE);
  const extraOutline = columnOutline(2, ORANGE);
  const savedOutline = columnOutline(3, GOLD);

  let focusNow = null;

  async function focus(target) {
    if (focusNow) {
      await play(
        new M.FadeOut(focusNow, { runTime: 0.23 })
      );
      focusNow = null;
    }

    if (target) {
      await play(
        new M.Create(target, { runTime: 0.38 })
      );
      focusNow = target;
    }
  }

  // Calculation area beneath the table.
  // All formulas replace one another rather than accumulating.
  let calcNow = null;

  function calcCard(label, expression, color = GOLD) {
    const width = P ? W - 0.12 : Math.min(W - 0.25, 9.35);
    const height = P ? 1.66 : 1.26;

    const bg = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.8
    });

    bg.setFill(CARD, 0.97);
    bg.moveTo([0, FY, 0]);

    const small = txt(
      label,
      P ? 22 : 21,
      MUTED,
      0,
      FY + (P ? 0.43 : 0.33),
      width - 0.45
    );

    const big = txt(
      expression,
      P ? 38 : 36,
      color,
      0,
      FY - (P ? 0.27 : 0.21),
      width - 0.48,
      true
    );

    return new M.VGroup(bg, small, big);
  }

  async function calculate(label, expression, color = GOLD) {
    if (calcNow) {
      await play(
        new M.FadeOut(calcNow, { runTime: 0.20 })
      );
      calcNow = null;
    }

    calcNow = calcCard(label, expression, color);

    await play(
      new M.FadeIn(calcNow, { runTime: 0.35 })
    );
  }

  // 0 — Three held-out days.
  await until(S(0));

  await play(
    new M.FadeIn(table, { runTime: 1.0 })
  );

  // 1 — A fair comparison within each day.
  await until(S(1));

  await play(
    new M.FadeIn(sharedInputs, { runTime: 0.65 }),
    new M.LaggedStart(
      dayLabels.map(d => new M.Indicate(d, { color: GREEN })),
      { lagRatio: 0.22, runTime: 1.5 }
    )
  );

  // 2 — Reveal the actual daily means.
  await until(S(2));

  await play(
    new M.LaggedStart(
      baseValues.map(v => new M.FadeIn(v)),
      { lagRatio: 0.20, runTime: 1.2 }
    )
  );

  await play(
    new M.LaggedStart(
      extraValues.map(v => new M.FadeIn(v)),
      { lagRatio: 0.20, runTime: 1.2 }
    )
  );

  // 3 — First paired difference: 7 - 4 = 3.
  await until(S(3));

  await focus(rowOutlines[0]);
  await calculate('Day 1 · minutes saved', '7 − 4 = 3');

  await play(
    new M.FadeIn(savedValues[0], { runTime: 0.45 })
  );

  // 4 — The remaining two paired differences.
  await until(S(4));

  await focus(rowOutlines[1]);
  await calculate('Day 2 · minutes saved', '8 − 4 = 4');

  await play(
    new M.FadeIn(savedValues[1], { runTime: 0.40 })
  );

  await until(S(4) + (E(4) - S(4)) * 0.52);

  await focus(rowOutlines[2]);
  await calculate('Day 3 · minutes saved', '6 − 4 = 2');

  await play(
    new M.FadeIn(savedValues[2], { runTime: 0.40 })
  );

  // 5 — Sum the paired differences, one addition at a time.
  await until(S(5));

  await focus(savedOutline);
  await calculate('Add the savings', '3 + 4 = 7');

  await until(S(5) + (E(5) - S(5)) * 0.50);

  await calculate('Total of the differences', '7 + 2 = 9');

  // 6 — Mean saving across the three held-out days.
  await until(S(6));

  await calculate(
    'Average saving',
    '9 ÷ 3 = 3 minutes',
    GOLD
  );

  await play(
    new M.LaggedStart(
      savedValues.map(v => new M.Indicate(v, { color: GOLD })),
      { lagRatio: 0.16, runTime: 1.3 }
    )
  );

  // 7 — Calculate the base roster's average.
  await until(S(7));

  await focus(baseOutline);
  await calculate('Base roster · running total', '7 + 8 = 15', BLUE);

  await until(S(7) + (E(7) - S(7)) * 0.52);

  await calculate('Base roster · total', '15 + 6 = 21', BLUE);

  // 8 — Base mean, then the extra roster's total and mean.
  await until(S(8));

  await calculate(
    'Base roster · mean wait',
    '21 ÷ 3 = 7 minutes',
    BLUE
  );

  const d8 = E(8) - S(8);

  await until(S(8) + d8 * 0.27);

  await focus(extraOutline);
  await calculate(
    'Extra roster · running total',
    '4 + 4 = 8',
    ORANGE
  );

  await until(S(8) + d8 * 0.51);

  await calculate(
    'Extra roster · total',
    '8 + 4 = 12',
    ORANGE
  );

  await until(S(8) + d8 * 0.75);

  await calculate(
    'Extra roster · mean wait',
    '12 ÷ 3 = 4 minutes',
    ORANGE
  );

  // 9 — Check the strict five-minute target and the extra cost.
  await until(S(9));

  await calculate(
    'Target met · 12 extra coins',
    '4 minutes < 5 minutes',
    GREEN
  );

  // A restrained emphasis on all three extra-roster results.
  await play(
    new M.LaggedStart(
      extraValues.map(v => new M.Indicate(v, { color: GREEN })),
      { lagRatio: 0.15, runTime: 1.25 }
    )
  );

  // ------------------------------------------------------------
  // SECOND VISUAL: construct the paired 95% interval.
  // ------------------------------------------------------------

  let detailNow = null;

  function detailCard(eyebrow, expression, result, color = GOLD) {
    const width = P ? W - 0.05 : Math.min(W - 0.3, 10.1);
    const height = P ? 3.65 : 3.35;
    const y = P ? 0.35 : 0.15;

    const bg = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.24,
      color,
      strokeWidth: 1.8
    });

    bg.setFill(CARD, 0.96);
    bg.moveTo([0, y, 0]);

    const title = txt(
      eyebrow,
      P ? 24 : 25,
      MUTED,
      0,
      y + height * 0.32,
      width - 0.55,
      true
    );

    const eq = txt(
      expression,
      P ? 36 : 40,
      INK,
      0,
      y + 0.08,
      width - 0.60,
      true
    );

    const answer = txt(
      result,
      P ? 36 : 40,
      color,
      0,
      y - height * 0.27,
      width - 0.60,
      true
    );

    return new M.VGroup(bg, title, eq, answer);
  }

  async function detail(label, expression, result, color = GOLD) {
    if (detailNow) {
      await play(
        new M.FadeOut(detailNow, { runTime: 0.16 })
      );
      detailNow = null;
    }

    detailNow = detailCard(label, expression, result, color);

    await play(
      new M.FadeIn(detailNow, { runTime: 0.28 })
    );
  }

  // 10 — Remove the table completely before interval calculations.
  await until(S(10));

  const removeTable = [
    table,
    sharedInputs,
    ...baseValues,
    ...extraValues,
    ...savedValues
  ];

  if (calcNow) removeTable.push(calcNow);
  if (focusNow) removeTable.push(focusNow);

  await play(
    new M.FadeOut(
      new M.VGroup(...removeTable),
      { runTime: 0.50 }
    )
  );

  calcNow = null;
  focusNow = null;

  const intervalHeading = txt(
    'PAIRED 95% INTERVAL',
    P ? 25 : 26,
    GOLD,
    0,
    P ? 3.05 : 2.35,
    W - 0.35,
    true
  );

  await play(
    new M.FadeIn(intervalHeading, { runTime: 0.30 })
  );

  const d10 = E(10) - S(10);

  // Deviations of the paired differences from their mean of 3.
  await detail(
    'Deviations from the mean',
    '3 − 3     4 − 3     2 − 3',
    '0          1          −1'
  );

  // Squared deviations.
  await until(S(10) + d10 * 0.17);

  await detail(
    'Sum of squared deviations',
    '0² + 1² + (−1)²',
    '0 + 1 + 1 = 2'
  );

  // Sample standard deviation: denominator n - 1 = 2.
  await until(S(10) + d10 * 0.33);

  await detail(
    'Sample spread',
    '√(2 ÷ 2)',
    '= 1 minute'
  );

  // Standard error of the paired mean.
  await until(S(10) + d10 * 0.49);

  await detail(
    'Standard error',
    '1 ÷ √3',
    '≈ 0.577 minutes'
  );

  // Use full precision internally, rounding only displayed results.
  const pairedMean = 3;
  const sampleSD = 1;
  const n = 3;
  const standardError = sampleSD / Math.sqrt(n);
  const tCritical = 4.302652729911275;
  const margin = tCritical * standardError;
  const low = pairedMean - margin;
  const high = pairedMean + margin;

  await until(S(10) + d10 * 0.65);

  await detail(
    '95% margin of error',
    `${tCritical.toFixed(3)} × ${standardError.toFixed(3)}`,
    `≈ ${margin.toFixed(2)} minutes`
  );

  // Lower endpoint.
  await until(S(10) + d10 * 0.81);

  await detail(
    'Lower endpoint',
    `3 − ${margin.toFixed(2)}`,
    `= ${low.toFixed(2)} minutes`
  );

  // Upper endpoint.
  await until(S(10) + d10 * 0.94);

  await detail(
    'Upper endpoint',
    `3 + ${margin.toFixed(2)}`,
    `= ${high.toFixed(2)} minutes`
  );

  // ------------------------------------------------------------
  // FINAL VISUAL: a large confidence-interval number line.
  // ------------------------------------------------------------

  const LINE_W = P ? W - 0.55 : W - 1.05;
  const X0 = -LINE_W / 2;
  const X1 = LINE_W / 2;
  const LY = P ? -0.20 : -0.22;
  const IY = LY + (P ? 0.85 : 0.66);

  const n2x = v => X0 + v / 6 * LINE_W;

  const baseline = line(X0, LY, X1, LY, MUTED, 3);

  const ticks = Array.from({ length: 7 }, (_, v) => {
    const x = n2x(v);

    const tick = line(
      x, LY - 0.10, x, LY + 0.10, MUTED, 2
    );

    const label = txt(
      String(v),
      P ? 22 : 23,
      MUTED,
      x,
      LY - 0.42,
      LINE_W / 7,
      true
    );

    return new M.VGroup(tick, label);
  });

  const axisTitle = txt(
    'Minutes saved',
    P ? 25 : 25,
    INK,
    0,
    LY - (P ? 1.05 : 0.88),
    W - 0.45,
    true
  );

  const lowX = n2x(low);
  const highX = n2x(high);
  const meanX = n2x(pairedMean);

  const intervalTint = new M.RoundedRectangle({
    width: highX - lowX,
    height: P ? 0.35 : 0.26,
    cornerRadius: 0.12,
    color: GOLD,
    strokeWidth: 0
  });

  intervalTint.setFill(GOLD, 0.18);
  intervalTint.moveTo([(lowX + highX) / 2, IY, 0]);

  const intervalLine = line(
    lowX, IY, highX, IY, GOLD, 5
  );

  const endCaps = [
    line(lowX, IY - 0.19, lowX, IY + 0.19, GOLD, 4),
    line(highX, IY - 0.19, highX, IY + 0.19, GOLD, 4)
  ];

  const guides = [
    new M.DashedLine({
      start: [lowX, LY + 0.12, 0],
      end: [lowX, IY - 0.20, 0],
      color: GOLD
    }),

    new M.DashedLine({
      start: [highX, LY + 0.12, 0],
      end: [highX, IY - 0.20, 0],
      color: GOLD
    })
  ];

  const centerGuide = new M.DashedLine({
    start: [meanX, LY + 0.12, 0],
    end: [meanX, IY - 0.15, 0],
    color: GOLD
  });

  const centerHalo = new M.Dot({
    point: [meanX, IY, 0],
    radius: P ? 0.29 : 0.26,
    color: GOLD
  });

  centerHalo.setFill(GOLD, 0.16);

  const centerDot = new M.Dot({
    point: [meanX, IY, 0],
    radius: P ? 0.13 : 0.12,
    color: GOLD
  });

  centerDot.setFill(GOLD, 1);

  const lowLabel = txt(
    low.toFixed(2),
    P ? 29 : 32,
    GOLD,
    lowX,
    IY + 0.55,
    LINE_W / 4,
    true
  );

  const highLabel = txt(
    high.toFixed(2),
    P ? 29 : 32,
    GOLD,
    highX,
    IY + 0.55,
    LINE_W / 4,
    true
  );

  const meanLabel = txt(
    '3',
    P ? 38 : 42,
    GOLD,
    meanX,
    IY + 0.60,
    LINE_W / 4,
    true
  );

  const meanCaption = txt(
    'Mean saving',
    P ? 19 : 21,
    MUTED,
    meanX,
    IY + 1.10,
    LINE_W / 3
  );

  const uncertainty = txt(
    'Uncertainty in the average saving',
    P ? 23 : 24,
    MUTED,
    0,
    LY - (P ? 2.10 : 1.72),
    W - 0.45
  );

  // 11 — Finish on the range and its center.
  await until(S(11));

  if (detailNow) {
    await play(
      new M.FadeOut(detailNow, { runTime: 0.30 })
    );
    detailNow = null;
  }

  await play(
    new M.Create(baseline, { runTime: 0.65 }),
    new M.FadeIn(
      new M.VGroup(...ticks, axisTitle),
      { runTime: 0.65 }
    )
  );

  await play(
    new M.FadeIn(intervalTint, { runTime: 0.50 }),
    new M.Create(intervalLine, { runTime: 0.85 }),
    new M.FadeIn(new M.VGroup(...endCaps, ...guides), {
      runTime: 0.70
    })
  );

  await play(
    new M.FadeIn(lowLabel, { runTime: 0.45 }),
    new M.FadeIn(highLabel, { runTime: 0.45 }),
    new M.Create(centerGuide, { runTime: 0.45 }),
    new M.FadeIn(centerHalo, { runTime: 0.55 }),
    new M.FadeIn(centerDot, { runTime: 0.55 }),
    new M.FadeIn(meanLabel, { runTime: 0.55 }),
    new M.FadeIn(meanCaption, { runTime: 0.55 })
  );

  await play(
    new M.FadeIn(uncertainty, { runTime: 0.55 })
  );

  // Clean hand-off to Step 05.
  await until(Math.max(S(11), E(11) - 0.65));

  await play(
    new M.FadeOut(
      new M.VGroup(
        intervalHeading,
        baseline,
        ...ticks,
        axisTitle,
        intervalTint,
        intervalLine,
        ...endCaps,
        ...guides,
        centerGuide,
        centerHalo,
        centerDot,
        lowLabel,
        highLabel,
        meanLabel,
        meanCaption,
        uncertainty
      ),
      { runTime: 0.55 }
    )
  );

  // Authored against the supplied engine API.
  // Browser rendering and live audio synchronisation remain untested.
}
