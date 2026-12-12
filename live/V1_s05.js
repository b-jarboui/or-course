// STEP 05
// Limit the Available Stock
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
  const RED = "#fb7185";
  const GLASS = "#14233e";
  const WHITE = "#ffffff";

  const FORMULA_Y = P ? -4.35 : -2.30;
  const pt = (x, y) => [x, y, 0];

  // ---------------------------------------------------------
  // Drawing helpers
  // ---------------------------------------------------------

  function text(s, x, y, size = 26, color = INK, bold = false, maxW = FW - 1.0) {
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

  async function clear(objects, duration = 0.45) {
    if (objects.length) {
      await play(...objects.map(m => fadeOut(m, duration)));
    }
  }

  // Teacher beat: a calm pulse on items that are already on screen.
  async function calm(i, targets, color = AMBER, cap = 1.1) {
    await until(S(i));
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      targets.map(o => new M.Indicate(o, { color, scaleFactor: 1.06 })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  function formula(s, color, size = 38, width = 5.8, y = FORMULA_Y) {
    const w = Math.min(width, FW - 1.05);
    const frame = rect(
      w, 0.94, 0.18, color, 0.97,
      0, y, 2, "#0f1630"
    );
    const label = text(s, 0, y, size, color, true, w - 0.65);
    return group(frame, label);
  }

  function badge(ok, x, y, scale = 1) {
    const color = ok ? GREEN : RED;
    const circle = new M.Circle({
      radius: 0.38 * scale,
      color,
      strokeWidth: 1.6
    });

    circle.setFill(color, 0.11);
    circle.moveTo(pt(x, y));

    let mark;

    if (ok) {
      mark = group(
        line(
          x - 0.23 * scale, y - 0.01 * scale,
          x - 0.06 * scale, y - 0.17 * scale,
          color, 5
        ),
        line(
          x - 0.06 * scale, y - 0.17 * scale,
          x + 0.24 * scale, y + 0.18 * scale,
          color, 5
        )
      );
    } else {
      mark = group(
        line(
          x - 0.16 * scale, y + 0.16 * scale,
          x + 0.16 * scale, y - 0.16 * scale,
          color, 4.5
        ),
        line(
          x - 0.16 * scale, y - 0.16 * scale,
          x + 0.16 * scale, y + 0.16 * scale,
          color, 4.5
        )
      );
    }

    return group(circle, mark);
  }

  // ---------------------------------------------------------
  // Individual ingredient portions and bakery trays
  // ---------------------------------------------------------

  function portion(color, x, y, scale = 1) {
    const body = rect(
      0.94 * scale, 1.16 * scale, 0.14 * scale,
      color, 0.58, x, y, 1.7
    );

    const inset = rect(
      0.79 * scale, 1.01 * scale, 0.11 * scale,
      color, 0.10, x, y, 0.7
    );

    const gloss = line(
      x - 0.29 * scale, y + 0.39 * scale,
      x + 0.29 * scale, y + 0.39 * scale,
      "#cbd5e1", 1.5
    );

    const grains = [
      [-0.23, 0.12],
      [0.12, 0.27],
      [0.24, -0.14],
      [-0.12, -0.29],
      [-0.27, -0.08],
      [0.05, -0.05]
    ].map(([dx, dy]) =>
      dot(
        x + dx * scale,
        y + dy * scale,
        0.033 * scale,
        "#dbeafe",
        0.42
      )
    );

    return group(body, inset, gloss, group(...grains));
  }

  function tray(color, x, y, scale = 1, empty = false) {
    const shadow = rect(
      1.10 * scale, 0.66 * scale, 0.12 * scale,
      "#080e1b", 0.30,
      x, y - 0.055 * scale, 0
    );

    const rim = rect(
      1.10 * scale, 0.66 * scale, 0.12 * scale,
      color, 1, x, y, 2.3, GLASS
    );

    const inside = rect(
      0.89 * scale, 0.45 * scale, 0.08 * scale,
      color, empty ? 0.015 : 0.65,
      x, y, 1
    );

    const details = [-0.22, 0, 0.22].map(dx =>
      line(
        x + dx * scale, y - 0.14 * scale,
        x + dx * scale, y + 0.14 * scale,
        empty ? GRID : color,
        1.2
      )
    );

    return group(shadow, rim, inside, group(...details));
  }

  // ---------------------------------------------------------
  // Transparent ingredient container
  // ---------------------------------------------------------

  function stockContainer(n, color, name) {
    const cx = P ? 0 : -2.80;
    const cy = P ? 2.15 : 0.12;
    const w = P ? 5.70 : 5.30;
    const h = 2.08;
    const spacing = P ? 1.22 : 1.16;

    const shell = rect(
      w, h, 0.24,
      color, 0.72, cx, cy, 2.3, GLASS
    );

    const lip = rect(
      w + 0.22, 0.18, 0.07,
      color, 1, cx, cy + h / 2, 1.6, GLASS
    );

    const reflection = line(
      cx - w / 2 + 0.22, cy - 0.76,
      cx - w / 2 + 0.22, cy + 0.72,
      "#64748b", 2
    );

    const positions = Array.from({ length: n }, (_, k) => [
      cx + (k - (n - 1) / 2) * spacing,
      cy - 0.07
    ]);

    const slots = positions.map(([x, y]) =>
      rect(1.00, 1.24, 0.14, color, 0.035, x, y, 0.9)
    );

    const title = text(
      name, cx, cy + 1.60,
      30, color, true, w + 0.1
    );

    const capacity = text(
      `Stock capacity: ${n} trays`,
      cx, cy - 1.38,
      24, color, false, w
    );

    const remaining = text(
      "Stock remaining",
      cx, cy - 1.38,
      24, color, false, w
    );

    const pieces = positions.map(([x, y]) =>
      portion(color, x, y)
    );

    // Capacity label remains independent so it can be replaced
    // without detaching children from an on-screen VGroup.
    const structure = group(shell, ...slots, lip, reflection, title);

    return {
      structure,
      capacity,
      remaining,
      pieces,
      cx,
      cy
    };
  }

  const MADE_CX = P ? 0 : 3.10;
  const MADE_Y = P ? -1.15 : 0.12;
  const MADE_TITLE_Y = P ? -0.10 : 1.45;

  function madeTrayTargets(color) {
    return [
      tray(color, MADE_CX - 1.02, MADE_Y, 1.45),
      tray(color, MADE_CX + 1.02, MADE_Y, 1.45)
    ];
  }

  // ---------------------------------------------------------
  // Fruit containers for the juice-shop example
  // ---------------------------------------------------------

  function fruit(color, x, y) {
    const body = new M.Circle({
      radius: 0.31,
      color,
      strokeWidth: 1.5
    });

    body.setFill(color, 0.65);
    body.moveTo(pt(x, y));

    const highlight = new M.Arc({
      radius: 0.20,
      startAngle: Math.PI * 0.65,
      angle: Math.PI * 0.40,
      color: "#cbd5e1",
      strokeWidth: 1.5
    });
    highlight.moveTo(pt(x - 0.10, y + 0.12));

    const stem = line(
      x, y + 0.26,
      x + 0.04, y + 0.43,
      GREEN, 2.5
    );

    const leaf = rect(
      0.21, 0.09, 0.04,
      GREEN, 0.85, x + 0.13, y + 0.39, 0
    );
    leaf.rotate(Math.PI / 5);

    return group(body, highlight, stem, leaf);
  }

  function fruitContainer(n, color, name, cx, cy) {
    const w = P ? 5.9 : 5.64;

    const vessel = rect(
      w, 1.90, 0.23,
      color, 0.76, cx, cy, 2.2, GLASS
    );

    const rim = rect(
      w + 0.19, 0.17, 0.065,
      color, 1, cx, cy + 0.95, 1.5, GLASS
    );

    const reflection = line(
      cx - w / 2 + 0.23, cy - 0.67,
      cx - w / 2 + 0.23, cy + 0.68,
      "#64748b", 2
    );

    const contents = Array.from({ length: n }, (_, i) =>
      fruit(
        color,
        cx + (i - (n - 1) / 2) * 0.76,
        cy - 0.06
      )
    );

    const title = text(
      name, cx, cy + 1.55,
      29, color, true, w + 0.25
    );

    const capacity = text(
      `Up to ${n} litres`, cx, cy - 1.31,
      25, color, true, w
    );

    return group(
      vessel, ...contents, rim, reflection, title, capacity
    );
  }

  // =========================================================
  // SENTENCE 0 — Enough standard ingredients for four trays
  // =========================================================

  const stockX = stockContainer(4, CYAN, "Standard ingredients");
  const blue = stockX.pieces;

  await until(S(0));

  await play(
    fadeIn(stockX.structure, 0.85),
    fadeIn(stockX.capacity, 0.85),
    stagger(blue, 1.45, 0.13)
  );

  // =========================================================
  // SENTENCE 1 — Stock is a separate resource limit
  // =========================================================

  const ownStock = pill(
    "PRODUCT-SPECIFIC STOCK", CYAN, P ? 22 : 21
  );
  if (ownStock.getWidth() > 5.4) {
    ownStock.scale(5.4 / ownStock.getWidth());
  }
  ownStock.moveTo(pt(P ? 0 : 3.10, P ? -0.75 : 0.62));

  const stockNote = text(
    "Separate from the mixer",
    P ? 0 : 3.10,
    P ? -1.50 : -0.12,
    24, MUTED, false, 5.4
  );

  await until(S(1));

  await play(
    fadeIn(ownStock),
    fadeIn(stockNote)
  );

  // "Each product also needs its own ingredients."
  await calm(2, [ownStock], CYAN);

  // =========================================================
  // SENTENCE 2 — Two portions used; two remain
  // =========================================================

  const madeTitle = text(
    "Standard trays made",
    MADE_CX, MADE_TITLE_Y,
    28, CYAN, true, P ? 6.3 : 5.4
  );

  const madeBlue = madeTrayTargets(CYAN);
  const calcX = formula("4 − 2 = 2", CYAN, 39);

  await until(S(3));

  await clear([ownStock, stockNote, stockX.capacity], 0.35);

  await play(
    fadeIn(madeTitle),
    fadeIn(stockX.remaining),
    new M.Transform(
      blue[2], madeBlue[0],
      { pathArc: 0.20, runTime: 1.35 }
    ),
    new M.Transform(
      blue[3], madeBlue[1],
      { pathArc: -0.14, runTime: 1.35 }
    )
  );

  await play(
    fadeIn(calcX, 0.65),
    new M.Indicate(blue[0], { color: CYAN, runTime: 0.8 }),
    new M.Indicate(blue[1], { color: CYAN, runTime: 0.8 })
  );

  // =========================================================
  // SENTENCE 3 — Five requested trays exceed available stock
  // =========================================================

  const requestY = P ? 0.35 : -0.05;
  const requestPitch = P ? 1.28 : 2.04;
  const requestScale = P ? 1.04 : 1.40;

  const demandTitle = text(
    "Standard trays requested",
    0, P ? 3.45 : 1.96,
    32, CYAN, true
  );

  const requested = Array.from({ length: 5 }, (_, i) =>
    tray(
      i < 4 ? CYAN : RED,
      (i - 2) * requestPitch,
      requestY,
      requestScale,
      i === 4
    )
  );

  const bracketLeft = -2 * requestPitch - 0.48 * requestScale;
  const bracketRight = requestPitch + 0.48 * requestScale;
  const bracketY = requestY + 0.57 * requestScale + 0.22;

  const availableBracket = group(
    line(bracketLeft, bracketY - 0.14, bracketLeft, bracketY, CYAN, 2),
    line(bracketLeft, bracketY, bracketRight, bracketY, CYAN, 2),
    line(bracketRight, bracketY, bracketRight, bracketY - 0.14, CYAN, 2)
  );

  const availableText = text(
    "Available stock",
    (bracketLeft + bracketRight) / 2,
    bracketY + 0.36,
    23, CYAN, false, bracketRight - bracketLeft
  );

  const unavailable = badge(
    false,
    2 * requestPitch,
    requestY - 0.98,
    P ? 0.92 : 1
  );

  const warning = text(
    "Not enough ingredients",
    0, P ? -2.40 : -1.88,
    29, RED, true
  );

  await until(S(4));

  await clear([
    stockX.structure,
    stockX.remaining,
    ...blue,
    madeTitle,
    calcX
  ]);

  await play(
    fadeIn(demandTitle),
    stagger(requested, 1.20, 0.16)
  );

  await play(
    create(availableBracket),
    fadeIn(availableText),
    fadeIn(unavailable),
    fadeIn(warning)
  );

  // =========================================================
  // SENTENCE 4 — Standard-stock constraint
  // =========================================================

  const ruleX = formula("x ≤ 4", CYAN, 44);

  await until(S(5));

  await clear([warning], 0.35);
  await play(fadeIn(ruleX, 0.85));

  // Same rule in plain words: four standard trays or fewer.
  await calm(6, [ruleX], CYAN);

  // =========================================================
  // SENTENCE 5 — Enough rich ingredients for three trays
  // =========================================================

  const stockY = stockContainer(3, PINK, "Rich ingredients");
  const pink = stockY.pieces;

  await until(S(7));

  await clear([
    demandTitle,
    ...requested,
    availableBracket,
    availableText,
    unavailable,
    ruleX
  ]);

  await play(
    fadeIn(stockY.structure, 0.8),
    fadeIn(stockY.capacity, 0.8),
    stagger(pink, 1.25, 0.14)
  );

  // =========================================================
  // SENTENCE 6 — Two rich portions used; one remains
  // =========================================================

  const richTitle = text(
    "Rich trays made",
    MADE_CX, MADE_TITLE_Y,
    28, PINK, true, P ? 6.3 : 5.4
  );

  const madePink = madeTrayTargets(PINK);
  const calcY = formula("3 − 2 = 1", PINK, 39);

  await until(S(8));

  await clear([stockY.capacity], 0.30);

  await play(
    fadeIn(richTitle),
    fadeIn(stockY.remaining),
    new M.Transform(
      pink[1], madePink[0],
      { pathArc: 0.20, runTime: 1.35 }
    ),
    new M.Transform(
      pink[2], madePink[1],
      { pathArc: -0.14, runTime: 1.35 }
    )
  );

  await play(
    fadeIn(calcY),
    new M.Indicate(pink[0], { color: PINK, runTime: 0.85 })
  );

  // =========================================================
  // SENTENCE 7 — Rich-stock constraint
  // =========================================================

  const ruleY = formula("y ≤ 3", PINK, 44);

  await until(S(9));

  await play(
    new M.Transform(calcY, ruleY, { runTime: 0.85 })
  );

  // "So now we have two stock constraints, one for each container."
  await calm(10, [calcY], PINK);

  // =========================================================
  // SENTENCE 8 — Check both stocks separately
  // =========================================================

  const rowX = P ? 1.50 : 0.63;
  const rowY = P ? -1.35 : -0.85;

  const stockHeading = text(
    "Separate stock checks",
    0, P ? 4.25 : 1.88,
    33, INK, true
  );

  const xLabel = text(
    "Standard stock",
    P ? 0 : -4.72,
    P ? rowX + 0.92 : rowX,
    27, CYAN, true, P ? 6.2 : 2.9
  );

  const yLabel = text(
    "Rich stock",
    P ? 0 : -4.72,
    P ? rowY + 0.92 : rowY,
    27, PINK, true, P ? 6.2 : 2.9
  );

  const stockDivider = line(
    P ? -3.35 : -6.15,
    P ? 0.12 : -0.12,
    P ? 3.35 : 6.15,
    P ? 0.12 : -0.12,
    GRID, 1.7
  );

  await until(S(11));

  await clear([
    stockY.structure,
    stockY.remaining,
    ...pink,
    richTitle,
    calcY
  ]);

  await play(
    fadeIn(stockHeading),
    fadeIn(xLabel),
    fadeIn(yLabel),
    create(stockDivider)
  );

  // "Let us see this mistake with one plan."
  await calm(12, [stockHeading], INK);

  // =========================================================
  // SENTENCE 9 — Four standard and three rich trays pass
  // =========================================================

  const stockTrayStart = P ? -2.58 : -2.12;
  const stockTrayPitch = P ? 1.28 : 1.48;
  const stockTrayScale = P ? 1.02 : 1.08;

  const standardTrays = Array.from({ length: 4 }, (_, k) =>
    tray(
      CYAN,
      stockTrayStart + stockTrayPitch * k,
      rowX,
      stockTrayScale
    )
  );

  const richTrays = Array.from({ length: 3 }, (_, k) =>
    tray(
      PINK,
      stockTrayStart + stockTrayPitch * k,
      rowY,
      stockTrayScale
    )
  );

  const passX = badge(true, P ? 3.02 : 4.85, rowX);
  const passY = badge(true, P ? 3.02 : 4.85, rowY);

  const allTrays = [...standardTrays, ...richTrays];

  await until(S(13));

  await play(stagger(allTrays, 1.35, 0.10));

  await play(
    fadeIn(passX, 0.65),
    fadeIn(passY, 0.65)
  );

  // =========================================================
  // SENTENCE 10 — Seven trays cannot fit into a five-tray mixer
  // =========================================================

  const mixerCX = P ? 0 : -1.85;
  const mixerCY = P ? 1.65 : 0.08;
  const mixerW = P ? 6.70 : 7.00;
  const mixerH = P ? 1.70 : 1.78;
  const mixerPitch = P ? 1.28 : 1.40;

  const overflowCX = P ? 0 : 4.10;
  const overflowCY = P ? -1.90 : 0.08;

  const mixerHeading = text(
    "Shared mixer",
    mixerCX, mixerCY + 1.58,
    34, AMBER, true, mixerW
  );

  const overflowHeading = text(
    "Over capacity",
    overflowCX, overflowCY + 1.30,
    27, RED, true, P ? 6 : 4.0
  );

  const mixer = rect(
    mixerW, mixerH, 0.24,
    AMBER, 0.045,
    mixerCX, mixerCY, 2.5
  );

  const mixerPositions = Array.from({ length: 5 }, (_, k) => [
    mixerCX + (k - 2) * mixerPitch,
    mixerCY
  ]);

  const mixerSlots = mixerPositions.map(([x, y]) =>
    rect(
      P ? 1.17 : 1.22, 1.18, 0.13,
      AMBER, 0.025, x, y, 1.35
    )
  );

  const mixerCapacity = text(
    "Capacity: 5 trays",
    mixerCX, mixerCY - 1.30,
    25, AMBER, true, mixerW
  );

  // Low-opacity shells ensure the trays stay visible regardless
  // of the engine's insertion-order rendering.
  const mixerBody = group(mixer, ...mixerSlots, mixerCapacity);

  const overflowPositions = [
    [overflowCX - 0.74, overflowCY],
    [overflowCX + 0.74, overflowCY]
  ];

  const overflowSlots = group(
    ...overflowPositions.map(([x, y]) =>
      rect(
        1.32, 1.18, 0.15,
        RED, 0.045, x, y, 2
      )
    )
  );

  const overflowCross = badge(
    false,
    P ? 2.20 : overflowCX,
    P ? overflowCY : overflowCY - 1.30
  );

  const failure = formula(
    "4 + 3 = 7 > 5",
    RED, 39, 6.5
  );

  const destinations = [...mixerPositions, ...overflowPositions];

  const moveAnimations = allTrays.map((t, i) =>
    new M.Transform(
      t,
      tray(
        i < 4 ? CYAN : PINK,
        destinations[i][0],
        destinations[i][1],
        P ? 1.02 : 1.08
      ),
      {
        pathArc: i < 5 ? 0.10 : -0.10,
        runTime: 1.45
      }
    )
  );

  await until(S(14));

  await clear([
    stockHeading,
    xLabel,
    yLabel,
    stockDivider,
    passX,
    passY
  ], 0.40);

  await play(
    fadeIn(mixerBody, 0.85),
    fadeIn(mixerHeading, 0.85),
    fadeIn(overflowSlots, 0.85),
    fadeIn(overflowHeading, 0.85),
    new M.LaggedStart(moveAnimations, {
      lagRatio: 0.08,
      runTime: 1.75
    })
  );

  const mixerAlert = rect(
    mixerW, mixerH, 0.24,
    RED, 0,
    mixerCX, mixerCY, 2.8
  );

  await play(
    create(mixerAlert, 0.75),
    fadeIn(overflowCross, 0.75),
    fadeIn(failure, 0.75)
  );

  // =========================================================
  // TEACHER BEATS — result read back, rule repeated, recap
  // (The juice-shop example now lives in Step 07.)
  // =========================================================

  await calm(15, [overflowCross], RED);
  await calm(16, [failure], AMBER);
  await calm(17, [mixer], AMBER);

  // Keep the completed visual until the narration finishes.
  await until(Math.max(S(18), E(18) - 0.60));

  await clear([
    mixerBody,
    mixerHeading,
    mixerAlert,
    overflowSlots,
    overflowHeading,
    overflowCross,
    failure,
    ...allTrays
  ], 0.60);
}
