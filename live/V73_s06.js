// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = '#60A5FA';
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

  function circle(x, y, r, color, opacity = 0, strokeWidth = 2) {
    const c = new M.Circle({
      radius: r,
      color,
      strokeWidth
    });
    c.setFill(color, opacity);
    c.moveTo(pos(x, y));
    return c;
  }

  function tag(s, color, x, y, size = 20, maxW = FW - 1.2) {
    const g = pill(s, color, size);
    if (g.getWidth() > maxW) g.scale(maxW / g.getWidth());
    g.moveTo(pos(x, y));
    return g;
  }

  function person(x, y, color, k = 1) {
    const head = circle(
      x, y + 0.24 * k,
      0.125 * k,
      color, 1, 1
    );

    const body = rect(
      0.34 * k,
      0.36 * k,
      x,
      y - 0.08 * k,
      color,
      0.85,
      0.12 * k
    );

    return new M.VGroup(head, body);
  }

  function arrow(xa, ya, xb, yb, color, width = 2.5) {
    const a = Math.atan2(yb - ya, xb - xa);
    const h = 0.17;

    return new M.VGroup(
      line(xa, ya, xb, yb, color, width),
      line(
        xb, yb,
        xb - h * Math.cos(a - Math.PI / 6),
        yb - h * Math.sin(a - Math.PI / 6),
        color, width
      ),
      line(
        xb, yb,
        xb - h * Math.cos(a + Math.PI / 6),
        yb - h * Math.sin(a + Math.PI / 6),
        color, width
      )
    );
  }

  function glowDot(x, y, color, k = 1) {
    const halo1 = new M.Dot({
      point: pos(x, y),
      radius: 0.26 * k,
      color
    });
    halo1.setFill(color, 0.07);

    const halo2 = new M.Dot({
      point: pos(x, y),
      radius: 0.18 * k,
      color
    });
    halo2.setFill(color, 0.20);

    const core = new M.Dot({
      point: pos(x, y),
      radius: 0.10 * k,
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
  // 0-1: a short, two-week trial on the campus calendar.
  //
  // The marked cells are illustrative peak-hour markers,
  // not an assertion about how many shifts will be purchased.
  // No calendar dates or total trial cost are invented.
  // ------------------------------------------------------------

  const calW = P ? 6.8 : 10.4;
  const calH = P ? 5.10 : 3.82;
  const calY = P ? 0.70 : 0.35;

  const calendarBack = new M.RoundedRectangle({
    width: calW,
    height: calH,
    cornerRadius: 0.24,
    color: C.muted,
    strokeWidth: 1.5
  });

  calendarBack.setFill(C.card, 0.97);
  calendarBack.moveTo(pos(0, calY));

  const calTop = calY + calH / 2;

  const calendarTitle = text(
    'Two-week trial',
    P ? 36 : 35,
    C.ink,
    0,
    calTop - 0.44,
    calW - 0.6
  );

  const calendarSubtitle = text(
    'Campus desk roster',
    P ? 21 : 22,
    C.muted,
    0,
    calTop - 0.95,
    calW - 0.6,
    false
  );

  const cellPitch = P ? 0.75 : 1.17;
  const cellW = cellPitch - (P ? 0.095 : 0.13);
  const cellH = P ? 0.85 : 0.66;

  const cellX = i => (i - 3) * cellPitch + (P ? 0.38 : 0.70);

  const dayY = calTop - (P ? 1.53 : 1.39);
  const week1Y = calTop - (P ? 2.32 : 2.03);
  const week2Y = calTop - (P ? 3.57 : 3.00);

  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const calendarParts = [
    calendarBack,
    calendarTitle,
    calendarSubtitle
  ];

  days.forEach((d, i) => {
    calendarParts.push(
      text(
        d,
        P ? 16 : 19,
        C.muted,
        cellX(i),
        dayY,
        cellW
      )
    );
  });

  const weekLabelX = P ? -2.78 : -4.26;

  calendarParts.push(
    text(
      'Week 1',
      P ? 17 : 22,
      C.ink,
      weekLabelX,
      week1Y,
      P ? 1.05 : 1.60
    ),
    text(
      'Week 2',
      P ? 17 : 22,
      C.ink,
      weekLabelX,
      week2Y,
      P ? 1.05 : 1.60
    )
  );

  [week1Y, week2Y].forEach(y => {
    for (let i = 0; i < 7; i++) {
      calendarParts.push(
        rect(
          cellW, cellH,
          cellX(i), y,
          C.muted,
          0.065,
          0.11
        )
      );
    }
  });

  const calendar = new M.VGroup(...calendarParts);

  function markedHour(x, y) {
    const outline = rect(
      cellW, cellH,
      x, y,
      ORANGE, 0.10, 0.11
    );

    const shiftBar = rect(
      cellW - 0.12,
      cellH * 0.38,
      x, y,
      ORANGE, 0.78, 0.07
    );

    return new M.VGroup(
      outline,
      shiftBar
    );
  }

  const peak1 = markedHour(cellX(4), week1Y);
  const peak2 = markedHour(cellX(4), week2Y);

  const friday = tag(
    'Friday · post the roster',
    C.cyan,
    0,
    P ? 4.10 : 2.75,
    P ? 22 : 24
  );

  const peakLegendY = P ? -2.55 : -1.93;

  const legendBar = rect(
    0.46, 0.22,
    P ? -2.76 : -3.0,
    peakLegendY,
    ORANGE, 0.85, 0.06
  );

  const peakLegend = text(
    'Example peak-hour marks',
    P ? 18 : 20,
    C.muted,
    P ? 0.20 : 0,
    peakLegendY,
    P ? 5.3 : 5.4,
    false
  );

  const legend = new M.VGroup(
    legendBar,
    peakLegend
  );

  await until(S(0));

  await play(
    ...fadeIn(friday, calendar)
  );

  const cost = tag(
    '1 extra clerk · 12 coins per marked hour',
    ORANGE,
    0,
    P ? -3.55 : -2.62,
    P ? 22 : 24
  );

  await until(S(1));

  await play(
    new M.LaggedStart(
      [peak1, peak2].map(p => new M.FadeIn(p)),
      { lagRatio: 0.30, runTime: 1.35 }
    ),
    new M.FadeIn(legend)
  );

  await play(new M.FadeIn(cost));

  // ------------------------------------------------------------
  // 2: measure each student's actual waiting interval.
  // ------------------------------------------------------------

  const timelineY = P ? -0.65 : -0.45;
  const joinX = P ? -2.55 : -4.35;
  const helpX = P ? 2.55 : 4.35;

  const measureTitle = text(
    'Time each student',
    P ? 34 : 36,
    C.ink,
    0,
    P ? 3.30 : 2.35
  );

  const clockY = P ? 1.42 : 1.13;
  const clockR = P ? 0.68 : 0.59;

  const clockParts = [
    circle(0, clockY, clockR, C.cyan, 0.06, 2.8)
  ];

  for (let i = 0; i < 12; i++) {
    const a = Math.PI / 2 - i * Math.PI / 6;

    clockParts.push(
      line(
        (clockR - 0.105) * Math.cos(a),
        clockY + (clockR - 0.105) * Math.sin(a),
        (clockR - 0.035) * Math.cos(a),
        clockY + (clockR - 0.035) * Math.sin(a),
        C.muted,
        i % 3 === 0 ? 2.0 : 1.1
      )
    );
  }

  clockParts.push(
    line(0, clockY, 0, clockY + clockR * 0.56, C.ink, 3),
    line(
      0, clockY,
      clockR * 0.46,
      clockY - clockR * 0.22,
      C.ink, 3
    ),
    circle(0, clockY, 0.045, C.cyan, 1, 1)
  );

  const clock = new M.VGroup(...clockParts);

  const waitingArrow = arrow(
    joinX + 0.20,
    timelineY,
    helpX - 0.20,
    timelineY,
    C.cyan,
    3.5
  );

  const joinDot = glowDot(
    joinX, timelineY,
    C.cyan
  );

  const helpDot = glowDot(
    helpX, timelineY,
    ORANGE
  );

  const joiningStudent = person(
    joinX,
    timelineY + 0.76,
    C.cyan,
    P ? 1.35 : 1.55
  );

  const clerk = person(
    helpX,
    timelineY + 0.96,
    ORANGE,
    P ? 1.20 : 1.38
  );

  const desk = rect(
    P ? 1.12 : 1.45,
    0.43,
    helpX,
    timelineY + 0.46,
    ORANGE,
    0.14,
    0.08
  );

  const deskLabel = text(
    'HELP',
    14,
    ORANGE,
    helpX,
    timelineY + 0.46,
    P ? 0.92 : 1.25
  );

  const helpDesk = new M.VGroup(
    clerk,
    desk,
    deskLabel
  );

  const waitLabel = text(
    'Waiting time',
    P ? 25 : 29,
    C.cyan,
    0,
    timelineY + 0.36,
    P ? 3.5 : 5.0
  );

  const joinLabel = text(
    'Joins the line',
    P ? 19 : 23,
    C.ink,
    joinX,
    timelineY - 0.49,
    P ? 2.15 : 3.0
  );

  const helpLabel = text(
    'Help starts',
    P ? 19 : 23,
    C.ink,
    helpX,
    timelineY - 0.49,
    P ? 2.15 : 3.0
  );

  const startLabel = tag(
    'START',
    C.cyan,
    joinX,
    timelineY - 1.10,
    17,
    P ? 2.1 : 2.6
  );

  const stopLabel = tag(
    'STOP',
    ORANGE,
    helpX,
    timelineY - 1.10,
    17,
    P ? 2.1 : 2.6
  );

  const timing = [
    measureTitle,
    clock,
    waitingArrow,
    joinDot,
    helpDot,
    joiningStudent,
    helpDesk,
    waitLabel,
    joinLabel,
    helpLabel,
    startLabel,
    stopLabel
  ];

  await until(S(2));

  await play(
    ...fadeOut(
      friday,
      calendar,
      peak1,
      peak2,
      legend,
      cost
    )
  );

  await play(
    ...fadeIn(
      measureTitle,
      clock,
      joiningStudent,
      helpDesk,
      joinDot,
      helpDot,
      joinLabel,
      helpLabel
    )
  );

  await play(
    new M.FadeIn(startLabel),
    new M.FadeIn(waitingArrow),
    new M.FadeIn(waitLabel),
    new M.FadeIn(stopLabel)
  );

  // ------------------------------------------------------------
  // 3: aggregate actual waits into one measured mean.
  // ------------------------------------------------------------

  const scaleLeft = P ? -3.05 : -5.35;
  const scaleRight = P ? 3.05 : 5.35;
  const scaleY = P ? -0.50 : -0.65;
  const scaleWidth = scaleRight - scaleLeft;

  const X = v => scaleLeft + v / 7 * scaleWidth;
  const thresholdX = X(5);

  const meanTitle = text(
    'Measured mean wait',
    P ? 34 : 35,
    C.ink,
    0,
    P ? 3.45 : 2.36
  );

  const numeratorY = P ? 2.10 : 1.55;
  const fractionY = P ? 1.66 : 1.16;
  const denominatorY = P ? 1.20 : 0.75;
  const fractionW = P ? 5.0 : 6.5;

  const formula = new M.VGroup(
    text(
      'Total waiting time',
      P ? 26 : 29,
      C.cyan,
      0,
      numeratorY,
      fractionW
    ),
    line(
      -fractionW / 2,
      fractionY,
      fractionW / 2,
      fractionY,
      C.muted,
      2
    ),
    text(
      'Number of students timed',
      P ? 24 : 27,
      C.ink,
      0,
      denominatorY,
      fractionW
    )
  );

  const passBand = new M.Rectangle({
    width: thresholdX - scaleLeft,
    height: 0.48,
    color: GREEN,
    strokeWidth: 0
  });

  passBand.setFill(GREEN, 0.14);
  passBand.moveTo(
    pos((scaleLeft + thresholdX) / 2, scaleY)
  );

  const reviewBand = new M.Rectangle({
    width: scaleRight - thresholdX,
    height: 0.48,
    color: MISS,
    strokeWidth: 0
  });

  reviewBand.setFill(MISS, 0.12);
  reviewBand.moveTo(
    pos((thresholdX + scaleRight) / 2, scaleY)
  );

  const scaleParts = [
    passBand,
    reviewBand,
    line(
      scaleLeft,
      scaleY,
      scaleRight,
      scaleY,
      C.cyan,
      3
    )
  ];

  for (let v = 0; v <= 7; v++) {
    const color = v === 5 ? C.amber : C.muted;

    scaleParts.push(
      line(
        X(v),
        scaleY - 0.13,
        X(v),
        scaleY + 0.13,
        color,
        v === 5 ? 2.8 : 1.5
      ),
      text(
        String(v),
        P ? 19 : 23,
        color,
        X(v),
        scaleY - 0.46,
        0.65
      )
    );
  }

  scaleParts.push(
    text(
      'Minutes',
      19,
      C.cyan,
      scaleRight - 0.32,
      scaleY - 0.89,
      1.3
    )
  );

  const scale = new M.VGroup(...scaleParts);

  const reviewMarker = new M.DashedLine({
    start: pos(thresholdX, scaleY - 0.27),
    end: pos(thresholdX, scaleY + 0.68),
    color: C.amber,
    strokeWidth: 3
  });

  const passCaption = text(
    'Below 5',
    P ? 20 : 24,
    GREEN,
    (scaleLeft + thresholdX) / 2,
    scaleY - 1.42,
    P ? 3.7 : 5.5
  );

  const reviewCaption = text(
    '5 or more',
    P ? 19 : 23,
    MISS,
    (thresholdX + scaleRight) / 2,
    scaleY - 1.42,
    P ? 2.05 : 3.1
  );

  await until(S(3));

  await play(...fadeOut(...timing));

  await play(
    ...fadeIn(
      meanTitle,
      formula,
      scale,
      reviewMarker,
      passCaption,
      reviewCaption
    )
  );

  // ------------------------------------------------------------
  // 4: demonstrate the review trigger.
  //
  // The moving dot is explicitly illustrative. The narration
  // does not provide an actual measured trial mean.
  // ------------------------------------------------------------

  const exampleY = P ? 0.58 : 0.20;

  const exampleLabel = text(
    'Illustrative measured mean',
    P ? 20 : 22,
    C.muted,
    0,
    exampleY,
    FW - 1.2,
    false
  );

  const measured = glowDot(
    X(3.5),
    scaleY,
    GREEN,
    1.15
  );

  const passStatusY = P ? -3.12 : -2.73;

  const keepStatus = tag(
    'Target met',
    GREEN,
    0,
    passStatusY,
    P ? 22 : 24
  );

  const reviewStatus = tag(
    'REOPEN THE ROSTER DECISION',
    MISS,
    0,
    passStatusY,
    P ? 22 : 24
  );

  const reviewGlow = rect(
    P ? 2.02 : 3.23,
    0.61,
    (thresholdX + scaleRight) / 2,
    scaleY - 1.42,
    MISS,
    0.04,
    0.12
  );

  await until(S(4));

  await play(...fadeOut(formula));

  await play(
    ...fadeIn(
      exampleLabel,
      measured,
      keepStatus
    )
  );

  // Exactly five minutes activates the review rule.

  await play(
    new M.Transform(
      measured,
      glowDot(X(5), scaleY, MISS, 1.15),
      { runTime: 1.25 }
    ),
    new M.FadeOut(keepStatus)
  );

  await play(
    ...fadeIn(reviewStatus, reviewGlow),
    new M.Indicate(reviewCaption, { color: MISS }),
    new M.Indicate(reviewMarker, { color: C.amber })
  );

  // Above five also activates the same rule.
  // No additional measured value is displayed.

  await play(
    new M.Transform(
      measured,
      glowDot(X(6.2), scaleY, MISS, 1.15),
      { runTime: 1.15 }
    )
  );

  // ------------------------------------------------------------
  // 5: transfer the method to a bike rental desk.
  // ------------------------------------------------------------

  function bicycle(x, y, color, k = 1) {
    const a = (dx, dy) => pos(x + dx * k, y + dy * k);
    const parts = [];

    parts.push(
      circle(
        x - 0.55 * k, y - 0.12 * k,
        0.36 * k, color, 0, 2.5
      ),
      circle(
        x + 0.62 * k, y - 0.12 * k,
        0.36 * k, color, 0, 2.5
      )
    );

    function edge(dx1, dy1, dx2, dy2, width = 2.6) {
      return new M.Line({
        start: a(dx1, dy1),
        end: a(dx2, dy2),
        color,
        strokeWidth: width
      });
    }

    parts.push(
      edge(-0.55, -0.12, -0.18, 0.40),
      edge(-0.18, 0.40, 0.07, -0.12),
      edge(0.07, -0.12, -0.55, -0.12),
      edge(-0.18, 0.40, 0.43, 0.36),
      edge(0.43, 0.36, 0.07, -0.12),
      edge(0.43, 0.36, 0.62, -0.12),
      edge(0.43, 0.36, 0.34, 0.65),
      edge(0.34, 0.65, 0.57, 0.65),
      edge(-0.18, 0.40, -0.24, 0.54),
      edge(-0.40, 0.54, -0.10, 0.54)
    );

    return new M.VGroup(...parts);
  }

  const counterY = P ? 1.78 : 1.35;
  const counterW = P ? 5.85 : 7.20;
  const counterH = P ? 1.67 : 1.45;

  const rentalBack = new M.RoundedRectangle({
    width: counterW,
    height: counterH,
    cornerRadius: 0.20,
    color: C.cyan,
    strokeWidth: 1.8
  });

  rentalBack.setFill(C.card, 0.98);
  rentalBack.moveTo(pos(0, counterY));

  const rentalBike = bicycle(
    -counterW / 2 + 1.30,
    counterY - 0.03,
    C.cyan,
    P ? 0.84 : 0.95
  );

  const rentalName = text(
    'BIKE RENTAL',
    P ? 29 : 34,
    C.ink,
    P ? 0.88 : 0.96,
    counterY + 0.21,
    counterW - 2.65
  );

  const noonLabel = text(
    'Noon',
    21,
    C.muted,
    P ? 0.88 : 0.96,
    counterY - 0.33,
    counterW - 2.65
  );

  const rentalCounter = new M.VGroup(
    rentalBack,
    rentalBike,
    rentalName,
    noonLabel
  );

  const rentersY = P ? -0.53 : -0.53;
  const renterPitch = P ? 0.65 : 0.86;

  const renters = Array.from({ length: 9 }, (_, i) =>
    person(
      (i - 4) * renterPitch,
      rentersY,
      C.cyan,
      P ? 1.12 : 1.30
    )
  );

  const renterCount = text(
    '9 expected renters',
    P ? 29 : 31,
    C.cyan,
    0,
    rentersY + 0.87
  );

  const rentalTarget = tag(
    'Mean wait below 5 minutes',
    GREEN,
    0,
    P ? 3.55 : 2.60,
    P ? 22 : 24
  );

  await until(S(5));

  await play(
    ...fadeOut(
      meanTitle,
      scale,
      reviewMarker,
      passCaption,
      reviewCaption,
      exampleLabel,
      measured,
      reviewStatus,
      reviewGlow
    )
  );

  await play(
    ...fadeIn(
      rentalCounter,
      renterCount,
      rentalTarget
    ),
    new M.LaggedStart(
      renters.map(r => new M.FadeIn(r)),
      { lagRatio: 0.10, runTime: 1.55 }
    )
  );

  // ------------------------------------------------------------
  // 6: the two bike-rental staffing options.
  // ------------------------------------------------------------

  const optionW = P ? 3.06 : 4.80;
  const optionH = P ? 1.80 : 1.52;
  const optionY = P ? -2.42 : -1.98;

  const baseX = P ? -1.64 : -2.55;
  const extraX = P ? 1.64 : 2.55;

  const baseOption = new M.VGroup(
    rect(
      optionW, optionH,
      baseX, optionY,
      BLUE, 0.08
    ),
    text(
      'Base roster',
      P ? 22 : 25,
      BLUE,
      baseX,
      optionY + 0.36,
      optionW - 0.28
    ),
    text(
      '1 worker',
      P ? 25 : 28,
      C.ink,
      baseX,
      optionY - 0.19,
      optionW - 0.28
    )
  );

  const extraOption = new M.VGroup(
    rect(
      optionW, optionH,
      extraX, optionY,
      ORANGE, 0.10
    ),
    text(
      'Extra roster',
      P ? 22 : 25,
      ORANGE,
      extraX,
      optionY + 0.44,
      optionW - 0.28
    ),
    text(
      '1 hour of help',
      P ? 22 : 24,
      C.ink,
      extraX,
      optionY + 0.01,
      optionW - 0.28
    ),
    text(
      '6 coins',
      P ? 23 : 25,
      ORANGE,
      extraX,
      optionY - 0.47,
      optionW - 0.28
    )
  );

  await until(S(6));

  await play(new M.FadeIn(baseOption));

  await play(new M.FadeIn(extraOption));

  // ------------------------------------------------------------
  // 7: a fair paired comparison on a held-out day.
  // ------------------------------------------------------------

  const bx0 = P ? -1.92 : -3.90;
  const bx1 = P ? 3.10 : 5.35;
  const barY1 = P ? 0.92 : 0.85;
  const barY2 = P ? -0.69 : -0.40;
  const barH = P ? 0.62 : 0.69;
  const axisY = P ? -2.00 : -1.60;

  const BX = v => bx0 + v / 7 * (bx1 - bx0);

  const chartTop = P ? 2.82 : 2.48;

  const comparisonTitle = text(
    'Same renters · held-out day',
    P ? 28 : 32,
    C.ink,
    0,
    chartTop,
    FW - 1.2
  );

  const chartParts = [];

  const passing = new M.Rectangle({
    width: BX(5) - bx0,
    height: P ? 3.22 : 2.66,
    color: GREEN,
    strokeWidth: 0
  });

  passing.setFill(GREEN, 0.06);
  passing.moveTo(
    pos(
      (bx0 + BX(5)) / 2,
      axisY + (P ? 1.61 : 1.33)
    )
  );

  chartParts.push(passing);

  for (let v = 1; v <= 7; v++) {
    if (v === 5) continue;

    chartParts.push(
      line(
        BX(v),
        axisY,
        BX(v),
        barY1 + 0.49,
        C.muted,
        0.7
      )
    );
  }

  chartParts.push(
    line(bx0, axisY, bx1, axisY, C.cyan, 2.6),
    line(bx0, axisY, bx0, barY1 + 0.50, PINK, 2.4)
  );

  for (let v = 0; v <= 7; v++) {
    chartParts.push(
      line(
        BX(v), axisY - 0.07,
        BX(v), axisY + 0.07,
        C.cyan, 1.3
      ),
      text(
        String(v),
        P ? 17 : 20,
        C.cyan,
        BX(v),
        axisY - 0.30,
        0.55
      )
    );
  }

  chartParts.push(
    text(
      'Mean wait (minutes)',
      P ? 21 : 23,
      C.cyan,
      (bx0 + bx1) / 2,
      axisY - 0.75
    )
  );

  const baseLabelX = bx0 - (P ? 0.83 : 1.20);

  chartParts.push(
    text(
      'Base',
      P ? 22 : 26,
      BLUE,
      baseLabelX,
      barY1,
      P ? 1.35 : 2.1
    ),
    text(
      'Extra',
      P ? 22 : 26,
      ORANGE,
      baseLabelX,
      barY2,
      P ? 1.35 : 2.1
    )
  );

  const chart = new M.VGroup(...chartParts);

  const targetLine = new M.DashedLine({
    start: pos(BX(5), axisY),
    end: pos(BX(5), barY1 + 0.62),
    color: C.amber,
    strokeWidth: 2.8
  });

  const targetLabel = text(
    'Target: 5',
    P ? 19 : 22,
    C.amber,
    BX(5),
    barY1 + 0.97,
    P ? 2.2 : 3.0
  );

  function bar(value, y, color) {
    const w = BX(value) - bx0;

    return rect(
      w,
      barH,
      bx0 + w / 2,
      y,
      color,
      0.68,
      0.12
    );
  }

  const baseBar = bar(6, barY1, BLUE);
  const extraBar = bar(4, barY2, ORANGE);

  const baseValue = text(
    '6',
    P ? 28 : 33,
    BLUE,
    BX(6) + (P ? 0.28 : 0.40),
    barY1,
    0.65
  );

  const extraValue = text(
    '4',
    P ? 28 : 33,
    ORANGE,
    BX(4) + (P ? 0.24 : 0.36),
    barY2,
    0.55
  );

  const basePoint = glowDot(
    BX(6), barY1, BLUE, 0.80
  );

  const extraPoint = glowDot(
    BX(4), barY2, ORANGE, 0.80
  );

  await until(S(7));

  await play(
    ...fadeOut(
      rentalCounter,
      rentalTarget,
      renterCount,
      ...renters,
      baseOption,
      extraOption
    )
  );

  await play(
    ...fadeIn(comparisonTitle, chart)
  );

  // Animate the bars from their common zero baseline.
  // Each small starting bar is a separate, new object.

  const baseGrow = bar(0.15, barY1, BLUE);
  const extraGrow = bar(0.15, barY2, ORANGE);

  await play(new M.FadeIn(baseGrow));

  await play(
    new M.Transform(
      baseGrow,
      baseBar,
      { runTime: 0.95 }
    )
  );

  await play(
    ...fadeIn(basePoint, baseValue, extraGrow)
  );

  await play(
    new M.Transform(
      extraGrow,
      extraBar,
      { runTime: 0.95 }
    )
  );

  await play(
    ...fadeIn(extraPoint, extraValue),
    new M.Create(targetLine),
    new M.FadeIn(targetLabel)
  );

  // ------------------------------------------------------------
  // 8: reveal the paired saving and the passing result.
  // ------------------------------------------------------------

  const bracketY = (barY1 + barY2) / 2;
  const bracketCap = 0.10;

  const savingBracket = new M.VGroup(
    line(
      BX(4), bracketY,
      BX(6), bracketY,
      C.amber, 2.3
    ),
    line(
      BX(4), bracketY - bracketCap,
      BX(4), bracketY + bracketCap,
      C.amber, 2.3
    ),
    line(
      BX(6), bracketY - bracketCap,
      BX(6), bracketY + bracketCap,
      C.amber, 2.3
    )
  );

  const savingFormula = text(
    '6 − 4 = 2 minutes saved',
    P ? 30 : 35,
    C.amber,
    0,
    chartTop,
    FW - 1.2
  );

  const passingTag = tag(
    '4 < 5 · TARGET MET',
    GREEN,
    0,
    P ? -3.50 : -2.83,
    P ? 22 : 24
  );

  await until(S(8));

  await play(...fadeOut(comparisonTitle));

  await play(
    new M.FadeIn(savingFormula),
    new M.FadeIn(savingBracket)
  );

  await play(
    new M.FadeIn(passingTag),
    new M.Indicate(extraPoint, { color: GREEN })
  );

  // ------------------------------------------------------------
  // 9-11: the repeatable practice workflow.
  //
  // This is a schematic practice application, not a screenshot
  // of an application whose actual interface was not supplied.
  // The slider illustrates increasing arrivals without inventing
  // additional simulation results or a failure arrival count.
  // ------------------------------------------------------------

  const appW = P ? 6.75 : 10.70;
  const appH = P ? 7.25 : 4.95;
  const appY = P ? 0.15 : 0.03;
  const appTop = appY + appH / 2;
  const appBottom = appY - appH / 2;

  const appBack = new M.RoundedRectangle({
    width: appW,
    height: appH,
    cornerRadius: 0.24,
    color: C.muted,
    strokeWidth: 1.8
  });

  appBack.setFill(C.card, 0.98);
  appBack.moveTo(pos(0, appY));

  const appTitle = text(
    'Practice application',
    P ? 31 : 34,
    C.ink,
    0,
    appTop - 0.43,
    appW - 0.65
  );

  const appSubtitle = text(
    'Test both rosters',
    P ? 21 : 23,
    C.muted,
    0,
    appTop - 0.89,
    appW - 0.6,
    false
  );

  const panelW = P ? 2.94 : 4.62;
  const panelH = P ? 1.40 : 1.16;
  const panelY = appTop - (P ? 1.98 : 1.69);
  const panelCX = P ? 1.60 : 2.48;

  function rosterPanel(name, detail, color, x) {
    const panel = rect(
      panelW,
      panelH,
      x,
      panelY,
      color,
      0.09,
      0.15
    );

    const nameText = text(
      name,
      P ? 22 : 26,
      color,
      x,
      panelY + 0.24,
      panelW - 0.25
    );

    const detailText = text(
      detail,
      P ? 18 : 21,
      C.ink,
      x,
      panelY - 0.24,
      panelW - 0.25
    );

    return new M.VGroup(
      panel,
      nameText,
      detailText
    );
  }

  const appBase = rosterPanel(
    'Base roster',
    '1 worker',
    BLUE,
    -panelCX
  );

  const appExtra = rosterPanel(
    'Extra roster',
    '+1 hour · 6 coins',
    ORANGE,
    panelCX
  );

  const controlTitleY = P ? 0.46 : -0.13;
  const sliderY = P ? -0.30 : -0.65;
  const sliderW = P ? 4.62 : 7.02;
  const sl = -sliderW / 2;
  const sr = sliderW / 2;

  const controlTitle = text(
    'Peak arrivals',
    P ? 26 : 28,
    C.cyan,
    0,
    controlTitleY
  );

  const sliderTrack = rect(
    sliderW,
    0.11,
    0,
    sliderY,
    C.muted,
    0.32,
    0.05
  );

  const sliderMarks = [];

  for (let i = 0; i < 5; i++) {
    const x = sl + i * sliderW / 4;

    sliderMarks.push(
      line(
        x,
        sliderY - 0.11,
        x,
        sliderY + 0.11,
        C.muted,
        1.5
      )
    );
  }

  const sliderTicks = new M.VGroup(...sliderMarks);

  const buttonSize = P ? 0.50 : 0.60;
  const buttonOffset = P ? 0.40 : 0.45;

  function stepButton(symbol, x) {
    return new M.VGroup(
      rect(
        buttonSize,
        buttonSize,
        x,
        sliderY,
        C.cyan,
        0.08,
        0.12
      ),
      text(
        symbol,
        25,
        C.cyan,
        x,
        sliderY,
        buttonSize - 0.12
      )
    );
  }

  const minusButton = stepButton(
    '−',
    sl - buttonOffset
  );

  const plusButton = stepButton(
    '+',
    sr + buttonOffset
  );

  const knob = glowDot(
    sl + sliderW / 4,
    sliderY,
    C.cyan,
    1.15
  );

  const moreLabel = text(
    'Increase arrivals in steps',
    P ? 20 : 22,
    C.muted,
    0,
    sliderY - (P ? 0.61 : 0.38),
    appW - 1.2,
    false
  );

  const footerY = P ? -2.03 : -1.72;
  const footerH = P ? 1.42 : 0.83;

  const checkRule = new M.VGroup(
    rect(
      appW - 0.75,
      footerH,
      0,
      footerY,
      C.amber,
      0.07
    ),
    text(
      'Check the mean against 5 minutes',
      P ? 21 : 25,
      C.amber,
      0,
      footerY + (P ? 0.24 : 0),
      appW - 1.12
    )
  );

  const strictRule = P
    ? text(
        'Stop increasing when the target fails',
        18,
        C.muted,
        0,
        footerY - 0.29,
        appW - 1.1
      )
    : null;

  const appObjects = [
    appBack,
    appTitle,
    appSubtitle,
    appBase,
    appExtra,
    controlTitle,
    sliderTrack,
    sliderTicks,
    minusButton,
    plusButton,
    knob,
    moreLabel
  ];

  await until(S(9));

  await play(
    ...fadeOut(
      chart,
      baseGrow,
      extraGrow,
      basePoint,
      extraPoint,
      baseValue,
      extraValue,
      targetLine,
      targetLabel,
      savingBracket,
      savingFormula,
      passingTag
    )
  );

  await play(
    ...fadeIn(
      appBack,
      appTitle,
      appSubtitle,
      appBase,
      appExtra
    )
  );

  await play(
    ...fadeIn(
      controlTitle,
      sliderTrack,
      sliderTicks,
      minusButton,
      plusButton,
      knob,
      moreLabel,
      checkRule
    ),
    ...(strictRule ? fadeIn(strictRule) : [])
  );

  // Demonstrate stepping the control, not fabricated test results.

  await play(
    new M.Transform(
      knob,
      glowDot(
        sl + sliderW / 2,
        sliderY,
        C.cyan,
        1.15
      ),
      { runTime: 0.8 }
    ),
    new M.Indicate(
      plusButton,
      { color: C.cyan }
    )
  );

  await play(
    new M.Transform(
      knob,
      glowDot(
        sl + 3 * sliderW / 4,
        sliderY,
        C.cyan,
        1.15
      ),
      { runTime: 0.8 }
    ),
    new M.Indicate(
      plusButton,
      { color: C.cyan }
    )
  );

  // ------------------------------------------------------------
  // 10: choose a short trial, measure real waits, then review.
  // ------------------------------------------------------------

  const workflowW = appW - 1.12;
  const workflowXs = [
    -workflowW * 0.34,
    0,
    workflowW * 0.34
  ];

  const workflowColors = [
    ORANGE,
    C.cyan,
    C.amber
  ];

  const workflowWords = [
    'Trial',
    'Measure',
    'Review'
  ];

  const workflowTextY = P ? footerY + 0.26 : footerY;

  const workflowParts = [];

  workflowWords.forEach((word, i) => {
    workflowParts.push(
      text(
        word,
        P ? 22 : 26,
        workflowColors[i],
        workflowXs[i],
        workflowTextY,
        P ? 1.66 : 2.55
      )
    );
  });

  for (let i = 0; i < 2; i++) {
    const a = workflowXs[i];
    const b = workflowXs[i + 1];

    workflowParts.push(
      arrow(
        a + (P ? 0.69 : 0.88),
        workflowTextY,
        b - (P ? 0.69 : 0.88),
        workflowTextY,
        C.muted,
        1.8
      )
    );
  }

  if (P) {
    workflowParts.push(
      text(
        'Review at 5 minutes or more',
        19,
        MISS,
        0,
        footerY - 0.31,
        appW - 1.12
      )
    );
  }

  const workflowBack = rect(
    appW - 0.75,
    footerH,
    0,
    footerY,
    C.cyan,
    0.045
  );

  const workflow = new M.VGroup(
    workflowBack,
    ...workflowParts
  );

  const realWaitRule = text(
    'Review when the real mean reaches 5 or more',
    P ? 22 : 23,
    C.amber,
    0,
    P ? -4.30 : 2.77,
    FW - 1.4
  );

  await until(S(10));

  await play(
    ...fadeOut(
      checkRule,
      strictRule
    )
  );

  await play(
    new M.FadeIn(workflow),
    new M.FadeIn(realWaitRule)
  );

  // ------------------------------------------------------------
  // 11: finish on the practice application.
  // ------------------------------------------------------------

  const practiceCTA = tag(
    'Practise using the link in the description',
    C.cyan,
    0,
    P ? -4.30 : 2.77,
    P ? 22 : 24,
    FW - 1.4
  );

  const finalSubtitle = text(
    'Choose a roster. Test the target.',
    P ? 21 : 23,
    C.ink,
    0,
    appTop - 0.89,
    appW - 0.6
  );

  await until(S(11));

  await play(
    ...fadeOut(
      realWaitRule,
      appSubtitle
    )
  );

  await play(
    new M.FadeIn(practiceCTA),
    new M.FadeIn(finalSubtitle),
    new M.Indicate(appBase, { color: BLUE }),
    new M.Indicate(appExtra, { color: ORANGE })
  );

  // Leave an empty stage at the end of the narration.

  await until(Math.max(S(11), E(11) - 0.7));

  await play(
    ...fadeOut(
      ...appObjects.filter(o => o !== appSubtitle),
      finalSubtitle,
      workflow,
      practiceCTA
    )
  );

  // Both scene modules follow the supplied engine API.
  // Browser rendering, actual narration timings, and font metrics
  // have not been runtime-verified against engine.js.
}
