// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Limit the Mixer Capacity
  // Native manim-web graphics; no external images or LaTeX.

  const GOLD = C.amber;
  const RED = "#fb7185";
  const ORANGE = "#f6a04d";
  const STEEL = "#a5b4ce";
  const PANEL = "#10182d";
  const GLASS = "#192a43";
  const DARK = "#0f1630";
  const WHITE = "#f8fafc";

  const pt = (x, y) => [x, y, 0];
  const G = (...items) => new M.VGroup(...items);
  const timing = t => ({ duration: t, runTime: t });

  const MAX_W = FW - (P ? 0.9 : 1.8);

  const MIXER_X = P ? -0.78 : -0.65;
  const SLOT_Y = P ? 0.90 : 0.35;
  const SLOT_PITCH = P ? 1.02 : 1.37;
  const A = P ? 0.76 : 1;

  const CHAMBER_W = P ? 5.48 : 7.48;
  const CHAMBER_H = P ? 1.56 : 1.72;

  const FORMULA_Y = P ? -2.38 : -2.26;
  const LEGEND_Y = P ? -0.68 : -1.04;

  const OVERFLOW_X = P ? 2.89 : 4.82;

  // ------------------------------------------------------------
  // GRAPHICS HELPERS
  // ------------------------------------------------------------

  function rr(w, h, r, stroke, fill, opacity, x, y, sw = 2) {
    const m = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color: stroke,
      strokeWidth: sw
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function circle(r, stroke, fill, opacity, x, y, sw = 1.5) {
    const m = new M.Circle({
      radius: r,
      color: stroke,
      strokeWidth: sw
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function dashed(x1, y1, x2, y2, color, sw = 2) {
    return new M.DashedLine({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw,
      dashLength: 0.09
    });
  }

  function fit(m, maxW, maxH = Infinity) {
    const k = Math.min(
      1,
      maxW / Math.max(m.getWidth(), 0.001),
      maxH / Math.max(m.getHeight(), 0.001)
    );

    if (k < 1) m.scale(k);
    return m;
  }

  function text(s, size, color, x, y, maxW = MAX_W, maxH = 0.60) {
    const m = T(s, size, color, true);
    fit(m, maxW, maxH);
    m.moveTo(pt(x, y));
    return m;
  }

  function tag(s, color, x, y, size = 23) {
    const m = pill(s, color, size);
    fit(m, MAX_W, 0.58);
    m.moveTo(pt(x, y));
    return m;
  }

  const fadeIn = (m, t = 0.65, dy = 0.10) =>
    new M.FadeIn(m, {
      ...timing(t),
      shift: pt(0, -dy)
    });

  const fadeOut = (m, t = 0.50) =>
    new M.FadeOut(m, timing(t));

  const stagger = (items, t = 1.2, lag = 0.15, dy = 0.12) =>
    new M.LaggedStart(
      items.map(m => fadeIn(m, 0.55, dy)),
      {
        lagRatio: lag,
        ...timing(t)
      }
    );

  async function remove(...items) {
    if (items.length) {
      await play(...items.map(m => fadeOut(m)));
    }
  }

  // Teacher beat: a calm pulse on items that are already on screen.
  async function calm(i, targets, color = GOLD, cap = 1.1) {
    await until(S(i));
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      targets.map(o => new M.Indicate(o, { color, scaleFactor: 1.06 })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  // YOUR TURN card: the task written big + a countdown ring of dots
  // that empties over the silent pause sentence.
  // wide = label left, task centre, ring right (one low band).
  function turnCard(cx, cy, w, h, line1, line2, wide = false) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, C.amber);
    head.moveTo(wide ? [cx - w / 2 + 1.55, cy, 0] : [cx, cy + h / 2 - 0.42, 0]);
    const maxW = wide ? w - 5.0 : w - 0.5;
    const line = (s, y, color = C.ink) => {
      const m = T(s, 44, color, true);
      if (m.getWidth() > maxW) m.scale(maxW / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const y1 = cy + 0.38;
    const y2 = cy - 0.34;
    const a = line(line1, y1);
    const b = line(line2, y2);
    const r = 0.30;
    const rx = wide ? cx + w / 2 - 0.85 : cx;
    const ry = wide ? cy : cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([rx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([rx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { bg, head, a, b, track, dots, line, y2 };
  }

  async function showCard(card) {
    await play(
      fadeIn(card.bg, 0.6, 0),
      fadeIn(card.head, 0.6),
      fadeIn(card.a, 0.6),
      fadeIn(card.b, 0.6),
      fadeIn(card.track, 0.6, 0),
      ...card.dots.map(d => fadeIn(d, 0.6, 0))
    );
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = Math.max(0.5, E(i) - S(i) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
  }

  // ------------------------------------------------------------
  // COLOUR-CODED FORMULAS
  // ------------------------------------------------------------

  function rowParts(parts, size, maxW, maxH, x, y, gap = 0.12) {
    const items = parts.map(([s, color]) => T(s, size, color, true));

    const rawW =
      items.reduce((a, m) => a + m.getWidth(), 0) +
      gap * (items.length - 1);

    const rawH = Math.max(...items.map(m => m.getHeight()));

    const scale = Math.min(
      1,
      maxW / Math.max(rawW, 0.001),
      maxH / Math.max(rawH, 0.001)
    );

    items.forEach(m => {
      if (scale < 1) m.scale(scale);
    });

    gap *= scale;

    const width =
      items.reduce((a, m) => a + m.getWidth(), 0) +
      gap * (items.length - 1);

    let cursor = x - width / 2;

    items.forEach(m => {
      const w = m.getWidth();
      m.moveTo(pt(cursor + w / 2, y));
      cursor += w + gap;
    });

    return { items, width };
  }

  function tokenRow(
    parts, size, x, y,
    maxW = MAX_W,
    maxH = 0.50,
    gap = 0.13
  ) {
    const r = rowParts(parts, size, maxW, maxH, x, y, gap);
    return G(...r.items);
  }

  function formulaParts(
    parts,
    {
      x = 0,
      y = FORMULA_Y,
      caption = "",
      color = C.cyan,
      size = 46,
      large = false,
      transparent = false
    } = {}
  ) {
    const h = large ? 1.78 : 1.10;

    const eqY = caption
      ? y + (large ? 0.24 : 0.19)
      : y;

    const r = rowParts(
      parts,
      size,
      MAX_W - 0.95,
      large ? 0.88 : 0.46,
      x,
      eqY,
      large ? 0.19 : 0.12
    );

    const unit = caption
      ? text(
          caption,
          large ? 27 : 21,
          C.muted,
          x,
          y - (large ? 0.55 : 0.29),
          MAX_W - 1.10,
          large ? 0.30 : 0.24
        )
      : null;

    const w = Math.min(
      MAX_W - 0.14,
      Math.max(
        large ? 5.3 : 4.3,
        r.width + 0.86,
        unit ? unit.getWidth() + 0.80 : 0
      )
    );

    const glow = rr(
      w + 0.13, h + 0.13, 0.23,
      color, color, 0.07,
      x, y, 0
    );

    const frame = rr(
      w, h, 0.18,
      color,
      transparent ? color : DARK,
      transparent ? 0.035 : 0.98,
      x, y, 2
    );

    return {
      shell: G(glow, frame),
      frame,
      tokens: r.items,
      unit
    };
  }

  function formula(parts, options = {}) {
    const f = formulaParts(parts, options);

    return G(
      f.shell,
      ...f.tokens,
      ...(f.unit ? [f.unit] : [])
    );
  }

  // ------------------------------------------------------------
  // PRODUCT ILLUSTRATION
  // ------------------------------------------------------------

  function tray(x, y, color, foodColor, a = 1) {
    const shadow = rr(
      1.02 * a, 0.64 * a, 0.14 * a,
      color, color, 0.09,
      x, y - 0.055 * a, 0
    );

    const shell = rr(
      0.94 * a, 0.57 * a, 0.12 * a,
      color, "#17233b", 1,
      x, y, 2.3
    );

    const inset = rr(
      0.78 * a, 0.39 * a, 0.08 * a,
      foodColor, foodColor, 0.28,
      x, y, 1
    );

    const contents = [-0.235, 0, 0.235].map(dx =>
      rr(
        0.19 * a, 0.25 * a, 0.06 * a,
        foodColor, foodColor, 0.85,
        x + dx * a, y, 0.8
      )
    );

    const shine = line(
      x - 0.31 * a, y + 0.235 * a,
      x + 0.31 * a, y + 0.235 * a,
      WHITE, 1.3
    );

    return G(shadow, shell, inset, ...contents, shine);
  }

  function slotX(k) {
    return MIXER_X + (k - 2) * SLOT_PITCH;
  }

  function emptySlot(k) {
    const x = slotX(k);

    const recess = rr(
      1.13 * A, 1.13 * A, 0.16 * A,
      STEEL, DARK, 0.66,
      x, SLOT_Y, 1.7
    );

    const indicator = circle(
      0.047 * A,
      C.muted, C.muted, 0.30,
      x, SLOT_Y - 0.44 * A, 1
    );

    return G(recess, indicator);
  }

  function occupiedUnit(x, color, foodColor) {
    const halo = rr(
      1.13 * A, 1.13 * A, 0.16 * A,
      color, color, 0.11,
      x, SLOT_Y, 0
    );

    const tile = rr(
      1.10 * A, 1.10 * A, 0.16 * A,
      color, color, 0.13,
      x, SLOT_Y, 2
    );

    const product = tray(
      x,
      SLOT_Y + 0.10 * A,
      color,
      foodColor,
      A
    );

    const ledGlow = circle(
      0.085 * A,
      color, color, 0.16,
      x, SLOT_Y - 0.44 * A, 0
    );

    const led = circle(
      0.045 * A,
      color, color, 1,
      x, SLOT_Y - 0.44 * A, 1
    );

    return G(halo, tile, product, ledGlow, led);
  }

  function unitLegend(cx, y, color, foodColor, name) {
    const icon = tray(0, 0, color, foodColor, 0.65);

    const label = T(name, P ? 22 : 24, color, true);
    fit(label, P ? 2.10 : 3.1, 0.32);

    const gap = 0.15;
    const iw = icon.getWidth();
    const tw = label.getWidth();
    const width = iw + gap + tw;

    icon.moveTo(pt(cx - width / 2 + iw / 2, y));
    label.moveTo(pt(cx + width / 2 - tw / 2, y));

    return G(icon, label);
  }

  function checkIcon(x, y, color = C.green, a = 1) {
    return G(
      line(
        x - 0.16 * a, y,
        x - 0.04 * a, y - 0.12 * a,
        color, 4.5
      ),
      line(
        x - 0.04 * a, y - 0.12 * a,
        x + 0.19 * a, y + 0.15 * a,
        color, 4.5
      )
    );
  }

  function crossIcon(x, y, color = RED, a = 1) {
    return G(
      line(
        x - 0.12 * a, y - 0.12 * a,
        x + 0.12 * a, y + 0.12 * a,
        color, 4.5
      ),
      line(
        x - 0.12 * a, y + 0.12 * a,
        x + 0.12 * a, y - 0.12 * a,
        color, 4.5
      )
    );
  }

  // ------------------------------------------------------------
  // BUILD THE TRANSPARENT MIXER
  // Five equally sized capacity units.
  // ------------------------------------------------------------

  const mx = MIXER_X;
  const my = SLOT_Y;

  const lidY = my + CHAMBER_H / 2 + 0.035;
  const baseY = my - CHAMBER_H / 2 - 0.035;

  const chamberHalo = rr(
    CHAMBER_W + 0.20,
    CHAMBER_H + 0.19,
    0.31,
    C.cyan, C.cyan, 0.045,
    mx, my, 0
  );

  const chamber = rr(
    CHAMBER_W,
    CHAMBER_H,
    0.25,
    STEEL, GLASS, 0.55,
    mx, my, 2.5
  );

  const lid = rr(
    CHAMBER_W + 0.12, 0.19, 0.075,
    STEEL, "#34445e", 1,
    mx, lidY, 1.6
  );

  const handle = rr(
    P ? 0.92 : 1.08, 0.17, 0.065,
    STEEL, "#1c2940", 1,
    mx, lidY + 0.18, 1.6
  );

  const base = rr(
    CHAMBER_W + 0.10, 0.19, 0.075,
    STEEL, "#26364e", 1,
    mx, baseY, 1.4
  );

  const feet = [-1, 1].map(sign =>
    rr(
      0.43, 0.17, 0.045,
      "#43516b", "#43516b", 1,
      mx + sign * (CHAMBER_W / 2 - 0.65),
      baseY - 0.16, 0
    )
  );

  const reflection = line(
    mx - CHAMBER_W / 2 + 0.30,
    my + CHAMBER_H / 2 - 0.13,
    mx + CHAMBER_W / 2 - 0.30,
    my + CHAMBER_H / 2 - 0.13,
    STEEL, 1.4
  );

  const mixerShell = G(
    chamberHalo,
    chamber,
    lid,
    handle,
    base,
    ...feet,
    reflection
  );

  const slots = Array.from(
    { length: 5 },
    (_, k) => emptySlot(k)
  );

  const mixerLabel = tag(
    "MIXER CAPACITY",
    C.cyan,
    P ? 0 : mx,
    P ? 3.83 : 2.04,
    23
  );

  let capacityReadout;

  if (P) {
    capacityReadout = tokenRow([
      ["5", C.ink],
      ["trays per day", C.muted]
    ], 37, 0, 2.91, 5.9, 0.56, 0.22);
  } else {
    const capacityNumber = text(
      "5", 76, C.ink,
      4.77, 0.65,
      2.25, 0.93
    );

    const capacityUnit = text(
      "trays per day", 25, C.muted,
      4.77, -0.12,
      2.80, 0.32
    );

    capacityReadout = G(capacityNumber, capacityUnit);
  }

  // ------------------------------------------------------------
  // 0. THE MIXER CAN HANDLE FIVE TRAYS PER DAY
  // ------------------------------------------------------------

  await until(S(0));
  await play(
    fadeIn(mixerLabel, 0.85),
    fadeIn(mixerShell, 1.0),
    fadeIn(capacityReadout, 1.0),
    stagger(slots, 1.55, 0.13)
  );

  // ------------------------------------------------------------
  // 1. EACH TRAY CONSUMES ONE UNIT OF CAPACITY
  // ------------------------------------------------------------

  const legendLX = P ? -1.82 : -3.20;
  const legendRX = P ? 1.82 : 2.15;

  const standardKey = unitLegend(
    legendLX, LEGEND_Y,
    C.cyan, C.cyan,
    "Standard tray"
  );

  const richKey = unitLegend(
    legendRX, LEGEND_Y,
    C.pink, ORANGE,
    "Rich tray"
  );

  const sameUnit = text(
    "Each tray uses one mixer unit",
    27,
    C.ink,
    0,
    P ? -1.62 : -1.77,
    MAX_W - 0.3,
    0.40
  );

  await until(S(1));
  await play(
    fadeIn(standardKey, 0.85),
    fadeIn(richKey, 0.85),
    fadeIn(sameUnit, 0.85)
  );

  await play(
    new M.Indicate(slots[0].submobjects[0], {
      color: C.cyan,
      scaleFactor: 1.06,
      ...timing(0.70)
    })
  );

  // ------------------------------------------------------------
  // 2. OBJECTIVE VERSUS WHAT IS POSSIBLE
  // ------------------------------------------------------------

  const goalCaption = tokenRow([
    ["What we want", GOLD],
    ["≠", C.ink],
    ["What is possible", C.cyan]
  ],
    29,
    0,
    P ? -1.80 : -1.89,
    MAX_W - 0.25,
    0.45,
    0.25
  );

  await until(S(2));
  await remove(sameUnit);
  await play(fadeIn(goalCaption, 0.80));

  // "So now let us test some plans in the mixer."
  await calm(3, [...slots], GOLD);

  // ------------------------------------------------------------
  // 3. TRY TWO STANDARD AND TWO RICH TRAYS
  // ------------------------------------------------------------

  const firstUnits = Array.from({ length: 4 }, (_, k) =>
    occupiedUnit(
      slotX(k),
      k < 2 ? C.cyan : C.pink,
      k < 2 ? C.cyan : ORANGE
    )
  );

  await until(S(4));
  await remove(goalCaption);
  await play(stagger(firstUnits, 1.65, 0.21, -0.22));

  // ------------------------------------------------------------
  // 4. FOUR UNITS OF CAPACITY ARE USED
  // ------------------------------------------------------------

  const usedFormula = formula([
    ["2", C.cyan],
    ["+", C.ink],
    ["2", C.pink],
    ["=", C.ink],
    ["4", C.green]
  ], {
    caption: "units of capacity used",
    color: C.green
  });

  await until(S(5));
  await play(fadeIn(usedFormula, 0.85));

  await play(
    new M.LaggedStart(
      firstUnits.map((unit, k) =>
        new M.Indicate(unit.submobjects[1], {
          color: k < 2 ? C.cyan : C.pink,
          scaleFactor: 1.035,
          ...timing(0.55)
        })
      ),
      {
        lagRatio: 0.18,
        ...timing(1.20)
      }
    )
  );

  // ------------------------------------------------------------
  // 5. ONE UNIT OF CAPACITY REMAINS
  // ------------------------------------------------------------

  const availableFrame = rr(
    1.13 * A, 1.13 * A, 0.16 * A,
    C.green, C.green, 0.055,
    slotX(4), SLOT_Y, 2.6
  );

  const availableWord = text(
    "Free", 21,
    C.green,
    slotX(4), SLOT_Y + 0.02,
    0.87 * A, 0.25
  );

  const availableMarker = G(
    availableFrame,
    availableWord
  );

  const remainingFormula = formula([
    ["5", C.ink],
    ["−", C.ink],
    ["4", C.muted],
    ["=", C.ink],
    ["1", C.green]
  ], {
    caption: "unit remains available",
    color: C.green
  });

  await until(S(6));
  await remove(usedFormula);

  await play(
    fadeIn(availableMarker, 0.75),
    fadeIn(remainingFormula, 0.90)
  );

  await play(
    new M.Indicate(availableFrame, {
      color: C.green,
      scaleFactor: 1.05,
      ...timing(0.65)
    })
  );

  // "So this plan fits in the mixer."
  await calm(7, [...firstUnits], C.green);

  // ------------------------------------------------------------
  // 6. RESET: FOUR STANDARD AND TWO RICH TRAYS
  // Five units fit inside; the sixth remains outside.
  // ------------------------------------------------------------

  const secondUnits = Array.from({ length: 5 }, (_, k) =>
    occupiedUnit(
      slotX(k),
      k < 4 ? C.cyan : C.pink,
      k < 4 ? C.cyan : ORANGE
    )
  );

  const overflowUnit = occupiedUnit(
    OVERFLOW_X,
    C.pink,
    ORANGE
  );

  await until(S(8));
  await remove(
    ...firstUnits,
    availableMarker,
    remainingFormula,
    capacityReadout
  );

  await play(
    stagger(secondUnits, 1.30, 0.15, -0.20)
  );

  await play(
    new M.FadeIn(overflowUnit, {
      ...timing(0.65),
      shift: pt(0.26, 0)
    })
  );

  // ------------------------------------------------------------
  // 7. SIX UNITS ARE REQUIRED, BUT ONLY FIVE FIT
  // ------------------------------------------------------------

  const boundaryX = MIXER_X + CHAMBER_W / 2 + 0.09;

  const capacityBoundary = dashed(
    boundaryX,
    baseY - 0.04,
    boundaryX,
    lidY + 0.08,
    RED,
    2.5
  );

  const overflowHalo = rr(
    1.42 * A, 1.42 * A, 0.23 * A,
    RED, RED, 0.075,
    OVERFLOW_X, SLOT_Y, 0
  );

  const overflowBorder = rr(
    1.30 * A, 1.30 * A, 0.20 * A,
    RED, RED, 0,
    OVERFLOW_X, SLOT_Y, 2.8
  );

  const overflowCaption = text(
    "Does not fit",
    P ? 19 : 23,
    RED,
    OVERFLOW_X,
    SLOT_Y - (P ? 0.79 : 0.98),
    P ? 1.65 : 2.45,
    0.31
  );

  const overflowCross = crossIcon(
    OVERFLOW_X,
    SLOT_Y + (P ? 0.84 : 0.96),
    RED,
    P ? 0.90 : 1
  );

  const overflowMarkers = G(
    overflowHalo,
    overflowBorder,
    overflowCaption,
    overflowCross
  );

  const exceedsFormula = formula([
    ["4", C.cyan],
    ["+", C.ink],
    ["2", C.pink],
    ["=", C.ink],
    ["6", RED],
    [">", RED],
    ["5", C.ink]
  ], {
    caption: "mixer capacity exceeded",
    color: RED,
    size: 49
  });

  await until(S(9));
  await play(
    new M.Create(capacityBoundary, timing(0.85)),
    fadeIn(overflowMarkers, 0.95),
    fadeIn(exceedsFormula, 0.95)
  );

  await play(
    new M.Indicate(overflowBorder, {
      color: RED,
      scaleFactor: 1.055,
      ...timing(0.75)
    })
  );

  // "Is six more than five? Yes." / "This is the important idea."
  await calm(10, [overflowUnit], RED);
  await calm(11, [exceedsFormula], GOLD);

  // ------------------------------------------------------------
  // 8. GENERALISE THE REQUIRED CAPACITY TO x + y
  // ------------------------------------------------------------

  const xKey = unitLegend(
    legendLX, LEGEND_Y,
    C.cyan, C.cyan,
    "x standard trays"
  );

  const yKey = unitLegend(
    legendRX, LEGEND_Y,
    C.pink, ORANGE,
    "y rich trays"
  );

  const capacityExpression = formulaParts([
    ["x", C.cyan],
    ["+", C.ink],
    ["y", C.pink]
  ], {
    caption: "total mixer capacity required",
    color: C.violet,
    size: 53
  });

  await until(S(12));
  await remove(
    exceedsFormula,
    standardKey,
    richKey,
    overflowMarkers,
    capacityBoundary
  );

  await play(
    fadeIn(xKey, 0.85),
    fadeIn(yKey, 0.85),
    fadeIn(capacityExpression.shell, 0.85),
    ...capacityExpression.tokens.map(m => fadeIn(m, 0.85)),
    fadeIn(capacityExpression.unit, 0.85)
  );

  // ------------------------------------------------------------
  // 9. TRANSFORM THE CAPACITY METER INTO THE CONSTRAINT
  // x + y ≤ 5
  // ------------------------------------------------------------

  const RULE_Y = P ? 1.10 : 0.48;
  const RULE_TAG_Y = P ? 3.15 : 2.03;

  const mixerRule = formulaParts([
    ["x", C.cyan],
    ["+", C.ink],
    ["y", C.pink],
    ["≤", GOLD],
    ["5", C.ink]
  ], {
    y: RULE_Y,
    caption: "trays per day",
    color: GOLD,
    size: 79,
    large: true,
    transparent: true
  });

  const ruleLabel = tag(
    "MIXER LIMIT",
    GOLD,
    0,
    RULE_TAG_Y,
    24
  );

  await until(S(13));
  await remove(
    mixerLabel,
    mixerShell,
    ...slots,
    ...secondUnits,
    overflowUnit,
    xKey,
    yKey,
    capacityExpression.shell,
    capacityExpression.unit
  );

  // Move the existing x, + and y into the enlarged rule.
  // The inequality and capacity appear only at this beat.

  const existingTerms = capacityExpression.tokens;

  await play(
    ...existingTerms.map((m, i) =>
      new M.Transform(m, mixerRule.tokens[i], {
        ...timing(1.15)
      })
    ),
    fadeIn(mixerRule.tokens[3], 1.05),
    fadeIn(mixerRule.tokens[4], 1.05),
    fadeIn(ruleLabel, 0.90)
  );

  await play(
    fadeIn(mixerRule.shell, 0.45, 0),
    fadeIn(mixerRule.unit, 0.45)
  );

  const liveRule = [
    mixerRule.shell,
    ...existingTerms,
    mixerRule.tokens[3],
    mixerRule.tokens[4],
    mixerRule.unit
  ];

  // ------------------------------------------------------------
  // 10. EXPLAIN THE LESS-THAN-OR-EQUAL-TO SYMBOL
  // Four and five are allowed; six is not.
  // ------------------------------------------------------------

  const COMP_Y = P ? -1.28 : -1.57;
  const COMP_W = P ? 2.12 : 3.18;
  const COMP_H = P ? 1.70 : 1.45;
  const COMP_PITCH = P ? 2.35 : 3.55;

  function comparisonCard(value, allowed, cx) {
    const color = allowed ? C.green : RED;

    const background = rr(
      COMP_W, COMP_H, 0.19,
      color, color, 0.055,
      cx, COMP_Y, 1.8
    );

    const number = text(
      String(value),
      56,
      C.ink,
      cx,
      COMP_Y + 0.31,
      COMP_W - 0.45,
      0.63
    );

    const label = T(
      allowed ? "Allowed" : "Not allowed",
      P ? 19 : 23,
      color,
      true
    );

    fit(
      label,
      COMP_W - 0.70,
      0.30
    );

    const icon = allowed
      ? checkIcon(0, 0, color, P ? 0.78 : 0.95)
      : crossIcon(0, 0, color, P ? 0.78 : 0.95);

    const gap = P ? 0.11 : 0.15;
    const iw = icon.getWidth();
    const tw = label.getWidth();
    const width = iw + gap + tw;
    const statusY = COMP_Y - 0.40;

    icon.moveTo(
      pt(cx - width / 2 + iw / 2, statusY)
    );

    label.moveTo(
      pt(cx + width / 2 - tw / 2, statusY)
    );

    return G(background, number, icon, label);
  }

  const fourCard = comparisonCard(
    4, true, -COMP_PITCH
  );

  const fiveCard = comparisonCard(
    5, true, 0
  );

  const sixCard = comparisonCard(
    6, false, COMP_PITCH
  );

  const comparisons = [
    fourCard,
    fiveCard,
    sixCard
  ];

  await until(S(14));
  await play(
    new M.Indicate(mixerRule.tokens[3], {
      color: GOLD,
      scaleFactor: 1.35,
      ...timing(0.95)
    })
  );

  await play(
    stagger(comparisons, 1.55, 0.27)
  );

  // ------------------------------------------------------------
  // YOUR TURN: plan x = 3, y = 2. The rule stays visible above;
  // the card takes the place of the three comparison cards.
  // ------------------------------------------------------------

  const card = P
    ? turnCard(0, COMP_Y - 0.45, 6.6, 3.5, "x = 3,  y = 2", "x + y ≤ 5 ?")
    : turnCard(0, COMP_Y + 0.05, 10.6, 1.95, "x = 3,  y = 2", "x + y ≤ 5 ?", true);

  await until(S(15));
  await remove(...comparisons);
  await showCard(card);

  await countdown(card, 16);

  // Solve together: state the rule again, then add.
  await calm(17, [mixerRule.tokens[3]], GOLD);

  {
    const answer = card.line("3 + 2 = 5 ≤ 5", card.y2, C.green);
    await until(S(18));
    await play(fadeOut(card.b, 0.35), fadeIn(answer, 0.55, 0.04));
    card.b = answer;
    await play(new M.Indicate(answer, { color: C.green, scaleFactor: 1.10, ...timing(0.7) }));
  }

  // ------------------------------------------------------------
  // 11. THIS RULE IS A CONSTRAINT
  // ------------------------------------------------------------

  const constraintTag = tag(
    "CONSTRAINT",
    GOLD,
    0,
    RULE_TAG_Y,
    28
  );

  await until(S(19));
  await remove(ruleLabel, card.bg, card.head, card.a, card.b, card.track);
  const comparisons2 = [
    comparisonCard(4, true, -COMP_PITCH),
    comparisonCard(5, true, 0),
    comparisonCard(6, false, COMP_PITCH)
  ];
  await play(fadeIn(constraintTag, 0.80), stagger(comparisons2, 0.9, 0.15));

  await play(
    new M.Indicate(mixerRule.frame, {
      color: GOLD,
      scaleFactor: 1.025,
      ...timing(0.75)
    })
  );

  // ------------------------------------------------------------
  // 12. TEACHER BEATS: plain-words rule, recap, lead to Step 05.
  // (The juice-shop example now lives in Step 07.)
  // ------------------------------------------------------------

  await calm(20, [constraintTag], GOLD);
  await calm(21, [mixerRule.tokens[3]], GOLD);
  await calm(22, [...comparisons2], C.ink);

  // ------------------------------------------------------------
  // END: LEAVE A COMPLETELY EMPTY STAGE
  // ------------------------------------------------------------

  await until(Math.max(S(22), E(22) - 0.65));

  await remove(
    ...liveRule,
    constraintTag,
    ...comparisons2
  );

  // QA: Portrait uses a narrower mixer with a reserved overflow
  // area and places capacity readouts above the equipment.
  // Production browser rendering and timing.json were unavailable;
  // verify text bounds, animation timing and final cleanup in engine.js.
}
