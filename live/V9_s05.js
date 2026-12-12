// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Convert Variables That Cannot Be Positive

  const GOLD = "#F4BD66";
  const GOLD_DARK = "#98602C";
  const RED = "#FF647C";
  const BLUE = "#55BAFF";
  const WOOD = "#A97749";
  const INK = C.ink || "#F3F6FC";
  const MUTED = C.muted || "#93A4B8";
  const CARD = C.card || "#172337";
  const GREEN = C.green || "#55DFAC";

  const SY = P ? 3.05 : 0.65;
  const FY = P ? -3.65 : -1.90;
  const LOSS = P ? [0, -0.10, 0] : [4.45, SY, 0];
  const CX = P ? 0 : -2.15;
  const SW = P ? 6.65 : 7.65;
  const SP = SW / 5.5;
  const TS = P ? 0.87 : 1.0;

  const active = new Set();
  let formulaNow = null;

  const pos = (x, y) => [x, y, 0];
  const slot = k => pos(CX + (k - 2) * SP, SY);

  function rr(w, h, x, y, stroke, fill, opacity = 1, radius = 0.12) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color: stroke,
      strokeWidth: 2
    });

    r.setFill(fill, opacity);
    r.moveTo(pos(x, y));

    return r;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: pos(x1, y1),
      end: pos(x2, y2),
      color,
      strokeWidth
    });
  }

  function label(s, size, color, x, y, maxWidth = FW - 1.1) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }

    t.moveTo(pos(x, y));

    return t;
  }

  function tray(p, damaged = false, scale = TS) {
    const [x, y] = p;

    const parts = [
      rr(
        1.12 * scale, 0.80 * scale,
        x, y - 0.08 * scale,
        "#101827", "#101827",
        0.65, 0.15 * scale
      ),

      rr(
        1.15 * scale, 0.79 * scale,
        x, y,
        damaged ? RED : GOLD,
        damaged ? "#583D38" : GOLD_DARK,
        1, 0.15 * scale
      ),

      rr(
        0.97 * scale, 0.61 * scale,
        x, y + 0.025 * scale,
        damaged ? "#B87969" : "#FFE0A0",
        damaged ? "#916A56" : "#DFA451",
        1, 0.10 * scale
      ),

      rr(
        0.79 * scale, 0.43 * scale,
        x, y + 0.025 * scale,
        damaged ? "#A47764" : "#C88E42",
        damaged ? "#785146" : "#EDB967",
        1, 0.08 * scale
      ),

      line(
        x - 0.29 * scale, y + 0.31 * scale,
        x + 0.29 * scale, y + 0.31 * scale,
        damaged ? "#C69A85" : "#FFF0CA",
        2
      ),

      rr(
        0.15 * scale, 0.24 * scale,
        x - 0.59 * scale, y,
        GOLD_DARK, "#C08D49",
        1, 0.045 * scale
      ),

      rr(
        0.15 * scale, 0.24 * scale,
        x + 0.59 * scale, y,
        GOLD_DARK, "#C08D49",
        1, 0.045 * scale
      )
    ];

    if (damaged) {
      const crack = [
        [-0.11, 0.31],
        [-0.20, 0.08],
        [0.04, -0.02],
        [-0.05, -0.15],
        [0.17, -0.31]
      ];

      for (let i = 0; i < crack.length - 1; i++) {
        parts.push(line(
          x + crack[i][0] * scale,
          y + crack[i][1] * scale,
          x + crack[i + 1][0] * scale,
          y + crack[i + 1][1] * scale,
          RED, 3
        ));
      }
    }

    return new M.VGroup(...parts);
  }

  function shelf() {
    const parts = [
      rr(
        SW, 1.76, CX, SY,
        "#76583F", "#30271F",
        0.95, 0.19
      ),

      rr(
        SW - 0.18, 0.17,
        CX, SY + 0.75,
        WOOD, "#BC8957",
        1, 0.045
      ),

      rr(
        SW - 0.12, 0.22,
        CX, SY - 0.70,
        WOOD, "#926139",
        1, 0.055
      ),

      line(
        CX - SW / 2 + 0.16, SY - 0.61,
        CX + SW / 2 - 0.16, SY - 0.61,
        "#D9A875", 2
      ),

      label(
        "BAKERY STORAGE", 19, GOLD,
        CX, SY + 1.24, SW
      )
    ];

    for (let k = 0; k < 5; k++) {
      parts.push(rr(
        SP * 0.91, 1.04,
        slot(k)[0], SY,
        "#71543E", "#171D26",
        0.55, 0.10
      ));
    }

    return new M.VGroup(...parts);
  }

  function lossArea() {
    const [x, y] = LOSS;

    return new M.VGroup(
      rr(
        P ? 2.85 : 3.15, 1.76,
        x, y,
        "#713542", "#542A36",
        0.09, 0.23
      ),

      rr(
        P ? 2.65 : 2.95, 1.56,
        x, y,
        RED, "#542A36",
        0.30, 0.19
      ),

      label(
        "LOSS AREA", 18, RED,
        x, y + 1.07,
        P ? 2.85 : 3.15
      )
    );
  }

  function arrow(a, b, color) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;

    const tip = 0.18;
    const bx = b[0] - ux * tip;
    const by = b[1] - uy * tip;

    return new M.VGroup(
      line(
        a[0], a[1],
        b[0], b[1],
        color, 3
      ),

      line(
        b[0], b[1],
        bx - uy * 0.11,
        by + ux * 0.11,
        color, 3
      ),

      line(
        b[0], b[1],
        bx + uy * 0.11,
        by - ux * 0.11,
        color, 3
      )
    );
  }

  function checkMark(x, y, scale = 1) {
    return new M.VGroup(
      line(
        x - 0.19 * scale,
        y,
        x - 0.055 * scale,
        y - 0.14 * scale,
        GREEN, 4
      ),

      line(
        x - 0.055 * scale,
        y - 0.14 * scale,
        x + 0.23 * scale,
        y + 0.19 * scale,
        GREEN, 4
      )
    );
  }

  // Independently coloured equation tokens.
  function equation(tokens, y, size, maxWidth) {
    const texts = tokens.map(token => {
      const [s, color] = Array.isArray(token)
        ? token
        : [token, INK];

      return T(s, size, color, true);
    });

    const gap = 0.11;

    const width =
      texts.reduce((sum, t) => sum + t.getWidth(), 0) +
      gap * (texts.length - 1);

    let left = -width / 2;

    texts.forEach(t => {
      const w = t.getWidth();

      t.moveTo(pos(left + w / 2, y));
      left += w + gap;
    });

    const g = new M.VGroup(...texts);

    if (width > maxWidth) {
      g.scale(maxWidth / width);
    }

    g.moveTo(pos(0, y));

    return g;
  }

  function formula(heading, tokens, accent = BLUE, options = {}) {
    const width = P ? 6.90 : 8.80;
    const height = P ? 1.86 : 1.50;

    const cy = options.centerY === undefined
      ? FY
      : options.centerY;

    const glow = rr(
      width + 0.12,
      height + 0.12,
      0, cy,
      accent, accent,
      0.035, 0.24
    );

    const panel = rr(
      width, height,
      0, cy,
      accent, CARD,
      0.97, 0.20
    );

    const head = label(
      heading,
      P ? 19 : 17,
      accent,
      0, cy + height / 2 - 0.31,
      width - 0.60
    );

    const eq = equation(
      tokens,
      cy - 0.19,
      options.size || 35,
      width - (options.check ? 1.90 : 0.72)
    );

    const parts = [glow, panel, head, eq];

    if (options.check) {
      parts.push(checkMark(
        width / 2 - 0.48,
        cy - 0.19,
        0.90
      ));
    }

    return new M.VGroup(...parts);
  }

  async function enter(...objects) {
    if (!objects.length) return;

    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.38 })
    ));

    objects.forEach(o => active.add(o));
  }

  async function leave(...objects) {
    const visible = objects.filter(o => o && active.has(o));

    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.28 })
    ));

    visible.forEach(o => active.delete(o));

    if (visible.includes(formulaNow)) {
      formulaNow = null;
    }
  }

  async function clear() {
    await leave(...Array.from(active));
    formulaNow = null;
  }

  async function card(heading, tokens, accent = BLUE, options = {}) {
    if (formulaNow) {
      await leave(formulaNow);
    }

    formulaNow = formula(
      heading,
      tokens,
      accent,
      options
    );

    await enter(formulaNow);
  }

  async function morphCard(
    heading,
    tokens,
    accent = BLUE,
    options = {}
  ) {
    const target = formula(
      heading,
      tokens,
      accent,
      options
    );

    if (!formulaNow) {
      formulaNow = target;
      await enter(formulaNow);
      return;
    }

    await play(new M.Transform(
      formulaNow,
      target,
      { runTime: 0.65 }
    ));
  }

  async function move(object, target, duration = 0.55, arc = 0) {
    await play(new M.Transform(
      object,
      target,
      {
        runTime: duration,
        pathArc: arc
      }
    ));
  }

  async function pulse(object, color = BLUE) {
    if (!object) return;

    await play(new M.Indicate(
      object,
      {
        color,
        scaleFactor: 1.035,
        runTime: 0.75
      }
    ));
  }

  // 00 — Tray counts are never negative.
  await until(S(0));

  const introY = P ? 1.70 : 0.65;

  const introTray = tray(
    pos(0, introY),
    false,
    P ? 3.55 : 2.85
  );

  const introLabel = label(
    "Tray counts",
    30, GOLD,
    0, P ? -0.60 : -0.95
  );

  const introCondition = equation(
    ["Tray count", ["≥", GREEN], "0"],
    P ? -1.70 : -1.75,
    34,
    P ? 6.10 : 8.0
  );

  await enter(
    introTray,
    introLabel,
    introCondition
  );

  // 01 — A change can be negative.
  await until(S(1));

  await leave(introLabel, introCondition);

  const changeLabel = label(
    "Stock can decrease",
    30, RED,
    0, P ? -0.75 : -1.10
  );

  const changeArrow = arrow(
    pos(
      P ? 2.85 : 2.50,
      introY + 0.85
    ),
    pos(
      P ? 2.85 : 2.50,
      introY - 0.85
    ),
    RED
  );

  await enter(changeLabel, changeArrow);

  // 02 — The bakery storage shelf holds five trays.
  await until(S(2));

  await clear();

  const storage = shelf();

  const trays = Array.from(
    { length: 5 },
    (_, k) => tray(slot(k))
  );

  await enter(storage);

  await play(new M.LaggedStart(
    trays.map(t => new M.FadeIn(t)),
    {
      lagRatio: 0.12,
      runTime: 0.95
    }
  ));

  trays.forEach(t => active.add(t));

  let stockLabel = label(
    "5 trays in storage",
    25, GOLD,
    CX, SY - 1.15,
    SW
  );

  await enter(stockLabel);

  // 03 — One tray is damaged and removed.
  await until(S(3));

  await leave(stockLabel);

  const bay = lossArea();
  const damaged = trays[4];

  await enter(bay);

  await move(
    damaged,
    tray(slot(4), true),
    0.40
  );

  const transferArrow = P
    ? arrow(
        pos(2.45, SY - 0.99),
        pos(1.62, LOSS[1] + 0.22),
        RED
      )
    : arrow(
        pos(CX + SW / 2 + 0.10, SY),
        pos(LOSS[0] - 1.65, SY),
        RED
      );

  await enter(transferArrow);

  await move(
    damaged,
    tray(LOSS, true),
    0.80,
    -0.25
  );

  await leave(transferArrow);

  // 04 — Five minus one equals four usable trays.
  await until(S(4));

  stockLabel = label(
    "4 usable trays",
    25, GOLD,
    CX, SY - 1.15,
    SW
  );

  await enter(stockLabel);

  await card(
    "USABLE STOCK",
    [
      ["5", GOLD],
      "−",
      ["1", RED],
      "=",
      ["4", GOLD]
    ],
    GOLD,
    { size: 42 }
  );

  // 05 — Define d as the change caused by losses.
  await until(S(5));

  await card(
    "STOCK CHANGE FROM LOSSES",
    [
      ["d", RED],
      "=",
      "change in stock"
    ],
    RED,
    { size: 31 }
  );

  // 06 — Calculate the actual signed stock change.
  await until(S(6));

  await card(
    "FINAL STOCK MINUS INITIAL STOCK",
    [
      ["4", GOLD],
      "−",
      ["5", GOLD],
      "=",
      ["−1", RED]
    ],
    RED,
    { size: 40 }
  );

  await until(
    S(6) + (E(6) - S(6)) * 0.68
  );

  await card(
    "STOCK CHANGE",
    [
      ["d", RED],
      "=",
      ["−1", RED]
    ],
    RED,
    { size: 45 }
  );

  // 07 — Losses cannot increase the stock.
  await until(S(7));

  const lossDirection = P
    ? arrow(
        pos(2.45, SY - 0.99),
        pos(1.62, LOSS[1] + 0.22),
        RED
      )
    : arrow(
        pos(CX + SW / 2 + 0.10, SY),
        pos(LOSS[0] - 1.65, SY),
        RED
      );

  await enter(lossDirection);

  await card(
    "A LOSS NEVER INCREASES STOCK",
    [
      ["d", RED],
      "≤",
      "0"
    ],
    RED,
    { size: 45 }
  );

  await leave(lossDirection);

  // 08 — Name the non-positive variable.
  await until(S(8));

  await morphCard(
    "NON-POSITIVE VARIABLE",
    [
      ["d", RED],
      "≤",
      "0"
    ],
    RED,
    { size: 45 }
  );

  await pulse(formulaNow, RED);

  // 09 — Equality form requires non-negative variables.
  await until(S(9));

  await card(
    "REQUIRED BY THE EQUALITY FORM",
    [
      "Every variable",
      ["≥ 0", GREEN]
    ],
    GREEN,
    { size: 34 }
  );

  // 10 — The original variable needs a replacement.
  await until(S(10));

  await card(
    "ORIGINAL VARIABLE",
    [
      ["d", RED],
      "≤",
      "0"
    ],
    RED,
    { size: 43 }
  );

  await pulse(formulaNow, RED);

  // 11 — Count the size of the loss instead.
  await until(S(11));

  const lossHalo = rr(
    P ? 1.60 : 1.77,
    1.16,
    LOSS[0], LOSS[1],
    BLUE, BLUE,
    0.035, 0.20
  );

  await enter(lossHalo);

  await card(
    "COUNT THE LOSS ITSELF",
    [
      ["Loss amount", BLUE]
    ],
    BLUE,
    { size: 39 }
  );

  // 12 — Introduce u and label the one lost tray.
  await until(S(12));

  const uTag = label(
    "u = 1",
    31, BLUE,
    LOSS[0], LOSS[1] - 1.08,
    P ? 3.0 : 2.8
  );

  await enter(uTag);

  await card(
    "NUMBER OF TRAYS LOST",
    [
      ["u", BLUE],
      "=",
      "loss amount"
    ],
    BLUE,
    { size: 34 }
  );

  await pulse(uTag, BLUE);

  // 13 — The signed change is minus the loss amount.
  await until(S(13));

  await card(
    "CHANGE = MINUS THE LOSS",
    [
      ["−1", RED],
      "=",
      "−",
      "(",
      ["1", BLUE],
      ")"
    ],
    BLUE,
    { size: 43 }
  );

  // 14 — Express the relationship using variables.
  await until(S(14));

  await card(
    "REPLACE THE SIGNED CHANGE",
    [
      ["d", RED],
      "=",
      "−",
      ["u", BLUE]
    ],
    BLUE,
    { size: 48 }
  );

  // 15 — Verify that u = 1 gives the same change.
  await until(S(15));

  await pulse(uTag, BLUE);

  await card(
    "CHECK WITH u = 1",
    [
      ["d", RED],
      "=",
      "−",
      ["1", BLUE],
      "=",
      ["−1", RED]
    ],
    BLUE,
    {
      size: 40,
      check: true
    }
  );

  // 16 — The replacement variable is non-negative.
  await until(S(16));

  await card(
    "NON-NEGATIVE VARIABLE",
    [
      ["u", BLUE],
      ["≥", GREEN],
      "0"
    ],
    BLUE,
    { size: 47 }
  );

  // 17 — Substitute minus u everywhere d occurs.
  await until(S(17));

  await card(
    "SUBSTITUTE THROUGHOUT THE MODEL",
    [
      ["d", RED],
      ["→", MUTED],
      "−",
      ["u", BLUE]
    ],
    BLUE,
    { size: 46 }
  );

  // 18 — Present the original stock equality.
  await until(S(18));

  await card(
    "ORIGINAL STOCK RULE",
    [
      ["5", GOLD],
      "+",
      ["d", RED],
      "=",
      ["4", GOLD]
    ],
    RED,
    { size: 43 }
  );

  // 19 — Replace the signed change with minus u.
  await until(S(19));

  await morphCard(
    "CONVERTED STOCK RULE",
    [
      ["5", GOLD],
      "−",
      ["u", BLUE],
      "=",
      ["4", GOLD]
    ],
    BLUE,
    { size: 43 }
  );

  // 20 — Substitute u = 1 and check the result.
  await until(S(20));

  await pulse(uTag, BLUE);

  await card(
    "CHECK WITH u = 1",
    [
      ["5", GOLD],
      "−",
      ["1", BLUE],
      "=",
      ["4", GOLD]
    ],
    GREEN,
    {
      size: 43,
      check: true
    }
  );

  await pulse(stockLabel, GOLD);

  // 21 — Recap the general substitution rule.
  // The library example belongs to the later recap step.
  await until(S(21));

  await clear();

  const finalY = P ? 0.20 : 0.10;
  const finalW = P ? 6.80 : 9.40;
  const finalH = P ? 7.90 : 4.90;

  const finalPanel = rr(
    finalW,
    finalH,
    0, finalY,
    BLUE, CARD,
    0.96, 0.24
  );

  const finalHeading = label(
    "NON-POSITIVE VARIABLE",
    P ? 25 : 22,
    RED,
    0,
    finalY + (P ? 3.25 : 1.90),
    finalW - 0.70
  );

  const condition = equation(
    [
      ["d", RED],
      "≤",
      "0"
    ],
    finalY + (P ? 2.10 : 1.15),
    P ? 47 : 43,
    finalW - 1.0
  );

  const separator = arrow(
    pos(
      0,
      finalY + (P ? 1.35 : 0.64)
    ),
    pos(
      0,
      finalY + (P ? 0.60 : 0.05)
    ),
    BLUE
  );

  const replacement = equation(
    [
      ["d", RED],
      "=",
      "−",
      ["u", BLUE]
    ],
    finalY - (P ? 0.25 : 0.48),
    P ? 55 : 51,
    finalW - 1.0
  );

  const domain = equation(
    [
      ["u", BLUE],
      ["≥", GREEN],
      "0"
    ],
    finalY - (P ? 1.55 : 1.22),
    P ? 42 : 34,
    finalW - 1.0
  );

  const ruleCaption = label(
    "Count the size of the loss",
    P ? 23 : 20,
    BLUE,
    0,
    finalY - (P ? 2.80 : 1.92),
    finalW - 0.90
  );

  await enter(
    finalPanel,
    finalHeading,
    condition
  );

  await enter(
    separator,
    replacement,
    domain
  );

  // 22 — Repeat the rule in plain language.
  await until(S(22));

  await enter(ruleCaption);

  await pulse(domain, BLUE);

  await pulse(replacement, BLUE);

  // 23 — Lead into variables that can change in either direction.
  await until(S(23));

  await clear();

  const nextY = P ? 0.25 : 0.10;
  const nextW = P ? 6.80 : 9.40;
  const nextH = P ? 7.50 : 4.80;

  const nextPanel = rr(
    nextW,
    nextH,
    0, nextY,
    "#526780", CARD,
    0.96, 0.24
  );

  const nextHeading = label(
    "NEXT",
    21, MUTED,
    0,
    nextY + (P ? 3.10 : 1.86)
  );

  const upX = P ? -1.45 : -2.15;
  const downX = P ? 1.45 : 2.15;

  const arrowTop = nextY + (P ? 1.75 : 0.95);
  const arrowBottom = nextY - (P ? 0.95 : 0.80);

  const upArrow = arrow(
    pos(upX, arrowBottom),
    pos(upX, arrowTop),
    GREEN
  );

  const downArrow = arrow(
    pos(downX, arrowTop),
    pos(downX, arrowBottom),
    RED
  );

  const upLabel = label(
    "UP",
    28, GREEN,
    upX,
    nextY - (P ? 1.65 : 1.25),
    P ? 2.3 : 3.0
  );

  const downLabel = label(
    "DOWN",
    28, RED,
    downX,
    nextY - (P ? 1.65 : 1.25),
    P ? 2.3 : 3.0
  );

  const nextCaption = label(
    "A change in either direction",
    P ? 25 : 24,
    INK,
    0,
    nextY - (P ? 2.85 : 1.91),
    nextW - 0.90
  );

  await enter(
    nextPanel,
    nextHeading,
    upArrow,
    downArrow,
    upLabel,
    downLabel,
    nextCaption
  );

  // Fade out every visible object before the next module.
  await until(Math.max(S(23), E(23) - 0.50));

  await clear();

  await until(E(23));
}
