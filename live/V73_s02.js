// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = "#60A5FA";
  const ORANGE = "#FB923C";
  const CYAN = C.cyan || "#22D3EE";
  const PINK = "#F472B6";
  const GOLD = C.amber || "#FBBF24";
  const GREEN = C.green || "#4ADE80";

  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);

  function text(s, size, color, x, y, maxW = FW - 1.3) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }

    t.moveTo(pt(x, y));
    return t;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function panel(x, y, w, h, color) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.19,
      color,
      strokeWidth: 2
    });

    r.setFill(C.card, 0.97);
    r.moveTo(pt(x, y));
    return r;
  }

  const active = new Set();

  async function enter(...items) {
    if (!items.length) return;

    items.forEach(o => active.add(o));

    await play(
      ...items.map(o => new M.FadeIn(o, { runTime: 0.6 }))
    );
  }

  async function leave(...items) {
    const present = items.filter(o => active.has(o));
    if (!present.length) return;

    await play(
      ...present.map(o => new M.FadeOut(o, { runTime: 0.5 }))
    );

    present.forEach(o => active.delete(o));
  }

  async function clear() {
    await leave(...Array.from(active));
  }

  // -------------------------------------------------------
  // Responsive chart geometry
  // -------------------------------------------------------

  const XL = P ? -2.95 : -5.35;
  const XR = P ? 3.15 : 5.65;
  const YB = P ? -3.05 : -1.9;
  const YT = P ? 2.85 : 1.35;

  const W = XR - XL;
  const H = YT - YB;

  const X = v => XL + W * v;
  const Y = v => YB + H * v / 8;

  const peakX = X(0.5);
  const recordedY = Y(7.0);
  const simulatedY = Y(6.8);

  const bannerY = P ? 4.65 : 2.35;

  // Only the busiest-hour measurements are supplied in the
  // narration. Other-hour values must not be fabricated.
  // Null values deliberately leave gaps in both series.
  // Replace nulls with the original measured/modelled data
  // when those data are available.

  const samples = [
    {
      x: 0.10,
      label: "Earlier",
      recorded: null,
      simulated: null
    },
    {
      x: 0.50,
      label: "Busiest hour",
      recorded: 7.0,
      simulated: 6.8
    },
    {
      x: 0.90,
      label: "Later",
      recorded: null,
      simulated: null
    }
  ];

  // -------------------------------------------------------
  // Grid, large numbered axes and axis units
  // -------------------------------------------------------

  const gridLines = [];

  for (const v of [2, 4, 6, 8]) {
    gridLines.push(
      line(XL, Y(v), XR, Y(v), C.muted, 0.65)
    );
  }

  const plotBackground = new M.Rectangle({
    width: W,
    height: H,
    color: C.card,
    strokeWidth: 0
  });

  plotBackground.setFill(C.card, 0.37);
  plotBackground.moveTo(
    pt((XL + XR) / 2, (YB + YT) / 2)
  );

  const grid = group(plotBackground, ...gridLines);

  const xAxis = line(XL, YB, XR, YB, CYAN, 2.6);
  const yAxis = line(XL, YB, XL, YT, PINK, 2.6);

  const arrows = group(
    line(XR - 0.17, YB + 0.1, XR, YB, CYAN, 2),
    line(XR - 0.17, YB - 0.1, XR, YB, CYAN, 2),
    line(XL - 0.1, YT - 0.17, XL, YT, PINK, 2),
    line(XL + 0.1, YT - 0.17, XL, YT, PINK, 2)
  );

  const yNumbers = [];

  for (const v of [0, 2, 4, 6, 8]) {
    yNumbers.push(
      line(
        XL - 0.08, Y(v),
        XL + 0.07, Y(v),
        PINK, 1.7
      ),
      text(
        String(v),
        P ? 19 : 18,
        C.ink,
        XL - 0.34,
        Y(v),
        0.48
      )
    );
  }

  const xNumbers = samples.flatMap(sample => [
    line(
      X(sample.x), YB - 0.08,
      X(sample.x), YB + 0.07,
      CYAN, 1.7
    ),
    text(
      sample.label,
      P ? 17 : 19,
      sample.x === 0.5 ? CYAN : C.muted,
      X(sample.x),
      YB - 0.34,
      P ? 1.85 : 3.0
    )
  ]);

  const yTitle = text(
    "Mean wait (minutes)",
    P ? 24 : 21,
    PINK,
    P ? 0 : XL + 2.13,
    YT + 0.38,
    P ? 6.2 : 4.5
  );

  const xTitle = text(
    "Hour students joined",
    P ? 23 : 21,
    CYAN,
    (XL + XR) / 2,
    YB - (P ? 0.93 : 0.78),
    W - 0.2
  );

  const axes = group(
    xAxis,
    yAxis,
    arrows,
    ...yNumbers,
    ...xNumbers,
    yTitle,
    xTitle
  );

  // -------------------------------------------------------
  // Series geometry and line-style legends
  // -------------------------------------------------------

  function glowDot(x, y, color, radius = 0.075) {
    const outer = new M.Dot({
      point: pt(x, y),
      radius: radius * 2.5,
      color
    });

    outer.setFill(color, 0.09);

    const middle = new M.Dot({
      point: pt(x, y),
      radius: radius * 1.6,
      color
    });

    middle.setFill(color, 0.23);

    const core = new M.Dot({
      point: pt(x, y),
      radius,
      color
    });

    return group(outer, middle, core);
  }

  function buildSeries(key, color) {
    const segments = [];
    const dots = [];

    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i];
      const b = samples[i + 1];

      if (
        Number.isFinite(a[key]) &&
        Number.isFinite(b[key])
      ) {
        segments.push(
          line(
            X(a.x), Y(a[key]),
            X(b.x), Y(b[key]),
            color, 3.5
          )
        );
      }
    }

    for (const sample of samples) {
      if (!Number.isFinite(sample[key])) continue;

      dots.push(
        glowDot(
          X(sample.x),
          Y(sample[key]),
          color,
          P ? 0.064 : 0.043
        )
      );
    }

    return group(...segments, ...dots);
  }

  const recordedSeries = buildSeries("recorded", BLUE);
  const simulatedSeries = buildSeries("simulated", ORANGE);

  function legend(label, color, x, y) {
    const labelText = T(label, P ? 19 : 22, color, true);

    const maxTextW = P ? 2.25 : 3.0;

    if (labelText.getWidth() > maxTextW) {
      labelText.scale(maxTextW / labelText.getWidth());
    }

    const swatchW = P ? 0.54 : 0.78;
    const totalW = swatchW + 0.18 + labelText.getWidth();
    const left = x - totalW / 2;

    const swatch = line(
      left, y,
      left + swatchW, y,
      color, 3.5
    );

    const d = new M.Dot({
      point: pt(left + swatchW / 2, y),
      radius: 0.073,
      color
    });

    labelText.moveTo(
      pt(left + swatchW + 0.18 + labelText.getWidth() / 2, y)
    );

    return group(swatch, d, labelText);
  }

  const recordedLegend = legend(
    "Recorded",
    BLUE,
    P ? -1.8 : -2.25,
    bannerY
  );

  const simulatedLegend = legend(
    "Simulated",
    ORANGE,
    P ? 1.8 : 2.25,
    bannerY
  );

  const openingTag = pill("CHECK THE BASE ROSTER", CYAN, 19);
  openingTag.moveTo(pt(0, bannerY));

  // -------------------------------------------------------
  // 0–1: Establish the chart
  // -------------------------------------------------------

  await until(S(0));
  await enter(grid, openingTag);

  await until(S(1));
  await enter(axes);

  // -------------------------------------------------------
  // 2: Recorded waits
  // -------------------------------------------------------

  await until(S(2));
  await leave(openingTag);
  await enter(recordedLegend, recordedSeries);

  // -------------------------------------------------------
  // 3: Simulated waits under the same roster
  // -------------------------------------------------------

  await until(S(3));
  await enter(simulatedLegend, simulatedSeries);

  // -------------------------------------------------------
  // 4: Highlight the two busiest-hour measurements
  // -------------------------------------------------------

  const peakGuide = new M.DashedLine({
    start: pt(peakX, YB + 0.12),
    end: pt(peakX, simulatedY - 0.16),
    color: C.muted
  });

  const recordedLabelX = peakX - (P ? 1.38 : 1.72);
  const recordedLabelY = recordedY + (P ? 0.39 : 0.30);

  const simulatedLabelX = peakX + (P ? 1.40 : 1.78);
  const simulatedLabelY = simulatedY - (P ? 0.43 : 0.36);

  const recordedValue = text(
    "7.0",
    P ? 34 : 33,
    BLUE,
    recordedLabelX,
    recordedLabelY,
    P ? 1.4 : 1.8
  );

  const simulatedValue = text(
    "6.8",
    P ? 34 : 33,
    ORANGE,
    simulatedLabelX,
    simulatedLabelY,
    P ? 1.4 : 1.8
  );

  const recordedCaption = text(
    "Recorded",
    P ? 16 : 17,
    BLUE,
    recordedLabelX,
    recordedLabelY - 0.35,
    P ? 1.65 : 2.2
  );

  const simulatedCaption = text(
    "Simulated",
    P ? 16 : 17,
    ORANGE,
    simulatedLabelX,
    simulatedLabelY - 0.35,
    P ? 1.65 : 2.2
  );

  const recordedLeader = line(
    peakX - 0.10,
    recordedY,
    recordedLabelX + 0.51,
    recordedLabelY,
    BLUE,
    1.7
  );

  const simulatedLeader = line(
    peakX + 0.10,
    simulatedY,
    simulatedLabelX - 0.51,
    simulatedLabelY,
    ORANGE,
    1.7
  );

  const peakLabels = group(
    recordedLeader,
    simulatedLeader,
    recordedValue,
    simulatedValue,
    recordedCaption,
    simulatedCaption
  );

  await until(S(4));
  await enter(peakGuide, peakLabels);

  await play(
    new M.Indicate(recordedValue, {
      color: BLUE,
      runTime: 0.9
    }),
    new M.Indicate(simulatedValue, {
      color: ORANGE,
      runTime: 0.9
    })
  );

  // -------------------------------------------------------
  // 5: YOUR TURN — the chart remains fully visible
  // -------------------------------------------------------

  const quizW = P ? 6.6 : 7.8;
  const quizH = P ? 1.55 : 1.03;
  const quizX = 0;
  const quizY = bannerY;

  const ringR = P ? 0.42 : 0.34;
  const ringX = quizW / 2 - (P ? 0.78 : 0.65);
  const ringY = quizY;

  const quizBack = panel(
    quizX, quizY, quizW, quizH, GOLD
  );

  const quizLabel = text(
    "YOUR TURN",
    P ? 18 : 17,
    GOLD,
    -0.46,
    quizY + (P ? 0.38 : 0.26),
    quizW - 2.15
  );

  const quizQuestion = text(
    "7.0 − 6.8 = ?",
    P ? 30 : 28,
    C.ink,
    -0.46,
    quizY - (P ? 0.25 : 0.20),
    quizW - 2.15
  );

  const ringTrack = new M.Circle({
    radius: ringR,
    color: C.muted,
    strokeWidth: 3
  });

  ringTrack.setFill(C.card, 0);
  ringTrack.moveTo(pt(ringX, ringY));

  const quizCard = group(
    quizBack,
    quizLabel,
    quizQuestion,
    ringTrack
  );

  // Seven equal arc sections, each formed from short lines.
  // Coordinates are calculated directly, avoiding Arc
  // bounding-box shifts when positioning partial circles.

  const ringSections = [];
  const partsPerSection = 8;
  const ringParts = 7 * partsPerSection;

  for (let section = 0; section < 7; section++) {
    const parts = [];

    for (let k = 0; k < partsPerSection; k++) {
      const i = section * partsPerSection + k;

      const a1 = Math.PI / 2 - 2 * Math.PI * i / ringParts;
      const a2 = Math.PI / 2 - 2 * Math.PI * (i + 1) / ringParts;

      parts.push(
        line(
          ringX + ringR * Math.cos(a1),
          ringY + ringR * Math.sin(a1),
          ringX + ringR * Math.cos(a2),
          ringY + ringR * Math.sin(a2),
          GOLD,
          4
        )
      );
    }

    ringSections.push(group(...parts));
  }

  await until(S(5));
  await leave(recordedLegend, simulatedLegend);
  await enter(quizCard, ...ringSections);

  // -------------------------------------------------------
  // 6: Seven-second draining ring
  // -------------------------------------------------------

  await until(S(6));

  // Use the full seven seconds where the narration permits.
  // Clamp only if the supplied sentence timings are shorter,
  // so the answer never falls behind the audio.

  const pauseDuration = Math.min(
    7,
    Math.max(0.15, S(7) - S(6))
  );

  await play(
    new M.LaggedStart(
      ringSections.map(section => new M.FadeOut(section)),
      {
        lagRatio: 1,
        runTime: pauseDuration
      }
    )
  );

  ringSections.forEach(section => active.delete(section));

  // -------------------------------------------------------
  // 7: Reveal the subtraction and exact vertical difference
  // -------------------------------------------------------

  const answer = text(
    "7.0 − 6.8 = 0.2 minutes",
    P ? 29 : 34,
    GOLD,
    0,
    bannerY,
    FW - 1.4
  );

  const bracketX = peakX - (P ? 0.50 : 0.57);
  const capW = P ? 0.14 : 0.17;
  const gapMidY = (recordedY + simulatedY) / 2;

  // The bracket's endpoints use the real chart coordinates.
  // The 0.2-minute difference is not enlarged or distorted.

  const gapBracket = group(
    line(
      bracketX, simulatedY,
      bracketX, recordedY,
      GOLD, 2.5
    ),
    line(
      bracketX - capW, recordedY,
      bracketX + capW, recordedY,
      GOLD, 2.4
    ),
    line(
      bracketX - capW, simulatedY,
      bracketX + capW, simulatedY,
      GOLD, 2.4
    ),
    line(
      bracketX + capW, recordedY,
      peakX - 0.13, recordedY,
      BLUE, 1
    ),
    line(
      bracketX + capW, simulatedY,
      peakX - 0.13, simulatedY,
      ORANGE, 1
    )
  );

  const gapLabelX = peakX - (P ? 1.17 : 1.22);
  const gapLabelY = gapMidY - (P ? 0.76 : 0.59);

  const gapLabel = text(
    "0.2 min",
    P ? 23 : 22,
    GOLD,
    gapLabelX,
    gapLabelY,
    P ? 1.8 : 2.4
  );

  const gapConnector = line(
    bracketX - 0.06,
    gapMidY,
    gapLabelX + 0.37,
    gapLabelY + 0.21,
    GOLD,
    1.5
  );

  const gapAnnotation = group(gapConnector, gapLabel);

  await until(S(7));
  await leave(quizCard);

  await enter(answer, gapBracket, gapAnnotation);

  // -------------------------------------------------------
  // 8: The model gives a slightly shorter mean wait
  // -------------------------------------------------------

  const shorter = text(
    "Model: 0.2 minutes shorter",
    P ? 27 : 31,
    ORANGE,
    0,
    bannerY,
    FW - 1.3
  );

  await until(S(8));
  await leave(answer);
  await enter(shorter);

  await play(
    new M.Indicate(gapLabel, {
      color: GOLD,
      runTime: 0.9
    })
  );

  // -------------------------------------------------------
  // 9: A single close match is not a complete validation
  // -------------------------------------------------------

  // The narration asks the learner to inspect other hours,
  // but supplies no additional observations. Keep those
  // positions empty rather than inventing a line or a trend.

  const checkEveryHour = group(
    text(
      "Check the other hours too",
      P ? 24 : 29,
      CYAN,
      0,
      bannerY + 0.22,
      FW - 1.3
    ),
    text(
      "Other-hour values not supplied",
      P ? 16 : 17,
      C.muted,
      0,
      bannerY - 0.24,
      FW - 1.3
    )
  );

  await until(S(9));
  await leave(shorter, gapAnnotation);
  await enter(checkEveryHour);

  // -------------------------------------------------------
  // 10: Both peak waits exceed the five-minute target
  // -------------------------------------------------------

  const targetY = Y(5.0);

  const targetLine = new M.DashedLine({
    start: pt(XL + 0.08, targetY),
    end: pt(XR - 0.09, targetY),
    color: GREEN,
    strokeWidth: 2.4
  });

  const targetTick = line(
    XL - 0.10, targetY,
    XL + 0.09, targetY,
    GREEN, 2.5
  );

  const targetNumber = text(
    "5",
    20,
    GREEN,
    XL - 0.34,
    targetY,
    0.45
  );

  const targetTagX = XR - (P ? 1.20 : 1.35);

  const targetTag = pill("5 MIN TARGET", GREEN, P ? 15 : 17);
  targetTag.moveTo(
    pt(targetTagX, targetY + (P ? 0.35 : 0.28))
  );

  const targetMarks = group(
    targetTick,
    targetNumber,
    targetTag
  );

  const bothAbove = text(
    "Both peak waits exceed the target",
    P ? 25 : 30,
    GOLD,
    0,
    bannerY,
    FW - 1.3
  );

  await until(S(10));
  await leave(checkEveryHour);

  active.add(targetLine);

  await play(
    new M.Create(targetLine, { runTime: 0.85 })
  );

  await enter(targetMarks, bothAbove);

  await play(
    new M.Indicate(recordedValue, {
      color: BLUE,
      runTime: 0.9
    }),
    new M.Indicate(simulatedValue, {
      color: ORANGE,
      runTime: 0.9
    })
  );

  // -------------------------------------------------------
  // 11: First model check complete; move to roster testing
  // -------------------------------------------------------

  const nextTag = text(
    "Next: test two staffing plans",
    P ? 25 : 30,
    CYAN,
    0,
    bannerY,
    FW - 1.3
  );

  await until(S(11));
  await leave(bothAbove);
  await enter(nextTag);

  await until(Math.max(S(11), E(11) - 0.65));
  await clear();

  // Both scenes follow the supplied engine API.
  // Browser rendering and narration synchronization still
  // require verification in the actual lesson engine.
}
