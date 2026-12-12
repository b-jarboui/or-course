// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, FH, C } = L;

  // V66 — Reliability Part 4
  // Compare Costs per Shift.
  // Uses the supplied engine API; browser rendering has not been runtime-tested.

  const BLUE = '#4DA3FF';
  const ORANGE = '#FF9955';
  const GOLD = '#F6C85F';
  const GREEN = C.green || '#55DDA0';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const W = FW - (P ? 0.95 : 2.3);
  const TX = W * 0.39;
  const x0 = -TX;
  const x3 = TX;
  const dx = (x3 - x0) / 3;
  const X = n => x0 + n * dx;

  const TY = P ? 2.0 : 0.75;
  const FY = P ? -1.6 : -1.65;

  const V = (x, y) => [x, y, 0];

  // ------------------------------------------------------------
  // Drawing helpers
  // ------------------------------------------------------------

  function text(s, size, color, x, y, maxWidth = W, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
    t.moveTo(V(x, y));
    return t;
  }

  function line(xa, ya, xb, yb, color = MUTED, strokeWidth = 2) {
    return new M.Line({
      start: V(xa, ya),
      end: V(xb, yb),
      color,
      strokeWidth
    });
  }

  function box(w, h, x, y, color, opacity = 0.12, radius = 0.16) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 2
    });
    r.setFill(color, opacity);
    r.moveTo(V(x, y));
    return r;
  }

  function dot(x, y, color, radius = 0.085) {
    const d = new M.Dot({
      point: V(x, y),
      radius,
      color
    });
    d.setFill(color, 1);
    return d;
  }

  function glowDot(x, y, color, radius = 0.085) {
    const halo = new M.Circle({
      radius: radius * 2.3,
      color,
      strokeWidth: 0
    });
    halo.setFill(color, 0.16);
    halo.moveTo(V(x, y));

    return new M.VGroup(
      halo,
      dot(x, y, color, radius)
    );
  }

  function lifeBar(a, b, y, color, height = 0.28) {
    const w = b - a;
    const r = new M.RoundedRectangle({
      width: w,
      height,
      cornerRadius: Math.min(0.12, height / 2),
      color,
      strokeWidth: 1.5
    });
    r.setFill(color, 0.85);
    r.moveTo(V((a + b) / 2, y));
    return r;
  }

  function feeTag(amount, label, x, y, color, width) {
    const w = width || (P ? 1.85 : 2.65);
    const h = P ? 1.12 : 0.98;

    return new M.VGroup(
      box(w, h, x, y, color, 0.10),
      text(amount, P ? 30 : 30, color,
        x, y + 0.17, w - 0.22, true),
      text(label, P ? 15 : 17, INK,
        x, y - 0.26, w - 0.18)
    );
  }

  function formula(expression, note, color = GOLD, y = FY) {
    const w = P ? W - 0.15 : Math.min(W, 9.6);
    const h = P ? 1.62 : 1.40;

    return new M.VGroup(
      box(w, h, 0, y, color, 0.07, 0.20),
      text(expression, P ? 39 : 43, color,
        0, y + 0.20, w - 0.55, true),
      text(note, P ? 19 : 20, INK,
        0, y - 0.40, w - 0.45)
    );
  }

  function result(expression, unit, color = GREEN, y = FY) {
    const w = P ? W - 0.15 : 8.8;
    const h = P ? 2.05 : 1.70;

    return new M.VGroup(
      box(w, h, 0, y, color, 0.10, 0.22),
      text(expression, P ? 44 : 48, color,
        0, y + 0.28, w - 0.55, true),
      text(unit, P ? 24 : 24, INK,
        0, y - 0.43, w - 0.55, true)
    );
  }

  function timeline(n = 3, unit = 'Shifts', y = TY) {
    const parts = [];

    parts.push(
      line(X(0), y, X(n), y, MUTED, 3)
    );

    for (let k = 0; k <= n; k++) {
      parts.push(
        line(X(k), y - 0.10, X(k), y + 0.10, MUTED, 2),
        text(String(k), P ? 21 : 21, INK,
          X(k), y - 0.34, 0.65, true)
      );

      if (k > 0) {
        parts.push(
          new M.DashedLine({
            start: V(X(k), y + 0.10),
            end: V(X(k), y + (P ? 1.75 : 1.30)),
            color: MUTED,
            strokeWidth: 1.5
          })
        );
      }
    }

    parts.push(
      text(unit, P ? 19 : 19, MUTED,
        (X(0) + X(n)) / 2,
        y - 0.81,
        W * 0.60)
    );

    return new M.VGroup(...parts);
  }

  function groupBoundary(k, y = TY, label = 'GROUP CHANGE') {
    const x = X(k);
    const top = y + (P ? 2.20 : 1.66);

    const labelWidth = P ? 2.00 : 2.65;

    return new M.VGroup(
      line(x, y - 0.12, x, top - 0.30, GOLD, 4),
      glowDot(x, y, GOLD, 0.10),
      box(labelWidth, 0.47, x, top, GOLD, 0.12, 0.11),
      text(label, P ? 15 : 17, GOLD,
        x, top, labelWidth - 0.19, true)
    );
  }

  function countMarker(k, amount, color = BLUE, y = TY) {
    const x = X(k);
    const w = P ? 1.60 : 2.45;

    return new M.VGroup(
      glowDot(x, y, color, 0.10),
      text(amount, P ? 35 : 39, color,
        x, y + 0.95, w, true),
      text('average changes', P ? 14 : 17, INK,
        x, y + 0.47, w)
    );
  }

  // All objects shown on the stage are tracked individually.
  // Groups are assembled before they appear, never around existing
  // visible objects.

  let visible = [];

  async function enter(...objects) {
    if (!objects.length) return;

    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.65 })
    ));

    visible.push(...objects);
  }

  async function leave(...objects) {
    const active = objects.filter(o => o && visible.includes(o));
    if (!active.length) return;

    await play(...active.map(o =>
      new M.FadeOut(o, { runTime: 0.45 })
    ));

    visible = visible.filter(o => !active.includes(o));
  }

  async function clear() {
    await leave(...visible.slice());
  }

  async function swap(oldObject, newObject) {
    if (oldObject) await leave(oldObject);
    if (newObject) await enter(newObject);
    return newObject;
  }

  // Sub-beats are proportional to the actual narration timestamps.
  const at = (i, fraction) =>
    until(S(i) + (E(i) - S(i)) * fraction);

  let axis = null;
  let boundary = null;
  let count1 = null;
  let count2 = null;
  let countGroup = null;
  let currentFormula = null;

  // ------------------------------------------------------------
  // 0 — The cost of one complete replacement cycle
  // ------------------------------------------------------------

  await until(S(0));

  axis = timeline(3);
  boundary = groupBoundary(3);

  await enter(axis, boundary);

  const firstPaid = glowDot(X(1), TY, BLUE, 0.12);
  const secondPaid = glowDot(X(2), TY, ORANGE, 0.12);

  await enter(firstPaid, secondPaid);

  const cycleLabel = text(
    'One complete replacement cycle',
    P ? 25 : 29,
    INK,
    0,
    FY + 0.15,
    W,
    true
  );

  await at(0, 0.43);
  await enter(cycleLabel);

  const cycleUnit = text(
    'coins per shift',
    P ? 27 : 30,
    GOLD,
    0,
    FY - 0.55,
    W,
    true
  );

  await at(0, 0.78);
  await enter(cycleUnit);

  // ------------------------------------------------------------
  // 1 — Five plus seven point five separate changes
  // ------------------------------------------------------------

  await until(S(1));

  await leave(firstPaid, secondPaid, cycleLabel, cycleUnit);

  count1 = countMarker(1, '5', BLUE);
  count2 = countMarker(2, '7.5', ORANGE);

  await enter(count1);

  await at(1, 0.15);
  await enter(count2);

  await at(1, 0.31);

  currentFormula = formula(
    '5 + 7.5 = 12.5',
    'Average separate changes',
    BLUE
  );

  await enter(currentFormula);

  await at(1, 0.51);

  currentFormula = await swap(
    currentFormula,
    formula(
      '3 coins per change',
      'Separate replacement cost',
      ORANGE
    )
  );

  await at(1, 0.68);

  currentFormula = await swap(
    currentFormula,
    formula(
      '3 × 12.5 = 37.5',
      'Coins for separate changes',
      ORANGE
    )
  );

  // ------------------------------------------------------------
  // 2 — Add the group bill once
  // ------------------------------------------------------------

  await until(S(2));

  countGroup = feeTag(
    '10',
    'coins in total',
    X(3),
    TY + 0.70,
    GOLD,
    P ? 1.65 : 2.05
  );

  await enter(countGroup);

  await play(
    new M.Indicate(countGroup, {
      color: GOLD,
      runTime: 1.0
    })
  );

  await at(2, 0.40);

  currentFormula = await swap(
    currentFormula,
    formula(
      '10 coins',
      'Covers every lamp at the gold line',
      GOLD
    )
  );

  await at(2, 0.71);

  currentFormula = await swap(
    currentFormula,
    formula(
      '37.5 + 10 = 47.5',
      'Total coins for three shifts',
      GOLD
    )
  );

  // ------------------------------------------------------------
  // 3 — Divide the cycle cost by three shifts
  // ------------------------------------------------------------

  await until(S(3));

  await clear();

  const divideTitle = text(
    'Spread the cost across three shifts',
    P ? 26 : 31,
    INK,
    0,
    P ? 4.10 : 2.22,
    W,
    true
  );

  const totalBill = feeTag(
    '47.5',
    'total coins',
    0,
    P ? 2.75 : 1.20,
    GOLD,
    P ? 3.50 : 3.80
  );

  await enter(divideTitle, totalBill);

  const shareY = P ? 0.65 : -0.48;
  const shareW = P ? 1.75 : 2.65;
  const shareGap = P ? 2.13 : 3.05;
  const shares = [];
  const connectors = [];

  for (let k = 0; k < 3; k++) {
    const x = (k - 1) * shareGap;

    shares.push(
      new M.VGroup(
        box(shareW, P ? 1.70 : 1.18,
          x, shareY, BLUE, 0.09),
        text('Shift ' + (k + 1), P ? 20 : 23,
          BLUE, x, shareY + 0.20,
          shareW - 0.18, true),
        text('Equal share', P ? 15 : 17,
          INK, x, shareY - 0.30,
          shareW - 0.20)
      )
    );

    connectors.push(
      line(
        0,
        P ? 2.17 : 0.69,
        x,
        shareY + (P ? 0.90 : 0.63),
        MUTED,
        2
      )
    );
  }

  const sharing = new M.VGroup(...connectors, ...shares);

  await enter(sharing);

  await at(3, 0.18);

  currentFormula = formula(
    '45 ÷ 3 = 15',
    'Coins per shift',
    BLUE,
    P ? -2.0 : -2.05
  );

  await enter(currentFormula);

  await at(3, 0.39);

  currentFormula = await swap(
    currentFormula,
    formula(
      '2.5 ÷ 3 ≈ 0.83',
      'Remaining coins per shift',
      ORANGE,
      P ? -2.0 : -2.05
    )
  );

  await at(3, 0.61);

  currentFormula = await swap(
    currentFormula,
    formula(
      '15 + 0.83 = 15.83',
      'Coins per shift, approximately',
      GOLD,
      P ? -2.0 : -2.05
    )
  );

  await at(3, 0.81);

  await clear();

  const threeShiftResult = result(
    '47.5 ÷ 3 ≈ 15.83',
    'coins per shift',
    GOLD,
    0
  );

  await enter(threeShiftResult);

  // ------------------------------------------------------------
  // Comparison chart helper
  // ------------------------------------------------------------

  function comparisonChart({
    unit,
    maxValue,
    ticks,
    values,
    labels,
    colors
  }) {
    const base = P ? -2.20 : -1.70;
    const height = P ? 5.35 : 3.30;
    const top = base + height;

    const ax = P ? -2.80 : -4.70;
    const right = P ? 3.05 : 4.85;
    const bx = P ? [-1.12, 1.68] : [-1.80, 2.45];
    const bw = P ? 1.45 : 2.00;

    const Y = v => base + height * v / maxValue;

    const frameParts = [
      text(unit, P ? 27 : 30, INK,
        0, P ? 4.28 : 2.47, W, true),

      line(ax, base, ax, top, MUTED, 2.5),
      line(ax, base, right, base, MUTED, 3)
    ];

    ticks.forEach(v => {
      frameParts.push(
        line(ax - 0.10, Y(v), ax, Y(v), MUTED, 2),
        text(String(v), P ? 18 : 19, MUTED,
          ax - 0.32, Y(v), 0.55, true)
      );

      if (v > 0) {
        const grid = new M.DashedLine({
          start: V(ax + 0.10, Y(v)),
          end: V(right, Y(v)),
          color: MUTED,
          strokeWidth: 1
        });

        frameParts.push(grid);
      }
    });

    const names = labels.map((label, i) => {
      const rows = Array.isArray(label) ? label : [label];

      return new M.VGroup(
        ...rows.map((s, j) =>
          text(
            s,
            P ? 19 : 21,
            INK,
            bx[i],
            base - 0.37 - 0.36 * j,
            P ? 2.60 : 3.55,
            j === 0
          )
        )
      );
    });

    const frame = new M.VGroup(...frameParts, ...names);

    const bars = values.map((v, i) => {
      const h = height * v / maxValue;

      const bar = new M.Rectangle({
        width: bw,
        height: h,
        color: colors[i],
        strokeWidth: 2
      });

      bar.setFill(colors[i], 0.79);
      bar.moveTo(V(bx[i], base + h / 2));

      return bar;
    });

    const numbers = values.map((v, i) =>
      text(
        String(v),
        P ? 33 : 35,
        colors[i],
        bx[i],
        Y(v) + 0.29,
        P ? 2.60 : 3.10,
        true
      )
    );

    const outlines = values.map((v, i) => {
      const h = height * v / maxValue;

      return box(
        bw + 0.15,
        h + 0.15,
        bx[i],
        base + h / 2,
        colors[i],
        0,
        0.10
      );
    });

    return { frame, bars, numbers, outlines, bx, base };
  }

  async function revealBar(chart, i) {
    await play(
      new M.Create(chart.bars[i], { runTime: 0.85 }),
      new M.FadeIn(chart.numbers[i], { runTime: 0.85 })
    );

    visible.push(chart.bars[i], chart.numbers[i]);
  }

  // ------------------------------------------------------------
  // 4 — Compare 15.83 with 20
  // ------------------------------------------------------------

  await until(S(4));

  await clear();

  const lampChart = comparisonChart({
    unit: 'Coins per shift',
    maxValue: 22,
    ticks: [0, 5, 10, 15, 20],
    values: [15.83, 20],
    labels: [
      ['Group change', 'Every 3 shifts'],
      ['Change only', 'on failure']
    ],
    colors: [GREEN, BLUE]
  });

  await enter(lampChart.frame);

  await revealBar(lampChart, 0);

  await at(4, 0.25);
  await revealBar(lampChart, 1);

  await at(4, 0.56);

  await play(
    new M.Indicate(lampChart.bars[0], {
      color: GREEN,
      runTime: 1.15
    })
  );

  const cheaperLamp = text(
    'Cheaper in this comparison',
    P ? 24 : 25,
    GREEN,
    0,
    P ? -4.02 : -2.74,
    W,
    true
  );

  await enter(cheaperLamp);

  // ------------------------------------------------------------
  // 5 — Move the planned group date from shift three to shift two
  // ------------------------------------------------------------

  await until(S(5));

  await clear();

  const QY = P ? 1.90 : 0.30;
  const TRACK_Y = QY + (P ? 1.04 : 0.77);

  axis = timeline(3, 'Shifts', QY);
  boundary = groupBoundary(3, QY);

  await enter(axis, boundary);

  await at(5, 0.17);

  // Move the existing gold boundary smoothly.
  await play(
    new M.Transform(
      boundary,
      groupBoundary(2, QY),
      { runTime: 1.30 }
    )
  );

  const originalBar = lifeBar(
    X(0) + 0.04,
    X(1) - 0.04,
    TRACK_Y,
    BLUE,
    P ? 0.38 : 0.36
  );

  const originalLabel = text(
    'Original lamp',
    P ? 17 : 20,
    BLUE,
    (X(0) + X(1)) / 2,
    TRACK_Y + 0.43,
    dx - 0.13,
    true
  );

  const originalFailure = glowDot(
    X(1), TRACK_Y, BLUE, 0.11
  );

  await at(5, 0.32);

  await enter(
    originalBar,
    originalLabel,
    originalFailure
  );

  const replacementBar = lifeBar(
    X(1) + 0.04,
    X(2) - 0.04,
    TRACK_Y,
    ORANGE,
    P ? 0.38 : 0.36
  );

  const replacementLabel = text(
    'Fresh lamp',
    P ? 17 : 20,
    ORANGE,
    (X(1) + X(2)) / 2,
    TRACK_Y + 0.43,
    dx - 0.13,
    true
  );

  await at(5, 0.48);

  await enter(replacementBar, replacementLabel);

  const questionMark = new M.VGroup(
    glowDot(X(2), TRACK_Y, ORANGE, 0.11),
    text('?', P ? 34 : 36, GOLD,
      X(2) + 0.30,
      TRACK_Y + 0.46,
      0.55,
      true)
  );

  await at(5, 0.71);
  await enter(questionMark);

  // ------------------------------------------------------------
  // 6 — Seven-second YOUR TURN countdown
  // ------------------------------------------------------------

  await until(S(6));

  const quizY = P ? -1.60 : -1.65;
  const quizW = P ? W - 0.15 : 9.65;
  const quizH = P ? 2.55 : 1.76;

  const ringX = quizW / 2 - (P ? 0.85 : 1.05);
  const ringY = quizY;
  const ringR = P ? 0.51 : 0.58;

  const quizTextX = P ? -0.72 : -0.78;
  const quizTextW = quizW - (P ? 2.40 : 2.90);

  const quizCard = new M.VGroup(
    box(quizW, quizH, 0, quizY, GOLD, 0.07, 0.20),

    text(
      'YOUR TURN',
      P ? 24 : 25,
      GOLD,
      quizTextX,
      quizY + (P ? 0.83 : 0.53),
      quizTextW,
      true
    ),

    text(
      'When does the orange lamp fail?',
      P ? 21 : 24,
      INK,
      quizTextX,
      quizY + (P ? 0.11 : 0.04),
      quizTextW,
      true
    ),

    text(
      'Which bill covers it?',
      P ? 21 : 23,
      INK,
      quizTextX,
      quizY - (P ? 0.56 : 0.45),
      quizTextW
    )
  );

  const ringTrack = new M.Circle({
    radius: ringR,
    color: MUTED,
    strokeWidth: 3
  });

  ringTrack.moveTo(V(ringX, ringY));

  function countdownArc(seconds) {
    const a = new M.Arc({
      radius: ringR,
      startAngle: Math.PI / 2,
      angle: -2 * Math.PI * Math.max(0.01, seconds / 7),
      color: GOLD,
      strokeWidth: 6
    });

    a.moveTo(V(ringX, ringY));
    return a;
  }

  // Seven equal pre-positioned arc segments ensure a stable ring
  // centre even when the visible arc becomes very short.
  function countdownSegments() {
    const segments = [];

    for (let k = 0; k < 7; k++) {
      const pieces = [];
      const start = Math.PI / 2 - k * 2 * Math.PI / 7;
      const sweep = 2 * Math.PI / 7 - 0.045;
      const subdivisions = 18;

      for (let j = 0; j < subdivisions; j++) {
        const a = start - sweep * j / subdivisions;
        const b = start - sweep * (j + 1) / subdivisions;

        pieces.push(
          line(
            ringX + ringR * Math.cos(a),
            ringY + ringR * Math.sin(a),
            ringX + ringR * Math.cos(b),
            ringY + ringR * Math.sin(b),
            GOLD,
            5
          )
        );
      }

      segments.push(new M.VGroup(...pieces));
    }

    return segments;
  }

  const countdown = countdownSegments();

  let numeral = text(
    '7', P ? 34 : 36, GOLD,
    ringX, ringY, ringR * 1.65, true
  );

  await play(
    new M.FadeIn(quizCard, { runTime: 0.35 }),
    new M.FadeIn(ringTrack, { runTime: 0.35 }),
    new M.FadeIn(numeral, { runTime: 0.35 }),
    ...countdown.map(o =>
      new M.FadeIn(o, { runTime: 0.35 })
    )
  );

  visible.push(quizCard, ringTrack, numeral, ...countdown);

  const quizDuration = Math.min(7, Math.max(0.7, S(7) - S(6)));
  const secondLength = quizDuration / 7;

  for (let k = 0; k < 7; k++) {
    const nextTime = S(6) + (k + 1) * secondLength;
    const nextNumber = 6 - k;
    const duration = Math.min(0.22, secondLength * 0.30);

    await until(nextTime - duration);

    const nextNumeral = text(
      String(nextNumber),
      P ? 34 : 36,
      GOLD,
      ringX,
      ringY,
      ringR * 1.65,
      true
    );

    await play(
      new M.FadeOut(countdown[k], { runTime: duration }),
      new M.Transform(numeral, nextNumeral, {
        runTime: duration
      })
    );

    visible = visible.filter(o => o !== countdown[k]);
  }

  // ------------------------------------------------------------
  // 7 — The two-shift group replacement plan
  // ------------------------------------------------------------

  await until(S(7));

  await leave(
    quizCard,
    ringTrack,
    numeral,
    questionMark
  );

  const separateFee = feeTag(
    '3',
    'coins',
    X(1),
    QY - (P ? 1.65 : 1.40),
    BLUE,
    P ? 1.70 : 2.10
  );

  await enter(separateFee);

  await play(
    new M.Indicate(originalFailure, {
      color: BLUE,
      runTime: 0.70
    })
  );

  await at(7, 0.11);

  const coveredFailure = glowDot(
    X(2),
    TRACK_Y,
    GOLD,
    0.12
  );

  const covered = text(
    'Covered by group change',
    P ? 19 : 22,
    GOLD,
    X(2),
    QY - (P ? 1.65 : 1.40),
    P ? 2.10 : 3.00,
    true
  );

  await enter(coveredFailure, covered);

  await play(
    new M.Indicate(boundary, {
      color: GOLD,
      runTime: 0.85
    })
  );

  await at(7, 0.29);

  await leave(
    originalBar,
    originalLabel,
    originalFailure,
    replacementBar,
    replacementLabel,
    coveredFailure,
    covered,
    separateFee
  );

  count1 = countMarker(1, '5', BLUE, QY);

  const groupFeeTwo = feeTag(
    '10',
    'coins in total',
    X(2),
    QY + 0.69,
    GOLD,
    P ? 1.65 : 2.10
  );

  await enter(count1, groupFeeTwo);

  await at(7, 0.43);

  currentFormula = formula(
    '5 × 3 = 15',
    'Coins for separate changes',
    BLUE,
    P ? -1.70 : -1.90
  );

  await enter(currentFormula);

  await at(7, 0.58);

  currentFormula = await swap(
    currentFormula,
    formula(
      '15 + 10 = 25',
      'Total coins for two shifts',
      GOLD,
      P ? -1.70 : -1.90
    )
  );

  await at(7, 0.74);

  await clear();

  const twoShiftResult = result(
    '25 ÷ 2 = 12.5',
    'coins per shift',
    GREEN,
    P ? 0.60 : 0.30
  );

  await enter(twoShiftResult);

  await at(7, 0.90);

  const earlierComparison = text(
    '12.5 < 15.83',
    P ? 33 : 36,
    GREEN,
    0,
    P ? -1.30 : -1.10,
    W,
    true
  );

  const earlierNote = text(
    'The earlier group date costs less',
    P ? 23 : 25,
    INK,
    0,
    P ? -2.02 : -1.77,
    W
  );

  await enter(earlierComparison, earlierNote);

  // ------------------------------------------------------------
  // Radio icon
  // ------------------------------------------------------------

  function radio(x, y, scale = 1) {
    const s = scale;

    const antenna = line(
      x - 0.29 * s,
      y + 0.56 * s,
      x - 0.42 * s,
      y + 1.02 * s,
      MUTED,
      4
    );

    const body = box(
      0.87 * s,
      1.24 * s,
      x, y,
      BLUE,
      0.15,
      0.13 * s
    );

    const screen = box(
      0.58 * s,
      0.30 * s,
      x,
      y + 0.31 * s,
      BLUE,
      0.22,
      0.045 * s
    );

    const speaker = [];

    for (let k = 0; k < 3; k++) {
      speaker.push(
        line(
          x - 0.23 * s,
          y + (0.02 - k * 0.11) * s,
          x + 0.23 * s,
          y + (0.02 - k * 0.11) * s,
          MUTED,
          2.5
        )
      );
    }

    const battery = new M.Rectangle({
      width: 0.43 * s,
      height: 0.19 * s,
      color: GREEN,
      strokeWidth: 1.5
    });

    battery.setFill(GREEN, 0.72);
    battery.moveTo(V(x - 0.025 * s, y - 0.43 * s));

    const terminal = new M.Rectangle({
      width: 0.045 * s,
      height: 0.085 * s,
      color: GREEN,
      strokeWidth: 1
    });

    terminal.setFill(GREEN, 1);
    terminal.moveTo(
      V(x + 0.22 * s, y - 0.43 * s)
    );

    return new M.VGroup(
      antenna,
      body,
      screen,
      ...speaker,
      battery,
      terminal
    );
  }

  function radioRow(y, scale = 1) {
    const spacing = P ? 1.08 : 1.55;

    return Array.from({ length: 6 }, (_, k) =>
      radio(
        (k - 2.5) * spacing,
        y,
        scale
      )
    );
  }

  function batteryLives(y) {
    const left = P ? -1.50 : -2.10;
    const unit = P ? 1.55 : 2.15;

    const y1 = y + (P ? 0.48 : 0.40);
    const y2 = y - (P ? 0.48 : 0.40);

    return new M.VGroup(
      lifeBar(left, left + unit, y1, BLUE, 0.35),
      lifeBar(left, left + 2 * unit, y2, BLUE, 0.35),

      text(
        '1 period',
        P ? 19 : 21,
        INK,
        left + unit + 0.64,
        y1,
        1.35,
        true
      ),

      text(
        '2 periods',
        P ? 19 : 21,
        INK,
        left + 2 * unit + 0.72,
        y2,
        1.50,
        true
      ),

      text(
        'Equally likely',
        P ? 20 : 22,
        MUTED,
        0,
        y2 - 0.58,
        W
      )
    );
  }

  // ------------------------------------------------------------
  // 8 — A new example: six handheld radios
  // ------------------------------------------------------------

  await until(S(8));

  await clear();

  const radioTitle = text(
    'Six handheld radios',
    P ? 29 : 32,
    INK,
    0,
    P ? 4.20 : 2.33,
    W,
    true
  );

  const radios = radioRow(
    P ? 2.25 : 0.88,
    P ? 0.93 : 1.14
  );

  await enter(radioTitle);

  await play(
    new M.LaggedStart(
      radios.map(r =>
        new M.FadeIn(r, { runTime: 0.65 })
      ),
      { lagRatio: 0.13, runTime: 1.75 }
    )
  );

  visible.push(...radios);

  await at(8, 0.30);

  const radioReady = text(
    'Ready before every work period',
    P ? 23 : 25,
    GREEN,
    0,
    P ? 1.08 : -0.15,
    W,
    true
  );

  await enter(radioReady);

  await at(8, 0.45);

  await leave(radioReady);

  const lives = batteryLives(
    P ? 0.04 : -0.78
  );

  await enter(lives);

  await at(8, 0.68);

  const radioSeparateFee = feeTag(
    '2 coins',
    'One battery',
    P ? -1.72 : -2.05,
    P ? -2.52 : -2.04,
    ORANGE,
    P ? 2.85 : 3.50
  );

  await leave(lives);
  await enter(radioSeparateFee);

  const radioGroupFee = feeTag(
    '12 coins',
    'All six batteries',
    P ? 1.72 : 2.05,
    P ? -2.52 : -2.04,
    GOLD,
    P ? 2.85 : 3.50
  );

  await at(8, 0.80);
  await enter(radioGroupFee);

  // ------------------------------------------------------------
  // 9 — Radio batteries: change only on failure
  // ------------------------------------------------------------

  await until(S(9));

  await leave(
    radioTitle,
    ...radios,
    radioSeparateFee,
    radioGroupFee
  );

  const meanTitle = text(
    'Average battery life',
    P ? 29 : 31,
    INK,
    0,
    P ? 3.78 : 2.20,
    W,
    true
  );

  const largeLives = batteryLives(
    P ? 1.80 : 0.80
  );

  await enter(meanTitle, largeLives);

  await at(9, 0.16);

  currentFormula = formula(
    '1 + 2 = 3',
    'Work periods',
    BLUE,
    P ? -1.40 : -1.65
  );

  await enter(currentFormula);

  await at(9, 0.30);

  currentFormula = await swap(
    currentFormula,
    formula(
      '3 ÷ 2 = 1.5',
      'Average work periods per battery',
      BLUE,
      P ? -1.40 : -1.65
    )
  );

  await at(9, 0.47);

  await clear();

  const sixSmallRadios = radioRow(
    P ? 2.02 : 1.38,
    P ? 0.93 : 0.96
  );

  await enter(...sixSmallRadios);

  const radioCostLabel = text(
    'Change on failure',
    P ? 27 : 29,
    INK,
    0,
    P ? 3.75 : 2.52,
    W,
    true
  );

  await enter(radioCostLabel);

  currentFormula = formula(
    '6 × 2 = 12',
    'Coins per average battery life',
    ORANGE,
    P ? -0.70 : -1.10
  );

  await enter(currentFormula);

  await at(9, 0.72);

  await clear();

  const radioFailureResult = result(
    '12 ÷ 1.5 = 8',
    'coins per work period',
    BLUE,
    0
  );

  await enter(radioFailureResult);

  // ------------------------------------------------------------
  // 10 — Radio batteries: group change after two work periods
  // ------------------------------------------------------------

  await until(S(10));

  await clear();

  const RY = P ? 2.15 : 0.72;

  // Re-centre the shorter two-period timeline.
  const radioLeft = P ? -2.65 : -4.15;
  const radioRight = P ? 2.65 : 4.15;
  const radioDX = (radioRight - radioLeft) / 2;
  const RX = n => radioLeft + n * radioDX;

  function radioTimeline() {
    const parts = [
      line(RX(0), RY, RX(2), RY, MUTED, 3)
    ];

    for (let k = 0; k <= 2; k++) {
      parts.push(
        line(
          RX(k), RY - 0.10,
          RX(k), RY + 0.10,
          MUTED, 2
        ),

        text(
          String(k),
          P ? 22 : 22,
          INK,
          RX(k), RY - 0.35,
          0.60,
          true
        )
      );
    }

    parts.push(
      text(
        'Work periods',
        P ? 21 : 21,
        MUTED,
        0,
        RY - 0.83,
        W
      ),

      new M.DashedLine({
        start: V(RX(1), RY + 0.11),
        end: V(RX(1), RY + (P ? 1.75 : 1.28)),
        color: MUTED,
        strokeWidth: 1.5
      })
    );

    return new M.VGroup(...parts);
  }

  const rAxis = radioTimeline();

  const rGoldY = RY + (P ? 2.15 : 1.65);
  const rGold = new M.VGroup(
    line(
      RX(2), RY - 0.10,
      RX(2), rGoldY - 0.28,
      GOLD, 4
    ),

    glowDot(RX(2), RY, GOLD, 0.11),

    box(
      P ? 1.85 : 2.65,
      0.47,
      RX(2),
      rGoldY,
      GOLD,
      0.12
    ),

    text(
      'GROUP CHANGE',
      P ? 15 : 17,
      GOLD,
      RX(2),
      rGoldY,
      P ? 1.67 : 2.45,
      true
    )
  );

  await enter(rAxis, rGold);

  await at(10, 0.10);

  const rCount = new M.VGroup(
    glowDot(RX(1), RY, BLUE, 0.11),

    text(
      '3',
      P ? 39 : 43,
      BLUE,
      RX(1),
      RY + 0.98,
      1.80,
      true
    ),

    text(
      'average changes',
      P ? 16 : 19,
      INK,
      RX(1),
      RY + 0.48,
      P ? 2.35 : 3.10
    )
  );

  await enter(rCount);

  currentFormula = formula(
    '6 ÷ 2 = 3',
    'Average separate changes',
    BLUE,
    P ? -1.55 : -1.65
  );

  await enter(currentFormula);

  await at(10, 0.25);

  currentFormula = await swap(
    currentFormula,
    formula(
      '3 × 2 = 6',
      'Coins for separate changes',
      ORANGE,
      P ? -1.55 : -1.65
    )
  );

  await at(10, 0.39);

  const twelveCoins = feeTag(
    '12',
    'coins in total',
    RX(2),
    RY + 0.68,
    GOLD,
    P ? 1.80 : 2.40
  );

  await enter(twelveCoins);

  await at(10, 0.49);

  currentFormula = await swap(
    currentFormula,
    formula(
      '6 + 12 = 18',
      'Total coins for two work periods',
      GOLD,
      P ? -1.55 : -1.65
    )
  );

  await at(10, 0.62);

  currentFormula = await swap(
    currentFormula,
    formula(
      '18 ÷ 2 = 9',
      'Coins per work period',
      GOLD,
      P ? -1.55 : -1.65
    )
  );

  await at(10, 0.76);

  await clear();

  const radioChart = comparisonChart({
    unit: 'Coins per work period',
    maxValue: 10,
    ticks: [0, 2, 4, 6, 8, 10],
    values: [8, 9],
    labels: [
      ['Change only', 'on failure'],
      ['Group change', 'Every 2 periods']
    ],
    colors: [GREEN, GOLD]
  });

  await enter(radioChart.frame);

  await play(
    new M.Create(radioChart.bars[0], { runTime: 0.8 }),
    new M.Create(radioChart.bars[1], { runTime: 0.8 }),
    new M.FadeIn(radioChart.numbers[0], { runTime: 0.8 }),
    new M.FadeIn(radioChart.numbers[1], { runTime: 0.8 })
  );

  visible.push(
    ...radioChart.bars,
    ...radioChart.numbers
  );

  await play(
    new M.Indicate(radioChart.bars[0], {
      color: GREEN,
      runTime: 0.9
    })
  );

  const radioWinner = text(
    'Changing on failure is cheaper',
    P ? 22 : 25,
    GREEN,
    0,
    P ? -4.02 : -2.74,
    W,
    true
  );

  await enter(radioWinner);

  // ------------------------------------------------------------
  // 11 — The general replacement-cost method
  // ------------------------------------------------------------

  await until(S(11));

  await clear();

  const summaryY = P ? 1.42 : 0.50;
  const summaryX = P ? [-2.65, -0.88, 0.88, 2.65]
                     : [-4.55, -1.52, 1.52, 4.55];

  const summaryTitle = text(
    'Cost of one replacement cycle',
    P ? 27 : 32,
    INK,
    0,
    P ? 4.42 : 2.47,
    W,
    true
  );

  const summaryAxis = new M.VGroup(
    line(
      summaryX[0], summaryY,
      summaryX[3], summaryY,
      MUTED, 3
    ),

    text(
      'Fresh start',
      P ? 16 : 19,
      INK,
      summaryX[0],
      summaryY - 0.45,
      P ? 1.62 : 2.50
    ),

    line(
      summaryX[3], summaryY - 0.10,
      summaryX[3], summaryY + 1.45,
      GOLD, 4
    ),

    glowDot(summaryX[3], summaryY, GOLD, 0.11),

    text(
      'Group date',
      P ? 17 : 21,
      GOLD,
      summaryX[3],
      summaryY + 1.78,
      P ? 1.75 : 2.65,
      true
    )
  );

  await enter(summaryTitle, summaryAxis);

  const traceY = summaryY + 0.60;

  const oldLife = lifeBar(
    summaryX[0] + 0.04,
    summaryX[1] - 0.04,
    traceY,
    BLUE,
    0.32
  );

  const freshLife = lifeBar(
    summaryX[1] + 0.04,
    summaryX[2] - 0.04,
    traceY,
    ORANGE,
    0.32
  );

  const originalEnd = glowDot(
    summaryX[1], traceY, BLUE, 0.10
  );

  const freshEnd = glowDot(
    summaryX[2], traceY, ORANGE, 0.10
  );

  await enter(
    oldLife,
    originalEnd,
    freshLife,
    freshEnd
  );

  const repeatedLabel = text(
    'Count failures of fresh replacements too',
    P ? 20 : 24,
    ORANGE,
    0,
    summaryY - 0.95,
    W,
    true
  );

  await enter(repeatedLabel);

  await at(11, 0.31);

  const sumY = P ? -1.42 : -1.48;
  const cellW = P ? 2.65 : 3.65;
  const cellX = P ? 1.65 : 2.30;

  const separateCost = new M.VGroup(
    box(
      cellW, P ? 1.20 : 0.92,
      -cellX, sumY,
      ORANGE, 0.10
    ),

    text(
      'Separate changes',
      P ? 21 : 23,
      ORANGE,
      -cellX, sumY,
      cellW - 0.24,
      true
    )
  );

  const plus = text(
    '+',
    P ? 34 : 39,
    INK,
    0, sumY,
    0.70,
    true
  );

  const groupCost = new M.VGroup(
    box(
      cellW, P ? 1.20 : 0.92,
      cellX, sumY,
      GOLD, 0.10
    ),

    text(
      'Group bill',
      P ? 22 : 24,
      GOLD,
      cellX, sumY + 0.13,
      cellW - 0.25,
      true
    ),

    text(
      'Once',
      P ? 17 : 18,
      INK,
      cellX, sumY - 0.24,
      cellW - 0.25
    )
  );

  await enter(separateCost, plus, groupCost);

  await at(11, 0.49);

  await clear();

  const finalTitle = text(
    'Average cost per period',
    P ? 30 : 34,
    GREEN,
    0,
    P ? 2.65 : 1.72,
    W,
    true
  );

  const numeratorY = P ? 0.95 : 0.55;
  const fractionY = P ? 0.18 : -0.03;
  const denominatorY = P ? -0.72 : -0.72;

  const numerator = new M.VGroup(
    text(
      'Separate change costs',
      P ? 26 : 32,
      ORANGE,
      0,
      numeratorY + (P ? 0.43 : 0.29),
      W - 0.70,
      true
    ),

    text(
      '+ Group bill',
      P ? 26 : 32,
      GOLD,
      0,
      numeratorY - (P ? 0.24 : 0.27),
      W - 0.70,
      true
    )
  );

  const fractionLine = line(
    P ? -2.95 : -4.20,
    fractionY,
    P ? 2.95 : 4.20,
    fractionY,
    INK,
    3
  );

  const denominator = text(
    'Number of periods covered',
    P ? 25 : 29,
    BLUE,
    0,
    denominatorY,
    W - 0.50,
    true
  );

  await enter(finalTitle, numerator);

  await play(
    new M.Create(fractionLine, { runTime: 0.65 }),
    new M.FadeIn(denominator, { runTime: 0.65 })
  );

  visible.push(fractionLine, denominator);

  await at(11, 0.72);

  const finalNote = text(
    'Compare plans using the same unit',
    P ? 23 : 25,
    INK,
    0,
    P ? -2.10 : -1.80,
    W,
    true
  );

  await enter(finalNote);

  await at(11, 0.86);

  const practice = text(
    'Practise in the application',
    P ? 20 : 20,
    MUTED,
    0,
    P ? -3.05 : -2.49,
    W
  );

  await enter(practice);

  // Keep the completed formula visible until the narration ends.
  // Leave a completely empty stage for the next scene.

  await until(Math.max(S(11), E(11) - 0.65));
  await clear();
  await until(E(11));
}
