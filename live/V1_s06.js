// STEP 06
// Allow Only Nonnegative Amounts
// Browser adaptation of the supplied Manim scene.
// Uses the supplied engine API; browser rendering and audio timing
// still require verification in the actual lesson player.

export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const CYAN = C.cyan || "#22d3ee";
  const PINK = C.pink || "#f472b6";
  const GREEN = C.green || "#4ade80";
  const AMBER = C.amber || "#fbbf24";
  const VIOLET = C.violet || "#a78bfa";
  const INK = C.ink || "#f1f5f9";
  const MUTED = C.muted || "#94a3b8";
  const GRID = C.grid || "#334155";
  const BG = C.bg || "#0b1120";
  const RED = "#fb7185";
  const GLASS = "#14233e";
  const WHITE = "#ffffff";

  const pt = (x, y) => [x, y, 0];

  // ---------------------------------------------------------
  // Drawing and animation helpers
  // ---------------------------------------------------------

  function text(s, x, y, size = 26, color = INK, bold = false, maxW = FW - 1) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(w, h, r, color, opacity, x = 0, y = 0, sw = 2, fill = color) {
    const m = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color,
      strokeWidth: sw
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color = MUTED, sw = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function dashed(x1, y1, x2, y2, color = MUTED, sw = 1.5) {
    return new M.DashedLine({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function dot(x, y, r, color, opacity = 1) {
    const d = new M.Dot({
      point: pt(x, y),
      radius: r,
      color
    });
    d.setFill(color, opacity);
    return d;
  }

  function group(...objects) {
    return new M.VGroup(...objects);
  }

  function glowDot(x, y, color, radius = 0.105) {
    return group(
      dot(x, y, radius * 2.9, color, 0.065),
      dot(x, y, radius * 1.85, color, 0.16),
      dot(x, y, radius, color, 1)
    );
  }

  function arrow(x1, y1, x2, y2, color, sw = 3, tip = 0.20) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const spread = Math.PI / 6;

    return group(
      line(x1, y1, x2, y2, color, sw),
      line(
        x2, y2,
        x2 - tip * Math.cos(angle - spread),
        y2 - tip * Math.sin(angle - spread),
        color, sw
      ),
      line(
        x2, y2,
        x2 - tip * Math.cos(angle + spread),
        y2 - tip * Math.sin(angle + spread),
        color, sw
      )
    );
  }

  function tag(s, color, x, y, size = 22, maxW = FW - 1.2) {
    const t = pill(s, color, size);
    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  const fadeIn = (m, runTime = 0.65) =>
    new M.FadeIn(m, { runTime });

  const fadeOut = (m, runTime = 0.45) =>
    new M.FadeOut(m, { runTime });

  const create = (m, runTime = 0.70) =>
    new M.Create(m, { runTime });

  function stagger(objects, duration = 1.2, lag = 0.12) {
    return new M.LaggedStart(
      objects.map(m => fadeIn(m)),
      { lagRatio: lag, runTime: duration }
    );
  }

  // Teacher beat: a calm pulse on items that are already on screen.
  async function calm(i, targets, color = GREEN, cap = 1.1) {
    await until(S(i));
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      targets.map(o => new M.Indicate(o, { color, scaleFactor: 1.06 })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  async function clear(objects, duration = 0.45) {
    if (objects.length) {
      await play(...objects.map(m => fadeOut(m, duration)));
    }
  }

  function formula(s, color, size = 34, y = P ? -4.35 : -2.30) {
    const w = Math.min(7.1, FW - 1.05);

    const frame = rect(
      w, 0.96, 0.18,
      color, 0.97,
      0, y, 2, "#0f1630"
    );

    const label = text(
      s, 0, y, size,
      color, true, w - 0.7
    );

    return group(frame, label);
  }

  // ---------------------------------------------------------
  // Transparent vessel with an exact half-height liquid fill
  // ---------------------------------------------------------

  function halfVessel(w, h, color, cx, cy, radius = 0.18) {
    const iw = w - 0.22;
    const ih = h - 0.22;
    const liquidW = iw - 0.035;
    const liquidH = ih / 2;
    const bottom = cy - ih / 2;

    const outer = rect(
      w, h, radius,
      color, 0.70, cx, cy, 2.5, GLASS
    );

    const cavity = rect(
      iw, ih, Math.max(0.06, radius - 0.06),
      color, 0.52, cx, cy, 1.05, BG
    );

    const liquid = rect(
      liquidW, liquidH, 0.065,
      color, 0.68,
      cx, bottom + liquidH / 2, 0
    );

    // The initial and final liquid shapes share the same bottom.
    // Transform therefore raises the level without shifting it.
    const initialLiquid = rect(
      liquidW, 0.06, 0.025,
      color, 0.68,
      cx, bottom + 0.03, 0
    );

    const surface = line(
      cx - iw / 2 + 0.07, cy,
      cx + iw / 2 - 0.07, cy,
      color, 3
    );

    const reflection = line(
      cx - w / 2 + 0.19, cy - h / 2 + 0.24,
      cx - w / 2 + 0.19, cy + h / 2 - 0.24,
      "#64748b", 2.4
    );

    const rim = rect(
      w + 0.18, 0.12, 0.05,
      color, 0.95,
      cx, cy + h / 2, 1.8, GLASS
    );

    const midpoint = dashed(
      cx - iw / 2 + 0.06, cy,
      cx + iw / 2 - 0.06, cy,
      "#a5b4c7", 1.25
    );

    return {
      back: group(outer, cavity),
      initialLiquid,
      liquid,
      surface,
      reflection,
      rim,
      midpoint
    };
  }

  // ---------------------------------------------------------
  // Baker's pitcher
  // ---------------------------------------------------------

  function pitcher(color, cx, cy) {
    const handle = rect(
      0.54, 0.64, 0.21,
      color, 0,
      cx - 0.57, cy, 3
    );

    const body = rect(
      1.18, 0.92, 0.16,
      color, 0.95,
      cx, cy, 2.2, GLASS
    );

    const content = rect(
      0.99, 0.38, 0.07,
      color, 0.67,
      cx, cy - 0.17, 0
    );

    const spout = group(
      line(
        cx + 0.44, cy + 0.38,
        cx + 0.91, cy + 0.25,
        color, 2.1
      ),
      line(
        cx + 0.91, cy + 0.25,
        cx + 0.52, cy + 0.07,
        color, 2.1
      ),
      line(
        cx + 0.52, cy + 0.07,
        cx + 0.44, cy + 0.38,
        color, 1.6
      )
    );

    const shine = line(
      cx - 0.40, cy - 0.26,
      cx - 0.40, cy + 0.28,
      "#94a3b8", 2
    );

    return group(handle, body, content, spout, shine);
  }

  // ---------------------------------------------------------
  // Half-resource icons
  // ---------------------------------------------------------

  function halfResource(cx, cy, name, description, color, kind) {
    let icon;

    if (kind === "tray" || kind === "ingredients") {
      const w = kind === "tray" ? 2.72 : 1.68;
      const h = kind === "tray" ? 1.40 : 1.74;

      const vessel = halfVessel(
        w, h, color, cx, cy, 0.18
      );

      const pieces = [
        vessel.back,
        vessel.liquid,
        vessel.surface,
        vessel.reflection,
        vessel.rim,
        vessel.midpoint
      ];

      if (kind === "ingredients") {
        const grains = [
          [-0.45, -0.26],
          [-0.12, -0.41],
          [0.31, -0.29],
          [0.47, -0.54],
          [-0.39, -0.60],
          [0.08, -0.62]
        ].map(([dx, dy]) =>
          dot(cx + dx, cy + dy, 0.032, WHITE, 0.45)
        );

        pieces.push(...grains);
      }

      icon = group(...pieces);

    } else {
      const housing = rect(
        2.32, 1.68, 0.23,
        color, 0.85, cx, cy, 2.1, GLASS
      );

      const chamber = rect(
        1.56, 1.23, 0.13,
        color, 0.86, cx, cy, 1.2, BG
      );

      const fill = rect(
        1.50, 0.615, 0.06,
        color, 0.68, cx, cy - 0.3075, 0
      );

      const surface = line(
        cx - 0.70, cy,
        cx + 0.70, cy,
        color, 2.6
      );

      const midpoint = dashed(
        cx - 0.72, cy,
        cx + 0.72, cy,
        "#a5b4c7", 1
      );

      const knob = dot(
        cx + 0.98, cy + 0.48,
        0.065, AMBER, 0.9
      );

      const feet = [-0.72, 0.72].map(dx =>
        rect(
          0.36, 0.12, 0.04,
          MUTED, 0.58,
          cx + dx, cy - 0.89, 0
        )
      );

      icon = group(
        ...feet, housing, chamber, fill,
        surface, midpoint, knob
      );
    }

    // Landscape: three resources side by side.
    // Portrait: three rows with labels beside the icons.
    const title = text(
      name,
      P ? 1.25 : cx,
      P ? cy + 0.38 : cy + 1.40,
      28, color, true,
      P ? 3.60 : 3.85
    );

    const caption = text(
      description,
      P ? 1.25 : cx,
      P ? cy - 0.38 : cy - 1.30,
      24, INK, false,
      P ? 3.60 : 3.85
    );

    return group(icon, title, caption);
  }

  // ---------------------------------------------------------
  // Nonnegativity formula cards
  //
  // Equation symbols are independent top-level objects.
  // This lets us highlight ≥ without regrouping visible objects.
  // ---------------------------------------------------------

  const RULE_Y = P ? -3.25 : -2.20;

  function ruleParts(variable, color, cx, y) {
    const objects = [
      T(variable, 40, color, true),
      T("≥", 40, color, true),
      T("0", 40, color, true)
    ];

    const gap = 0.16;
    const total =
      objects.reduce((sum, m) => sum + m.getWidth(), 0) +
      gap * (objects.length - 1);

    let left = cx - total / 2;

    objects.forEach(m => {
      const w = m.getWidth();
      m.moveTo(pt(left + w / 2, y));
      left += w + gap;
    });

    return {
      objects,
      symbol: objects[1]
    };
  }

  function nonnegativeBox(both = false) {
    const width = Math.min(
      both ? 6.65 : 5.90,
      FW - 1.05
    );

    const frame = rect(
      width, 1.02, 0.18,
      both ? VIOLET : CYAN,
      0.97, 0, RULE_Y, 2.1, "#0f1630"
    );

    const x = ruleParts(
      "x", CYAN, both ? -1.58 : 0, RULE_Y
    );

    if (!both) {
      return {
        objects: [frame, ...x.objects],
        symbols: [x.symbol]
      };
    }

    const y = ruleParts("y", PINK, 1.58, RULE_Y);

    const divider = line(
      0, RULE_Y - 0.25,
      0, RULE_Y + 0.25,
      MUTED, 1.5
    );

    return {
      objects: [
        frame,
        ...x.objects,
        divider,
        ...y.objects
      ],
      symbols: [x.symbol, y.symbol]
    };
  }

  // =========================================================
  // SENTENCE 0 — Fill exactly half a standard tray
  // =========================================================

  const trayCX = P ? 0 : -2.50;
  const trayCY = P ? 1.15 : -0.25;
  const trayW = P ? 5.70 : 5.30;
  const trayH = 2.02;

  const vessel = halfVessel(
    trayW, trayH, CYAN, trayCX, trayCY, 0.22
  );

  const jugX = trayCX - 0.32;
  const jugY = P ? 3.75 : 1.78;

  const jug = pitcher(CYAN, jugX, jugY);
  const pouringJug = pitcher(CYAN, jugX, jugY);
  pouringJug.rotate(-Math.PI / 7);

  const streamX = jugX + 0.85;
  const streamTop = jugY - 0.13;
  const streamBottom = trayCY;

  const shortStream = rect(
    0.10, 0.06, 0.025,
    CYAN, 0.68,
    streamX, streamTop - 0.03, 0
  );

  const longStream = rect(
    0.10, streamTop - streamBottom, 0.035,
    CYAN, 0.68,
    streamX,
    (streamTop + streamBottom) / 2,
    0
  );

  const mixture = vessel.initialLiquid;

  const trayName = text(
    "Standard tray",
    trayCX,
    trayCY - 1.43,
    28, CYAN, true
  );

  await until(S(0));

  await play(
    fadeIn(vessel.back, 0.85),
    fadeIn(vessel.rim, 0.85),
    fadeIn(vessel.reflection, 0.85),
    fadeIn(trayName, 0.85),
    fadeIn(jug, 0.85)
  );

  await play(
    new M.Transform(jug, pouringJug, { runTime: 0.60 })
  );

  await play(
    fadeIn(shortStream, 0.18),
    fadeIn(mixture, 0.18)
  );

  await play(
    new M.Transform(
      shortStream,
      longStream,
      { runTime: 0.45 }
    )
  );

  await play(
    new M.Transform(
      mixture,
      vessel.liquid,
      { runTime: 1.45 }
    )
  );

  await play(
    fadeOut(shortStream, 0.45),
    fadeOut(jug, 0.45),
    fadeIn(vessel.surface, 0.45)
  );

  // "Why does this matter?" Point at the half-filled tray.
  await calm(1, [mixture], CYAN);

  // =========================================================
  // SENTENCE 1 — A fractional amount of 0.5 is allowed
  // =========================================================

  const amountCX = P ? 0 : 3.25;
  const amountY = P ? -1.15 : 0.48;

  const amount = text(
    "0.5",
    amountCX, amountY,
    P ? 80 : 85,
    CYAN, true, P ? 4.9 : 4.2
  );

  const amountUnit = text(
    "trays",
    amountCX, amountY - 0.82,
    35, CYAN
  );

  const allowed = tag(
    "ALLOWED",
    GREEN,
    amountCX, amountY - 1.66,
    22, 4.4
  );

  const trayGuide = P
    ? dashed(
        trayCX + trayW / 2 + 0.12, trayCY,
        trayCX + trayW / 2 + 0.46, trayCY,
        CYAN, 2
      )
    : dashed(
        trayCX + trayW / 2 + 0.03, trayCY,
        1.75, trayCY,
        CYAN, 2
      );

  await until(S(2));

  await play(
    create(vessel.midpoint),
    create(trayGuide),
    fadeIn(amount, 0.95),
    fadeIn(amountUnit, 0.95),
    fadeIn(allowed, 0.95)
  );

  // =========================================================
  // SENTENCE 2 — Half a tray earns 1.5 coins
  // =========================================================

  const profit = formula(
    "3 × 0.5 = 1.5 coins",
    CYAN, 35
  );

  await until(S(3));

  await play(fadeIn(profit, 0.90));

  // "So half a tray brings half the money."
  await calm(4, [profit], CYAN);

  // =========================================================
  // SENTENCE 3 — All model quantities are divisible
  // =========================================================

  const halfTray = halfResource(
    P ? -1.95 : -4.20,
    P ? 3.15 : 0.08,
    "Production",
    "Half a tray",
    CYAN,
    "tray"
  );

  const halfIngredients = halfResource(
    P ? -1.95 : 0,
    P ? 0.30 : 0.08,
    "Ingredients",
    "Half a portion",
    CYAN,
    "ingredients"
  );

  const halfMixer = halfResource(
    P ? -1.95 : 4.20,
    P ? -2.55 : 0.08,
    "Mixer capacity",
    "Half a unit",
    CYAN,
    "mixer"
  );

  const connectionA = P
    ? line(-1.95, 2.30, -1.95, 1.35, GRID, 1.7)
    : line(-2.52, 0.08, -1.13, 0.08, GRID, 1.7);

  const connectionB = P
    ? line(-1.95, -0.73, -1.95, -1.53, GRID, 1.7)
    : line(1.13, 0.08, 2.76, 0.08, GRID, 1.7);

  const divisible = tag(
    "DIVISIBLE IN THE SAME WAY",
    CYAN, 0,
    P ? -4.65 : -2.22,
    22
  );

  await until(S(5));

  await clear([
    vessel.back,
    vessel.rim,
    vessel.reflection,
    mixture,
    vessel.surface,
    vessel.midpoint,
    trayGuide,
    trayName,
    amount,
    amountUnit,
    allowed,
    profit
  ], 0.55);

  await play(
    stagger(
      [halfTray, halfIngredients, halfMixer],
      1.40, 0.23
    ),
    create(connectionA),
    create(connectionB)
  );

  await play(fadeIn(divisible, 0.65));

  // =========================================================
  // SENTENCE 4 — These are continuous variables
  // =========================================================

  const continuous = tag(
    "CONTINUOUS VARIABLES",
    GREEN, 0,
    P ? -4.65 : -2.22,
    25
  );

  await until(S(6));

  await clear([divisible], 0.35);
  await play(fadeIn(continuous, 0.75));

  // "Continuous just means: fractions are allowed."
  await calm(7, [continuous], GREEN);

  // =========================================================
  // Number-line geometry
  // =========================================================

  const LINE_Y = P ? 0.30 : 0.03;
  const ZERO_X = P ? -1.15 : -1.80;
  const UNIT_W = P ? 1.88 : 3.10;

  const n2x = v => ZERO_X + UNIT_W * v;

  const MIN_V = P ? -1.17 : -1.20;
  const MAX_V = P ? 2.28 : 2.28;

  const negativeEnd = n2x(MIN_V);
  const positiveEnd = n2x(MAX_V);

  const lineUnit = text(
    "Trays per day",
    P ? 1.85 : 4.45,
    LINE_Y - 1.02,
    21, MUTED, false, 2.85
  );

  function numberMark(v, s, color) {
    const x = n2x(v);

    return {
      tick: line(
        x, LINE_Y - 0.12,
        x, LINE_Y + 0.12,
        color, 2.4
      ),
      label: text(
        s, x, LINE_Y - 0.45,
        P ? 24 : 27, color, true,
        P ? 0.87 : 1.35
      )
    };
  }

  const negativeSpecs = [
    [-1, "−1"],
    [-0.5, "−0.5"]
  ];

  const positiveSpecs = [
    [0.5, "0.5"],
    [1, "1"],
    [2, "2"]
  ];

  const negMarks = negativeSpecs.map(([v, s]) =>
    numberMark(v, s, MUTED)
  );

  const posMarks = positiveSpecs.map(([v, s]) =>
    numberMark(v, s, MUTED)
  );

  const zeroMark = numberMark(0, "0", MUTED);

  const negativeW = ZERO_X - negativeEnd;

  const negativeBackground = rect(
    negativeW, 0.96, 0.14,
    RED, 0.065,
    (negativeEnd + ZERO_X) / 2,
    LINE_Y, 0
  );

  const negativeAxis = arrow(
    ZERO_X, LINE_Y,
    negativeEnd, LINE_Y,
    MUTED, 3, 0.18
  );

  const positiveAxis = arrow(
    ZERO_X, LINE_Y,
    positiveEnd, LINE_Y,
    MUTED, 3, 0.18
  );

  const negHeadingX = P ? -2.30 : -3.66;
  const posHeadingX = P ? 1.20 : 1.67;
  const domainHeadingY = P ? 1.65 : 0.99;

  const impossible = text(
    "Negative amounts",
    negHeadingX, domainHeadingY,
    P ? 24 : 28, RED, true,
    P ? 2.20 : 3.65
  );

  const crossY = P ? 2.31 : 1.60;

  const negativeCross = group(
    line(
      negHeadingX - 0.14, crossY + 0.14,
      negHeadingX + 0.14, crossY - 0.14,
      RED, 4
    ),
    line(
      negHeadingX - 0.14, crossY - 0.14,
      negHeadingX + 0.14, crossY + 0.14,
      RED, 4
    )
  );

  const allMarks = [
    ...negMarks.flatMap(m => [m.tick, m.label]),
    zeroMark.tick,
    zeroMark.label,
    ...posMarks.flatMap(m => [m.tick, m.label])
  ];

  // =========================================================
  // SENTENCE 5 — Negative production is impossible
  // =========================================================

  await until(S(8));

  await clear([
    halfTray,
    halfIngredients,
    halfMixer,
    connectionA,
    connectionB,
    continuous
  ], 0.55);

  await play(
    fadeIn(negativeBackground, 0.75),
    create(negativeAxis, 1.00),
    create(positiveAxis, 1.00),
    ...allMarks.map(m => fadeIn(m, 0.85)),
    fadeIn(lineUnit, 0.85)
  );

  const DIM = "#475569";

  const negativeChanges = negMarks.flatMap((m, i) => {
    const [v, s] = negativeSpecs[i];
    const target = numberMark(v, s, DIM);

    return [
      new M.Transform(m.tick, target.tick, { runTime: 0.75 }),
      new M.Transform(m.label, target.label, { runTime: 0.75 })
    ];
  });

  await play(
    fadeIn(impossible, 0.75),
    fadeIn(negativeCross, 0.75),
    new M.Transform(
      negativeAxis,
      arrow(
        ZERO_X, LINE_Y,
        negativeEnd, LINE_Y,
        DIM, 2.2, 0.18
      ),
      { runTime: 0.75 }
    ),
    ...negativeChanges
  );

  // =========================================================
  // SENTENCE 6 — Zero and every positive x are allowed
  // =========================================================

  const positiveW = positiveEnd - ZERO_X;
  const positiveCX = (positiveEnd + ZERO_X) / 2;

  const positiveBackground = rect(
    positiveW, 0.96, 0.14,
    CYAN, 0.085,
    positiveCX, LINE_Y, 0
  );

  const origin = glowDot(
    ZERO_X, LINE_Y, CYAN, 0.105
  );

  const allowedPositive = text(
    "Zero and positive amounts",
    posHeadingX, domainHeadingY,
    P ? 24 : 28, CYAN, true,
    P ? 3.65 : 5.35
  );

  const xBox = nonnegativeBox(false);

  function recolorPositiveMarks(color, duration = 0.9) {
    const animations = posMarks.flatMap((m, i) => {
      const [v, s] = positiveSpecs[i];
      const target = numberMark(v, s, color);

      return [
        new M.Transform(
          m.tick, target.tick, { runTime: duration }
        ),
        new M.Transform(
          m.label, target.label, { runTime: duration }
        )
      ];
    });

    const newZero = numberMark(0, "0", color);

    animations.push(
      new M.Transform(
        zeroMark.tick, newZero.tick,
        { runTime: duration }
      ),
      new M.Transform(
        zeroMark.label, newZero.label,
        { runTime: duration }
      )
    );

    return animations;
  }

  await until(S(9));

  await play(
    fadeIn(positiveBackground, 0.9),
    new M.Transform(
      positiveAxis,
      arrow(
        ZERO_X, LINE_Y,
        positiveEnd, LINE_Y,
        CYAN, 6, 0.21
      ),
      { runTime: 1.1 }
    ),
    fadeIn(origin, 0.9),
    fadeIn(allowedPositive, 0.9),
    ...recolorPositiveMarks(CYAN)
  );

  await play(
    ...xBox.objects.map(m => fadeIn(m, 0.75))
  );

  // =========================================================
  // SENTENCE 7 — The same restriction applies to y
  // =========================================================

  const bothBox = nonnegativeBox(true);

  const sharedBackground = rect(
    positiveW, 0.96, 0.14,
    GREEN, 0.085,
    positiveCX, LINE_Y, 0
  );

  const sharedAllowed = text(
    "Zero and positive amounts",
    posHeadingX, domainHeadingY,
    P ? 24 : 28, GREEN, true,
    P ? 3.65 : 5.35
  );

  const sharedOrigin = glowDot(
    ZERO_X, LINE_Y, GREEN, 0.105
  );

  await until(S(10));

  await clear(xBox.objects, 0.35);

  await play(
    ...bothBox.objects.map(m => fadeIn(m, 0.85)),
    new M.Transform(
      allowedPositive, sharedAllowed,
      { runTime: 1.05 }
    ),
    new M.Transform(
      origin, sharedOrigin,
      { runTime: 1.05 }
    ),
    new M.Transform(
      positiveAxis,
      arrow(
        ZERO_X, LINE_Y,
        positiveEnd, LINE_Y,
        GREEN, 6, 0.21
      ),
      { runTime: 1.05 }
    ),
    new M.Transform(
      positiveBackground, sharedBackground,
      { runTime: 1.05 }
    ),
    ...recolorPositiveMarks(GREEN, 1.05)
  );

  // =========================================================
  // SENTENCE 8 — The ≥ symbol includes zero
  // =========================================================

  const meaning = tag(
    "ZERO IS INCLUDED",
    GREEN, 0,
    P ? 3.45 : 1.90,
    22
  );

  await until(S(11));

  await play(
    fadeOut(negativeCross, 0.50),
    fadeIn(meaning, 0.85),
    new M.Indicate(
      bothBox.symbols[0],
      { color: CYAN, runTime: 0.95 }
    ),
    new M.Indicate(
      bothBox.symbols[1],
      { color: PINK, runTime: 0.95 }
    )
  );

  await play(
    new M.Flash(
      origin.submobjects[2],
      { color: GREEN, runTime: 0.65 }
    )
  );

  // "Look at the number line."
  await calm(12, [positiveAxis], GREEN);

  // =========================================================
  // SENTENCE 9 — Name the nonnegativity constraints
  // =========================================================

  const nonnegativity = tag(
    "NONNEGATIVITY CONSTRAINTS",
    GREEN, 0,
    P ? 3.45 : 1.90,
    24
  );

  await until(S(13));

  await clear([meaning], 0.35);

  await play(
    fadeIn(nonnegativity, 0.75)
  );

  // =========================================================
  // SELF-CHECK — is y = 0.5 allowed? Point at 0.5 on the line.
  // (The juice-shop example now lives in Step 07.)
  // =========================================================

  await calm(14, [posMarks[0].tick, posMarks[0].label], PINK);
  await calm(15, [positiveBackground], GREEN);

  // =========================================================
  // SENTENCE 11 — Continuous versus whole-number amounts
  //
  // Identical horizontal coordinates on both rows make the
  // difference between a continuous ray and discrete points clear.
  // =========================================================

  const COMPARE_X0 = P ? -3.00 : -3.10;
  const COMPARE_UNIT = P ? 2.45 : 3.80;
  const compareX = v => COMPARE_X0 + COMPARE_UNIT * v;

  const CONT_Y = P ? 2.20 : 0.86;
  const WHOLE_Y = P ? -2.20 : -1.28;
  const DIVIDER_Y = P ? 0 : 0.06;

  const continuousHeading = text(
    "Continuous amounts",
    0,
    P ? CONT_Y + 1.40 : 1.94,
    30, CYAN, true
  );

  const wholeHeading = text(
    "Whole-number amounts only",
    0,
    P ? WHOLE_Y + 1.30 : -0.43,
    30, VIOLET, true
  );

  const continuousRay = arrow(
    compareX(0), CONT_Y,
    compareX(P ? 2.46 : 2.27), CONT_Y,
    CYAN, 6, 0.22
  );

  const continuousValues = [
    [0, "0"],
    [0.5, "0.5"],
    [1, "1"],
    [2, "2"]
  ];

  const continuousTicks = continuousValues.map(([v]) =>
    line(
      compareX(v), CONT_Y - 0.10,
      compareX(v), CONT_Y + 0.10,
      CYAN, 2.4
    )
  );

  const continuousNumbers = continuousValues.map(([v, s]) =>
    text(
      s, compareX(v), CONT_Y - 0.43,
      26, CYAN, true, P ? 1.1 : 1.5
    )
  );

  const continuousZero = glowDot(
    compareX(0), CONT_Y,
    CYAN, 0.092
  );

  const fractionDot = glowDot(
    compareX(0.5), CONT_Y,
    CYAN, 0.11
  );

  const divider = line(
    P ? -3.35 : -6.15,
    DIVIDER_Y,
    P ? 3.35 : 6.15,
    DIVIDER_Y,
    GRID, 1.6
  );

  const wholeValues = [0, 1, 2];

  const wholeDots = wholeValues.map(v =>
    glowDot(
      compareX(v), WHOLE_Y,
      VIOLET, 0.125
    )
  );

  const wholeNumbers = wholeValues.map(v =>
    text(
      String(v),
      compareX(v),
      WHOLE_Y - 0.45,
      27, VIOLET, true, 1.1
    )
  );

  const continuationX = compareX(2) + (P ? 0.45 : 0.50);

  const continuation = group(
    ...Array.from({ length: 3 }, (_, k) =>
      dot(
        continuationX + k * (P ? 0.19 : 0.23),
        WHOLE_Y,
        0.035,
        VIOLET,
        0.62
      )
    )
  );

  await until(S(16));

  await clear([
    negativeBackground,
    positiveBackground,
    negativeAxis,
    positiveAxis,
    ...allMarks,
    origin,
    lineUnit,
    impossible,
    allowedPositive,
    nonnegativity,
    ...bothBox.objects
  ], 0.55);

  await play(
    fadeIn(continuousHeading, 0.85),
    create(continuousRay, 1.05),
    ...continuousTicks.map(m => fadeIn(m, 0.85)),
    ...continuousNumbers.map(m => fadeIn(m, 0.85)),
    fadeIn(continuousZero, 0.85),
    fadeIn(fractionDot, 0.85)
  );

  await play(
    create(divider),
    fadeIn(wholeHeading, 0.85),
    stagger(wholeDots, 1.10, 0.18),
    ...wholeNumbers.map(m => fadeIn(m, 0.85)),
    fadeIn(continuation, 0.85)
  );

  // Emphasise the fractional point on the continuous ray.
  // No corresponding point exists in the whole-number row.

  await play(
    new M.Indicate(
      fractionDot,
      { color: CYAN, runTime: 0.80 }
    )
  );

  // Recap: fractions yes, negatives no.
  await calm(17, [fractionDot, continuousZero], GREEN);

  // ---------------------------------------------------------
  // Final cleanup: the next lesson step receives an empty stage.
  // ---------------------------------------------------------

  await until(Math.max(S(18), E(18) - 0.60));

  await clear([
    continuousHeading,
    continuousRay,
    ...continuousTicks,
    ...continuousNumbers,
    continuousZero,
    fractionDot,
    divider,
    wholeHeading,
    ...wholeDots,
    ...wholeNumbers,
    continuation
  ], 0.60);
}
