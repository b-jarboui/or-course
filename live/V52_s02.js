// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = '#50AFFF';
  const BLUE_LIGHT = '#A5D8FF';
  const INK = C.ink;
  const MUTED = C.muted;
  const AMBER = C.amber;
  const GREEN = C.green;

  const live = new Set();

  function text(s, size, color, x, y, maxW = FW - 1.2, mono = false) {
    const t = T(s, size, color, mono);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo([x, y, 0]);
    return t;
  }

  function line(x1, y1, x2, y2, color, sw = 3) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: sw
    });
  }

  function rect(w, h, x, y, color, opacity = 0.12, r = 0.16, sw = 2) {
    const a = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color,
      strokeWidth: sw
    });

    a.setFill(color, opacity);
    a.moveTo([x, y, 0]);

    return a;
  }

  function circle(x, y, radius, color, opacity = 0, sw = 2) {
    const a = new M.Circle({
      radius,
      color,
      strokeWidth: sw
    });

    a.setFill(color, opacity);
    a.moveTo([x, y, 0]);

    return a;
  }

  async function enter(objects, duration = 0.50) {
    if (!objects.length) return;

    objects.forEach(o => live.add(o));

    await play(
      ...objects.map(o =>
        new M.FadeIn(o, { runTime: duration })
      )
    );
  }

  async function leave(objects, duration = 0.36) {
    const active = objects.filter(o => live.has(o));
    if (!active.length) return;

    await play(
      new M.FadeOut(
        new M.VGroup(...active),
        { runTime: duration }
      )
    );

    active.forEach(o => live.delete(o));
  }

  async function clear(duration = 0.48) {
    await leave([...live], duration);
  }

  const HEAD_Y = P ? 3.90 : 2.36;
  let headline = null;

  async function heading(main, color = INK, sub = null) {
    if (headline && live.has(headline)) {
      await leave([headline], 0.25);
    }

    if (sub) {
      headline = new M.VGroup(
        text(
          main, P ? 32 : 35,
          color, 0, HEAD_Y
        ),
        text(
          sub, P ? 21 : 22,
          MUTED, 0, HEAD_Y - 0.58
        )
      );
    } else {
      headline = text(
        main, P ? 32 : 35,
        color, 0, HEAD_Y
      );
    }

    await enter([headline], 0.38);
  }

  // ----------------------------------------------------------
  // THE EMPTY HALF-HOUR WINDOW
  // ----------------------------------------------------------

  const LY = P ? -2.10 : -1.25;
  const W = P ? FW - 1.25 : 9.75;
  const LEFT = -W / 2;
  const RIGHT = W / 2;
  const H = P ? 1.92 : 1.34;

  const emptyShade = new M.Rectangle({
    width: W,
    height: H,
    color: BLUE,
    strokeWidth: 2.5
  });

  emptyShade.setFill(BLUE, 0.115);
  emptyShade.moveTo([0, LY + H / 2, 0]);

  const emptyText = text(
    'No arrivals',
    P ? 28 : 31,
    BLUE_LIGHT,
    0, LY + H / 2,
    W - 0.65
  );

  const emptyAxis = line(
    LEFT, LY, RIGHT, LY,
    INK, 3.5
  );

  const ticks = [0, 10, 20, 30].map(v => {
    const x = LEFT + W * v / 30;

    return new M.VGroup(
      line(
        x, LY - 0.11,
        x, LY + 0.11,
        MUTED, 2
      ),
      text(
        String(v),
        P ? 22 : 23,
        INK,
        x, LY - 0.38,
        0.90, true
      )
    );
  });

  const axisUnit = text(
    'Time (minutes)',
    P ? 22 : 24,
    MUTED,
    0, LY - 0.92
  );

  const emptyTimeline = new M.VGroup(
    emptyShade,
    emptyAxis,
    ...ticks,
    emptyText,
    axisUnit
  );

  // 0 — A completely empty half-hour window.

  await until(S(0));

  await enter([emptyTimeline], 0.85);

  await heading(
    'An empty half-hour',
    BLUE_LIGHT
  );

  // 1 — Ask for the average count first.

  await until(S(1));

  await heading(
    'Average arrivals?',
    INK,
    'Use the arrival rate and the window length'
  );

  // ----------------------------------------------------------
  // YOUR TURN
  // A calm card, with a seven-second countdown ring.
  // The timeline remains visible underneath throughout.
  // ----------------------------------------------------------

  const CARD_Y = P ? 2.15 : 1.27;
  const CARD_W = P ? 6.35 : 6.85;
  const CARD_H = P ? 2.60 : 1.94;

  const cardBack = rect(
    CARD_W, CARD_H,
    0, CARD_Y,
    AMBER, 0.04, 0.22, 2
  );

  cardBack.setFill(C.card, 0.98);

  const promptX = P ? -0.69 : -0.74;

  const turnTitle = text(
    'YOUR TURN',
    P ? 23 : 21,
    AMBER,
    promptX,
    CARD_Y + (P ? 0.82 : 0.60),
    3.9
  );

  const turnFormula = text(
    '6 × ½',
    P ? 45 : 42,
    INK,
    promptX,
    CARD_Y + (P ? 0.06 : 0.02),
    3.9, true
  );

  const turnHint = text(
    'Average in half an hour?',
    P ? 19 : 20,
    MUTED,
    promptX,
    CARD_Y - (P ? 0.73 : 0.60),
    4.0
  );

  // The countdown is made of equal arc-like line segments.
  // Each disappears in sequence; the faint track stays visible.

  const RING_X = P ? 2.13 : 2.30;
  const RING_Y = CARD_Y;
  const RING_R = P ? 0.68 : 0.63;
  const SEGMENTS = 28;

  const ringTrack = circle(
    RING_X, RING_Y,
    RING_R,
    MUTED, 0, 2.2
  );

  const ringCenter = new M.VGroup(
    line(
      RING_X, RING_Y,
      RING_X, RING_Y + 0.22,
      AMBER, 2.5
    ),
    line(
      RING_X, RING_Y,
      RING_X + 0.16, RING_Y - 0.09,
      AMBER, 2.5
    ),
    circle(
      RING_X, RING_Y,
      0.035,
      AMBER, 1, 1
    )
  );

  const ringSegments = Array.from(
    { length: SEGMENTS },
    (_, i) => {
      const delta = 2 * Math.PI / SEGMENTS;

      const a = Math.PI / 2 - (i + 0.09) * delta;
      const b = Math.PI / 2 - (i + 0.91) * delta;

      return line(
        RING_X + RING_R * Math.cos(a),
        RING_Y + RING_R * Math.sin(a),
        RING_X + RING_R * Math.cos(b),
        RING_Y + RING_R * Math.sin(b),
        AMBER, 5
      );
    }
  );

  const challengeCard = new M.VGroup(
    cardBack,
    turnTitle,
    turnFormula,
    turnHint,
    ringTrack,
    ringCenter
  );

  // 2 — Present the calculation without revealing its result.

  await until(S(2));

  await leave([headline], 0.27);
  headline = null;

  live.add(challengeCard);
  ringSegments.forEach(s => live.add(s));

  await play(
    new M.FadeIn(challengeCard, {
      runTime: 0.65
    }),
    ...ringSegments.map(s =>
      new M.FadeIn(s, { runTime: 0.65 })
    )
  );

  // 3 — Exactly seven seconds of thinking time.
  // No numerical countdown competes with the calculation.

  await until(S(3));

  await play(
    new M.LaggedStart(
      ringSegments.map(s =>
        new M.FadeOut(s, {
          runTime: 7 / SEGMENTS
        })
      ),
      {
        lagRatio: 1,
        runTime: 7
      }
    )
  );

  ringSegments.forEach(s => live.delete(s));

  // ----------------------------------------------------------
  // FIND THE AVERAGE
  // ----------------------------------------------------------

  const FY = P ? 2.85 : 1.70;
  const ANSWER_Y = P ? 1.30 : 0.75;

  const multiply = text(
    '6 × ½',
    P ? 47 : 44,
    INK,
    0, FY,
    FW - 1.2, true
  );

  const divide = text(
    '6 × ½ = 6 ÷ 2',
    P ? 39 : 43,
    INK,
    0, FY,
    FW - 1.2, true
  );

  const answer = text(
    '= 3 requests',
    P ? 44 : 46,
    GREEN,
    0, ANSWER_Y,
    FW - 1.2, true
  );

  // 4 — Reveal the arithmetic in stages.

  await until(S(4));

  await leave([challengeCard], 0.38);

  await enter([multiply], 0.43);

  const arithmeticBeat = Math.min(E(4), S(5)) - S(4);

  await until(
    S(4) + Math.max(
      0.85,
      arithmeticBeat * 0.32
    )
  );

  await play(
    new M.Transform(
      multiply,
      divide,
      { runTime: 0.70 }
    )
  );

  await until(
    S(4) + Math.max(
      1.60,
      arithmeticBeat * 0.60
    )
  );

  await enter([answer], 0.55);

  // 5 — An average does not prescribe each actual count.

  await until(S(5));

  await leave([multiply, answer], 0.35);

  const averageMeaning = new M.VGroup(
    text(
      '3 requests',
      P ? 48 : 51,
      GREEN,
      0,
      P ? 2.80 : 1.70
    ),
    text(
      'On average',
      P ? 24 : 25,
      MUTED,
      0,
      P ? 2.00 : 0.94
    )
  );

  await enter([averageMeaning], 0.55);

  await play(
    new M.Indicate(emptyTimeline, {
      color: BLUE_LIGHT,
      runTime: 1.20
    })
  );

  // ----------------------------------------------------------
  // CALCULATOR
  // Only the keys relevant to exp(-3) are shown.
  // ----------------------------------------------------------

  const CALC_W = P ? 6.25 : 6.95;
  const CALC_H = P ? 4.30 : 3.44;
  const CALC_Y = P ? -0.10 : -0.20;

  const shell = rect(
    CALC_W, CALC_H,
    0, CALC_Y,
    MUTED, 0.10, 0.30, 2.5
  );

  shell.setFill(C.card, 1);

  const SCREEN_W = CALC_W - 0.70;
  const SCREEN_H = P ? 1.42 : 1.12;
  const SCREEN_Y = CALC_Y + (P ? 1.06 : 0.82);

  const screen = rect(
    SCREEN_W, SCREEN_H,
    0, SCREEN_Y,
    BLUE, 0.10, 0.16, 2
  );

  const KEY_Y = CALC_Y - (P ? 0.92 : 0.83);
  const KEY_W = P ? 1.48 : 1.67;
  const KEY_H = P ? 0.99 : 0.80;
  const KEY_SP = P ? 1.78 : 1.94;

  function key(s, x, color, accent = false) {
    const background = rect(
      KEY_W, KEY_H,
      x, KEY_Y,
      color,
      accent ? 0.20 : 0.08,
      0.14, 2
    );

    const label = text(
      s,
      P ? 32 : 30,
      color,
      x, KEY_Y,
      KEY_W - 0.24,
      true
    );

    return new M.VGroup(
      background, label
    );
  }

  const minusKey = key('−', -KEY_SP, INK);
  const threeKey = key('3', 0, INK);
  const expKey = key('exp', KEY_SP, AMBER, true);

  const calculator = new M.VGroup(
    shell,
    screen,
    minusKey,
    threeKey,
    expKey
  );

  let readout = null;

  async function display(s, color = BLUE_LIGHT, size = 36) {
    if (readout && live.has(readout)) {
      await leave([readout], 0.20);
    }

    readout = text(
      s, size, color,
      0, SCREEN_Y,
      SCREEN_W - 0.40,
      true
    );

    await enter([readout], 0.32);
  }

  // 6 — The Poisson empty-window rule.

  await until(S(6));

  await clear(0.45);

  headline = null;

  await heading(
    'Poisson: zero arrivals',
    C.violet
  );

  await enter([calculator], 0.65);

  await display(
    'exp(−average)',
    BLUE_LIGHT,
    P ? 31 : 35
  );

  // 7 — Enter negative three, then apply exp.

  await until(S(7));

  await play(
    new M.Indicate(minusKey, {
      color: AMBER,
      runTime: 0.42
    })
  );

  await play(
    new M.Indicate(threeKey, {
      color: AMBER,
      runTime: 0.42
    })
  );

  await display(
    '−3',
    INK,
    P ? 44 : 42
  );

  await play(
    new M.Indicate(expKey, {
      color: AMBER,
      runTime: 0.75
    })
  );

  await display(
    'exp(−3) ≈ 0.0498',
    GREEN,
    P ? 32 : 37
  );

  // ----------------------------------------------------------
  // CONVERT TO A PERCENTAGE
  // ----------------------------------------------------------

  const percentExpression = text(
    '0.0498 × 100',
    P ? 41 : 47,
    INK,
    0,
    P ? 1.45 : 0.60,
    FW - 1.25,
    true
  );

  const percentExact = text(
    '= 4.98%',
    P ? 48 : 54,
    BLUE_LIGHT,
    0,
    P ? 0.15 : -0.42,
    FW - 1.25,
    true
  );

  const percentRounded = text(
    '≈ 5%',
    P ? 73 : 76,
    GREEN,
    0,
    P ? -1.45 : -1.70,
    FW - 1.25,
    true
  );

  // 8 — Decimal to percentage, then a useful rounded value.

  await until(S(8));

  await clear(0.43);

  headline = null;
  readout = null;

  await heading(
    'Convert to percent',
    INK
  );

  await enter([percentExpression], 0.43);

  const percentBeat = Math.min(E(8), S(9)) - S(8);

  await until(
    S(8) + Math.max(
      1.15,
      percentBeat * 0.34
    )
  );

  await enter([percentExact], 0.48);

  await until(
    S(8) + Math.max(
      1.80,
      percentBeat * 0.65
    )
  );

  await enter([percentRounded], 0.58);

  // ----------------------------------------------------------
  // WHAT FIVE PERCENT MEANS
  // 100 equally sized half-hour windows.
  // Highlight five as an illustration of the expected count,
  // not as a claim that every sample contains exactly five.
  // ----------------------------------------------------------

  const COLS = 10;
  const ROWS = 10;

  const CELL_W = P ? 0.49 : 0.67;
  const CELL_H = P ? 0.34 : 0.24;

  const DX = P ? 0.60 : 0.80;
  const DY = P ? 0.46 : 0.33;

  const GRID_Y = P ? -0.10 : -0.10;

  const highlighted = new Set([
    4, 26, 51, 78, 93
  ]);

  const neutralCells = [];
  const emptyCells = [];

  for (let i = 0; i < ROWS * COLS; i++) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);

    const x = (col - (COLS - 1) / 2) * DX;
    const y = GRID_Y + ((ROWS - 1) / 2 - row) * DY;

    if (highlighted.has(i)) {
      const cell = rect(
        CELL_W, CELL_H,
        x, y,
        BLUE,
        0.68,
        0.055,
        2
      );

      emptyCells.push(cell);

    } else {
      const cell = rect(
        CELL_W, CELL_H,
        x, y,
        MUTED,
        0.10,
        0.055,
        1.1
      );

      neutralCells.push(cell);
    }
  }

  const sampleGrid = new M.VGroup(
    ...neutralCells
  );

  const highlightedGrid = new M.VGroup(
    ...emptyCells
  );

  const LEGEND_Y = P ? -3.00 : -2.22;

  const legend = new M.VGroup(
    rect(
      0.28, 0.22,
      P ? -1.85 : -2.05,
      LEGEND_Y,
      BLUE, 0.68, 0.04, 1.5
    ),
    text(
      'Empty half-hour window',
      P ? 20 : 22,
      BLUE_LIGHT,
      P ? 0.35 : 0.30,
      LEGEND_Y,
      P ? 3.85 : 4.20
    )
  );

  // 9 — About five empty windows out of a hundred.

  await until(S(9));

  await clear(0.45);

  headline = null;

  await heading(
    'About 5 empty in 100',
    GREEN,
    'Expected count across half-hour windows'
  );

  await enter([sampleGrid], 0.62);

  live.add(highlightedGrid);

  await play(
    new M.FadeIn(highlightedGrid, {
      runTime: 0.70
    })
  );

  await enter([legend], 0.40);

  // ----------------------------------------------------------
  // MATCH THE AVERAGE TO THE WINDOW
  // The lengths are drawn in the exact ratio 1:2.
  // ----------------------------------------------------------

  const COMP_W = P ? 6.00 : 8.70;
  const COMP_LEFT = -COMP_W / 2;

  const BAR_H = P ? 0.82 : 0.58;

  const HALF_Y = P ? 1.15 : 0.52;
  const HOUR_Y = P ? -1.25 : -1.45;

  function comparisonBar(fraction, y, caption, color) {
    const width = COMP_W * fraction;
    const x = COMP_LEFT + width / 2;

    const bar = new M.Rectangle({
      width,
      height: BAR_H,
      color,
      strokeWidth: 2.5
    });

    bar.setFill(color, 0.22);
    bar.moveTo([x, y, 0]);

    const captionText = text(
      caption,
      P ? 23 : 27,
      color,
      0,
      y + BAR_H / 2 + (P ? 0.50 : 0.39),
      FW - 1.1
    );

    const startTick = line(
      COMP_LEFT,
      y - BAR_H / 2 - 0.07,
      COMP_LEFT,
      y - BAR_H / 2 + 0.10,
      color, 2
    );

    const endTick = line(
      COMP_LEFT + width,
      y - BAR_H / 2 - 0.07,
      COMP_LEFT + width,
      y - BAR_H / 2 + 0.10,
      color, 2
    );

    return new M.VGroup(
      bar,
      startTick,
      endTick,
      captionText
    );
  }

  const halfHour = comparisonBar(
    0.5,
    HALF_Y,
    'Half-hour: 3 arrivals on average',
    BLUE_LIGHT
  );

  const fullHour = comparisonBar(
    1,
    HOUR_Y,
    'Hour: 6 arrivals on average',
    BLUE_LIGHT
  );

  const alignment = new M.DashedLine({
    start: [
      COMP_LEFT,
      HALF_Y - BAR_H / 2 - 0.10,
      0
    ],
    end: [
      COMP_LEFT,
      HOUR_Y + BAR_H / 2 + 0.12,
      0
    ],
    color: MUTED,
    strokeWidth: 1.5
  });

  // 10 — Three belongs to half an hour; six belongs to an hour.

  await until(S(10));

  await clear(0.46);

  headline = null;

  await heading(
    'Use the chosen window',
    INK
  );

  await enter([halfHour], 0.60);

  const compareBeat = Math.min(E(10), S(11)) - S(10);

  await until(
    S(10) + Math.max(
      1.45,
      compareBeat * 0.46
    )
  );

  await enter([fullHour, alignment], 0.60);

  // ----------------------------------------------------------
  // EMPTY WINDOW TO ARRIVAL GAP
  // The next arrival is deliberately beyond the 30-minute edge.
  // Its exact time is not specified.
  // ----------------------------------------------------------

  const GAP_W = FW - (P ? 1.20 : 2.0);
  const GAP_LEFT = -GAP_W / 2;
  const GAP_RIGHT = GAP_W / 2;

  const GAP_Y = P ? -1.18 : -0.93;
  const GAP_H = P ? 1.75 : 1.38;

  const END_30 = GAP_LEFT + GAP_W * 0.71;
  const NEXT_X = GAP_LEFT + GAP_W * 0.91;

  const gapShade = new M.Rectangle({
    width: END_30 - GAP_LEFT,
    height: GAP_H,
    color: BLUE,
    strokeWidth: 2.5
  });

  gapShade.setFill(BLUE, 0.115);

  gapShade.moveTo([
    (GAP_LEFT + END_30) / 2,
    GAP_Y + GAP_H / 2,
    0
  ]);

  const gapAxis = line(
    GAP_LEFT, GAP_Y,
    GAP_RIGHT, GAP_Y,
    INK, 3
  );

  const gapLabel = text(
    'Empty half-hour',
    P ? 24 : 29,
    BLUE_LIGHT,
    (GAP_LEFT + END_30) / 2,
    GAP_Y + GAP_H / 2,
    END_30 - GAP_LEFT - 0.45
  );

  const gapTicks = [
    [GAP_LEFT, '0'],
    [END_30, '30']
  ].map(([x, s]) =>
    new M.VGroup(
      line(
        x, GAP_Y - 0.12,
        x, GAP_Y + 0.12,
        MUTED, 2
      ),
      text(
        s, P ? 22 : 23,
        INK,
        x, GAP_Y - 0.38,
        0.90, true
      )
    )
  );

  const gapUnit = text(
    'Time (minutes)',
    P ? 22 : 24,
    MUTED,
    0, GAP_Y - 0.96
  );

  const gapTimeline = new M.VGroup(
    gapShade,
    gapAxis,
    ...gapTicks,
    gapLabel,
    gapUnit
  );

  const ARR_Y = GAP_Y + GAP_H * 0.50;

  const nextGlow = new M.Dot({
    point: [NEXT_X, ARR_Y, 0],
    radius: P ? 0.20 : 0.25,
    color: BLUE
  });

  nextGlow.setFill(BLUE, 0.16);

  const nextDot = new M.Dot({
    point: [NEXT_X, ARR_Y, 0],
    radius: P ? 0.105 : 0.13,
    color: BLUE
  });

  const nextStem = line(
    NEXT_X, GAP_Y + 0.04,
    NEXT_X, ARR_Y - 0.06,
    BLUE, 3
  );

  const nextLabel = text(
    'Next arrival',
    P ? 19 : 23,
    BLUE_LIGHT,
    GAP_LEFT + GAP_W * 0.86,
    GAP_Y + GAP_H + 0.44,
    P ? 1.95 : 2.95
  );

  const nextArrival = new M.VGroup(
    nextStem,
    nextGlow,
    nextDot,
    nextLabel
  );

  const BRACKET_Y = GAP_Y + GAP_H + (P ? 1.03 : 0.85);

  const gapBracket = new M.VGroup(
    line(
      GAP_LEFT, BRACKET_Y - 0.12,
      GAP_LEFT, BRACKET_Y,
      AMBER, 2.5
    ),
    line(
      GAP_LEFT, BRACKET_Y,
      NEXT_X, BRACKET_Y,
      AMBER, 2.5
    ),
    line(
      NEXT_X, BRACKET_Y,
      NEXT_X, BRACKET_Y - 0.12,
      AMBER, 2.5
    )
  );

  // 11 — Transition naturally from empty windows to gap lengths.

  await until(S(11));

  await clear(0.45);

  headline = null;

  await heading(
    'The arrival gap',
    AMBER
  );

  await enter([gapTimeline], 0.55);

  await enter([nextArrival], 0.65);

  live.add(gapBracket);

  await play(
    new M.FadeIn(gapBracket, {
      runTime: 0.65
    })
  );

  // The next step must begin on a completely empty stage.

  await until(Math.max(S(11), E(11) - 0.85));

  await clear(0.80);
}
