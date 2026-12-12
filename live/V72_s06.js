// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const CY = C.cyan;
  const PK = C.pink || "#F472B6";
  const GOLD = C.amber;
  const GREEN = C.green;
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;

  const pt = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, bold = false, maxW = FW - 1.2) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function rect(w, h, x, y, color, fill = C.card, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.17,
      color,
      strokeWidth: 1.7
    });
    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function arrow(x1, y1, x2, y2, color = MUTED, width = 2) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const k = 0.14;
    return new M.VGroup(
      line(x1, y1, x2, y2, color, width),
      line(
        x2, y2,
        x2 - k * Math.cos(a - 0.55),
        y2 - k * Math.sin(a - 0.55),
        color, width
      ),
      line(
        x2, y2,
        x2 - k * Math.cos(a + 0.55),
        y2 - k * Math.sin(a + 0.55),
        color, width
      )
    );
  }

  function glow(x, y, color, radius = 0.13) {
    const halo = new M.Dot({
      point: pt(x, y),
      radius: radius * 2.5,
      color
    });
    halo.setFill(color, 0.14);

    const inner = new M.Dot({
      point: pt(x, y),
      radius: radius * 1.65,
      color
    });
    inner.setFill(color, 0.25);

    const d = new M.Dot({
      point: pt(x, y),
      radius,
      color
    });
    d.setFill(color, 1);

    return new M.VGroup(halo, inner, d);
  }

  function person(x, y, color, k = 1) {
    const head = new M.Circle({
      radius: 0.145 * k,
      color,
      strokeWidth: 1.4
    });
    head.setFill(color, 0.95);
    head.moveTo(pt(x, y + 0.26 * k));

    const body = new M.Arc({
      radius: 0.265 * k,
      startAngle: 0,
      angle: Math.PI,
      color
    });
    body.setFill(color, 0.85);
    body.moveTo(pt(x, y - 0.07 * k));

    return new M.VGroup(head, body);
  }

  const fade = g => new M.FadeIn(g, { runTime: 0.65 });
  const out = g => new M.FadeOut(g, { runTime: 0.45 });

  // ============================================================
  // SHARED INPUTS
  // A single arrival sequence supplies both staffing plans.
  // Letters and service-time symbols are illustrative, not data.
  // ============================================================

  const SY = P ? 3.55 : 1.92;
  const PY1 = P ? 0.85 : 0.25;
  const PY2 = P ? -2.0 : -1.45;

  const sourceX = P ? [-1.92, 0, 1.92] : [-1.7, 0, 1.7];
  const targetX = P ? sourceX : [-0.95, 0.70, 2.35];

  const letters = ["A", "B", "C"];

  function customer(x, y, letter) {
    const w = P ? 1.55 : 1.38;
    const h = 0.98;

    const back = rect(w, h, x, y, VIOLET, C.card, 1);
    const icon = person(x - 0.34, y + 0.05, VIOLET, 0.72);

    const label = txt(
      letter, 22, INK,
      x + 0.25, y + 0.19,
      true, 0.55
    );

    const tag = txt(
      "s" + letter, 17, GOLD,
      x + 0.25, y - 0.21,
      true, 0.65
    );

    return new M.VGroup(back, icon, label, tag);
  }

  const sharedTitle = txt(
    "One shared simulated day",
    P ? 32 : 32,
    INK,
    0,
    SY + 0.96,
    true
  );

  const arrivalAxis = arrow(
    P ? -3.15 : -3.55,
    SY - 0.66,
    P ? 3.15 : 3.55,
    SY - 0.66,
    MUTED,
    2.2
  );

  const arrivalLabel = txt(
    "Arrival time",
    18,
    MUTED,
    P ? 1.92 : 2.75,
    SY - 0.91
  );

  const sourceTokens = letters.map((letter, i) =>
    customer(sourceX[i], SY, letter)
  );

  function staffingRow(y, count, color) {
    const w = P ? FW - 1.2 : FW - 2.15;
    const h = P ? 1.91 : 1.43;

    const frame = rect(w, h, 0, y, color, C.card, 0.67);

    const label = txt(
      count === 1 ? "ONE CLERK" : "TWO CLERKS",
      P ? 24 : 23,
      color,
      P ? 0 : -4.38,
      P ? y + 0.61 : y,
      true,
      P ? w - 0.5 : 2.3
    );

    const icons = [];

    if (!P) {
      const cx = 4.55;

      icons.push(rect(1.48, 0.24, cx, y - 0.32, color, color, 0.20));

      if (count === 1) {
        icons.push(person(cx, y + 0.16, color, 0.95));
      } else {
        icons.push(
          person(cx - 0.33, y + 0.16, color, 0.90),
          person(cx + 0.33, y + 0.16, color, 0.90)
        );
      }
    }

    return new M.VGroup(frame, label, ...icons);
  }

  const planOne = staffingRow(PY1, 1, CY);
  const planTwo = staffingRow(PY2, 2, PK);

  const matchNote = txt(
    "Same arrivals · Same service times",
    P ? 24 : 22,
    GREEN,
    0,
    P ? -3.61 : -2.58,
    true
  );

  const TY1 = P ? PY1 - 0.24 : PY1;
  const TY2 = P ? PY2 - 0.24 : PY2;

  // 0 — Establish the same simulated day and the two staffing plans.

  await until(S(0));

  await play(
    fade(sharedTitle),
    new M.FadeIn(arrivalAxis),
    fade(arrivalLabel),
    new M.LaggedStart(
      sourceTokens.map(g => new M.FadeIn(g)),
      { lagRatio: 0.18, runTime: 1.3 }
    )
  );

  await play(
    fade(planOne),
    fade(planTwo)
  );

  // 1 — Copy each arrival, including its service-time tag.
  // Matching tokens are animated from the same source positions.

  await until(S(1));

  const tokensOne = letters.map((letter, i) =>
    customer(sourceX[i], SY, letter)
  );

  const tokensTwo = letters.map((letter, i) =>
    customer(sourceX[i], SY, letter)
  );

  await play(
    ...tokensOne.map(g => new M.FadeIn(g, { runTime: 0.25 }))
  );

  await play(
    new M.LaggedStart(
      tokensOne.map((g, i) =>
        new M.Transform(
          g,
          customer(targetX[i], TY1, letters[i]),
          { pathArc: -0.08 }
        )
      ),
      { lagRatio: 0.13, runTime: 1.65 }
    )
  );

  await play(
    ...tokensTwo.map(g => new M.FadeIn(g, { runTime: 0.25 }))
  );

  await play(
    new M.LaggedStart(
      tokensTwo.map((g, i) =>
        new M.Transform(
          g,
          customer(targetX[i], TY2, letters[i]),
          { pathArc: 0.08 }
        )
      ),
      { lagRatio: 0.13, runTime: 1.65 }
    ),
    fade(matchNote)
  );

  // ============================================================
  // THREE MATCHED PAIRS
  // ============================================================

  const TABLEX = P ? 0 : -2.20;
  const TABLEW = P ? FW - 1.2 : 7.70;
  const ROWH = P ? 1.02 : 0.87;

  const ROWS = P ? [2.20, 0.91, -0.38] : [0.85, -0.23, -1.31];
  const HEADY = P ? 3.15 : 1.67;

  const cols = [
    TABLEX - TABLEW * 0.375,
    TABLEX - TABLEW * 0.125,
    TABLEX + TABLEW * 0.135,
    TABLEX + TABLEW * 0.385
  ];

  const tableHeading = txt(
    "Fresh random streams for each pair",
    P ? 27 : 28,
    INK,
    TABLEX,
    P ? 4.25 : 2.48,
    true,
    TABLEW
  );

  const headers = [
    txt("Pair", 19, MUTED, cols[0], HEADY, true, 1.1),
    txt("One clerk", 19, CY, cols[1], HEADY, true, 1.65),
    txt("Two clerks", 19, PK, cols[2], HEADY, true, 1.65),
    txt("Saved", 19, GOLD, cols[3], HEADY, true, 1.35)
  ];

  const values = [6, 7, 8];
  const answers = [2, 3, 4];

  const rowBacks = [];
  const rowValues = [];
  const answerCells = [];

  for (let i = 0; i < 3; i++) {
    const y = ROWS[i];

    rowBacks.push(
      rect(TABLEW, ROWH, TABLEX, y, MUTED, C.card, 0.78)
    );

    rowValues.push(new M.VGroup(
      txt(String(i + 1), 27, MUTED, cols[0], y, true),
      txt(String(values[i]), 39, CY, cols[1], y, true),
      txt("4", 39, PK, cols[2], y, true)
    ));

    answerCells.push(
      txt("?", 38, GOLD, cols[3], y, true)
    );
  }

  const tableUnit = txt(
    "Mean waiting time · minutes",
    19,
    MUTED,
    TABLEX,
    P ? -1.17 : -2.01
  );

  // 2 — Present the three matched pairs, with savings unanswered.

  await until(S(2));

  await play(
    new M.FadeOut(new M.VGroup(
      sharedTitle,
      arrivalAxis,
      arrivalLabel,
      ...sourceTokens,
      planOne,
      planTwo,
      ...tokensOne,
      ...tokensTwo,
      matchNote
    ), { runTime: 0.65 })
  );

  await play(
    fade(tableHeading),
    ...headers.map(fade),
    fade(tableUnit),
    new M.LaggedStart(
      ROWS.map((_, i) => new M.LaggedStart(
        [
          new M.FadeIn(rowBacks[i]),
          new M.FadeIn(rowValues[i]),
          new M.FadeIn(answerCells[i])
        ],
        { lagRatio: 0.08 }
      )),
      { lagRatio: 0.18, runTime: 1.65 }
    )
  );

  // 3 — Your turn.
  // Countdown is seven seconds when the supplied pause permits it.
  // The same ring remains on screen and drains smoothly.

  await until(S(3));

  const RX = P ? 0 : 4.25;
  const RY = P ? -3.17 : -0.12;
  const RW = P ? 5.85 : 3.05;
  const RH = P ? 3.12 : 3.62;
  const RR = P ? 0.65 : 0.83;

  const turnBack = rect(RW, RH, RX, RY, GOLD, C.card, 0.97);

  const turnTitle = txt(
    "YOUR TURN",
    P ? 28 : 29,
    GOLD,
    RX,
    RY + (P ? 1.12 : 1.32),
    true,
    RW - 0.35
  );

  const turnPrompt = txt(
    "Subtract four",
    P ? 21 : 20,
    INK,
    RX,
    RY + (P ? 0.57 : 0.71),
    true,
    RW - 0.4
  );

  const ringY = RY - (P ? 0.35 : 0.45);

  const ringTrack = new M.Circle({
    radius: RR,
    color: MUTED,
    strokeWidth: 3
  });
  ringTrack.moveTo(pt(RX, ringY));

  function countdownArc(n) {
    const a = new M.Arc({
      radius: RR,
      startAngle: Math.PI / 2,
      angle: Math.max(0.015, 2 * Math.PI * n / 7 - 0.015),
      color: GOLD,
      strokeWidth: 6
    });

    // Keep the arc's geometric circle centered on the timer.
    // A partial arc has a different bounding-box center from
    // a full circle, so compensate before placing it.

    const start = Math.PI / 2;
    const end = start + Math.max(
      0.015,
      2 * Math.PI * n / 7 - 0.015
    );

    const angles = [start, end];

    for (let k = 0; k <= 8; k++) {
      const q = k * Math.PI / 2;
      if (q >= start && q <= end) angles.push(q);
    }

    const xs = angles.map(q => RR * Math.cos(q));
    const ys = angles.map(q => RR * Math.sin(q));

    const dx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const dy = (Math.min(...ys) + Math.max(...ys)) / 2;

    a.moveTo(pt(RX + dx, ringY + dy));

    return a;
  }

  const ring = countdownArc(7);

  const timer = txt(
    "7",
    P ? 38 : 44,
    GOLD,
    RX,
    ringY,
    true
  );

  const timerUnit = txt(
    "seconds",
    16,
    MUTED,
    RX,
    RY - (P ? 1.24 : 1.46)
  );

  const turnPanel = new M.VGroup(
    turnBack,
    turnTitle,
    turnPrompt,
    ringTrack,
    timerUnit
  );

  await play(
    new M.FadeIn(turnPanel, { runTime: 0.35 }),
    new M.FadeIn(timer, { runTime: 0.35 }),
    new M.Create(ring, { runTime: 0.35 })
  );

  const countdownDuration = Math.min(
    7,
    Math.max(0, Math.min(E(3), S(4)) - S(3) - 0.35)
  );

  const countdownStep = countdownDuration / 7;

  for (let n = 6; n >= 1; n--) {
    await until(S(3) + (7 - n) * countdownStep);

    await play(
      new M.Transform(
        ring,
        countdownArc(n),
        { runTime: Math.min(0.28, countdownStep * 0.55) }
      ),
      new M.Transform(
        timer,
        txt(String(n), P ? 38 : 44, GOLD, RX, ringY, true),
        { runTime: Math.min(0.22, countdownStep * 0.45) }
      )
    );
  }

  // 4 — Reveal the savings in their original paired rows.

  await until(S(4));

  await play(
    out(turnPanel),
    out(ring),
    out(timer)
  );

  const answerLabel = txt(
    "One clerk − Two clerks",
    P ? 25 : 23,
    GOLD,
    P ? 0 : 4.25,
    P ? -2.28 : 0.77,
    true,
    P ? FW - 1.2 : 3.2
  );

  const answerEquations = new M.VGroup(
    txt(
      "6 − 4 = 2", 29, GREEN,
      P ? 0 : 4.25,
      P ? -3.03 : 0.02,
      true
    ),
    txt(
      "7 − 4 = 3", 29, GREEN,
      P ? 0 : 4.25,
      P ? -3.77 : -0.73,
      true
    ),
    txt(
      "8 − 4 = 4", 29, GREEN,
      P ? 0 : 4.25,
      P ? -4.51 : -1.48,
      true
    )
  );

  await play(
    fade(answerLabel),
    new M.LaggedStart(
      answerCells.map((g, i) => new M.Transform(
        g,
        txt(
          String(answers[i]),
          39,
          GREEN,
          cols[3],
          ROWS[i],
          true
        ),
        { runTime: 0.65 }
      )),
      { lagRatio: 0.35, runTime: 1.8 }
    )
  );

  await play(
    new M.LaggedStart(
      answerEquations.submobjects.map(g => new M.FadeIn(g)),
      { lagRatio: 0.18, runTime: 1.25 }
    )
  );

  // ============================================================
  // SAVINGS ACROSS INDEPENDENT PAIRS
  // ============================================================

  const AX = P ? 1.68 : 0.57;
  const AW = FW - (P ? 1.5 : 2.7);
  const X0 = -AW / 2;
  const X1 = AW / 2;

  const nx = v => X0 + v / 6 * AW;
  const DY = AX + 0.50;
  const FY = P ? -1.55 : -1.60;

  const savingsAxis = line(X0, AX, X1, AX, MUTED, 3);

  const savingsTicks = [];

  for (let v = 0; v <= 6; v++) {
    savingsTicks.push(
      line(
        nx(v), AX - 0.09,
        nx(v), AX + 0.09,
        v === 0 ? INK : MUTED,
        v === 0 ? 3 : 2
      ),
      txt(
        String(v),
        v === 0 ? 25 : 20,
        v === 0 ? INK : MUTED,
        nx(v),
        AX - 0.34,
        true
      )
    );
  }

  const savingsAxisLabel = txt(
    "Minutes saved",
    P ? 26 : 25,
    INK,
    0,
    AX - 0.82,
    true
  );

  const zeroLine = new M.DashedLine({
    start: pt(nx(0), AX + 0.12),
    end: pt(nx(0), AX + (P ? 2.12 : 1.95)),
    color: MUTED,
    strokeWidth: 1.8
  });

  const zeroLabel = txt(
    "No saving",
    17,
    MUTED,
    nx(0) + (P ? 0.32 : 0.43),
    AX - 0.81,
    false,
    1.45
  );

  const savingDots = [2, 3, 4].map(v =>
    new M.VGroup(
      line(nx(v), AX + 0.08, nx(v), DY - 0.1, GREEN, 2),
      glow(nx(v), DY, GREEN, 0.135),
      txt(String(v), 32, GREEN, nx(v), DY + 0.44, true)
    )
  );

  let formulaNow = null;

  function formula(title, main, note, color = GOLD) {
    const w = P ? FW - 1.2 : 8.9;
    const h = P ? 2.25 : 1.63;

    return new M.VGroup(
      rect(w, h, 0, FY, color),
      txt(
        title,
        20,
        MUTED,
        0,
        FY + (P ? 0.77 : 0.53),
        true,
        w - 0.45
      ),
      txt(
        main,
        P ? 39 : 40,
        color,
        0,
        FY + 0.02,
        true,
        w - 0.55
      ),
      txt(
        note,
        20,
        INK,
        0,
        FY - (P ? 0.73 : 0.53),
        false,
        w - 0.55
      )
    );
  }

  async function replaceFormula(g) {
    if (formulaNow) await play(out(formulaNow));
    formulaNow = g;
    await play(fade(formulaNow));
  }

  const meanMarker = glow(nx(3), AX, GOLD, 0.115);

  // 5 — Replace the paired rows with one saving per pair.

  await until(S(5));

  await play(
    new M.FadeOut(new M.VGroup(
      tableHeading,
      ...headers,
      ...rowBacks,
      ...rowValues,
      ...answerCells,
      tableUnit,
      answerLabel,
      ...answerEquations.submobjects
    ), { runTime: 0.65 })
  );

  await play(
    new M.Create(savingsAxis, { runTime: 0.75 }),
    fade(new M.VGroup(...savingsTicks, savingsAxisLabel, zeroLabel)),
    new M.Create(zeroLine, { runTime: 0.75 }),
    new M.LaggedStart(
      savingDots.map(g => new M.FadeIn(g)),
      { lagRatio: 0.20, runTime: 1.3 }
    )
  );

  await replaceFormula(formula(
    "Add the savings",
    "2 + 3 = 5",
    "5 + 4 = 9",
    GOLD
  ));

  await play(
    new M.Transform(
      formulaNow,
      formula(
        "Mean saving across pairs",
        "9 ÷ 3 = 3",
        "3 minutes saved",
        GOLD
      ),
      { runTime: 0.9 }
    ),
    fade(meanMarker)
  );

  // 6 — The same deviations give the same margin of error.

  await until(S(6));

  const devY = DY + (P ? 1.45 : 1.10);

  const devLabels = [
    txt("−1", 25, VIOLET, nx(2), devY, true),
    txt("0", 25, VIOLET, nx(3), devY, true),
    txt("+1", 25, VIOLET, nx(4), devY, true)
  ];

  const devLines = [
    new M.DashedLine({
      start: pt(nx(2), devY - 0.25),
      end: pt(nx(3), devY - 0.25),
      color: VIOLET,
      strokeWidth: 2
    }),
    new M.DashedLine({
      start: pt(nx(3), devY - 0.25),
      end: pt(nx(4), devY - 0.25),
      color: VIOLET,
      strokeWidth: 2
    })
  ];

  await play(
    ...devLabels.map(fade),
    ...devLines.map(g => new M.Create(g))
  );

  await replaceFormula(formula(
    "95% t interval · same spread",
    "Margin ≈ 2.484",
    "Minutes saved",
    GOLD
  ));

  // 7 — Grow the interval in both directions from the mean.
  // The marked zero makes the positive lower endpoint clear.

  await until(S(7));

  await play(
    ...devLabels.map(out),
    ...devLines.map(out),
    out(formulaNow)
  );

  formulaNow = null;

  const IY = DY + (P ? 1.66 : 1.32);

  const lo = nx(0.52);
  const hi = nx(5.48);
  const mid = nx(3);

  const positiveTint = new M.RoundedRectangle({
    width: X1 - X0,
    height: IY - AX + 0.43,
    cornerRadius: 0.10,
    color: GREEN,
    strokeWidth: 0
  });
  positiveTint.setFill(GREEN, 0.045);
  positiveTint.moveTo(pt((X0 + X1) / 2, (IY + AX) / 2));

  const intervalBand = new M.RoundedRectangle({
    width: hi - lo,
    height: 0.30,
    cornerRadius: 0.13,
    color: GREEN,
    strokeWidth: 0
  });
  intervalBand.setFill(GREEN, 0.16);
  intervalBand.moveTo(pt(mid, IY));

  const intervalLeft = line(mid, IY, lo, IY, GREEN, 7);
  const intervalRight = line(mid, IY, hi, IY, GREEN, 7);

  const caps = [
    line(lo, IY - 0.17, lo, IY + 0.17, GREEN, 3),
    line(hi, IY - 0.17, hi, IY + 0.17, GREEN, 3)
  ];

  const intervalCenter = glow(mid, IY, GOLD, 0.105);

  const intervalLabels = [
    txt("0.52", P ? 25 : 26, GREEN, lo, IY + 0.42, true),
    txt("3", P ? 25 : 26, GOLD, mid, IY + 0.42, true),
    txt("5.48", P ? 25 : 26, GREEN, hi, IY + 0.42, true)
  ];

  const intervalGuides = [
    new M.DashedLine({
      start: pt(lo, IY - 0.20),
      end: pt(lo, AX + 0.12),
      color: GREEN,
      strokeWidth: 1.4
    }),
    new M.DashedLine({
      start: pt(hi, IY - 0.20),
      end: pt(hi, AX + 0.12),
      color: GREEN,
      strokeWidth: 1.4
    })
  ];

  await play(fade(intervalCenter));

  await play(
    new M.Create(intervalLeft, { runTime: 1.35 }),
    new M.Create(intervalRight, { runTime: 1.35 })
  );

  await play(
    fade(positiveTint),
    fade(intervalBand),
    ...caps.map(g => new M.Create(g)),
    ...intervalGuides.map(g => new M.Create(g)),
    ...intervalLabels.map(fade)
  );

  await replaceFormula(formula(
    "95% confidence interval for the saving",
    "0.52 to 5.48",
    "Minutes saved · Entirely above zero",
    GREEN
  ));

  await play(
    new M.Indicate(intervalLabels[0], { color: GREEN })
  );

  // ============================================================
  // TRANSFER THE IDEA TO A CAFÉ
  // ============================================================

  const CW = P ? FW - 1.3 : 5.45;
  const CH = P ? 2.95 : 3.38;

  const cafePositions = P
    ? [[0, 2.18], [0, -1.08]]
    : [[-3.02, 0.20], [3.02, 0.20]];

  function cup(x, y, k = 1, color = VIOLET) {
    const body = rect(
      0.31 * k,
      0.34 * k,
      x,
      y,
      color,
      color,
      0.20
    );

    const handle = new M.Circle({
      radius: 0.10 * k,
      color,
      strokeWidth: 1.6
    });
    handle.setFill(color, 0);
    handle.moveTo(pt(x + 0.20 * k, y + 0.015 * k));

    const saucer = line(
      x - 0.22 * k,
      y - 0.23 * k,
      x + 0.24 * k,
      y - 0.23 * k,
      color,
      1.7
    );

    return new M.VGroup(handle, body, saucer);
  }

  function cafeCard(x, y, count, color) {
    const back = rect(CW, CH, x, y, color);

    const title = txt(
      count === 1 ? "One server" : "Two servers",
      27,
      color,
      x,
      y + CH / 2 - 0.36,
      true,
      CW - 0.5
    );

    const counterY = y - 0.05;

    const counter = rect(
      CW - 0.95,
      0.42,
      x,
      counterY,
      color,
      color,
      0.18
    );

    const worktop = line(
      x - (CW - 0.95) / 2,
      counterY + 0.23,
      x + (CW - 0.95) / 2,
      counterY + 0.23,
      color,
      3
    );

    const servers = count === 1
      ? [person(x, y + 0.51, color, 1.20)]
      : [
          person(x - 0.52, y + 0.51, color, 1.12),
          person(x + 0.52, y + 0.51, color, 1.12)
        ];

    const orders = [-0.85, 0, 0.85].map(dx =>
      cup(x + dx, counterY + 0.33, 0.83, VIOLET)
    );

    const trim = line(
      x - CW / 2 + 0.47,
      y - 0.48,
      x + CW / 2 - 0.47,
      y - 0.48,
      MUTED,
      1
    );

    return new M.VGroup(
      back,
      title,
      ...servers,
      counter,
      worktop,
      ...orders,
      trim
    );
  }

  const cafeHeading = txt(
    "Same café orders, arrivals and preparation times",
    P ? 25 : 29,
    INK,
    0,
    P ? 4.44 : 2.52,
    true
  );

  const cafeOne = cafeCard(
    cafePositions[0][0],
    cafePositions[0][1],
    1,
    CY
  );

  const cafeTwo = cafeCard(
    cafePositions[1][0],
    cafePositions[1][1],
    2,
    PK
  );

  // 8 — Matched inputs at a café.

  await until(S(8));

  await play(
    new M.FadeOut(new M.VGroup(
      savingsAxis,
      ...savingsTicks,
      savingsAxisLabel,
      zeroLine,
      zeroLabel,
      ...savingDots,
      meanMarker,
      positiveTint,
      intervalBand,
      intervalLeft,
      intervalRight,
      ...caps,
      intervalCenter,
      ...intervalLabels,
      ...intervalGuides,
      formulaNow
    ), { runTime: 0.65 })
  );

  formulaNow = null;

  await play(
    fade(cafeHeading),
    new M.LaggedStart(
      [new M.FadeIn(cafeOne), new M.FadeIn(cafeTwo)],
      { lagRatio: 0.30, runTime: 1.55 }
    )
  );

  // 9 — The saving within one matched café pair.

  await until(S(9));

  const cafeWaitOne = txt(
    "9 minutes",
    P ? 36 : 38,
    CY,
    cafePositions[0][0],
    cafePositions[0][1] - 0.95,
    true,
    CW - 0.6
  );

  const cafeWaitTwo = txt(
    "6 minutes",
    P ? 36 : 38,
    PK,
    cafePositions[1][0],
    cafePositions[1][1] - 0.95,
    true,
    CW - 0.6
  );

  const EQY = P ? -3.88 : -2.15;

  const cafeEquation = new M.VGroup(
    rect(P ? 6.3 : 7.4, 1.12, 0, EQY, GREEN),
    txt(
      "9 − 6 = 3 minutes saved",
      P ? 32 : 37,
      GREEN,
      0,
      EQY,
      true,
      P ? 5.9 : 7.0
    )
  );

  await play(
    fade(cafeWaitOne),
    fade(cafeWaitTwo)
  );

  await play(fade(cafeEquation));

  // ============================================================
  // APPLICATION PRACTICE
  // Schematic interface using only controls described in narration.
  // No fabricated seeds or additional simulation results.
  // ============================================================

  const APPW = P ? FW - 1.2 : 10.75;
  const APPH = P ? 8.0 : 4.72;
  const APPY = P ? 0.16 : 0.08;

  const appFrame = rect(
    APPW,
    APPH,
    0,
    APPY,
    MUTED,
    C.card,
    0.99
  );

  const appTitle = txt(
    "Paired simulation",
    P ? 32 : 33,
    INK,
    0,
    APPY + APPH / 2 - 0.45,
    true,
    APPW - 0.6
  );

  const schematicLabel = txt(
    "Practice setup · schematic",
    16,
    MUTED,
    0,
    APPY + APPH / 2 - 0.92,
    false,
    APPW - 0.6
  );

  function field(label, value, x, y, w, color) {
    const h = P ? 1.15 : 1.06;

    return new M.VGroup(
      rect(w, h, x, y, MUTED, C.card, 1),
      txt(label, 18, MUTED, x, y + 0.30, true, w - 0.30),
      txt(value, 26, color, x, y - 0.13, true, w - 0.32)
    );
  }

  const fieldW = P ? APPW - 0.85 : (APPW - 1.3) / 2;

  const warmField = field(
    "Warm-up",
    "2 hours",
    P ? 0 : -(fieldW / 2 + 0.16),
    P ? APPY + 2.21 : APPY + 0.62,
    fieldW,
    CY
  );

  const seedsField = field(
    "Random seeds",
    "Fresh across pairs",
    P ? 0 : fieldW / 2 + 0.16,
    P ? APPY + 0.86 : APPY + 0.62,
    fieldW,
    VIOLET
  );

  const linkedY = P ? APPY - 0.27 : APPY - 0.20;
  const linkedW = P ? APPW - 0.85 : APPW - 0.98;

  const linkedField = new M.VGroup(
    rect(linkedW, 0.52, 0, linkedY, VIOLET, VIOLET, 0.09),
    txt(
      "Shared inputs within each pair",
      P ? 20 : 21,
      VIOLET,
      0,
      linkedY,
      true,
      linkedW - 0.35
    )
  );

  const BTN_Y = P ? APPY - 1.27 : APPY - 0.92;
  const BTN_W = P ? APPW - 0.85 : 5.2;

  const runButton = new M.VGroup(
    rect(BTN_W, 0.68, 0, BTN_Y, CY, CY, 0.19),
    txt(
      "Run paired simulation",
      P ? 24 : 25,
      CY,
      0,
      BTN_Y,
      true,
      BTN_W - 0.45
    )
  );

  const resultY = P ? APPY - 2.61 : APPY - 1.78;

  const resultLabel = txt(
    "95% interval across pairs",
    P ? 22 : 19,
    MUTED,
    0,
    resultY + (P ? 0.55 : 0.25),
    true
  );

  const resultMain = txt(
    "0.52 to 5.48 minutes saved",
    P ? 29 : 30,
    GREEN,
    0,
    resultY - (P ? 0.07 : 0.21),
    true,
    APPW - 0.75
  );

  // A compact version of the same interval, including zero.

  const miniParts = [];

  if (P) {
    const MY = APPY - 3.37;
    const MW = APPW - 1.45;
    const mx = v => -MW / 2 + v / 6 * MW;

    miniParts.push(
      line(mx(0), MY, mx(6), MY, MUTED, 2),
      line(mx(0), MY - 0.10, mx(0), MY + 0.13, INK, 2.5),
      line(mx(0.52), MY, mx(5.48), MY, GREEN, 6),
      line(mx(0.52), MY - 0.11, mx(0.52), MY + 0.11, GREEN, 2.5),
      line(mx(5.48), MY - 0.11, mx(5.48), MY + 0.11, GREEN, 2.5),
      glow(mx(3), MY, GOLD, 0.075),
      txt("0", 17, INK, mx(0), MY - 0.25, true),
      txt("3", 17, GOLD, mx(3), MY - 0.25, true)
    );
  }

  // 10 — Show the practical setup and paired-run control.

  await until(S(10));

  await play(
    new M.FadeOut(new M.VGroup(
      cafeHeading,
      cafeOne,
      cafeTwo,
      cafeWaitOne,
      cafeWaitTwo,
      cafeEquation
    ), { runTime: 0.65 })
  );

  await play(
    fade(appFrame),
    fade(appTitle),
    fade(schematicLabel)
  );

  await play(
    new M.LaggedStart(
      [
        new M.FadeIn(warmField),
        new M.FadeIn(seedsField),
        new M.FadeIn(linkedField)
      ],
      { lagRatio: 0.20, runTime: 1.35 }
    )
  );

  await play(fade(runButton));

  await play(
    fade(resultLabel),
    fade(resultMain),
    ...miniParts.map(fade)
  );

  // 11 — Invite the learner to practise in the application.

  await until(S(11));

  const cta = txt(
    "Open the application · Link in the description",
    P ? 23 : 23,
    INK,
    0,
    P ? -4.67 : -2.78,
    true,
    FW - 1.25
  );

  await play(
    new M.Indicate(runButton, { color: CY, runTime: 0.9 }),
    fade(cta)
  );

  await until(Math.max(S(11), E(11) - 0.85));

  // Finish with a completely empty stage.

  await play(
    new M.FadeOut(
      new M.VGroup(
        appFrame,
        appTitle,
        schematicLabel,
        warmField,
        seedsField,
        linkedField,
        runButton,
        resultLabel,
        resultMain,
        ...miniParts,
        cta
      ),
      { runTime: 0.7 }
    )
  );
}
