// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Keep Exact Equalities
  // Golden trays represent standard trays.
  // Teal trays represent rich trays.
  // Mathematical variables retain their colours: x cyan, y pink.

  const GOLD = "#E9B65C";
  const GOLD_LIGHT = "#FFDA91";
  const TEAL = "#39C4B4";
  const TEAL_LIGHT = "#A0EDE1";
  const CYAN = C.cyan || "#67E8F9";
  const PINK = C.pink || "#F472B6";
  const GREEN = C.green || "#4ADE80";
  const RED = C.red || "#F87171";
  const WOOD = "#886044";
  const WOOD_DARK = "#493325";

  const BY = P ? 0.45 : 0.12;
  const HY = P ? 4.10 : 2.35;
  const LY = P ? 2.85 : 1.57;
  const EY = P ? -1.95 : -1.48;
  const FY = P ? -3.30 : -2.40;

  const SP = P ? 1.19 : 1.94;
  const SW = SP * 0.87;
  const BOX_W = 5 * SP + 0.38;
  const BOX_H = P ? 2.45 : 1.98;

  let heading = null;
  let legend = null;
  let equation = null;
  let feedback = null;
  let board = null;
  let highlight = null;
  let trays = [];
  let finalCard = null;

  // ==================================================
  // Drawing helpers
  // ==================================================

  function rr(
    x, y, w, h, color, fill,
    opacity = 1, stroke = 1.5, radius = 0.13
  ) {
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

  function fit(g, maxWidth) {
    const w = g.getWidth();

    if (w > maxWidth) {
      g.scale(maxWidth / w);
    }

    return g;
  }

  function formula(tokens, y = EY, size = P ? 45 : 50) {
    const pieces = tokens.map(v =>
      Array.isArray(v)
        ? T(v[0], size, v[1], true)
        : T(v, size, C.ink, true)
    );

    const gap = P ? 0.15 : 0.21;
    const widths = pieces.map(t => t.getWidth());

    const total =
      widths.reduce((a, b) => a + b, 0)
      + gap * (pieces.length - 1);

    let left = -total / 2;

    pieces.forEach((t, i) => {
      t.moveTo([
        left + widths[i] / 2,
        y,
        0
      ]);

      left += widths[i] + gap;
    });

    const g = new M.VGroup(...pieces);

    fit(g, FW - (P ? 1.0 : 2.2));
    g.moveTo([0, y, 0]);

    return g;
  }

  function slotX(i) {
    return (i - 2) * SP;
  }

  function equalityFormula() {
    return [
      ["x", CYAN],
      "+",
      ["y", PINK],
      ["=", GREEN],
      "5"
    ];
  }

  // ==================================================
  // Wooden five-space order box
  // ==================================================

  function makeOrderBox() {
    const w = BOX_W;
    const h = BOX_H;

    const shadow = rr(
      0, BY - 0.10,
      w + 0.06, h + 0.05,
      WOOD_DARK, "#171411",
      0.36, 0.5, 0.23
    );

    const outer = rr(
      0, BY, w, h,
      "#BE9568", WOOD_DARK,
      1, 2.2, 0.20
    );

    const inner = rr(
      0, BY + 0.02,
      w - 0.20, h - 0.19,
      WOOD, "#684A34",
      1, 1.2, 0.15
    );

    const slots = [];

    for (let i = 0; i < 5; i++) {
      const x = slotX(i);

      const recess = rr(
        x, BY + 0.02,
        SW, h - 0.40,
        "#BD9875", "#332B25",
        0.94, 1.7, 0.12
      );

      const rim = rr(
        x, BY + 0.02,
        SW - 0.11, h - 0.51,
        "#76553E", "#332B25",
        0, 0.8, 0.10
      );

      slots.push(recess, rim);
    }

    const topRail = line(
      -w / 2 + 0.26,
      BY + h / 2 - 0.10,
       w / 2 - 0.26,
      BY + h / 2 - 0.10,
      "#D0A375", 2
    );

    const bottomRail = line(
      -w / 2 + 0.26,
      BY - h / 2 + 0.10,
       w / 2 - 0.26,
      BY - h / 2 + 0.10,
      "#A47A54", 2
    );

    return new M.VGroup(
      shadow,
      outer,
      inner,
      ...slots,
      topRail,
      bottomRail
    );
  }

  // ==================================================
  // Detailed bakery trays
  // ==================================================

  function makeTray(i, kind) {
    const x = slotX(i);
    const y = BY + 0.04;
    const rich = kind === "rich";

    const w = SW * 0.86;
    const h = BOX_H - 0.65;

    const rimColor = rich ? TEAL_LIGHT : GOLD_LIGHT;
    const bodyColor = rich ? "#227F79" : "#BA843B";
    const baseColor = rich ? "#174E50" : "#735029";

    const parts = [
      rr(
        x + 0.025, y - 0.055,
        w, h,
        "#251E18", "#251E18",
        0.36, 0.5, 0.11
      ),

      rr(
        x, y, w, h,
        rimColor, bodyColor,
        1, 2.2, 0.11
      ),

      rr(
        x, y,
        w - 0.13, h - 0.13,
        rich ? TEAL : GOLD,
        baseColor,
        1, 1.2, 0.08
      )
    ];

    // Six baked pieces per tray.
    // Portrait trays use three rows of two pieces.

    const cols = P ? 2 : 3;
    const rows = P ? 3 : 2;

    const pastryW = (w - 0.24) / (cols + 0.65);
    const pastryH = (h - 0.23) / (rows + 0.50);

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const px =
          x + (col - (cols - 1) / 2)
          * (w - 0.20) / cols;

        const py =
          y + ((rows - 1) / 2 - row)
          * (h - 0.19) / rows;

        parts.push(
          rr(
            px, py,
            pastryW, pastryH,
            rich ? "#E1A981" : "#F6C16A",
            rich ? "#A96B44" : "#DFA34D",
            1, 1.0, 0.055
          )
        );

        parts.push(
          line(
            px - pastryW * 0.22,
            py + pastryH * 0.13,
            px + pastryW * 0.22,
            py + pastryH * 0.13,
            rich ? "#F2C49B" : "#FFE0A0",
            1.4
          )
        );

        if (rich) {
          parts.push(
            new M.Dot({
              point: [
                px,
                py - pastryH * 0.13,
                0
              ],
              radius: P ? 0.035 : 0.045,
              color: "#553126"
            })
          );
        }
      }
    }

    parts.push(
      line(
        x - w / 2 + 0.11,
        y + h / 2 - 0.055,
        x + w / 2 - 0.11,
        y + h / 2 - 0.055,
        rimColor,
        2
      )
    );

    return new M.VGroup(...parts);
  }

  // ==================================================
  // Legends and equation transitions
  // ==================================================

  function makeLegend(includeY) {
    const a = formula(
      [
        ["x", CYAN],
        "= Standard trays"
      ],
      LY,
      P ? 24 : 25
    );

    if (!includeY) {
      return a;
    }

    const b = formula(
      [
        ["y", PINK],
        "= Rich trays"
      ],
      LY,
      P ? 24 : 25
    );

    const separation = P ? 0.38 : 0.70;

    const total =
      a.getWidth()
      + b.getWidth()
      + separation;

    a.moveTo([
      -total / 2 + a.getWidth() / 2,
      LY,
      0
    ]);

    b.moveTo([
      total / 2 - b.getWidth() / 2,
      LY,
      0
    ]);

    const g = new M.VGroup(a, b);

    fit(g, FW - 0.95);
    g.moveTo([0, LY, 0]);

    return g;
  }

  function makeHeading(s, color = C.ink) {
    return fit(
      text(
        s, 0, HY,
        P ? 34 : 34,
        color, true
      ),
      FW - 1.05
    );
  }

  async function setHeading(s, color = C.ink) {
    const next = makeHeading(s, color);

    const animations = [];

    if (heading) {
      animations.push(
        new M.FadeOut(heading, { runTime: 0.30 })
      );
    }

    animations.push(
      new M.FadeIn(next, { runTime: 0.42 })
    );

    await play(...animations);

    heading = next;
  }

  async function setEquation(
    tokens,
    size = P ? 45 : 50
  ) {
    const next = formula(tokens, EY, size);
    const animations = [];

    if (equation) {
      animations.push(
        new M.FadeOut(equation, { runTime: 0.28 })
      );
    }

    animations.push(
      new M.FadeIn(next, { runTime: 0.42 })
    );

    await play(...animations);

    equation = next;
  }

  async function clearEquation() {
    const old = [
      equation,
      feedback,
      highlight
    ].filter(Boolean);

    if (old.length) {
      await play(
        ...old.map(o =>
          new M.FadeOut(o, { runTime: 0.32 })
        )
      );
    }

    equation = null;
    feedback = null;
    highlight = null;
  }

  function note(message, color = GREEN) {
    const label = fit(
      text(
        message, 0, FY,
        P ? 25 : 26,
        color, true
      ),
      FW - 1.65
    );

    const background = rr(
      0, FY,
      label.getWidth() + 0.55,
      P ? 0.70 : 0.58,
      color, color,
      0.075, 1.2, 0.17
    );

    return new M.VGroup(background, label);
  }

  function statusMark(ok, message) {
    const color = ok ? GREEN : RED;

    const label = T(
      message,
      P ? 25 : 25,
      color,
      true
    );

    const gap = 0.15;
    const iconSpace = 0.48;

    const w =
      label.getWidth()
      + iconSpace
      + gap
      + 0.38;

    const ix = -w / 2 + 0.33;

    const background = rr(
      0, FY,
      w, P ? 0.70 : 0.58,
      color, color,
      0.08, 1.1, 0.17
    );

    const circle = new M.Circle({
      radius: 0.155,
      color,
      strokeWidth: 1.8
    });

    circle.setFill(color, 0.10);
    circle.moveTo([ix, FY, 0]);

    const mark = ok
      ? [
          line(
            ix - 0.085, FY,
            ix - 0.025, FY - 0.060,
            color, 3
          ),
          line(
            ix - 0.025, FY - 0.060,
            ix + 0.090, FY + 0.072,
            color, 3
          )
        ]
      : [
          line(
            ix - 0.065, FY - 0.065,
            ix + 0.065, FY + 0.065,
            color, 2.8
          ),
          line(
            ix - 0.065, FY + 0.065,
            ix + 0.065, FY - 0.065,
            color, 2.8
          )
        ];

    label.moveTo([iconSpace / 2, FY, 0]);

    const g = new M.VGroup(
      background,
      circle,
      ...mark,
      label
    );

    fit(g, FW - 1.1);
    g.moveTo([0, FY, 0]);

    return g;
  }

  function emptySlotOutline(i, color) {
    return rr(
      slotX(i),
      BY + 0.02,
      SW - 0.04,
      BOX_H - 0.43,
      color,
      color,
      0.055,
      2.6,
      0.12
    );
  }

  // ==================================================
  // Sentence 0
  // Now look at the whole order of the customer.
  // ==================================================

  await until(S(0));

  board = makeOrderBox();
  heading = makeHeading("Customer order");

  await play(
    new M.FadeIn(board, { runTime: 0.85 }),
    new M.FadeIn(heading, { runTime: 0.60 })
  );

  // ==================================================
  // Sentence 1
  // Exactly five trays. Not fewer, and not more.
  // ==================================================

  await until(S(1));

  await setHeading("Exactly 5 trays", GREEN);

  const orderOutline = rr(
    0, BY,
    BOX_W + 0.15,
    BOX_H + 0.15,
    GREEN, GREEN,
    0, 2.4, 0.23
  );

  await play(
    new M.FadeIn(orderOutline, { runTime: 0.40 })
  );

  // ==================================================
  // Sentence 2
  // x already counts standard trays.
  // ==================================================

  await until(S(2));

  legend = makeLegend(false);

  await play(
    new M.FadeOut(orderOutline, { runTime: 0.35 }),
    new M.FadeIn(legend, { runTime: 0.48 })
  );

  // ==================================================
  // Sentence 3
  // Let y be the number of rich trays.
  // Look at the teal trays in the box.
  // ==================================================

  await until(S(3));

  const fullLegend = makeLegend(true);

  trays[3] = makeTray(3, "rich");
  trays[4] = makeTray(4, "rich");

  await play(
    new M.FadeOut(legend, { runTime: 0.30 }),
    new M.FadeIn(fullLegend, { runTime: 0.45 }),

    new M.LaggedStart(
      [
        new M.FadeIn(trays[3]),
        new M.FadeIn(trays[4])
      ],
      {
        lagRatio: 0.20,
        runTime: 0.90
      }
    )
  );

  legend = fullLegend;

  await play(
    new M.Indicate(legend.submobjects[1], {
      color: PINK,
      runTime: 0.65
    })
  );

  // ==================================================
  // Sentence 4
  // Three standard trays and two rich trays.
  // ==================================================

  await until(S(4));

  for (let i = 0; i < 3; i++) {
    trays[i] = makeTray(i, "standard");
  }

  await play(
    new M.LaggedStart(
      [
        new M.FadeIn(trays[0]),
        new M.FadeIn(trays[1]),
        new M.FadeIn(trays[2])
      ],
      {
        lagRatio: 0.22,
        runTime: 1.15
      }
    )
  );

  // ==================================================
  // Sentence 5
  // Three plus two equals five.
  // ==================================================

  await until(S(5));

  await setEquation([
    ["3", CYAN],
    "+",
    ["2", PINK],
    ["=", GREEN],
    "5"
  ]);

  await play(
    new M.Indicate(equation.submobjects[4], {
      color: GREEN,
      runTime: 0.70
    })
  );

  // ==================================================
  // Sentence 6
  // So we write: x + y = 5.
  // ==================================================

  await until(S(6));

  await setEquation(equalityFormula());

  // ==================================================
  // Sentence 7
  // Look at the green equals sign.
  // ==================================================

  await until(S(7));

  const equals = equation.submobjects[3];

  highlight = rr(
    equals.getCenter()[0],
    equals.getCenter()[1],
    equals.getWidth() + 0.30,
    P ? 0.93 : 0.79,
    GREEN,
    GREEN,
    0.045,
    2.0,
    0.14
  );

  await play(
    new M.FadeIn(highlight, { runTime: 0.35 }),

    new M.Indicate(equals, {
      color: GREEN,
      runTime: 0.85
    })
  );

  // ==================================================
  // Sentence 8
  // Nothing to add. No slack and no surplus.
  // ==================================================

  await until(S(8));

  feedback = note(
    "No slack. No surplus.",
    GREEN
  );

  await play(
    new M.FadeOut(highlight, { runTime: 0.30 }),
    new M.FadeIn(feedback, { runTime: 0.45 })
  );

  highlight = null;

  // ==================================================
  // Sentence 9
  // No gap to fill and no extra to remove.
  // ==================================================

  await until(S(9));

  highlight = rr(
    0, BY,
    BOX_W + 0.15,
    BOX_H + 0.15,
    GREEN, GREEN,
    0, 2.4, 0.23
  );

  await play(
    new M.FadeIn(highlight, { runTime: 0.45 }),

    new M.Indicate(equation.submobjects[3], {
      color: GREEN,
      runTime: 0.85
    })
  );

  // Keep the full order and its equation visible.
  // The outline shows that all five spaces are filled.

  // ==================================================
  // Sentence 10
  // Let us test this rule with two more plans.
  // ==================================================

  await until(S(10));

  await clearEquation();
  await setHeading("Test another plan");

  // ==================================================
  // Sentence 11
  // First, three standard trays and one rich tray.
  // ==================================================

  await until(S(11));

  const removedRich = trays.pop();

  await play(
    new M.FadeOut(removedRich, { runTime: 0.70 })
  );

  // The order box still has exactly five spaces.
  // Four are occupied, and one is empty.

  // ==================================================
  // Sentence 12
  // Three plus one equals four. Four is not five.
  // ==================================================

  await until(S(12));

  await setEquation([
    ["3", CYAN],
    "+",
    ["1", PINK],
    "=",
    ["4", RED]
  ]);

  feedback = statusMark(false, "4 is not 5");

  await play(
    new M.FadeIn(feedback, { runTime: 0.40 }),

    new M.Indicate(equation.submobjects[4], {
      color: RED,
      runTime: 0.80
    })
  );

  // ==================================================
  // Sentence 13
  // This plan fails. One tray too few.
  // ==================================================

  await until(S(13));

  const missingFeedback = statusMark(
    false,
    "1 tray missing"
  );

  highlight = emptySlotOutline(4, RED);

  const failedHeading = makeHeading(
    "Order not met",
    RED
  );

  await play(
    new M.FadeOut(feedback, { runTime: 0.30 }),
    new M.FadeIn(missingFeedback, { runTime: 0.45 }),

    new M.FadeOut(heading, { runTime: 0.30 }),
    new M.FadeIn(failedHeading, { runTime: 0.45 }),

    new M.FadeIn(highlight, { runTime: 0.55 })
  );

  feedback = missingFeedback;
  heading = failedHeading;

  // ==================================================
  // Sentence 14
  // Now try four standard trays and one rich tray.
  // ==================================================

  await until(S(14));

  await clearEquation();
  await setHeading("Try another combination");

  const oldFourth = trays[3];

  const fourthStandard = makeTray(
    3,
    "standard"
  );

  const restoredRich = makeTray(
    4,
    "rich"
  );

  // Replace the fourth tray without transforming
  // groups with different numbers of submobjects.

  await play(
    new M.FadeOut(oldFourth, { runTime: 0.38 })
  );

  await play(
    new M.FadeIn(fourthStandard, { runTime: 0.55 }),
    new M.FadeIn(restoredRich, { runTime: 0.65 })
  );

  trays[3] = fourthStandard;
  trays[4] = restoredRich;

  // ==================================================
  // Sentence 15
  // Four plus one equals five.
  // This plan meets the exact order.
  // ==================================================

  await until(S(15));

  await setEquation([
    ["4", CYAN],
    "+",
    ["1", PINK],
    ["=", GREEN],
    "5"
  ]);

  feedback = statusMark(
    true,
    "Exact order met"
  );

  const successHeading = makeHeading(
    "Exactly 5 trays",
    GREEN
  );

  await play(
    new M.FadeOut(heading, { runTime: 0.30 }),
    new M.FadeIn(successHeading, { runTime: 0.45 }),

    new M.FadeIn(feedback, { runTime: 0.45 }),

    new M.Indicate(equation.submobjects[4], {
      color: GREEN,
      runTime: 0.80
    })
  );

  heading = successHeading;

  // ==================================================
  // Sentence 16
  // Before we go on, can y be minus one?
  // ==================================================

  await until(S(16));

  await clearEquation();

  await setHeading(
    "Can a tray count be negative?"
  );

  await setEquation([
    ["y", PINK],
    "=",
    ["−1", RED],
    "?"
  ]);

  // Leave the question visible without revealing
  // the answer before the next sentence.

  // ==================================================
  // Sentence 17
  // No. We cannot prepare negative trays.
  // x and y must be zero or greater.
  // ==================================================

  await until(S(17));

  await setEquation([
    ["y", PINK],
    "=",
    ["−1", RED]
  ]);

  feedback = statusMark(
    false,
    "Not a possible tray count"
  );

  await play(
    new M.FadeIn(feedback, { runTime: 0.45 }),

    new M.Indicate(equation.submobjects[2], {
      color: RED,
      runTime: 0.80
    })
  );

  const revealTime = Math.max(
    S(17),
    Math.min(
      S(17) + 2.65,
      E(17) - 1.10
    )
  );

  await until(revealTime);

  await clearEquation();

  await setHeading(
    "Tray counts are non-negative",
    GREEN
  );

  await setEquation(
    [
      ["x", CYAN],
      ["≥", GREEN],
      "0",
      ",",
      ["y", PINK],
      ["≥", GREEN],
      "0"
    ],
    P ? 40 : 46
  );

  feedback = note(
    "Zero or greater",
    GREEN
  );

  await play(
    new M.FadeIn(feedback, { runTime: 0.45 })
  );

  // ==================================================
  // Sentence 18
  // If a rule already uses equals, keep it as it is.
  // ==================================================

  await until(S(18));

  const oldScene = [
    board,
    heading,
    legend,
    equation,
    feedback,
    highlight,
    ...trays
  ].filter(Boolean);

  await play(
    ...oldScene.map(o =>
      new M.FadeOut(o, { runTime: 0.45 })
    )
  );

  board = null;
  heading = null;
  legend = null;
  equation = null;
  feedback = null;
  highlight = null;
  trays = [];

  // ==================================================
  // Closing rule card
  // ==================================================

  const cw = P ? FW - 1.10 : 9.5;
  const ch = P ? 6.20 : 4.65;

  const panel = rr(
    0, 0,
    cw, ch,
    GREEN,
    C.card,
    0.98,
    2.0,
    0.24
  );

  const iconY = P ? 1.95 : 1.43;
  const iconRadius = P ? 0.86 : 0.68;

  const halo = new M.Circle({
    radius: iconRadius,
    color: GREEN,
    strokeWidth: 1.5
  });

  halo.setFill(GREEN, 0.075);
  halo.moveTo([0, iconY, 0]);

  const symbol = text(
    "=",
    0, iconY,
    P ? 78 : 74,
    GREEN,
    true
  );

  const question = fit(
    text(
      "Already equal?",
      0, P ? 0.60 : 0.40,
      P ? 39 : 38,
      C.ink,
      true
    ),
    cw - 0.65
  );

  const answer = fit(
    text(
      "Keep it as it is.",
      0, P ? -0.30 : -0.35,
      P ? 37 : 37,
      GREEN,
      true
    ),
    cw - 0.65
  );

  const example = formula(
    equalityFormula(),
    P ? -1.45 : -1.28,
    P ? 47 : 48
  );

  fit(example, cw - 0.85);

  const reminder = fit(
    text(
      "No slack. No surplus.",
      0, P ? -2.40 : -1.90,
      P ? 23 : 23,
      C.ink,
      false
    ),
    cw - 0.70
  );

  finalCard = new M.VGroup(
    panel,
    halo,
    symbol,
    question,
    answer,
    example,
    reminder
  );

  await play(
    new M.FadeIn(finalCard, { runTime: 0.70 })
  );

  // ==================================================
  // Sentence 19
  // Next, a rule that hides behind minus signs.
  // ==================================================

  await until(S(19));

  await play(
    new M.Indicate(answer, {
      color: GREEN,
      runTime: 0.85
    })
  );

  // Keep the current rule visible during the transition.
  // The next step introduces the minus signs.

  await until(
    Math.max(
      S(19),
      E(19) - 0.45
    )
  );

  await play(
    new M.FadeOut(finalCard, { runTime: 0.40 })
  );
}
