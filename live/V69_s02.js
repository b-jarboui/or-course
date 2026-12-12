// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan;
  const AMBER = C.amber;
  const GREEN = C.green;
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const pt = (x, y) => [x, y, 0];
  const beat = (i, f) => S(i) + (E(i) - S(i)) * f;

  const F = m => new M.FadeIn(m, { runTime: 0.55 });
  const O = m => new M.FadeOut(m, { runTime: 0.45 });

  let live = [];

  async function add(...objects) {
    live.push(...objects);
    await play(...objects.map(F));
  }

  async function remove(...objects) {
    await play(...objects.map(O));
    live = live.filter(m => !objects.includes(m));
  }

  async function clear() {
    if (!live.length) return;

    const old = live.slice();
    live = [];

    await play(...old.map(O));
  }

  async function replace(old, next) {
    await remove(old);
    await add(next);
    return next;
  }

  function txt(s, size, color, x, y, maxWidth = FW - 1, bold = true) {
    const t = T(s, size, color, bold);

    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }

    t.moveTo(pt(x, y));
    return t;
  }

  function rr(x, y, w, h, color, fill, opacity = 1, stroke = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.16, h * 0.24),
      color,
      strokeWidth: stroke
    });

    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function disc(x, y, radius, color, fill, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1.5
    });

    c.setFill(fill, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function line(a, b, color = MUTED, width = 2.5) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function head(a, b, color, size = 0.17) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);

    const left = pt(
      b[0] - size * Math.cos(ang - 0.55),
      b[1] - size * Math.sin(ang - 0.55)
    );

    const right = pt(
      b[0] - size * Math.cos(ang + 0.55),
      b[1] - size * Math.sin(ang + 0.55)
    );

    return [
      line(left, b, color, 3),
      line(right, b, color, 3)
    ];
  }

  function arrow(x1, y1, x2, y2, color = MUTED) {
    const a = pt(x1, y1);
    const b = pt(x2, y2);

    return new M.VGroup(
      line(a, b, color, 3),
      ...head(a, b, color)
    );
  }

  function curveArrow(a, b, c, d, color, n = 28) {
    const points = [];

    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;

      points.push(pt(
        u ** 3 * a[0] +
          3 * u * u * t * b[0] +
          3 * u * t * t * c[0] +
          t ** 3 * d[0],

        u ** 3 * a[1] +
          3 * u * u * t * b[1] +
          3 * u * t * t * c[1] +
          t ** 3 * d[1]
      ));
    }

    const pieces = points.slice(1).map(
      (p, i) => line(points[i], p, color, 3)
    );

    pieces.push(...head(points[n - 1], points[n], color));

    return new M.VGroup(...pieces);
  }

  // Preserve the exact delivery-van design from Step 01.
  function van(x, y, scale, worn = false) {
    const color = worn ? AMBER : BLUE;
    const dark = "#172333";
    const glass = "#D9F3FA";

    const cargo = rr(
      -0.43, 0.15,
      1.90, 1.20,
      color, color, 0.94
    );

    const cabin = rr(
      0.91, -0.03,
      0.85, 0.85,
      color, color, 0.94
    );

    const sill = rr(
      0, -0.40,
      2.68, 0.24,
      color, color, 1
    );

    const window = rr(
      0.94, 0.14,
      0.52, 0.35,
      dark, glass, 0.94, 1
    );

    const panel = rr(
      -0.43, 0.18,
      1.56, 0.87,
      INK, color, 0.08, 1
    );

    const handle = rr(
      0.77, -0.13,
      0.18, 0.045,
      dark, dark, 0.8, 0
    );

    const light = rr(
      1.30, -0.20,
      0.12, 0.13,
      INK, INK, 0.95, 0
    );

    const bumper = rr(
      1.29, -0.44,
      0.22, 0.13,
      MUTED, MUTED, 1
    );

    const wheel1 = disc(-0.83, -0.51, 0.28, dark, dark);
    const wheel2 = disc(0.83, -0.51, 0.28, dark, dark);

    const hub1 = disc(-0.83, -0.51, 0.12, MUTED, MUTED);
    const hub2 = disc(0.83, -0.51, 0.12, MUTED, MUTED);

    const details = worn
      ? [
          line(pt(-1.07, 0.45), pt(-0.87, 0.22), dark, 2.4),
          line(pt(-0.87, 0.22), pt(-0.66, 0.35), dark, 2.4),
          line(pt(-0.19, -0.12), pt(0.06, 0.01), dark, 2.4)
        ]
      : [
          line(pt(-1.06, 0.48), pt(0.18, 0.48), INK, 1.3)
        ];

    const g = new M.VGroup(
      cargo, cabin, sill, panel, window,
      handle, light, bumper,
      wheel1, wheel2, hub1, hub2,
      ...details
    );

    g.scale(scale);
    g.moveTo(pt(x, y));

    return g;
  }

  function tag(s, color, x, y, size = 22, maxWidth = FW - 1) {
    const g = pill(s, color, size);

    if (g.getWidth() > maxWidth) {
      g.scale(maxWidth / g.getWidth());
    }

    g.moveTo(pt(x, y));
    return g;
  }

  const topY = P ? 4.10 : 2.40;
  const bottomY = P ? -4.10 : -2.40;

  function formula(s, color = INK, y = 0, size = 46) {
    return txt(
      s, size, color,
      0, y,
      FW - (P ? 1.0 : 2.0)
    );
  }

  // =========================================================
  // 0: Introduce the fixed rule: always keep.
  // =========================================================

  await until(S(0));

  const side = P ? 1.83 : 3.0;
  const cy = P ? 0.80 : 0.25;
  const cardW = P ? 3.35 : 4.75;
  const cardH = P ? 3.95 : 3.45;

  function policyCard(worn, x) {
    const color = worn ? AMBER : BLUE;

    return new M.VGroup(
      rr(
        x, cy,
        cardW, cardH,
        color, CARD, 0.95, 1.7
      ),

      txt(
        worn ? "WORN" : "SOUND",
        25, color,
        x, cy + cardH / 2 - 0.46,
        cardW - 0.4
      ),

      van(
        x, cy + 0.12,
        P ? 0.90 : 1.25,
        worn
      ),

      txt(
        worn ? "+2 coins / week" : "+6 coins / week",
        22, color,
        x, cy - cardH / 2 + 0.43,
        cardW - 0.4
      )
    );
  }

  const firstSound = policyCard(false, -side);
  const firstWorn = policyCard(true, side);

  await play(
    new M.LaggedStart(
      [F(firstSound), F(firstWorn)],
      { lagRatio: 0.28, runTime: 1.3 }
    )
  );

  live.push(firstSound, firstWorn);

  // =========================================================
  // 1: A policy specifies an action in each condition.
  // =========================================================

  await until(S(1));

  const policyTitle = tag(
    "POLICY: ALWAYS KEEP",
    GREEN,
    0, topY,
    25
  );

  const keepY = cy - cardH / 2 - 0.50;

  const keepSound = tag(
    "KEEP", GREEN,
    -side, keepY,
    25, cardW - 0.3
  );

  const keepWorn = tag(
    "KEEP", GREEN,
    side, keepY,
    25, cardW - 0.3
  );

  await add(policyTitle);

  await play(
    new M.LaggedStart(
      [F(keepSound), F(keepWorn)],
      { lagRatio: 0.35, runTime: 1.2 }
    )
  );

  live.push(keepSound, keepWorn);

  // =========================================================
  // 2: Focus on the worn condition.
  // Earn two coins, then return to exactly the same state.
  // =========================================================

  await until(S(2));
  await clear();

  const wornY = P ? 0.30 : -0.15;
  const wornScale = P ? 1.65 : 1.80;

  const wornVan = van(0, wornY, wornScale, true);

  const wornName = txt(
    "WORN",
    26, AMBER,
    0, wornY - (P ? 1.62 : 1.57)
  );

  const weeklyPayment = txt(
    "+2 coins this week",
    34, AMBER,
    0, P ? -2.22 : -2.28
  );

  await add(wornVan, wornName, weeklyPayment);

  await until(beat(2, 0.52));

  const loopBase = wornY + (P ? 1.05 : 1.12);
  const loopHeight = P ? 4.25 : 2.80;

  const wornLoop = curveArrow(
    pt(-1.45, loopBase),
    pt(-2.85, loopHeight),
    pt(2.85, loopHeight),
    pt(1.45, loopBase),
    AMBER
  );

  const nextWeek = txt(
    "NEXT WEEK",
    23, AMBER,
    0, P ? 3.64 : 2.53
  );

  await play(
    new M.Create(wornLoop, { runTime: 1.4 }),
    F(nextWeek)
  );

  live.push(wornLoop, nextWeek);

  // =========================================================
  // 3: Convert the repeating condition into its value equation.
  // =========================================================

  await until(S(3));

  await remove(wornVan, wornName, weeklyPayment, wornLoop, nextWeek);

  const wTitle = tag(
    "WORN START",
    AMBER,
    0, topY,
    22
  );

  const wMeaning = txt(
    "W = total value of a worn start",
    27, MUTED,
    0, P ? 2.25 : 1.30
  );

  await add(wTitle, wMeaning);

  const equationY = P ? 0.40 : 0.10;

  let wEq = formula(
    "W = 2 + 0.9W",
    AMBER,
    equationY,
    49
  );

  await until(beat(3, 0.40));
  await add(wEq);

  const explainY = P ? -1.50 : -1.25;
  const explainX = P ? 1.75 : 2.55;

  const nowTerm = new M.VGroup(
    txt(
      "2", 34, AMBER,
      -explainX, explainY,
      2.7
    ),

    txt(
      "This week",
      20, MUTED,
      -explainX, explainY - 0.52,
      P ? 3.0 : 3.7
    )
  );

  const futureTerm = new M.VGroup(
    txt(
      "0.9W", 34, AMBER,
      explainX, explainY,
      2.7
    ),

    txt(
      "Next week, discounted",
      20, MUTED,
      explainX, explainY - 0.52,
      P ? 3.0 : 4.0
    )
  );

  await until(beat(3, 0.67));
  await add(nowTerm, futureTerm);

  // =========================================================
  // 4: Subtract 0.9W from both sides.
  //
  // Both bars are equal in total length.
  // Top:    W = 0.9W + 0.1W
  // Bottom: W = 0.9W + 2
  // Cancel the matching 90% portions.
  // =========================================================

  await until(S(4));

  await remove(wMeaning, nowTerm, futureTerm);

  const algebraTop = P ? 2.90 : 1.82;

  await play(
    new M.Transform(
      wEq,
      formula("W = 2 + 0.9W", AMBER, algebraTop, 38),
      { runTime: 0.65 }
    )
  );

  const barWidth = P ? 5.65 : 8.0;
  const barHeight = P ? 0.76 : 0.68;

  const left = -barWidth / 2;
  const split = left + 0.9 * barWidth;

  const longW = 0.9 * barWidth;
  const shortW = 0.1 * barWidth;

  const longX = left + longW / 2;
  const shortX = split + shortW / 2;

  const row1Y = P ? 1.00 : 0.55;
  const row2Y = P ? -1.00 : -0.80;

  function barPiece(x, y, width, color, opacity) {
    const r = new M.Rectangle({
      width,
      height: barHeight,
      color,
      strokeWidth: 1.6
    });

    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  const leftRowName = txt(
    "LEFT SIDE: W",
    18, MUTED,
    longX - longW / 2 + 1.10,
    row1Y + 0.64,
    2.2
  );

  const rightRowName = txt(
    "RIGHT SIDE: 2 + 0.9W",
    18, MUTED,
    left + (P ? 1.75 : 2.0),
    row2Y + 0.64,
    P ? 3.5 : 4.0
  );

  const upper90 = new M.VGroup(
    barPiece(longX, row1Y, longW, AMBER, 0.56),
    txt(
      "0.9W",
      27, INK,
      longX, row1Y,
      longW - 0.3
    )
  );

  const lower90 = new M.VGroup(
    barPiece(longX, row2Y, longW, AMBER, 0.56),
    txt(
      "0.9W",
      27, INK,
      longX, row2Y,
      longW - 0.3
    )
  );

  const upper10 = new M.VGroup(
    barPiece(shortX, row1Y, shortW, GREEN, 0.78),
    txt(
      "0.1W",
      23, GREEN,
      shortX, row1Y + 0.65,
      P ? 1.20 : 1.70
    )
  );

  const lower2 = new M.VGroup(
    barPiece(shortX, row2Y, shortW, GREEN, 0.78),
    txt(
      "2",
      26, INK,
      shortX, row2Y,
      shortW - 0.06
    )
  );

  const guide = new M.DashedLine({
    start: pt(split, row1Y - barHeight / 2),
    end: pt(split, row2Y + barHeight / 2),
    color: MUTED,
    strokeWidth: 1.5
  });

  await add(
    leftRowName,
    rightRowName,
    upper90,
    lower90,
    upper10,
    lower2,
    guide
  );

  await until(beat(4, 0.26));

  const cancelText = txt(
    "Subtract 0.9W from both sides",
    24, AMBER,
    0, P ? -2.45 : -1.79
  );

  await add(cancelText);

  await play(
    new M.Indicate(upper90, { color: AMBER, runTime: 0.65 }),
    new M.Indicate(lower90, { color: AMBER, runTime: 0.65 })
  );

  await until(beat(4, 0.50));

  // The equal portions disappear together.
  // Both remaining portions retain their original alignment.
  await remove(upper90, lower90, guide);

  const equalSign = txt(
    "=",
    32, GREEN,
    shortX,
    (row1Y + row2Y) / 2,
    0.5
  );

  await add(equalSign);

  await until(beat(4, 0.69));

  await remove(cancelText);

  const subtraction = txt(
    "1 − 0.9 = 0.1",
    28, GREEN,
    0, P ? -2.45 : -1.68
  );

  await add(subtraction);

  const reduced = formula(
    "0.1W = 2",
    GREEN,
    P ? -3.35 : -2.34,
    37
  );

  await until(beat(4, 0.82));
  await add(reduced);

  // =========================================================
  // 5: Divide by 0.1 and reveal W = 20.
  // =========================================================

  await until(S(5));
  await clear();

  const solveWTitle = tag(
    "WORN START · ALWAYS KEEP",
    AMBER,
    0, topY,
    21
  );

  await add(solveWTitle);

  let solveW = formula(
    "0.1W = 2",
    INK,
    P ? 1.30 : 0.70,
    45
  );

  const divideNote = txt(
    "Divide both sides by 0.1",
    25, MUTED,
    0, P ? -0.10 : -0.37
  );

  await add(solveW, divideNote);

  await until(beat(5, 0.28));

  await remove(divideNote);

  solveW = await replace(
    solveW,
    formula("W = 2 ÷ 0.1", AMBER, P ? 0.8 : 0.45, 45)
  );

  await until(beat(5, 0.56));

  await remove(solveW);

  const wResult = new M.VGroup(
    rr(
      0, 0,
      P ? 5.9 : 6.4,
      P ? 3.0 : 2.70,
      AMBER, CARD, 0.96, 2.2
    ),

    txt(
      "W = 20",
      57, AMBER,
      0, 0.37,
      P ? 5.3 : 5.8
    ),

    txt(
      "coins today",
      25, INK,
      0, -0.65
    )
  );

  await add(wResult);

  // =========================================================
  // 6: Start sound.
  // Six coins now, then two possible conditions next week.
  // =========================================================

  await until(S(6));
  await clear();

  const soundTitle = txt(
    "S = total value of a sound start",
    26, BLUE,
    0, P ? 4.15 : 2.50
  );

  const startY = P ? 2.45 : 1.17;
  const nextY = P ? -1.35 : -1.18;
  const nx = P ? 1.80 : 3.15;

  const startVan = van(
    0, startY,
    P ? 1.10 : 0.96,
    false
  );

  const sixCoins = txt(
    "+6 coins this week",
    27, BLUE,
    0, startY - (P ? 1.02 : 0.86)
  );

  await add(soundTitle, startVan, sixCoins);

  const nextSound = new M.VGroup(
    van(
      -nx, nextY,
      P ? 0.80 : 0.95,
      false
    ),

    txt(
      "SOUND · S",
      25, BLUE,
      -nx, nextY - 1.00,
      P ? 3.1 : 3.9
    )
  );

  const nextWorn = new M.VGroup(
    van(
      nx, nextY,
      P ? 0.80 : 0.95,
      true
    ),

    txt(
      "WORN · W",
      25, AMBER,
      nx, nextY - 1.00,
      P ? 3.1 : 3.9
    )
  );

  const branchStartY = startY - (P ? 1.38 : 1.12);
  const branchEndY = nextY + (P ? 0.79 : 0.77);

  const soundBranch = arrow(
    -0.25, branchStartY,
    -nx, branchEndY,
    BLUE
  );

  const wornBranch = arrow(
    0.25, branchStartY,
    nx, branchEndY,
    AMBER
  );

  const branchLabelY = P ? 0.77 : 0.48;
  const branchLabelX = P ? 2.25 : 3.75;
  const branchLabelW = P ? 2.75 : 3.6;

  let soundProbability = txt(
    "1/2",
    29, BLUE,
    -branchLabelX, branchLabelY,
    branchLabelW
  );

  let wornProbability = txt(
    "1/2",
    29, AMBER,
    branchLabelX, branchLabelY,
    branchLabelW
  );

  await until(beat(6, 0.50));

  await play(
    new M.LaggedStart(
      [
        new M.Create(soundBranch, { runTime: 0.8 }),
        F(nextSound),
        F(soundProbability),
        new M.Create(wornBranch, { runTime: 0.8 }),
        F(nextWorn),
        F(wornProbability)
      ],
      { lagRatio: 0.17, runTime: 2.0 }
    )
  );

  live.push(
    soundBranch, wornBranch,
    nextSound, nextWorn,
    soundProbability, wornProbability
  );

  // =========================================================
  // 7: Apply the discount to each equal-probability branch.
  // =========================================================

  await until(S(7));

  await play(
    new M.Indicate(soundBranch, {
      color: BLUE,
      runTime: 0.75
    })
  );

  soundProbability = await replace(
    soundProbability,
    txt(
      "0.5 × 0.9",
      23, BLUE,
      -branchLabelX, branchLabelY,
      branchLabelW
    )
  );

  await until(beat(7, 0.34));

  await play(
    new M.Indicate(wornBranch, {
      color: AMBER,
      runTime: 0.75
    })
  );

  wornProbability = await replace(
    wornProbability,
    txt(
      "0.5 × 0.9",
      23, AMBER,
      branchLabelX, branchLabelY,
      branchLabelW
    )
  );

  await until(beat(7, 0.67));

  await play(
    new M.Transform(
      soundProbability,
      txt(
        "0.45", 33, BLUE,
        -branchLabelX, branchLabelY,
        branchLabelW
      ),
      { runTime: 0.7 }
    ),

    new M.Transform(
      wornProbability,
      txt(
        "0.45", 33, AMBER,
        branchLabelX, branchLabelY,
        branchLabelW
      ),
      { runTime: 0.7 }
    )
  );

  // =========================================================
  // 8: Construct the sound value equation.
  // Substitute the previously calculated W = 20.
  // =========================================================

  await until(S(8));
  await clear();

  const soundAlgebraTitle = tag(
    "SOUND START · ALWAYS KEEP",
    BLUE,
    0, topY,
    22
  );

  await add(soundAlgebraTitle);

  const mainY = P ? 0.90 : 0.42;
  const workY = P ? -1.45 : -1.05;

  // Colour the terms according to the corresponding van condition.
  function coloredEquation(parts, y, size = 42) {
    const texts = parts.map(
      ([s, color]) => T(s, size, color, true)
    );

    const gap = 0.09;

    const width =
      texts.reduce((a, t) => a + t.getWidth(), 0) +
      gap * (texts.length - 1);

    let cursor = -width / 2;

    texts.forEach(t => {
      const w = t.getWidth();
      t.moveTo(pt(cursor + w / 2, 0));
      cursor += w + gap;
    });

    const g = new M.VGroup(...texts);
    const maxWidth = FW - (P ? 1.0 : 2.0);

    if (g.getWidth() > maxWidth) {
      g.scale(maxWidth / g.getWidth());
    }

    g.moveTo(pt(0, y));
    return g;
  }

  let soundEq = coloredEquation([
    ["S", BLUE],
    ["= 6 + 0.45(", INK],
    ["S", BLUE],
    ["+", INK],
    ["W", AMBER],
    [")", INK]
  ], mainY);

  await add(soundEq);

  await until(beat(8, 0.40));

  const knownW = tag(
    "W = 20",
    AMBER,
    0, workY,
    24
  );

  await add(knownW);

  await until(beat(8, 0.54));

  soundEq = await replace(
    soundEq,
    coloredEquation([
      ["S", BLUE],
      ["= 6 + 0.45(", INK],
      ["S", BLUE],
      ["+", INK],
      ["20", AMBER],
      [")", INK]
    ], mainY)
  );

  await until(beat(8, 0.73));

  await remove(knownW);

  let arithmetic = formula(
    "0.45 × 20 = 9",
    AMBER,
    workY,
    34
  );

  await add(arithmetic);

  // =========================================================
  // 9: Combine the constants and isolate S.
  // =========================================================

  await until(S(9));

  soundEq = await replace(
    soundEq,
    coloredEquation([
      ["S", BLUE],
      ["= 6 + 9 + 0.45", INK],
      ["S", BLUE]
    ], mainY)
  );

  arithmetic = await replace(
    arithmetic,
    formula("6 + 9 = 15", INK, workY, 34)
  );

  await until(beat(9, 0.24));

  await remove(arithmetic);

  soundEq = await replace(
    soundEq,
    coloredEquation([
      ["S", BLUE],
      ["= 15 + 0.45", INK],
      ["S", BLUE]
    ], mainY, 45)
  );

  await until(beat(9, 0.48));

  const subtractS = txt(
    "Subtract 0.45S from both sides",
    25, MUTED,
    0, workY
  );

  await add(subtractS);

  await until(beat(9, 0.67));

  await remove(subtractS);

  const remaining = formula(
    "1 − 0.45 = 0.55",
    GREEN,
    workY,
    32
  );

  await add(remaining);

  soundEq = await replace(
    soundEq,
    coloredEquation([
      ["0.55S", BLUE],
      ["= 15", INK]
    ], mainY, 48)
  );

  // =========================================================
  // 10: Divide by 0.55.
  // Round only the displayed result.
  // =========================================================

  await until(S(10));

  await remove(remaining);

  soundEq = await replace(
    soundEq,
    coloredEquation([
      ["S", BLUE],
      ["= 15 ÷ 0.55", INK]
    ], P ? 0.5 : 0.20, 48)
  );

  await until(beat(10, 0.52));

  await remove(soundEq);

  const soundResult = new M.VGroup(
    rr(
      0, 0,
      P ? 6.0 : 7.0,
      P ? 3.0 : 2.70,
      BLUE, CARD, 0.96, 2.2
    ),

    txt(
      "S ≈ 27.27",
      55, BLUE,
      0, 0.37,
      P ? 5.4 : 6.4
    ),

    txt(
      "coins today",
      25, INK,
      0, -0.65
    )
  );

  await add(soundResult);

  // =========================================================
  // 11: Summarize the two values under the same fixed policy.
  // =========================================================

  await until(S(11));
  await clear();

  const finalPolicy = tag(
    "ALWAYS KEEP",
    GREEN,
    0, topY,
    26
  );

  await add(finalPolicy);

  const finalW = P ? 6.10 : 5.20;
  const finalH = P ? 2.85 : 3.45;

  function valueCard(worn, x, y) {
    const color = worn ? AMBER : BLUE;

    // Portrait: van beside the value to keep the cards compact.
    // Landscape: van above the value, with generous vertical spacing.
    if (P) {
      return new M.VGroup(
        rr(
          x, y,
          finalW, finalH,
          color, CARD, 0.96, 1.9
        ),

        txt(
          worn ? "WORN START" : "SOUND START",
          23, color,
          x, y + 0.99,
          finalW - 0.4
        ),

        van(
          x - 1.52, y - 0.24,
          0.79,
          worn
        ),

        txt(
          worn ? "W = 20" : "S ≈ 27.27",
          36, color,
          x + 1.30, y + 0.05,
          3.00
        ),

        txt(
          "coins today",
          19, INK,
          x + 1.30, y - 0.67,
          2.8
        )
      );
    }

    return new M.VGroup(
      rr(
        x, y,
        finalW, finalH,
        color, CARD, 0.96, 1.9
      ),

      txt(
        worn ? "WORN START" : "SOUND START",
        24, color,
        x, y + 1.23,
        finalW - 0.4
      ),

      van(
        x, y + 0.38,
        0.92,
        worn
      ),

      txt(
        worn ? "W = 20" : "S ≈ 27.27",
        43, color,
        x, y - 0.80,
        finalW - 0.4
      ),

      txt(
        "coins today",
        20, INK,
        x, y - 1.32,
        finalW - 0.4
      )
    );
  }

  const summaryW = valueCard(
    true,
    P ? 0 : -2.93,
    P ? 1.65 : 0.25
  );

  const summaryS = valueCard(
    false,
    P ? 0 : 2.93,
    P ? -1.50 : 0.25
  );

  await add(summaryW);

  await until(beat(11, 0.30));
  await add(summaryS);

  await until(beat(11, 0.68));

  const nextTest = txt(
    "Next: is replacing a worn van better?",
    23, MUTED,
    0, P ? -3.65 : -2.10
  );

  await add(nextTest);

  // Preserve the final comparison until the narration finishes.
  // Rendering and cue alignment require verification in the actual engine.
  await until(Math.max(S(11), E(11) - 0.60));
  await clear();
}
