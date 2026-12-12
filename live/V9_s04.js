// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Reverse the Inequality Sign
  // Uses the documented manim-web primitives.
  // Browser rendering and narration timing require verification in the live engine.

  const GOLD = "#E9B65C";
  const GOLD_LIGHT = "#FFDA91";
  const PURPLE = C.violet || "#A78BFA";
  const PURPLE_LIGHT = "#D9C5FF";
  const AMBER = C.amber || "#FBBF24";

  const HY = P ? 3.55 : 2.05;
  const QY = P ? 2.20 : 1.18;
  const NY = P ? -0.45 : -0.20;
  const CY = P ? -2.25 : -1.65;
  const FY = P ? -3.45 : -2.48;

  const NL = P ? FW - 1.40 : FW - 3.10;
  const nx = v => v * NL / 10;

  let heading = null;
  let equation = null;
  let numberLine = null;
  let point = null;
  let threshold = null;
  let feasible = null;
  let note = null;
  let comparison = null;
  let feedback = null;

  // ---------- Drawing helpers ----------

  function rr(x, y, w, h, color, fill, opacity = 1, stroke = 1.5, radius = 0.12) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: stroke
    });

    r.setFill(fill, opacity);
    r.moveTo([x, y, 0]);

    return r;
  }

  function line(x1, y1, x2, y2, color, stroke = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: stroke
    });
  }

  function text(s, x, y, size, color = C.ink, bold = false) {
    const t = T(s, size, color, bold);
    t.moveTo([x, y, 0]);
    return t;
  }

  function fit(g, maxWidth = FW - 1.05) {
    const w = g.getWidth();
    if (w > maxWidth) g.scale(maxWidth / w);
    return g;
  }

  function formula(tokens, y, size = P ? 43 : 50, x = 0) {
    const parts = tokens.map(v =>
      Array.isArray(v)
        ? T(v[0], size, v[1], true)
        : T(v, size, C.ink, true)
    );

    const gap = P ? 0.15 : 0.23;
    const widths = parts.map(t => t.getWidth());
    const w = widths.reduce((a, b) => a + b, 0)
      + gap * (parts.length - 1);

    let left = x - w / 2;

    parts.forEach((t, i) => {
      t.moveTo([left + widths[i] / 2, y, 0]);
      left += widths[i] + gap;
    });

    return fit(new M.VGroup(...parts));
  }

  function arrow(x1, y1, x2, y2, color, stroke = 3, head = 0.15) {
    const a = Math.atan2(y2 - y1, x2 - x1);

    return new M.VGroup(
      line(x1, y1, x2, y2, color, stroke),

      line(
        x2, y2,
        x2 - head * Math.cos(a - Math.PI / 5),
        y2 - head * Math.sin(a - Math.PI / 5),
        color, stroke
      ),

      line(
        x2, y2,
        x2 - head * Math.cos(a + Math.PI / 5),
        y2 - head * Math.sin(a + Math.PI / 5),
        color, stroke
      )
    );
  }

  async function fadeAway(...objects) {
    const visible = objects.filter(Boolean);

    if (visible.length) {
      await play(
        ...visible.map(o =>
          new M.FadeOut(o, { runTime: 0.32 })
        )
      );
    }
  }

  async function setHeading(s, color = C.ink) {
    await fadeAway(heading);

    heading = text(
      s, 0, HY,
      P ? 28 : 31, color, true
    );

    fit(heading);

    await play(
      new M.FadeIn(heading, { runTime: 0.40 })
    );
  }

  async function setEquation(tokens, y = QY, size = P ? 43 : 50) {
    await fadeAway(equation);

    equation = formula(tokens, y, size);

    await play(
      new M.FadeIn(equation, { runTime: 0.40 })
    );
  }

  async function setNote(tokens, y = CY, size = P ? 28 : 31) {
    await fadeAway(note);

    note = formula(tokens, y, size);

    await play(
      new M.FadeIn(note, { runTime: 0.38 })
    );
  }

  function check(message, y = FY) {
    const label = T(message, P ? 21 : 23, C.green, true);
    const w = label.getWidth() + 0.95;
    const ix = -w / 2 + 0.32;

    const bg = rr(
      0, y, w, 0.56,
      C.green, C.green, 0.075, 1.2, 0.16
    );

    const c = new M.Circle({
      radius: 0.15,
      color: C.green,
      strokeWidth: 1.7
    });

    c.setFill(C.green, 0.08);
    c.moveTo([ix, y, 0]);

    const a = line(
      ix - 0.085, y,
      ix - 0.025, y - 0.06,
      C.green, 2.8
    );

    const b = line(
      ix - 0.025, y - 0.06,
      ix + 0.085, y + 0.075,
      C.green, 2.8
    );

    label.moveTo([0.19, y, 0]);

    return fit(new M.VGroup(bg, c, a, b, label));
  }

  // ---------- Large horizontal number line ----------

  function makeNumberLine() {
    const axis = line(
      nx(-5) - 0.19, NY,
      nx(5) + 0.19, NY,
      C.ink, 3.5
    );

    const leftHead = [
      line(
        nx(-5) - 0.19, NY,
        nx(-5) - 0.02, NY + 0.10,
        C.ink, 2.5
      ),
      line(
        nx(-5) - 0.19, NY,
        nx(-5) - 0.02, NY - 0.10,
        C.ink, 2.5
      )
    ];

    const rightHead = [
      line(
        nx(5) + 0.19, NY,
        nx(5) + 0.02, NY + 0.10,
        C.ink, 2.5
      ),
      line(
        nx(5) + 0.19, NY,
        nx(5) + 0.02, NY - 0.10,
        C.ink, 2.5
      )
    ];

    const ticks = [];

    for (let v = -5; v <= 5; v++) {
      const zero = v === 0;

      ticks.push(
        line(
          nx(v), NY - (zero ? 0.15 : 0.09),
          nx(v), NY + (zero ? 0.15 : 0.09),
          zero ? C.ink : C.muted,
          zero ? 3 : 1.8
        )
      );

      ticks.push(
        text(
          v < 0 ? "−" + Math.abs(v) : String(v),
          nx(v), NY - 0.40,
          P ? 20 : 24,
          zero ? C.ink : C.muted,
          true
        )
      );
    }

    const negative = text(
      "Negative numbers",
      nx(-3), NY - 0.95,
      P ? 16 : 20, C.muted
    );

    const positive = text(
      "Positive numbers",
      nx(3), NY - 0.95,
      P ? 16 : 20, C.muted
    );

    return new M.VGroup(
      axis,
      ...leftHead,
      ...rightHead,
      ...ticks,
      negative,
      positive
    );
  }

  function marker(v, color, label = null) {
    const x = nx(v);
    const halo = new M.Dot({
      point: [x, NY, 0],
      radius: P ? 0.23 : 0.28,
      color
    });

    halo.setFill(color, 0.13);

    const ring = new M.Circle({
      radius: P ? 0.13 : 0.15,
      color,
      strokeWidth: 2
    });

    ring.setFill(color, 0.24);
    ring.moveTo([x, NY, 0]);

    const dot = new M.Dot({
      point: [x, NY, 0],
      radius: P ? 0.072 : 0.085,
      color
    });

    const parts = [halo, ring, dot];

    if (label) {
      const t = text(
        label, x, NY + 0.69,
        P ? 23 : 26, color, true
      );

      const stem = line(
        x, NY + 0.20,
        x, NY + 0.42,
        color, 1.6
      );

      parts.push(stem, t);
    }

    return new M.VGroup(...parts);
  }

  // ==================================================
  // Sentences 0–3: the rule written with minus signs
  // ==================================================

  await until(S(0));

  heading = text(
    "A familiar rule", 0, HY,
    P ? 28 : 31, C.ink, true
  );

  numberLine = makeNumberLine();

  await play(
    new M.FadeIn(numberLine, { runTime: 0.80 }),
    new M.FadeIn(heading, { runTime: 0.55 })
  );

  await until(S(1));

  await setEquation([
    ["x", C.cyan], "≥", "2"
  ]);

  await until(S(2));

  await setHeading("Written another way");

  await until(S(3));

  await setEquation([
    ["−x", C.cyan], "≤", "−2"
  ]);

  // ==================================================
  // Sentences 4–8: test three standard trays
  // ==================================================

  await until(S(4));

  point = marker(3, C.cyan, "x = 3");

  await play(
    new M.FadeIn(point, { runTime: 0.45 })
  );

  await until(S(5));

  // Keep the actual stock count separate from its negation.
  // The number-line point moves from +3 to −3.
  await play(
    new M.Transform(
      point,
      marker(-3, C.cyan, "−x = −3"),
      { pathArc: 0.36, runTime: 0.90 }
    )
  );

  await until(S(6));

  const boundaryHalo = new M.Dot({
    point: [nx(-2), NY, 0],
    radius: P ? 0.18 : 0.22,
    color: AMBER
  });

  boundaryHalo.setFill(AMBER, 0.12);

  const boundaryDot = new M.Dot({
    point: [nx(-2), NY, 0],
    radius: P ? 0.10 : 0.12,
    color: AMBER
  });

  const boundaryStem = line(
    nx(-2), NY + 0.16,
    nx(-2), NY + 0.39,
    AMBER, 1.7
  );

  threshold = new M.VGroup(
    boundaryHalo, boundaryDot, boundaryStem
  );

  const intervalW = nx(-2) - nx(-5);

  const tint = rr(
    (nx(-5) + nx(-2)) / 2,
    NY,
    intervalW,
    0.30,
    C.green, C.green, 0.12, 0.7, 0.09
  );

  const allowedRay = arrow(
    nx(-2) - 0.13, NY + 0.31,
    nx(-5) - 0.04, NY + 0.31,
    C.green, 2.7, 0.16
  );

  feasible = new M.VGroup(tint, allowedRay);

  const leftArrow = arrow(
    nx(-2) - 0.07, NY - 0.67,
    nx(-3) + 0.07, NY - 0.67,
    C.green, 2.8, 0.13
  );

  comparison = leftArrow;

  await play(
    new M.FadeIn(threshold, { runTime: 0.40 }),
    new M.FadeIn(feasible, { runTime: 0.55 }),
    new M.FadeIn(comparison, { runTime: 0.55 })
  );

  await until(S(7));

  await setNote([
    ["−3", C.cyan],
    ["<", C.green],
    ["−2", AMBER]
  ], CY, P ? 39 : 44);

  await until(S(8));

  await setNote([
    ["−3", C.cyan],
    ["≤", C.green],
    ["−2", AMBER]
  ], CY, P ? 39 : 44);

  feedback = check("3 trays obey the rule");

  await play(
    new M.FadeIn(feedback, { runTime: 0.45 })
  );

  // ==================================================
  // Sentences 9–10: multiply both sides by −1
  // ==================================================

  await until(S(9));

  await fadeAway(
    numberLine, point, threshold, feasible,
    comparison, note, feedback, equation, heading
  );

  numberLine = null;
  point = null;
  threshold = null;
  feasible = null;
  comparison = null;
  note = null;
  feedback = null;
  equation = null;
  heading = null;

  const AY = P ? 1.20 : 0.55;
  const AX = P ? 2.02 : 2.75;
  const MY = AY - 1.05;
  const RY = AY - 2.20;

  heading = text(
    "Simplify the rule", 0, HY,
    P ? 28 : 31, C.ink, true
  );

  // Separate the three mathematical components so
  // that both sides and the sign can transform together.
  let lhs = text(
    "−x", -AX, AY,
    P ? 57 : 65, C.cyan, true
  );

  let relation = text(
    "≤", 0, AY,
    P ? 57 : 65, C.ink, true
  );

  let rhs = text(
    "−2", AX, AY,
    P ? 57 : 65, C.ink, true
  );

  await play(
    new M.FadeIn(heading, { runTime: 0.40 }),
    new M.FadeIn(lhs, { runTime: 0.55 }),
    new M.FadeIn(relation, { runTime: 0.55 }),
    new M.FadeIn(rhs, { runTime: 0.55 })
  );

  await until(S(10));

  await setHeading("Multiply both sides by −1", AMBER);

  function multiplier(x) {
    const tag = pill("× (−1)", AMBER, P ? 23 : 26);
    tag.moveTo([x, MY, 0]);

    const a = arrow(
      x, AY - 0.47,
      x, MY + 0.31,
      AMBER, 2.2, 0.13
    );

    return new M.VGroup(tag, a);
  }

  const leftMultiplier = multiplier(-AX);
  const rightMultiplier = multiplier(AX);

  await play(
    new M.FadeIn(leftMultiplier, { runTime: 0.45 }),
    new M.FadeIn(rightMultiplier, { runTime: 0.45 })
  );

  // ==================================================
  // Sentences 11–13: simplify each side, reverse the sign
  // ==================================================

  await until(S(11));

  // Preview only the two independent results.
  // No incorrect inequality is ever displayed.
  const leftResult = text(
    "x", -AX, RY,
    P ? 51 : 57, C.cyan, true
  );

  const rightResult = text(
    "2", AX, RY,
    P ? 51 : 57, C.ink, true
  );

  const leftDown = arrow(
    -AX, MY - 0.31,
    -AX, RY + 0.39,
    C.cyan, 2.4, 0.14
  );

  const rightDown = arrow(
    AX, MY - 0.31,
    AX, RY + 0.39,
    C.ink, 2.4, 0.14
  );

  await play(
    new M.FadeIn(leftResult, { runTime: 0.50 }),
    new M.FadeIn(rightResult, { runTime: 0.50 }),
    new M.FadeIn(leftDown, { runTime: 0.50 }),
    new M.FadeIn(rightDown, { runTime: 0.50 })
  );

  await until(S(12));

  await fadeAway(
    leftResult, rightResult,
    leftDown, rightDown,
    leftMultiplier, rightMultiplier
  );

  await setHeading("What happens to the sign?", AMBER);

  const signOutline = rr(
    0, AY, 1.18, 1.22,
    AMBER, AMBER, 0.07, 2, 0.18
  );

  await play(
    new M.FadeIn(signOutline, { runTime: 0.40 }),
    new M.Indicate(relation, {
      color: AMBER,
      runTime: 0.65
    })
  );

  await until(S(13));

  await setHeading("Negative multiplier or divisor", AMBER);

  const reverseY = P ? -1.20 : -1.32;

  const reverseSymbol = formula([
    ["≤", AMBER],
    ["→", C.muted],
    ["≥", C.green]
  ], reverseY, P ? 49 : 55);

  const reverseLabel = text(
    "Reverse the inequality sign",
    0, reverseY - 0.80,
    P ? 24 : 28, C.green, true
  );

  fit(reverseLabel);

  await play(
    new M.FadeIn(reverseSymbol, { runTime: 0.55 }),
    new M.FadeIn(reverseLabel, { runTime: 0.55 })
  );

  // ==================================================
  // Sentence 14: all three components change together
  // ==================================================

  await until(S(14));

  await fadeAway(signOutline, reverseSymbol, reverseLabel);

  // Simultaneous transformation:
  // −x becomes x, ≤ becomes ≥, −2 becomes 2.
  // The original inequality is never changed one side at a time.
  await play(
    new M.Transform(
      lhs,
      text("x", -AX, AY, P ? 57 : 65, C.cyan, true),
      { runTime: 0.85 }
    ),

    new M.Transform(
      relation,
      text("≥", 0, AY, P ? 57 : 65, C.green, true),
      { runTime: 0.85 }
    ),

    new M.Transform(
      rhs,
      text("2", AX, AY, P ? 57 : 65, C.ink, true),
      { runTime: 0.85 }
    )
  );

  feedback = check(
    "Equivalent rule",
    P ? -1.30 : -1.05
  );

  await play(
    new M.FadeIn(feedback, { runTime: 0.40 })
  );

  // ---------- Bakery surplus visual ----------

  const BY = P ? 0.10 : -0.12;
  const BX = P ? [-2.02, -0.64, 1.80] : [-2.65, -0.65, 2.50];
  const TW = P ? 1.13 : 1.65;
  const TH = P ? 1.12 : 1.30;

  function bakeryTray(x, surplus = false) {
    const edge = surplus ? PURPLE_LIGHT : GOLD_LIGHT;
    const color = surplus ? PURPLE : GOLD;
    const body = surplus ? "#7456AE" : "#B9853F";
    const base = surplus ? "#463467" : "#72512B";

    const parts = [
      rr(
        x + 0.035, BY - 0.065, TW, TH,
        "#2B211C", "#201915", 0.38, 0.5, 0.13
      ),

      rr(
        x, BY, TW, TH,
        edge, body, 1, 2.2, 0.13
      ),

      rr(
        x, BY, TW - 0.17, TH - 0.16,
        color, base, 1, 1.2, 0.09
      )
    ];

    const pw = (TW - 0.24) / 3.65;
    const ph = (TH - 0.26) / 2.55;

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const px = x + (c - 1) * (TW - 0.20) / 3;
        const py = BY + (0.5 - r) * (TH - 0.20) / 2;

        parts.push(
          rr(
            px, py, pw, ph,
            "#F4C477", "#DFA34D",
            1, 1, 0.055
          )
        );

        parts.push(
          line(
            px - pw * 0.22, py + ph * 0.12,
            px + pw * 0.22, py + ph * 0.12,
            "#FFE0A1", 1.4
          )
        );
      }
    }

    parts.push(
      line(
        x - TW / 2 + 0.12, BY + TH / 2 - 0.055,
        x + TW / 2 - 0.12, BY + TH / 2 - 0.055,
        edge, 2
      )
    );

    return new M.VGroup(...parts);
  }

  // ==================================================
  // Sentence 15: at least two standard trays
  // ==================================================

  await until(S(15));

  await fadeAway(lhs, relation, rhs, heading, feedback);

  heading = null;
  feedback = null;

  heading = text(
    "At least 2 standard trays",
    0, HY, P ? 28 : 31, C.ink, true
  );

  fit(heading);

  const reqX = (BX[0] + BX[1]) / 2;
  const reqW = BX[1] - BX[0] + TW + 0.36;

  const reqArea = rr(
    reqX, BY,
    reqW, TH + 0.40,
    GOLD, GOLD, 0.065, 1.8, 0.17
  );

  const reqLabel = text(
    "Required",
    reqX, BY + TH / 2 + 0.49,
    P ? 21 : 24, GOLD_LIGHT, true
  );

  const t0 = bakeryTray(BX[0]);
  const t1 = bakeryTray(BX[1]);

  let extra = bakeryTray(BX[2], true);

  const extraArea = rr(
    BX[2], BY,
    TW + 0.32, TH + 0.40,
    PURPLE, PURPLE, 0.085, 1.7, 0.16
  );

  const extraLabel = text(
    "Surplus",
    BX[2], BY + TH / 2 + 0.49,
    P ? 21 : 24, PURPLE_LIGHT, true
  );

  const requiredGroup = new M.VGroup(
    reqArea, reqLabel, t0, t1
  );

  const surplusArea = new M.VGroup(
    extraArea, extraLabel
  );

  const BYEQ = P ? -1.85 : -1.65;

  equation = formula([
    ["x", C.cyan], ["≥", C.green], "2"
  ], BYEQ);

  await play(
    new M.FadeIn(heading, { runTime: 0.45 }),
    new M.FadeIn(requiredGroup, { runTime: 0.55 }),
    new M.FadeIn(surplusArea, { runTime: 0.55 }),
    new M.FadeIn(extra, { runTime: 0.65 }),
    new M.FadeIn(equation, { runTime: 0.50 })
  );

  // ==================================================
  // Sentences 16–18: subtract the surplus
  // ==================================================

  await until(S(16));

  await fadeAway(equation, heading);

  equation = null;

  heading = text(
    "Subtract surplus",
    0, HY, P ? 29 : 33, PURPLE_LIGHT, true
  );

  equation = formula([
    ["x", C.cyan],
    "−",
    ["e", PURPLE],
    ["=", C.green],
    "2"
  ], BYEQ);

  await play(
    new M.FadeIn(heading, { runTime: 0.40 }),
    new M.FadeIn(equation, { runTime: 0.50 })
  );

  await until(S(17));

  note = formula([
    ["e", PURPLE], "≥", "0"
  ], P ? -3.0 : -2.47, P ? 28 : 31);

  await play(
    new M.FadeIn(note, { runTime: 0.40 })
  );

  await until(S(18));

  await fadeAway(note, equation);

  note = null;
  equation = null;

  // Physically separate the extra tray from the required two.
  // It remains visible, rather than disappearing from the count.
  const movedX = BX[2] + (P ? 0.40 : 0.85);

  await play(
    new M.Transform(
      extra,
      bakeryTray(movedX, true),
      { runTime: 0.70, pathArc: -0.20 }
    ),

    new M.Transform(
      surplusArea,

      new M.VGroup(
        rr(
          movedX, BY,
          TW + 0.32, TH + 0.40,
          PURPLE, PURPLE, 0.085, 1.7, 0.16
        ),

        text(
          "Surplus",
          movedX, BY + TH / 2 + 0.49,
          P ? 21 : 24, PURPLE_LIGHT, true
        )
      ),

      { runTime: 0.70 }
    )
  );

  equation = formula([
    ["3", C.cyan],
    "−",
    ["1", PURPLE],
    ["=", C.green],
    "2"
  ], BYEQ);

  note = formula([
    ["e", PURPLE], "=", ["1", PURPLE]
  ], P ? -3.0 : -2.47, P ? 28 : 31);

  await play(
    new M.FadeIn(equation, { runTime: 0.45 }),
    new M.FadeIn(note, { runTime: 0.45 })
  );

  // ==================================================
  // Sentence 19: another example
  // ==================================================

  await until(S(19));

  await fadeAway(
    requiredGroup, surplusArea, extra,
    equation, note, heading
  );

  equation = null;
  note = null;
  heading = null;

  heading = text(
    "Another example",
    0, HY, P ? 28 : 31, C.ink, true
  );

  const panelW = P ? FW - 1.05 : 10.50;
  const panelH = P ? 4.60 : 2.80;

  const panel = rr(
    0, 0, panelW, panelH,
    C.muted, C.card, 0.97, 1.4, 0.22
  );

  let original;
  let converted;
  let conversionArrow;
  let multiplyLabel;

  if (P) {
    original = formula([
      ["−b", C.cyan], "≤", "−3"
    ], 1.33, 45);

    converted = formula([
      ["b", C.cyan], ["≥", C.green], "3"
    ], -1.27, 45);

    conversionArrow = arrow(
      0, 0.68, 0, -0.62,
      C.green, 3.2, 0.20
    );

    multiplyLabel = text(
      "× (−1)", 1.28, 0.03,
      24, AMBER, true
    );
  } else {
    original = formula([
      ["−b", C.cyan], "≤", "−3"
    ], -0.15, 48, -3.05);

    converted = formula([
      ["b", C.cyan], ["≥", C.green], "3"
    ], -0.15, 48, 3.05);

    conversionArrow = arrow(
      -0.65, -0.15,
       0.65, -0.15,
      C.green, 3.3, 0.20
    );

    multiplyLabel = text(
      "× (−1)", 0, 0.62,
      26, AMBER, true
    );
  }

  await play(
    new M.FadeIn(heading, { runTime: 0.35 }),
    new M.FadeIn(panel, { runTime: 0.35 }),
    new M.FadeIn(original, { runTime: 0.45 })
  );

  await play(
    new M.FadeIn(conversionArrow, { runTime: 0.45 }),
    new M.FadeIn(multiplyLabel, { runTime: 0.45 }),
    new M.FadeIn(converted, { runTime: 0.60 })
  );

  // ==================================================
  // Sentence 20: closing visual rule
  // ==================================================

  await until(S(20));

  await fadeAway(
    panel, heading, original, converted,
    conversionArrow, multiplyLabel
  );

  const cw = P ? FW - 1.12 : 10.0;
  const ch = P ? 4.35 : 3.75;

  const card = rr(
    0, 0, cw, ch,
    AMBER, C.card, 0.98, 2.0, 0.25
  );

  const oldSign = text(
    "≤", P ? -1.50 : -1.85, 0.94,
    P ? 62 : 72, AMBER, true
  );

  const newSign = text(
    "≥", P ? 1.50 : 1.85, 0.94,
    P ? 62 : 72, C.green, true
  );

  const oldHalo = new M.Circle({
    radius: 0.68,
    color: AMBER,
    strokeWidth: 1.5
  });

  oldHalo.setFill(AMBER, 0.065);
  oldHalo.moveTo([P ? -1.50 : -1.85, 0.94, 0]);

  const newHalo = new M.Circle({
    radius: 0.68,
    color: C.green,
    strokeWidth: 1.5
  });

  newHalo.setFill(C.green, 0.065);
  newHalo.moveTo([P ? 1.50 : 1.85, 0.94, 0]);

  const ruleArrow = arrow(
    -0.62, 0.94,
     0.62, 0.94,
    C.muted, 3.1, 0.20
  );

  const condition = text(
    "Multiply or divide by a negative?",
    0, -0.18,
    P ? 25 : 29, C.ink, true
  );

  const rule = text(
    "Reverse the sign.",
    0, -0.94,
    P ? 34 : 41, C.green, true
  );

  fit(condition, cw - 0.70);
  fit(rule, cw - 0.70);

  const finalCard = new M.VGroup(
    card,
    oldHalo, newHalo,
    oldSign, newSign,
    ruleArrow,
    condition, rule
  );

  await play(
    new M.FadeIn(finalCard, { runTime: 0.60 })
  );

  // Leave a completely empty stage for the next step.
  await until(Math.max(S(20), E(20) - 0.45));

  await play(
    new M.FadeOut(finalCard, { runTime: 0.40 })
  );
}
