// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const ORANGE = '#FFAA52';
  const PINK = '#F472B6';
  const MISS = '#FB7185';
  const GREEN = C.green;
  const pos = (x, y) => [x, y, 0];

  function text(s, size, color, x, y, maxW = FW - 1.2, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pos(x, y));
    return t;
  }

  function rect(w, h, x, y, color, opacity = 0.1, radius = 0.16) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.6
    });
    r.setFill(color, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function line(xa, ya, xb, yb, color = C.muted, width = 2) {
    return new M.Line({
      start: pos(xa, ya),
      end: pos(xb, yb),
      color,
      strokeWidth: width
    });
  }

  function tag(s, color, x, y, size = 20, maxW = FW - 1.2) {
    const g = pill(s, color, size);
    if (g.getWidth() > maxW) g.scale(maxW / g.getWidth());
    g.moveTo(pos(x, y));
    return g;
  }

  function student(x, y, color, k = 1) {
    const head = new M.Circle({
      radius: 0.125 * k,
      color,
      strokeWidth: 1
    });
    head.setFill(color, 0.98);
    head.moveTo(pos(x, y + 0.24 * k));

    const body = new M.RoundedRectangle({
      width: 0.34 * k,
      height: 0.36 * k,
      cornerRadius: 0.12 * k,
      color,
      strokeWidth: 1
    });
    body.setFill(color, 0.82);
    body.moveTo(pos(x, y - 0.08 * k));

    return new M.VGroup(head, body);
  }

  function glowDot(x, y, color) {
    const halo1 = new M.Dot({
      point: pos(x, y),
      radius: 0.25,
      color
    });
    halo1.setFill(color, 0.07);

    const halo2 = new M.Dot({
      point: pos(x, y),
      radius: 0.18,
      color
    });
    halo2.setFill(color, 0.18);

    const core = new M.Dot({
      point: pos(x, y),
      radius: 0.095,
      color
    });

    return new M.VGroup(halo1, halo2, core);
  }

  const fadeIn = (...objects) =>
    objects.map(o => new M.FadeIn(o));

  const fadeOut = (...objects) =>
    objects.filter(Boolean).map(o =>
      new M.FadeOut(o, { runTime: 0.55 })
    );

  // ------------------------------------------------------------
  // 0-3: increase arrivals while keeping the extra clerk.
  // ------------------------------------------------------------

  const rowY = P ? 0.65 : 0.05;
  const pitch = P ? 0.435 : 0.72;
  const personScale = P ? 0.94 : 1.32;
  const x12 = i => (i - 5.5) * pitch;
  const x15 = i => (i - 7) * pitch;

  const arrivalHeading = text(
    'Arrivals during the busiest hour',
    P ? 27 : 31,
    C.ink,
    0,
    P ? 3.55 : 2.05
  );

  const count12 = text(
    '12',
    P ? 58 : 54,
    C.cyan,
    0,
    P ? 2.25 : 1.12
  );

  const students = Array.from({ length: 12 }, (_, i) =>
    student(x12(i), rowY, C.cyan, personScale)
  );

  const rail = line(
    x15(0) - pitch * 0.45,
    rowY - 0.58 * personScale,
    x15(14) + pitch * 0.45,
    rowY - 0.58 * personScale,
    C.muted,
    1.5
  );

  const hourLabel = text(
    'Same busy hour',
    19,
    C.muted,
    0,
    rowY - (P ? 1.0 : 1.02),
    FW - 1.4,
    false
  );

  await until(S(0));

  await play(
    ...fadeIn(arrivalHeading, count12, hourLabel),
    new M.Create(rail),
    new M.LaggedStart(
      students.map(s => new M.FadeIn(s)),
      { lagRatio: 0.075, runTime: 1.5 }
    )
  );

  // Three additional students enter the same hour.

  const newcomers = Array.from({ length: 3 }, (_, j) =>
    student(x15(12 + j), rowY, ORANGE, personScale)
  );

  const plus3 = text(
    '+ 3',
    P ? 32 : 34,
    ORANGE,
    x15(13),
    rowY + (P ? 0.82 : 0.92),
    P ? 1.7 : 2.6
  );

  await until(S(1));

  await play(
    new M.LaggedStart(
      students.map((s, i) =>
        new M.Transform(
          s,
          student(x15(i), rowY, C.cyan, personScale)
        )
      ),
      { lagRatio: 0.025, runTime: 0.85 }
    )
  );

  await play(
    new M.LaggedStart(
      newcomers.map(s => new M.FadeIn(s)),
      { lagRatio: 0.22, runTime: 1.25 }
    ),
    new M.FadeIn(plus3)
  );

  const count15 = text(
    '12 + 3 = 15',
    P ? 40 : 46,
    C.ink,
    0,
    P ? 2.25 : 1.12
  );

  await until(S(2));

  await play(...fadeOut(count12, plus3));

  await play(
    new M.FadeIn(count15),
    new M.LaggedStart(
      newcomers.map(s =>
        new M.Indicate(s, { color: ORANGE })
      ),
      { lagRatio: 0.16, runTime: 1.25 }
    )
  );

  const coverageY = P ? -2.0 : -1.78;
  const coverageW = P ? 5.8 : 7.8;

  const coverageBack = rect(
    coverageW, 0.72,
    0, coverageY,
    C.card, 0.95
  );

  const coverageBar = rect(
    coverageW - 0.28, 0.44,
    0, coverageY,
    ORANGE, 0.28, 0.1
  );

  const coverageText = text(
    'Extra clerk · 1 hour',
    P ? 22 : 24,
    ORANGE,
    0, coverageY,
    coverageW - 0.5
  );

  const coverage = new M.VGroup(
    coverageBack,
    coverageBar,
    coverageText
  );

  const unchanged = text(
    'Staffing unchanged',
    19,
    C.muted,
    0,
    coverageY - 0.68,
    FW - 1.4,
    false
  );

  await until(S(3));

  await play(
    ...fadeIn(coverage, unchanged)
  );

  // ------------------------------------------------------------
  // 4: plot the two independently simulated results.
  // No connecting line: only two tested arrival counts.
  // ------------------------------------------------------------

  const x0 = P ? -2.85 : -5.15;
  const x1 = P ? 3.05 : 5.35;
  const y0 = P ? -3.35 : -2.18;
  const y1 = P ? 2.55 : 2.10;

  const X = v => x0 + (v - 9) / 7 * (x1 - x0);
  const Y = v => y0 + v / 6 * (y1 - y0);

  const passingRegion = new M.Rectangle({
    width: x1 - x0,
    height: Y(5) - y0,
    color: GREEN,
    strokeWidth: 0
  });

  passingRegion.setFill(GREEN, 0.055);
  passingRegion.moveTo(
    pos((x0 + x1) / 2, (y0 + Y(5)) / 2)
  );

  const grid = [];

  for (let v = 1; v <= 6; v++) {
    if (v === 5) continue;

    grid.push(
      line(x0, Y(v), x1, Y(v), C.muted, 0.65)
    );
  }

  const xAxis = line(x0, y0, x1, y0, C.cyan, 2.8);
  const yAxis = line(x0, y0, x0, y1, PINK, 2.8);

  const ticks = [];

  for (let v = 9; v <= 16; v++) {
    ticks.push(
      line(X(v), y0 - 0.065, X(v), y0 + 0.065, C.cyan, 1.4),
      text(
        String(v),
        P ? 16 : 19,
        C.cyan,
        X(v), y0 - 0.27,
        0.65
      )
    );
  }

  for (let v = 0; v <= 6; v++) {
    ticks.push(
      line(x0 - 0.065, Y(v), x0 + 0.065, Y(v), PINK, 1.4),
      text(
        String(v),
        P ? 17 : 19,
        PINK,
        x0 - 0.34, Y(v),
        0.5
      )
    );
  }

  const xTitle = text(
    'Peak arrivals (students)',
    P ? 22 : 24,
    C.cyan,
    (x0 + x1) / 2,
    y0 - (P ? 0.79 : 0.65)
  );

  const yTitle = text(
    'Mean wait (minutes)',
    P ? 24 : 25,
    PINK,
    P ? 0 : x0 + 1.72,
    y1 + (P ? 0.65 : 0.47),
    P ? 6.1 : 4.3
  );

  const target = new M.DashedLine({
    start: pos(x0, Y(5)),
    end: pos(x1, Y(5)),
    color: C.amber,
    strokeWidth: 2.8
  });

  const targetLabel = text(
    '5-minute target',
    P ? 17 : 20,
    C.amber,
    x0 + (P ? 1.15 : 1.52),
    Y(5) + 0.29,
    P ? 2.15 : 3.0
  );

  const plot = new M.VGroup(
    passingRegion,
    ...grid,
    xAxis,
    yAxis,
    ...ticks,
    xTitle,
    yTitle,
    target,
    targetLabel
  );

  const d12 = glowDot(X(12), Y(4), ORANGE);
  const d15 = glowDot(X(15), Y(5.2), ORANGE);

  const l12 = text(
    '(12, 4.0)',
    P ? 19 : 23,
    ORANGE,
    X(12),
    Y(4) - 0.43,
    P ? 1.85 : 2.35
  );

  const l15 = text(
    '(15, 5.2)',
    P ? 19 : 23,
    ORANGE,
    X(15) - (P ? 0.25 : 0),
    Y(5.2) + 0.43,
    P ? 1.9 : 2.35
  );

  await until(S(4));

  await play(
    ...fadeOut(
      arrivalHeading,
      count15,
      rail,
      hourLabel,
      coverage,
      unchanged,
      ...students,
      ...newcomers
    )
  );

  await play(new M.FadeIn(plot));

  await play(...fadeIn(d12, l12));

  await play(
    ...fadeIn(d15, l15),
    new M.Flash(d15.submobjects[2], { color: ORANGE })
  );

  // ------------------------------------------------------------
  // 5-6: YOUR TURN, with a seven-second draining ring.
  // The card occupies empty space below the data points.
  // ------------------------------------------------------------

  const quizX = P ? 0.1 : 0.15;
  const quizY = P ? -1.60 : -0.92;
  const quizW = P ? 5.45 : 6.05;
  const quizH = P ? 1.35 : 1.30;

  const quizBack = new M.RoundedRectangle({
    width: quizW,
    height: quizH,
    cornerRadius: 0.20,
    color: C.amber,
    strokeWidth: 1.8
  });

  quizBack.setFill(C.card, 0.98);
  quizBack.moveTo(pos(quizX, quizY));

  const qTextX = quizX - 0.53;

  const quizTitle = text(
    'YOUR TURN',
    17,
    C.amber,
    qTextX,
    quizY + 0.39,
    quizW - 1.6
  );

  const quizQuestion = text(
    'Does 5.2 meet the target?',
    P ? 21 : 24,
    C.ink,
    qTextX,
    quizY + 0.01,
    quizW - 1.6
  );

  const quizSub = text(
    'How far is it from 5?',
    P ? 18 : 20,
    C.muted,
    qTextX,
    quizY - 0.36,
    quizW - 1.6
  );

  const quiz = new M.VGroup(
    quizBack,
    quizTitle,
    quizQuestion,
    quizSub
  );

  const ringX = quizX + quizW / 2 - 0.63;
  const ringY = quizY;
  const ringR = 0.34;

  const ringTrack = new M.Circle({
    radius: ringR,
    color: C.muted,
    strokeWidth: 2
  });

  ringTrack.moveTo(pos(ringX, ringY));

  const ringCenter = text(
    '7 s',
    15,
    C.amber,
    ringX,
    ringY,
    0.52
  );

  // Build the ring from short chords to avoid relying on an
  // undocumented animated Arc angle or circle-center API.
  const segments = [];
  const N = 56;

  for (let j = 0; j < N; j++) {
    const a = Math.PI / 2 - j * 2 * Math.PI / N;
    const b = Math.PI / 2 - (j + 1) * 2 * Math.PI / N;

    segments.push(
      line(
        ringX + ringR * Math.cos(a),
        ringY + ringR * Math.sin(a),
        ringX + ringR * Math.cos(b),
        ringY + ringR * Math.sin(b),
        C.amber,
        3.8
      )
    );
  }

  await until(S(5));

  await play(
    new M.FadeIn(quiz),
    new M.FadeIn(ringTrack),
    new M.FadeIn(ringCenter),
    ...segments.map(s => new M.FadeIn(s))
  );

  await until(S(6));

  await play(
    new M.LaggedStart(
      segments.map(s =>
        new M.FadeOut(s, { runTime: 0.16 })
      ),
      {
        lagRatio: 0.8,
        runTime: 7
      }
    )
  );

  // ------------------------------------------------------------
  // 7: reveal the 0.2-minute gap above the target.
  // ------------------------------------------------------------

  const bx = X(15) + (P ? 0.30 : 0.40);
  const cap = P ? 0.10 : 0.14;
  const gapMid = (Y(5) + Y(5.2)) / 2;

  const gapBracket = new M.VGroup(
    line(X(15) + 0.10, Y(5.2), bx, Y(5.2), C.amber, 1.5),
    line(bx, Y(5), bx, Y(5.2), C.amber, 2.8),
    line(bx - cap, Y(5), bx + cap, Y(5), C.amber, 2),
    line(bx - cap, Y(5.2), bx + cap, Y(5.2), C.amber, 2)
  );

  const answerX = P ? 0.1 : 0.25;
  const answerY = P ? -1.50 : -0.83;

  const answerBack = rect(
    P ? 5.5 : 6.2,
    1.15,
    answerX,
    answerY,
    C.amber,
    0.09
  );

  const answerFormula = text(
    '5.2 − 5.0 = 0.2',
    P ? 31 : 36,
    C.ink,
    answerX,
    answerY + 0.20,
    P ? 5.1 : 5.8
  );

  const answerUnit = text(
    'minutes above the target',
    P ? 20 : 23,
    C.amber,
    answerX,
    answerY - 0.29,
    P ? 5.0 : 5.7
  );

  const answer = new M.VGroup(
    answerBack,
    answerFormula,
    answerUnit
  );

  const gapText = text(
    '0.2',
    P ? 17 : 20,
    C.amber,
    bx,
    gapMid - (P ? 0.37 : 0.31),
    0.7
  );

  await until(S(7));

  await play(
    ...fadeOut(quiz, ringTrack, ringCenter)
  );

  await play(
    new M.Create(gapBracket),
    ...fadeIn(gapText, answer),
    new M.Flash(d15.submobjects[2], { color: C.amber })
  );

  // ------------------------------------------------------------
  // 8-9: strict inequality; exactly five also fails.
  // ------------------------------------------------------------

  const statusY = P ? -2.70 : -1.75;

  const miss = tag(
    'TARGET MISSED',
    MISS,
    0,
    statusY,
    P ? 19 : 21
  );

  await until(S(8));

  await play(
    new M.FadeIn(miss),
    new M.Indicate(l15, { color: MISS })
  );

  const exactRule = new M.VGroup(
    text(
      'Mean wait must be below 5',
      P ? 24 : 28,
      C.ink,
      0,
      answerY + 0.18
    ),
    text(
      'Exactly 5.0 also misses',
      P ? 20 : 23,
      MISS,
      0,
      answerY - 0.30
    )
  );

  await until(S(9));

  await play(...fadeOut(answer, miss));

  await play(
    new M.FadeIn(exactRule),
    new M.Indicate(targetLabel, { color: C.amber })
  );

  // ------------------------------------------------------------
  // 10: compare the two outcomes without adding new results.
  // ------------------------------------------------------------

  const statusX1 = P ? -1.37 : -2.55;
  const statusX2 = P ? 1.45 : 2.55;
  const statusW = P ? 2.60 : 4.45;
  const comparisonY = P ? -1.25 : -0.87;

  function outcomeCard(arrivals, result, color, x) {
    return new M.VGroup(
      rect(statusW, 1.32, x, comparisonY, color, 0.09),
      text(
        arrivals,
        P ? 20 : 26,
        C.ink,
        x,
        comparisonY + 0.26,
        statusW - 0.25
      ),
      text(
        result,
        P ? 21 : 25,
        color,
        x,
        comparisonY - 0.24,
        statusW - 0.25
      )
    );
  }

  const passed12 = outcomeCard(
    '12 arrivals',
    '4.0 · PASS',
    GREEN,
    statusX1
  );

  const missed15 = outcomeCard(
    '15 arrivals',
    '5.2 · MISS',
    MISS,
    statusX2
  );

  await until(S(10));

  await play(...fadeOut(exactRule));

  await play(
    new M.FadeIn(passed12),
    new M.Indicate(d12, { color: GREEN })
  );

  await play(
    new M.FadeIn(missed15),
    new M.Indicate(d15, { color: MISS })
  );

  // ------------------------------------------------------------
  // 11: use the trial to monitor actual waiting times.
  // ------------------------------------------------------------

  const watch = tag(
    'Watch real waits during the trial',
    C.cyan,
    0,
    P ? -1.48 : -1.05,
    P ? 21 : 25
  );

  await until(S(11));

  await play(...fadeOut(passed12, missed15));

  await play(new M.FadeIn(watch));

  // Clear every visible object before the next step.
  await until(Math.max(S(11), E(11) - 0.7));

  await play(
    ...fadeOut(
      plot,
      d12,
      d15,
      l12,
      l15,
      gapBracket,
      gapText,
      watch
    )
  );
}
