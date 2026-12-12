// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, FH, C } = L;

  const BLUE = '#579BFA';
  const ORANGE = '#FFA45B';
  const GOLD = '#F6C76B';
  const GREEN = C.green || '#65D9A1';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  // Responsive layout: timeline on the left and explanation on
  // the right in landscape; timeline above explanation in portrait.
  const X0 = P ? -2.70 : -5.65;
  const X3 = P ? 2.70 : 1.45;
  const U = (X3 - X0) / 3;
  const X = k => X0 + k * U;

  const TOP = P ? 3.77 : 1.52;
  const PITCH = P ? 0.43 : 0.33;
  const BOTTOM = TOP - 9 * PITCH;
  const AY = BOTTOM - 0.39;
  const BAR_H = P ? 0.25 : 0.205;

  const CX = P ? 0 : 4.25;
  const CY = P ? -2.92 : -0.04;
  const CW = P ? 6.65 : 4.35;
  const CH = P ? 3.35 : 3.60;

  const W = FW - (P ? 0.9 : 1.5);

  function txt(s, size, color, x, y, maxw = W, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) t.scale(maxw / t.getWidth());
    t.moveTo([x, y, 0]);
    return t;
  }

  function group(...items) {
    return new M.VGroup(...items);
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: sw
    });
  }

  function circle(x, y, radius, color, opacity = 1, sw = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: sw
    });
    c.setFill(color, opacity);
    c.moveTo([x, y, 0]);
    return c;
  }

  function dot(x, y, color, radius = 0.075) {
    return new M.Dot({
      point: [x, y, 0],
      radius,
      color
    });
  }

  function rounded(x, y, w, h, color, opacity, sw = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.16, h * 0.25),
      color,
      strokeWidth: sw
    });
    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function panel(x, y, w, h, color) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.22,
      color,
      strokeWidth: 1.8
    });
    r.setFill(CARD, 0.97);
    r.moveTo([x, y, 0]);
    return r;
  }

  const rowY = i => TOP - i * PITCH;

  function lifeBar(i, start, end, color) {
    const inset = P ? 0.065 : 0.075;
    const left = X(start) + inset;
    const right = X(end) - inset;

    return rounded(
      (left + right) / 2,
      rowY(i),
      right - left,
      BAR_H,
      color,
      0.96,
      1
    );
  }

  function failure(i, shift, color) {
    const x = X(shift);
    const y = rowY(i);
    const r = P ? 0.14 : 0.115;

    return group(
      circle(x, y, r, color, 0.14, 0.5),
      dot(x, y, '#F5FAFF', P ? 0.064 : 0.055)
    );
  }

  function boundaryTag(s, shift, color) {
    const x = X(shift);
    const y = TOP + (P ? 0.58 : 0.51);
    const w = U * (P ? 0.91 : 0.87);

    return group(
      panel(x, y, w, 0.41, color),
      txt(s, P ? 17 : 16, color,
        x, y, w - 0.16, true)
    );
  }

  async function fade(...items) {
    const valid = items.filter(Boolean);

    if (valid.length) {
      await play(...valid.map(o =>
        new M.FadeOut(o, { runTime: 0.45 })
      ));
    }
  }

  async function reveal(...items) {
    await play(...items.map(o =>
      new M.FadeIn(o, { runTime: 0.55 })
    ));
  }

  // A single explanation card changes with the narration.
  // No stacking of cards and no overlapping old/new text.
  let cardNow = null;

  function makeCard(title, rows, color = BLUE) {
    const parts = [
      panel(CX, CY, CW, CH, color),

      txt(
        title,
        P ? 23 : 21,
        color,
        CX,
        CY + CH / 2 - 0.40,
        CW - 0.48,
        true
      ),

      line(
        CX - CW / 2 + 0.30,
        CY + CH / 2 - 0.75,
        CX + CW / 2 - 0.30,
        CY + CH / 2 - 0.75,
        '#4B5B70',
        1
      )
    ];

    const contentTop = CY + CH / 2 - 1.14;
    const contentBottom = CY - CH / 2 + 0.40;

    rows.forEach((r, i) => {
      const y = rows.length === 1
        ? (contentTop + contentBottom) / 2
        : contentTop -
          i * (contentTop - contentBottom) /
          (rows.length - 1);

      parts.push(
        txt(
          r.s,
          r.size || 22,
          r.color || INK,
          CX,
          y,
          CW - 0.5,
          r.bold || false
        )
      );
    });

    return group(...parts);
  }

  async function setCard(title, rows, color = BLUE) {
    if (cardNow) await fade(cardNow);

    cardNow = makeCard(title, rows, color);
    await reveal(cardNow);
  }

  // Timeline construction.
  const baseParts = [];

  // This example intentionally has four original one-shift lives
  // and six original two-shift lives. The ten drawn paths are
  // illustrative, not a representation of the expected counts.
  //
  // This distinction is maintained on screen throughout the step.
  const shortOriginals = [0, 3, 6, 8];

  const longOriginals = Array.from(
    { length: 10 }, (_, i) => i
  ).filter(i => !shortOriginals.includes(i));

  const shortReplacements = [0, 6];
  const longReplacements = [3, 8];

  const sampleHeading = txt(
    'Illustrative lamp paths',
    P ? 25 : 27,
    INK,
    (X0 + X3) / 2,
    TOP + (P ? 1.42 : 1.05),
    X3 - X0 + 0.65,
    true
  );

  baseParts.push(sampleHeading);

  // A muted rail for every physical lamp position.
  for (let i = 0; i < 10; i++) {
    const y = rowY(i);

    baseParts.push(
      txt(
        String(i + 1),
        P ? 16 : 15,
        MUTED,
        X0 - 0.43,
        y,
        0.55,
        true
      )
    );

    baseParts.push(
      rounded(
        (X0 + X3) / 2,
        y,
        X3 - X0,
        0.10,
        '#43536B',
        0.42,
        0.5
      )
    );
  }

  // Subtle boundaries at the first and second shift ends.
  for (let k = 0; k <= 2; k++) {
    baseParts.push(new M.DashedLine({
      start: [X(k), TOP + 0.20, 0],
      end: [X(k), AY, 0],
      color: k === 0 ? '#64768E' : '#8292A7',
      strokeWidth: k === 0 ? 1.3 : 1.7
    }));
  }

  baseParts.push(
    line(X0, AY, X3, AY, MUTED, 2.3)
  );

  for (let k = 0; k <= 3; k++) {
    baseParts.push(
      line(
        X(k), AY - 0.065,
        X(k), AY + 0.065,
        k === 3 ? GOLD : MUTED,
        2
      )
    );

    baseParts.push(
      txt(
        String(k),
        P ? 19 : 18,
        k === 3 ? GOLD : INK,
        X(k),
        AY - 0.25,
        0.6,
        true
      )
    );
  }

  baseParts.push(
    txt(
      'Shifts',
      17,
      MUTED,
      X0 + U * 0.18,
      AY - 0.63,
      P ? 1.45 : 1.75
    )
  );

  const timeline = group(...baseParts);

  // Gold boundary spans every lamp position.
  const goldTop = TOP + 0.27;
  const goldBottom = AY;
  const goldMiddle = (goldTop + goldBottom) / 2;

  const goldBoundary = group(
    rounded(
      X3,
      goldMiddle,
      P ? 0.20 : 0.18,
      goldTop - goldBottom,
      GOLD,
      0.075,
      0.5
    ),

    line(X3, goldBottom, X3, goldTop, GOLD, 3.7),

    circle(X3, goldTop, 0.075, GOLD, 1)
  );

  const goldTag = boundaryTag('GROUP CHANGE', 3, GOLD);

  // Persistent note and colour key. The note explicitly separates
  // the illustrative tracks from the expected-count calculations.
  const legendY = TOP + (P ? 1.02 : 0.76);

  const exampleNote = txt(
    'Paths are examples; counts are averages',
    P ? 17 : 16,
    MUTED,
    (X0 + X3) / 2,
    legendY,
    X3 - X0 + 0.5
  );

  const originalKey = group(
    rounded(
      X0 + 0.20,
      TOP + 0.48,
      0.36,
      0.15,
      BLUE,
      0.96,
      0.7
    ),

    txt(
      'Original',
      P ? 15 : 15,
      BLUE,
      X0 + 0.86,
      TOP + 0.48,
      1.05,
      true
    )
  );

  // Start with ten fresh original lamps.
  const seeds = Array.from({ length: 10 }, (_, i) =>
    group(
      circle(X0, rowY(i), 0.11, BLUE, 0.14, 0.5),
      dot(X0, rowY(i), BLUE, 0.060)
    )
  );

  const originalBars = [];
  const originalFailures = [];
  const orangeBars = [];
  const replacementFailures = [];
  const finalBars = [];

  let avg1 = null;
  let avg2 = null;
  let mergeFormula = null;
  let traceOutline = null;

  // 0 — Fix the group replacement date before counting.
  await until(S(0));

  await play(
    new M.FadeIn(timeline, { runTime: 0.9 }),
    new M.FadeIn(exampleNote, { runTime: 0.6 }),
    new M.FadeIn(originalKey, { runTime: 0.6 })
  );

  await play(
    new M.FadeIn(goldBoundary, { runTime: 0.8 }),
    new M.FadeIn(goldTag, { runTime: 0.7 }),

    new M.LaggedStart(
      seeds.map(s => new M.FadeIn(s)),
      { lagRatio: 0.06, runTime: 1.1 }
    )
  );

  await setCard(
    'Fresh start',
    [
      { s: '10 lamps', size: 45, color: BLUE, bold: true },
      { s: 'Separate changes', size: 22 },
      { s: 'After shifts 1 and 2', size: 21, color: MUTED },
      { s: 'Group change after shift 3', size: 20,
        color: GOLD, bold: true }
    ],
    BLUE
  );

  // 1 — The group bill covers every position at the gold line.
  await until(S(1));

  await setCard(
    'At the gold line',
    [
      { s: '10 coins', size: 47, color: GOLD, bold: true },
      { s: 'All 10 positions', size: 23, bold: true },
      { s: 'Working or failed', size: 21 },
      { s: 'No extra separate charge', size: 19, color: MUTED }
    ],
    GOLD
  );

  await play(
    new M.Indicate(goldBoundary, {
      color: GOLD,
      runTime: 1.1
    })
  );

  // 2 — Expected original failures at the end of shift one.
  await until(S(2));

  // The original lamps first travel through shift one.
  for (let i = 0; i < 10; i++) {
    originalBars[i] = lifeBar(i, 0, 1, BLUE);
  }

  await play(
    new M.LaggedStart(
      originalBars.map(b => new M.FadeIn(b)),
      { lagRatio: 0.05, runTime: 1.2 }
    )
  );

  shortOriginals.forEach(i => {
    originalFailures.push(failure(i, 1, BLUE));
  });

  await play(
    new M.LaggedStart(
      originalFailures.map(f => new M.FadeIn(f)),
      { lagRatio: 0.12, runTime: 0.8 }
    )
  );

  await setCard(
    'End of shift 1',
    [
      { s: 'Chance of failure = ½', size: 22 },
      { s: '10 ÷ 2 = 5', size: 39, color: BLUE, bold: true },
      { s: 'Expected failed lamps', size: 21 },
      { s: '5 separate changes', size: 25,
        color: GOLD, bold: true }
    ],
    BLUE
  );

  avg1 = boundaryTag('5 avg.', 1, BLUE);
  await reveal(avg1);

  // 3 — Five is an average, not a guaranteed actual count.
  await until(S(3));

  // Original lamps that survive shift one continue in blue.
  await play(
    new M.LaggedStart(
      longOriginals.map(i =>
        new M.Transform(
          originalBars[i],
          lifeBar(i, 0, 2, BLUE),
          { runTime: 0.9 }
        )
      ),
      { lagRatio: 0.07, runTime: 1.25 }
    )
  );

  await setCard(
    'Not always five',
    [
      { s: '5', size: 64, color: BLUE, bold: true },
      { s: 'failures on average', size: 24, bold: true },
      { s: 'Actual counts can vary', size: 20, color: MUTED }
    ],
    BLUE
  );

  // 4 — The remaining original lamps fail after shift two.
  await until(S(4));

  const secondOriginalFailures = longOriginals.map(i =>
    failure(i, 2, BLUE)
  );

  originalFailures.push(...secondOriginalFailures);

  await play(
    new M.LaggedStart(
      secondOriginalFailures.map(f => new M.FadeIn(f)),
      { lagRatio: 0.08, runTime: 1.0 }
    )
  );

  await setCard(
    'Original lamps at shift 2',
    [
      { s: '10 − 5 = 5', size: 39, color: BLUE, bold: true },
      { s: 'Lasted one shift already', size: 20 },
      { s: 'Their life is two shifts', size: 20 },
      { s: '5 original failures on average',
        size: 21, color: BLUE, bold: true }
    ],
    BLUE
  );

  // 5 — Fresh replacement lamps begin after the first failure.
  await until(S(5));

  const freshKey = group(
    rounded(
      X0 + 0.20,
      AY - 1.04,
      0.36,
      0.15,
      ORANGE,
      0.95,
      0.7
    ),

    txt(
      'Fresh replacement',
      16,
      ORANGE,
      X0 + 1.43,
      AY - 1.04,
      2.05,
      true
    )
  );

  // Landscape has a shallower free stage, so place the orange
  // key beside the blue key, within the explanation card instead.
  const replacementLegend = P ? freshKey : null;

  if (replacementLegend) {
    // Move the entire key before it enters the scene.
    replacementLegend.moveTo([
      X0 + U * 0.52,
      AY - 0.64,
      0
    ]);

    // The existing axis label remains separate from the key.
    // The visible orange bars themselves provide the colour cue
    // in the more compact landscape layout.
  }

  shortOriginals.forEach(i => {
    const end = shortReplacements.includes(i) ? 2 : 3;

    orangeBars.push(
      lifeBar(i, 1, end, ORANGE)
    );
  });

  await play(
    new M.LaggedStart(
      orangeBars.map(b => new M.FadeIn(b)),
      { lagRatio: 0.13, runTime: 1.3 }
    )
  );

  shortReplacements.forEach(i => {
    replacementFailures.push(
      failure(i, 2, ORANGE)
    );
  });

  await play(
    new M.LaggedStart(
      replacementFailures.map(f => new M.FadeIn(f)),
      { lagRatio: 0.15, runTime: 0.8 }
    )
  );

  await setCard(
    'Fresh replacements',
    [
      { s: 'Installed after shift 1',
        size: 22, color: ORANGE, bold: true },

      { s: 'A new life begins', size: 22 },

      { s: '1 or 2 shifts', size: 31,
        color: ORANGE, bold: true },

      { s: 'Some fail at shift 2', size: 21 }
    ],
    ORANGE
  );

  // Emphasize one repeated failure without treating that
  // illustrated path as an expected numerical count.
  const traceRow = shortReplacements[0];

  traceOutline = new M.RoundedRectangle({
    width: 2 * U + 0.19,
    height: P ? 0.35 : 0.28,
    cornerRadius: 0.10,
    color: GOLD,
    strokeWidth: 1.8
  });

  traceOutline.setFill(GOLD, 0);
  traceOutline.moveTo([
    (X(0) + X(2)) / 2,
    rowY(traceRow),
    0
  ]);

  await play(
    new M.Create(traceOutline, { runTime: 0.7 })
  );

  // 6 — Ask the learner to find half of five.
  await until(S(6));

  await fade(traceOutline);
  traceOutline = null;

  await setCard(
    'YOUR TURN',
    [
      { s: '5 fresh lamps', size: 35,
        color: ORANGE, bold: true },

      { s: 'on average', size: 19, color: MUTED },

      { s: 'Half last one shift', size: 22 },

      { s: 'How many fail at shift 2?',
        size: 23, color: GOLD, bold: true }
    ],
    GOLD
  );

  // 7 — Seven-second visual countdown.
  await until(S(7));

  await fade(cardNow);
  cardNow = null;

  const timerRadius = P ? 0.71 : 0.81;
  const timerY = CY - 0.35;

  const timerFrame = panel(CX, CY, CW, CH, GOLD);

  const timerHeading = txt(
    'YOUR TURN',
    P ? 24 : 23,
    GOLD,
    CX,
    CY + CH / 2 - 0.39,
    CW - 0.4,
    true
  );

  const timerQuestion = txt(
    '5 ÷ 2 = ?',
    P ? 33 : 35,
    INK,
    CX,
    CY + 0.67,
    CW - 0.6,
    true
  );

  const timerRing = circle(
    CX,
    timerY,
    timerRadius,
    '#526176',
    0,
    2.1
  );

  // Seven evenly spaced lights form a countdown ring.
  // Fixed positions prevent partial-arc bounding-box shifts.
  const ringLights = Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI / 2 - i * 2 * Math.PI / 7;

    return circle(
      CX + timerRadius * Math.cos(a),
      timerY + timerRadius * Math.sin(a),
      0.072,
      GOLD,
      1,
      1
    );
  });

  let timerNumber = txt(
    '7',
    48,
    GOLD,
    CX,
    timerY,
    timerRadius * 1.45,
    true
  );

  const timerHint = txt(
    'Find half of five',
    17,
    MUTED,
    CX,
    CY - CH / 2 + 0.26,
    CW - 0.5
  );

  const timerStatic = group(
    timerFrame,
    timerHeading,
    timerQuestion,
    timerRing,
    timerHint
  );

  await play(
    new M.FadeIn(timerStatic, { runTime: 0.3 }),
    new M.FadeIn(timerNumber, { runTime: 0.3 }),
    ...ringLights.map(r =>
      new M.FadeIn(r, { runTime: 0.3 })
    )
  );

  // Normally this spans exactly seven seconds. If the narration
  // pause is shorter, compress the countdown to preserve sync
  // and never delay the answer beyond the next sentence.
  const timerSpan = Math.min(7, Math.max(0, S(8) - S(7)));
  const tick = timerSpan / 7;
  const remainingLights = ringLights.slice();

  for (let k = 1; k <= 6; k++) {
    await until(S(7) + k * tick);

    const expired = remainingLights.pop();

    const nextNumber = txt(
      String(7 - k),
      48,
      GOLD,
      CX,
      timerY,
      timerRadius * 1.45,
      true
    );

    await play(
      new M.FadeOut(expired, { runTime: 0.22 }),
      new M.Transform(
        timerNumber,
        nextNumber,
        { runTime: 0.25 }
      )
    );
  }

  // 8 — Reveal the fractional expected failure count.
  await until(S(8));

  await fade(
    timerStatic,
    timerNumber,
    ...remainingLights
  );

  await setCard(
    'Replacement failures',
    [
      { s: '5 ÷ 2 = 2.5', size: 41,
        color: ORANGE, bold: true },

      { s: 'failures on average', size: 23 },

      { s: 'Every failed lamp is whole',
        size: 19, color: MUTED },

      { s: 'The average can be fractional',
        size: 19, color: INK }
    ],
    ORANGE
  );

  await play(
    new M.LaggedStart(
      replacementFailures.map(f =>
        new M.Indicate(f, {
          color: ORANGE,
          runTime: 0.6
        })
      ),
      { lagRatio: 0.20, runTime: 0.9 }
    )
  );

  // 9 — Add original failures and replacement failures.
  await until(S(9));

  await fade(cardNow);

  const sumParts = [
    panel(CX, CY, CW, CH, GOLD),

    txt(
      'End of shift 2',
      P ? 25 : 23,
      GOLD,
      CX,
      CY + CH / 2 - 0.38,
      CW - 0.4,
      true
    ),

    txt(
      '5 original failures',
      P ? 29 : 27,
      BLUE,
      CX,
      CY + 0.61,
      CW - 0.5,
      true
    ),

    txt(
      '+ 2.5 replacement failures',
      P ? 27 : 25,
      ORANGE,
      CX,
      CY + 0.01,
      CW - 0.5,
      true
    ),

    line(
      CX - CW / 2 + 0.40,
      CY - 0.36,
      CX + CW / 2 - 0.40,
      CY - 0.36,
      '#68798D',
      1.5
    ),

    txt(
      '7.5',
      P ? 56 : 54,
      GOLD,
      CX,
      CY - 0.91,
      CW - 0.6,
      true
    ),

    txt(
      'separate changes on average',
      P ? 18 : 17,
      INK,
      CX,
      CY - CH / 2 + 0.25,
      CW - 0.5
    )
  ];

  cardNow = group(...sumParts);

  await reveal(cardNow);

  await until(S(9) + 0.55 * (E(9) - S(9)));

  avg2 = boundaryTag('7.5 avg.', 2, GOLD);

  // The merged calculation sits directly below boundary two.
  mergeFormula = txt(
    '5 + 2.5 = 7.5',
    P ? 21 : 22,
    GOLD,
    X(2),
    AY - 0.63,
    P ? 3.25 : 3.65,
    true
  );

  await reveal(avg2, mergeFormula);

  // 10 — Do not stop following a position after its first failure.
  await until(S(10));

  const tracked = shortReplacements[0];

  traceOutline = new M.RoundedRectangle({
    width: 2 * U + 0.19,
    height: P ? 0.35 : 0.28,
    cornerRadius: 0.10,
    color: GOLD,
    strokeWidth: 2
  });

  traceOutline.setFill(GOLD, 0);
  traceOutline.moveTo([
    (X(0) + X(2)) / 2,
    rowY(tracked),
    0
  ]);

  await setCard(
    'Follow the same position',
    [
      { s: 'Original lamp fails',
        size: 24, color: BLUE, bold: true },

      { s: '↓', size: 23, color: MUTED },

      { s: 'Fresh lamp can fail again',
        size: 24, color: ORANGE, bold: true },

      { s: 'Another paid change',
        size: 24, color: GOLD, bold: true }
    ],
    GOLD
  );

  await play(
    new M.Create(traceOutline, { runTime: 0.65 })
  );

  // All positions that fail at shift two receive a fresh lamp
  // before shift three begins. There is no additional separate
  // replacement charge at the gold boundary.
  const renewedAtTwo = [
    ...longOriginals,
    ...shortReplacements
  ];

  renewedAtTwo.forEach(i => {
    finalBars.push(
      lifeBar(i, 2, 3, ORANGE)
    );
  });

  await until(S(10) + 0.40 * (E(10) - S(10)));

  await play(
    new M.LaggedStart(
      finalBars.map(b => new M.FadeIn(b)),
      { lagRatio: 0.07, runTime: 1.1 }
    )
  );

  await play(
    new M.Indicate(goldBoundary, {
      color: GOLD,
      runTime: 0.8
    })
  );

  // 11 — Final expected separate replacement counts.
  await until(S(11));

  await fade(traceOutline, cardNow);
  traceOutline = null;

  const finalParts = [
    panel(CX, CY, CW, CH, GREEN),

    txt(
      'Expected separate changes',
      P ? 24 : 22,
      GREEN,
      CX,
      CY + CH / 2 - 0.40,
      CW - 0.5,
      true
    )
  ];

  const finalRow1 = CY + 0.46;
  const finalRow2 = CY - 0.42;

  // A pair of generous numerical labels.
  // They are averages, not the number of highlighted sample paths.
  finalParts.push(
    txt(
      'After shift 1',
      20,
      MUTED,
      CX - CW * 0.17,
      finalRow1,
      CW * 0.52
    )
  );

  finalParts.push(
    txt(
      '5',
      44,
      BLUE,
      CX + CW * 0.30,
      finalRow1,
      CW * 0.28,
      true
    )
  );

  finalParts.push(
    line(
      CX - CW / 2 + 0.30,
      CY + 0.02,
      CX + CW / 2 - 0.30,
      CY + 0.02,
      '#506078',
      1
    )
  );

  finalParts.push(
    txt(
      'After shift 2',
      20,
      MUTED,
      CX - CW * 0.17,
      finalRow2,
      CW * 0.52
    )
  );

  finalParts.push(
    txt(
      '7.5',
      44,
      GOLD,
      CX + CW * 0.30,
      finalRow2,
      CW * 0.31,
      true
    )
  );

  finalParts.push(
    txt(
      'Next: turn changes into coins',
      18,
      GREEN,
      CX,
      CY - CH / 2 + 0.36,
      CW - 0.5,
      true
    )
  );

  cardNow = group(...finalParts);

  await reveal(cardNow);

  await play(
    new M.Indicate(avg1, {
      color: BLUE,
      runTime: 0.9
    }),

    new M.Indicate(avg2, {
      color: GOLD,
      runTime: 0.9
    })
  );

  await until(Math.max(S(11), E(11) - 0.85));

  // Remove every visible object individually. Objects already
  // present on screen are never regrouped into a new VGroup.
  await play(
    ...[
      timeline,
      exampleNote,
      originalKey,
      goldBoundary,
      goldTag,
      ...seeds,
      ...originalBars,
      ...originalFailures,
      ...orangeBars,
      ...replacementFailures,
      ...finalBars,
      avg1,
      avg2,
      mergeFormula,
      cardNow
    ].filter(Boolean).map(o =>
      new M.FadeOut(o, { runTime: 0.7 })
    )
  );

  // Stage is empty for Step 03.
  // Integration note: these scenes follow the supplied engine API;
  // live browser rendering and MP3 synchronization remain untested.
}
