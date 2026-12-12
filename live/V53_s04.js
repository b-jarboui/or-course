// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Portrait layout adjustment for STEP 03:
  // Set INFO's portrait position to [0, -4.15, 0]
  // and QC's portrait position to [0, -4.50, 0].
  // This separates the cards from the timeline's axis title.

  const GOLD = C.amber;
  const CYAN = C.cyan;
  const PINK = '#F472B6';
  const TEAL = '#2DD4BF';
  const INK = C.ink;
  const MUTED = C.muted;

  // One large graph with room for the observation bracket
  // and calculation underneath.
  const X0 = P ? -2.75 : -4.85;
  const X6 = P ? 3.15 : 4.85;
  const U = (X6 - X0) / 6;
  const Y0 = P ? -0.35 : -0.55;
  const H = P ? 3.35 : 2.17;

  const X = t => X0 + U * t;
  const Y = q => Y0 + H * q;

  const BRY = P ? -1.58 : -1.57;
  const CALCY = P ? -3.50 : -2.59;

  const stage = [];
  let calcNow = null;

  function txt(s, size, color, pos, maxw = Infinity, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) t.scale(maxw / t.getWidth());
    t.moveTo(pos);
    return t;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth
    });
  }

  function dot(x, y, r, color, opacity = 1) {
    const d = new M.Dot({
      point: [x, y, 0],
      radius: r,
      color
    });
    d.setFill(color, opacity);
    return d;
  }

  function rectangle(w, h, x, y, color, opacity) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: 0.8
    });
    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function areaBlock(a, b, height, opacity = 0.26) {
    return rectangle(
      X(b) - X(a),
      height,
      (X(a) + X(b)) / 2,
      Y0 + height / 2,
      GOLD,
      opacity
    );
  }

  function forget(o) {
    const i = stage.indexOf(o);
    if (i !== -1) stage.splice(i, 1);
  }

  async function reveal(...objects) {
    stage.push(...objects);
    await play(...objects.map(o => new M.FadeIn(o)));
  }

  // ----------------------------------------------------------
  // Compact calculation card
  // ----------------------------------------------------------

  function calcCard(main, secondary = null, accent = GOLD) {
    const w = P ? 6.8 : 8.7;
    const h = P
      ? (secondary ? 1.72 : 1.22)
      : (secondary ? 1.08 : 0.88);

    const bg = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color: accent,
      strokeWidth: 1.7
    });
    bg.setFill(C.card, 0.97);
    bg.moveTo([0, CALCY, 0]);

    const primary = txt(
      main,
      P ? 31 : 29,
      accent,
      [
        0,
        secondary ? CALCY + (P ? 0.30 : 0.19) : CALCY,
        0
      ],
      w - 0.50,
      true
    );

    const parts = [bg, primary];

    if (secondary) {
      parts.push(txt(
        secondary,
        P ? 21 : 18,
        INK,
        [0, CALCY - (P ? 0.37 : 0.25), 0],
        w - 0.50
      ));
    }

    return new M.VGroup(...parts);
  }

  async function setCalc(main, secondary = null, color = GOLD) {
    if (calcNow) {
      await play(new M.FadeOut(calcNow, { runTime: 0.28 }));
    }

    calcNow = calcCard(main, secondary, color);

    await play(new M.FadeIn(calcNow, { runTime: 0.43 }));
  }

  // ----------------------------------------------------------
  // Initial image: the two gold waiting bars from STEP 03
  // ----------------------------------------------------------

  const TY2 = P ? 2.30 : 1.08;
  const TY3 = P ? 0.85 : -0.10;
  const TAY = P ? -0.48 : -1.18;
  const TBH = P ? 0.50 : 0.48;

  const wait2 = rectangle(
    U, TBH, X(1.5), TY2, GOLD, 0.88
  );

  const wait3 = rectangle(
    U, TBH, X(3.5), TY3, GOLD, 0.88
  );

  const timelineParts = [
    txt(
      'Waiting only',
      P ? 29 : 27,
      GOLD,
      [0, P ? 4.03 : 2.40, 0],
      6.0, true
    ),

    line(X0, TY2, X6, TY2, '#425368', 1.4),
    line(X0, TY3, X6, TY3, '#425368', 1.4),

    txt(
      'Customer 2', P ? 20 : 19, INK,
      [X(1.5), TY2 + 0.48, 0],
      P ? 2.1 : 2.8, true
    ),

    txt(
      'Customer 3', P ? 20 : 19, INK,
      [X(3.5), TY3 + 0.48, 0],
      P ? 2.1 : 2.8, true
    ),

    line(X0, TAY, X6, TAY, CYAN, 2.3)
  ];

  for (let t = 0; t <= 6; t++) {
    timelineParts.push(
      line(X(t), TAY - 0.08, X(t), TAY + 0.08, CYAN, 1.8),

      txt(
        String(t), 20, CYAN,
        [X(t), TAY - 0.30, 0],
        U * 0.75, true
      )
    );
  }

  timelineParts.push(txt(
    'Time (minutes)', 22, CYAN,
    [(X0 + X6) / 2, TAY - 0.72, 0],
    X6 - X0, true
  ));

  const timeline = new M.VGroup(...timelineParts);

  // ----------------------------------------------------------
  // Graph scaffolding
  // ----------------------------------------------------------

  const xAxis = line(
    X0, Y0, X6 + 0.14, Y0,
    CYAN, 3
  );

  const yAxis = line(
    X0, Y0, X0, Y(1) + 0.28,
    PINK, 3
  );

  // Small open arrowheads made from supported Line objects.
  const xArrow = new M.VGroup(
    line(X6 + 0.14, Y0, X6 - 0.015, Y0 + 0.08, CYAN, 2.6),
    line(X6 + 0.14, Y0, X6 - 0.015, Y0 - 0.08, CYAN, 2.6)
  );

  const yArrow = new M.VGroup(
    line(X0, Y(1) + 0.28, X0 - 0.08, Y(1) + 0.13, PINK, 2.6),
    line(X0, Y(1) + 0.28, X0 + 0.08, Y(1) + 0.13, PINK, 2.6)
  );

  const grid = [];
  const xTicks = [];
  const xNumbers = [];

  for (let t = 0; t <= 6; t++) {
    if (t > 0) {
      grid.push(new M.DashedLine({
        start: [X(t), Y0, 0],
        end: [X(t), Y(1) + 0.05, 0],
        color: '#344359',
        strokeWidth: 1
      }));
    }

    xTicks.push(line(
      X(t), Y0 - 0.075,
      X(t), Y0 + 0.075,
      CYAN, 1.8
    ));

    xNumbers.push(txt(
      String(t), P ? 23 : 22, CYAN,
      [X(t), Y0 - 0.28, 0],
      U * 0.70, true
    ));
  }

  const levelOne = new M.DashedLine({
    start: [X0, Y(1), 0],
    end: [X6, Y(1), 0],
    color: '#4A596D',
    strokeWidth: 1.2
  });

  const yTicks = [
    line(X0 - 0.08, Y0, X0 + 0.08, Y0, PINK, 2),
    line(X0 - 0.08, Y(1), X0 + 0.08, Y(1), PINK, 2)
  ];

  const yNumbers = [
    txt(
      '0', 22, PINK,
      [X0 - 0.34, Y0, 0], 0.35, true
    ),
    txt(
      '1', 22, PINK,
      [X0 - 0.34, Y(1), 0], 0.35, true
    )
  ];

  const xTitle = txt(
    'Time (minutes)', P ? 24 : 23, CYAN,
    [(X0 + X6) / 2, Y0 - 0.64, 0],
    X6 - X0, true
  );

  const yTitle = txt(
    'People waiting', P ? 27 : 25, PINK,
    [
      P ? (X0 + X6) / 2 : X0 + 1.18,
      Y(1) + (P ? 0.65 : 0.61),
      0
    ],
    P ? 5.8 : 3.1, true
  );

  const graphAxes = new M.VGroup(
    ...grid,
    levelOne,
    xAxis,
    yAxis,
    xArrow,
    yArrow,
    ...xTicks,
    ...xNumbers,
    ...yTicks,
    ...yNumbers,
    xTitle,
    yTitle
  );

  // ----------------------------------------------------------
  // 0 — Transform the waiting bars into queue-graph intervals
  // ----------------------------------------------------------

  await until(S(0));

  stage.push(timeline, wait2, wait3);

  await play(
    new M.FadeIn(timeline),
    new M.LaggedStart(
      [new M.FadeIn(wait2), new M.FadeIn(wait3)],
      { lagRatio: 0.20, runTime: 0.85 }
    )
  );

  await until(S(0) + Math.min(
    1.45,
    Math.max(0, E(0) - S(0) - 2.4)
  ));

  // Remove the old timeline before introducing the graph.
  // The actual gold bars survive and move to the same times
  // on the new horizontal axis.
  await play(new M.FadeOut(timeline, { runTime: 0.35 }));
  forget(timeline);

  stage.push(graphAxes);

  await play(
    new M.FadeIn(graphAxes, { runTime: 1.0 }),

    new M.Transform(
      wait2,
      areaBlock(1, 2, 0.10, 0.88),
      { pathArc: -0.18, runTime: 1.35 }
    ),

    new M.Transform(
      wait3,
      areaBlock(3, 4, 0.10, 0.88),
      { pathArc: -0.18, runTime: 1.35 }
    )
  );

  // ----------------------------------------------------------
  // 1 — Include the minutes when nobody waits
  // ----------------------------------------------------------

  await until(S(1));

  await setCalc(
    'Include the whole run',
    'Even when nobody is waiting',
    CYAN
  );

  // ----------------------------------------------------------
  // 2 — The observation begins at 0 and ends at 6
  // ----------------------------------------------------------

  await until(S(2));

  const endpointHalos = new M.VGroup(
    dot(X(0), Y0, 0.17, CYAN, 0.15),
    dot(X(0), Y0, 0.067, CYAN),
    dot(X(6), Y0, 0.17, CYAN, 0.15),
    dot(X(6), Y0, 0.067, CYAN)
  );

  const emptyStart = txt(
    'Empty', P ? 18 : 19, INK,
    [X(0) + 0.42, Y0 + 0.34, 0],
    P ? 0.82 : 1.2, true
  );

  const emptyEnd = txt(
    'Empty', P ? 18 : 19, INK,
    [X(6) - 0.42, Y0 + 0.34, 0],
    P ? 0.82 : 1.2, true
  );

  const emptyLabels = new M.VGroup(emptyStart, emptyEnd);

  stage.push(endpointHalos, emptyLabels);

  await play(
    new M.FadeIn(endpointHalos),
    new M.FadeIn(emptyLabels),
    new M.Indicate(xNumbers[0], { color: CYAN }),
    new M.Indicate(xNumbers[6], { color: CYAN })
  );

  // ----------------------------------------------------------
  // 3 — The full six-minute observation window
  // ----------------------------------------------------------

  await until(S(3));

  const bracketColor = CYAN;
  const BM = (X0 + X6) / 2;

  const observationBracket = new M.VGroup(
    line(X0, BRY, X6, BRY, bracketColor, 2.2),

    line(
      X0, BRY - 0.10,
      X0, BRY + 0.10,
      bracketColor, 2.2
    ),

    line(
      X6, BRY - 0.10,
      X6, BRY + 0.10,
      bracketColor, 2.2
    )
  );

  const observationLabel = txt(
    'Full observation: 6 minutes',
    P ? 22 : 20,
    CYAN,
    [BM, BRY - 0.29, 0],
    X6 - X0 - 0.30,
    true
  );

  stage.push(observationBracket, observationLabel);

  await play(
    new M.Create(observationBracket),
    new M.FadeIn(observationLabel)
  );

  await setCalc(
    '6 − 0 = 6 minutes',
    'Full observation time',
    CYAN
  );

  // ----------------------------------------------------------
  // Queue-height intervals
  // ----------------------------------------------------------

  function raisedTrace(a, b) {
    return new M.VGroup(
      line(X(a), Y0, X(a), Y(1), GOLD, 3.4),
      line(X(a), Y(1), X(b), Y(1), GOLD, 3.4),
      line(X(b), Y(1), X(b), Y0, GOLD, 3.4)
    );
  }

  function intervalLabel(a, b, s) {
    return txt(
      s, P ? 20 : 22, GOLD,
      [(X(a) + X(b)) / 2, Y(1) + 0.25, 0],
      U - 0.09,
      true
    );
  }

  const trace2 = raisedTrace(1, 2);
  const trace3 = raisedTrace(3, 4);

  const label2 = intervalLabel(1, 2, '1 person');
  const label3 = intervalLabel(3, 4, '1 person');

  // ----------------------------------------------------------
  // 4 — Customer 2 waits from minute 1 to minute 2
  // ----------------------------------------------------------

  await until(S(4));

  await play(new M.FadeOut(emptyLabels));
  forget(emptyLabels);

  // Stretch the surviving gold bar upward to a height of one.
  await play(new M.Transform(
    wait2,
    areaBlock(1, 2, H, 0.29),
    { runTime: 1.05 }
  ));

  stage.push(trace2, label2);

  await play(
    new M.Create(trace2, { runTime: 0.75 }),
    new M.FadeIn(label2),
    new M.Indicate(yNumbers[1], { color: PINK })
  );

  // ----------------------------------------------------------
  // 5 — Customer 3 waits from minute 3 to minute 4
  // ----------------------------------------------------------

  await until(S(5));

  await play(new M.Transform(
    wait3,
    areaBlock(3, 4, H, 0.29),
    { runTime: 1.05 }
  ));

  stage.push(trace3, label3);

  await play(
    new M.Create(trace3, { runTime: 0.75 }),
    new M.FadeIn(label3)
  );

  // ----------------------------------------------------------
  // 6 — Complete the step graph with its zero sections
  // ----------------------------------------------------------

  await until(S(6));

  const zeroSegments = [
    line(X(0), Y0, X(1), Y0, GOLD, 3.7),
    line(X(2), Y0, X(3), Y0, GOLD, 3.7),
    line(X(4), Y0, X(6), Y0, GOLD, 3.7)
  ];

  const zeroLabels = [
    txt(
      '0', 20, GOLD,
      [X(0.5), Y0 + 0.24, 0],
      U * 0.65, true
    ),

    txt(
      '0', 20, GOLD,
      [X(2.5), Y0 + 0.24, 0],
      U * 0.65, true
    ),

    txt(
      '0', 20, GOLD,
      [X(5), Y0 + 0.24, 0],
      U * 0.65, true
    )
  ];

  stage.push(...zeroSegments, ...zeroLabels);

  await play(new M.LaggedStart(
    zeroSegments.map((s, i) => new M.LaggedStart(
      [new M.Create(s), new M.FadeIn(zeroLabels[i])],
      { lagRatio: 0.15 }
    )),
    { lagRatio: 0.22, runTime: 1.45 }
  ));

  await setCalc(
    'Only people who are waiting',
    'Customers in service are not counted',
    GOLD
  );

  // ----------------------------------------------------------
  // 7 — Each rectangle is one person-minute
  // ----------------------------------------------------------

  await until(S(7));

  function areaText(a, b) {
    const cx = (X(a) + X(b)) / 2;
    const maxw = U - 0.10;

    const multiplication = txt(
      '1 × 1',
      P ? 30 : 34,
      GOLD,
      [cx, Y0 + H * 0.67, 0],
      maxw,
      true
    );

    const unit = txt(
      'person-minute',
      P ? 17 : 17,
      INK,
      [cx, Y0 + H * 0.49, 0],
      maxw
    );

    return new M.VGroup(multiplication, unit);
  }

  const area2Text = areaText(1, 2);
  const area3Text = areaText(3, 4);

  await play(
    new M.FadeOut(label2),
    new M.FadeOut(label3)
  );

  forget(label2);
  forget(label3);

  stage.push(area2Text, area3Text);

  await play(new M.LaggedStart(
    [
      new M.FadeIn(area2Text),
      new M.FadeIn(area3Text)
    ],
    { lagRatio: 0.35, runTime: 1.1 }
  ));

  await setCalc(
    '1 person × 1 minute',
    '= 1 person-minute per rectangle',
    GOLD
  );

  // ----------------------------------------------------------
  // 8 — Combine the two areas
  // ----------------------------------------------------------

  await until(S(8));

  await play(
    new M.Indicate(area2Text, { color: GOLD }),
    new M.Indicate(area3Text, { color: GOLD })
  );

  await setCalc(
    '1 + 1 = 2 person-minutes',
    'Total waiting across all customers',
    GOLD
  );

  // ----------------------------------------------------------
  // 9 — Divide by the complete observation time
  // ----------------------------------------------------------

  await until(S(9));

  await play(
    new M.Indicate(observationLabel, { color: CYAN })
  );

  await setCalc(
    '(1 × 1 + 1 × 1) ÷ 6 = 2/6',
    'Total waiting area ÷ Full observation time',
    INK
  );

  // ----------------------------------------------------------
  // 10 — The average queue length is one third
  // ----------------------------------------------------------

  await until(S(10));

  // Remove the temporary zero labels before introducing
  // the mean line and its annotation.
  await play(
    ...zeroLabels.map(o => new M.FadeOut(o))
  );

  zeroLabels.forEach(forget);

  const meanY = Y(1 / 3);

  const meanLine = new M.DashedLine({
    start: [X0, meanY, 0],
    end: [X6, meanY, 0],
    color: PINK,
    strokeWidth: 3.2
  });

  const meanTick = line(
    X0 - 0.09, meanY,
    X0 + 0.09, meanY,
    PINK, 2.4
  );

  const meanValue = txt(
    '1/3', P ? 20 : 22, PINK,
    [X0 - (P ? 0.41 : 0.46), meanY, 0],
    P ? 0.60 : 0.72,
    true
  );

  const meanTag = pill(
    'AVERAGE = 1/3',
    PINK,
    P ? 18 : 20
  );

  const meanTagMax = P ? 1.90 : 3.0;

  if (meanTag.getWidth() > meanTagMax) {
    meanTag.scale(meanTagMax / meanTag.getWidth());
  }

  meanTag.moveTo([
    X(5),
    meanY + (P ? 0.40 : 0.32),
    0
  ]);

  stage.push(meanLine, meanTick, meanValue, meanTag);

  await play(
    new M.Create(meanLine, { runTime: 1.25 }),
    new M.FadeIn(meanTick),
    new M.FadeIn(meanValue)
  );

  await play(new M.FadeIn(meanTag));

  await setCalc(
    '(1 × 1 + 1 × 1) ÷ 6 = 2/6 = 1/3',
    'Average queue length = 1/3 of a person',
    PINK
  );

  // ----------------------------------------------------------
  // 11 — Connect the mean to the whole six-minute run
  // ----------------------------------------------------------

  await until(S(11));

  await play(new M.Indicate(
    observationLabel,
    { color: CYAN }
  ));

  await until(
    S(11) + Math.min(
      1.8,
      Math.max(0, E(11) - S(11) - 2.0)
    )
  );

  await play(new M.Indicate(
    meanTag,
    { color: PINK }
  ));

  // Hold the finished graph:
  // - gold rectangles represent all customer waiting;
  // - zero sections remain part of the observation;
  // - the pink dashed line is the time-average queue length;
  // - the calculation retains the complete six-minute denominator.

  // ----------------------------------------------------------
  // Clear absolutely everything before STEP 05
  // ----------------------------------------------------------

  await until(Math.max(S(11), E(11) - 0.55));

  const remaining = [...stage];

  if (calcNow) remaining.push(calcNow);

  await play(
    ...remaining.map(o => new M.FadeOut(o, { runTime: 0.48 }))
  );

  // The supplied API and narration determine the implementation.
  // Actual browser rendering and audio synchronization have
  // not been tested against the live engine.
}
