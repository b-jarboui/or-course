// STEP 10
// V6 — Slide to the Best Plan (08:10)
// Responsive landscape and portrait layouts.
// The profit line slides by Transform; the profit number is swapped at each stop.
// Engine integration and final rendering require verification in the course player.

export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan || '#38D9F5';
  const Y = '#FB923C'; // orange: the narration says orange
  const GOLD = '#FFD166';
  const MINT = '#62E8AC';
  const PURPLE = '#AA94FF';
  const RED = '#FF707D';
  const INK = C.ink || '#F3F6FC';
  const MUTED = C.muted || '#8391A8';
  const CARD = C.card || '#152033';

  // Leave room for the 14-coin line's y-intercept at 7.
  const OX = P ? -2.70 : -5.80;
  const OY = P ? -1.05 : -2.05;

  const UX = P ? 0.98 : 1.02;
  const UY = P ? 0.69 : 0.55;

  const XM = 5.65;
  const YM = 7.55;

  const BX = P ? 0 : 3.65;
  const BY = P ? -3.60 : 0;
  const BW = P ? 6.75 : 5.45;
  const BH = P ? 3.30 : 4.05;

  const pt = (x, y) => [OX + x * UX, OY + y * UY, 0];

  const offset = (p, dx, dy) => [
    p[0] + dx,
    p[1] + dy,
    0
  ];

  function text(s, size, color, p, bold = false, maxWidth = null) {
    const t = T(s, size, color, bold);

    if (maxWidth && t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }

    t.moveTo(p);
    return t;
  }

  const line = (a, b, color, width = 2) =>
    new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });

  function rect(w, h, p, color, fill, opacity = 1, radius = 0.15) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.6
    });

    r.setFill(fill, opacity);
    r.moveTo(p);

    return r;
  }

  function dot(p, radius, color, opacity = 1) {
    const d = new M.Dot({
      point: p,
      radius,
      color
    });

    d.setFill(color, opacity);

    return d;
  }

  function glow(p, color, radius = 0.09) {
    return new M.VGroup(
      dot(p, radius * 3.0, color, 0.065),
      dot(p, radius * 2.0, color, 0.12),
      dot(p, radius * 1.4, color, 0.25),
      dot(p, radius, color, 1)
    );
  }

  function arrow(a, b, color, width = 3, tip = 0.18) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];

    const len = Math.hypot(dx, dy);

    const ux = dx / len;
    const uy = dy / len;

    const base = [
      b[0] - ux * tip,
      b[1] - uy * tip,
      0
    ];

    const head = new M.Polygon({
      vertices: [
        b,
        [
          base[0] - uy * tip * 0.50,
          base[1] + ux * tip * 0.50,
          0
        ],
        [
          base[0] + uy * tip * 0.50,
          base[1] - ux * tip * 0.50,
          0
        ]
      ],
      color,
      strokeWidth: 1
    });

    head.setFill(color, 1);

    return new M.VGroup(
      line(a, base, color, width),
      head
    );
  }

  const fadeIn = (m, time = 0.65) =>
    new M.FadeIn(m, { runTime: time });

  const fadeOut = (m, time = 0.40) =>
    new M.FadeOut(m, { runTime: time });

  const create = (m, time = 0.80) =>
    new M.Create(m, { runTime: time });

  // Track visible top-level objects for reliable final cleanup.
  const visible = new Set();

  async function enter(...objects) {
    objects.forEach(o => visible.add(o));
    await play(...objects.map(o => fadeIn(o)));
  }

  async function leave(...objects) {
    const active = objects.filter(o => visible.has(o));

    if (!active.length) return;

    await play(...active.map(o => fadeOut(o)));
    active.forEach(o => visible.delete(o));
  }

  // ============================================================
  // 1. GRAPH
  // ============================================================

  const gridParts = [];

  for (let x = 1; x <= 5; x++) {
    gridParts.push(
      line(pt(x, 0), pt(x, YM), '#29384C', 1)
    );
  }

  for (let y = 1; y <= 7; y++) {
    gridParts.push(
      line(pt(0, y), pt(XM, y), '#29384C', 1)
    );
  }

  const grid = new M.VGroup(...gridParts);

  // Exact feasible polygon:
  // x + y <= 5, x <= 4, y <= 3, x >= 0, y >= 0.
  const region = new M.Polygon({
    vertices: [
      pt(0, 0),
      pt(4, 0),
      pt(4, 1),
      pt(2, 3),
      pt(0, 3)
    ],
    color: MINT,
    strokeWidth: 2
  });

  region.setFill(MINT, 0.23);

  const axisParts = [
    arrow(pt(0, 0), pt(XM + 0.10, 0), X, 3, 0.16),
    arrow(pt(0, 0), pt(0, YM + 0.08), Y, 3, 0.16)
  ];

  for (let x = 1; x <= 5; x++) {
    const p = pt(x, 0);

    axisParts.push(
      line(offset(p, 0, -0.055), offset(p, 0, 0.055), X, 2),
      text(String(x), 17, X, offset(p, 0, -0.25), true)
    );
  }

  for (let y = 1; y <= 7; y++) {
    const p = pt(0, y);

    axisParts.push(
      line(offset(p, -0.055, 0), offset(p, 0.055, 0), Y, 2),
      text(String(y), 17, Y, offset(p, -0.26, 0), true)
    );
  }

  axisParts.push(
    text(
      '0',
      17,
      MUTED,
      offset(pt(0, 0), -0.20, -0.24)
    ),

    text(
      'x = Standard trays / day',
      18,
      X,
      offset(pt(XM / 2, 0), 0, -0.63),
      true,
      5.65
    ),

    // y title beside the y axis (rotated): the title band stays empty
    (() => {
      const t = text('y = Rich trays / day', 18, Y, pt(0, 0), true, YM * UY - 0.3);
      t.rotate(Math.PI / 2);
      t.moveTo([OX - 0.68, OY + YM * UY / 2, 0]);
      return t;
    })()
  );

  const axes = new M.VGroup(...axisParts);

  const mixer = new M.VGroup(
    line(pt(0, 5), pt(5, 0), PURPLE, 3.8),

    text(
      'x + y = 5',
      16,
      PURPLE,
      pt(2.50, 1.55), // inside the region, below the line: the sliding profit line ends clear of it
      true
    )
  );

  const standard = new M.VGroup(
    line(pt(4, 0), pt(4, YM), X, 3.1),

    text(
      'x = 4',
      17,
      X,
      pt(4.70, 7.20),
      true
    )
  );

  const rich = new M.VGroup(
    line(pt(0, 3), pt(XM, 3), Y, 3.1),

    text(
      'y = 3',
      17,
      Y,
      pt(5.10, 3.38),
      true
    )
  );

  const cornerData = [
    { xy: [0, 0], dx: 0.35, dy: 0.20 },
    { xy: [4, 0], dx: -0.45, dy: 0.20 }, // left of x = 4: the 14-coin line passes on the right
    { xy: [4, 1], dx: 0.53, dy: 0.18 },
    { xy: [2, 3], dx: -0.42, dy: -0.24 }, // inside the region: the 14-coin line passes above-right
    { xy: [0, 3], dx: 0.34, dy: 0.25 }
  ];

  const cornerDots = cornerData.map(({ xy, dx, dy }) => {
    const p = pt(...xy);

    return new M.VGroup(
      glow(p, MINT, 0.072),

      text(
        `(${xy[0]},${xy[1]})`,
        15,
        INK,
        offset(p, dx, dy),
        true
      )
    );
  });

  // The winning corner is separate so its green marker can
  // disappear before the larger golden marker is introduced.
  const otherCorners = new M.VGroup(
    cornerDots[0],
    cornerDots[1],
    cornerDots[3],
    cornerDots[4]
  );

  const ordinaryWinner = cornerDots[2];

  const feasibleLabel = text(
    'FEASIBLE REGION',
    15,
    MINT,
    pt(2.45, 0.95),
    true,
    2.40
  );

  // ============================================================
  // 2. SLIDING PROFIT LINE
  // ============================================================

  // Every position obeys exactly:
  //
  //     3x + 2y = k
  //
  // Intercepts: (k/3, 0) and (0, k/2).
  //
  // Only k changes; the mathematical slope remains -3/2.
  function makeProfitLine(k, color = GOLD) {
    return new M.DashedLine({
      start: pt(0, k / 2),
      end: pt(k / 3, 0),
      color,
      strokeWidth: 4.5,
      dashLength: 0.16
    });
  }

  // The moving line is a plain Line: each slide is one Transform to the line 3x + 2y = k.
  function makeMovingLine(k, color = GOLD) {
    return new M.Line({ start: pt(0, k / 2), end: pt(k / 3, 0), color, strokeWidth: 4.5 });
  }
  const movingLine = makeMovingLine(6);

  // Show the direction of improvement above the right-hand
  // side of the graph, away from the corner coordinates.
  const gx = 3 / UX;
  const gy = 2 / UY;

  const gn = Math.hypot(gx, gy);

  const nx = gx / gn;
  const ny = gy / gn;

  const directionStart = pt(4.36, 4.15);

  const directionEnd = [
    directionStart[0] + nx * 0.94,
    directionStart[1] + ny * 0.94,
    0
  ];

  const direction = new M.VGroup(
    arrow(directionStart, directionEnd, GOLD, 4, 0.22),

    text(
      'Higher profit',
      16,
      GOLD,
      offset(directionEnd, -0.25, 0.31),
      true,
      2.1
    )
  );

  // ============================================================
  // 3. SIDE / LOWER PANEL
  // ============================================================

  const panel = rect(
    BW,
    BH,
    [BX, BY, 0],
    '#34455E',
    CARD,
    0.96,
    0.23
  );

  function centered(s, size, color, dy, bold = false) {
    return text(
      s,
      size,
      color,
      [BX, BY + dy, 0],
      bold,
      BW - 0.55
    );
  }

  let content = null;

  async function replaceContent(next) {
    if (content) await leave(content);

    content = next;
    await enter(content);
  }

  // The number is independent of the panel furniture.
  // It updates continuously from the same tracker as the line.
  const counterPosition = [BX, BY + 0.15, 0];

  // The profit number is a Text; each slide swaps it for the new value.
  const makeCounter = k => text(String(Math.round(k)), 60, GOLD, counterPosition, true);
  let counter = makeCounter(6);

  const counterFurniture = new M.VGroup(
    centered('CURRENT PROFIT', 18, MUTED, 1.26, true),
    centered('coins', 22, GOLD, -0.64),
    centered('Profit = 3x + 2y', 23, INK, -1.22, true)
  );

  // Restrict long animations to the time available in each
  // narration beat. The small reserve allows the line to settle.
  function beatDuration(i, desired, reserve = 0.15) {
    return Math.max(
      0.12,
      Math.min(desired, E(i) - S(i) - reserve)
    );
  }

  async function slideTo(k, seconds, animateCounter = true) {
    const anims = [new M.Transform(movingLine, makeMovingLine(k), { runTime: seconds })];
    if (animateCounter && visible.has(counter)) {
      const next = makeCounter(k);
      const t = Math.min(0.6, seconds);
      anims.push(new M.FadeOut(counter, { runTime: t }), new M.FadeIn(next, { runTime: t }));
      visible.delete(counter);
      visible.add(next);
      counter = next;
    }
    await play(...anims);
  }

  // ============================================================
  // 4. TRAYS AND GOLD COINS
  // ============================================================

  function coin(p, radius = 0.12) {
    const outer = dot(p, radius, '#E8A82B', 1);

    const face = dot(
      offset(p, -radius * 0.09, radius * 0.09),
      radius * 0.80,
      GOLD,
      1
    );

    const glint = dot(
      offset(p, -radius * 0.30, radius * 0.31),
      radius * 0.19,
      '#FFF4C6',
      0.95
    );

    return new M.VGroup(
      outer,
      face,
      glint
    );
  }

  function tray(p, color, scale = 1) {
    const w = 0.68 * scale;
    const h = 0.43 * scale;

    const outer = rect(
      w,
      h,
      p,
      color,
      color,
      0.24,
      0.08 * scale
    );

    const inner = rect(
      w * 0.76,
      h * 0.68,
      p,
      color,
      color,
      0.63,
      0.045 * scale
    );

    const glint = line(
      offset(p, -w * 0.27, h * 0.16),
      offset(p, w * 0.27, h * 0.16),
      '#E6F5FF',
      1.0
    );

    return new M.VGroup(
      outer,
      inner,
      glint
    );
  }

  function earningsPicture(n, rate, color, kind, equation) {
    const trayPitch = n === 1 ? 0 : 0.96;
    const trayY = BY + 0.24;

    const parts = [
      centered(kind, 21, color, 1.36, true)
    ];

    for (let i = 0; i < n; i++) {
      const x = BX + (i - (n - 1) / 2) * trayPitch;

      parts.push(
        tray(
          [x, trayY, 0],
          color,
          n === 1 ? 1.35 : 1
        )
      );

      for (let j = 0; j < rate; j++) {
        parts.push(
          coin(
            [
              x + (j - (rate - 1) / 2) * 0.21,
              trayY + 0.49,
              0
            ],
            0.082
          )
        );
      }
    }

    parts.push(
      centered(equation, 37, GOLD, -0.56, true),
      centered('coins', 20, GOLD, -1.11)
    );

    return new M.VGroup(...parts);
  }

  function totalPicture() {
    const parts = [
      centered('TOTAL PROFIT', 19, MUTED, 1.36, true)
    ];

    // Twelve gold coins from the standard trays.
    // Two gold coins from the rich tray.
    for (let i = 0; i < 14; i++) {
      const col = i % 7;
      const row = Math.floor(i / 7);

      parts.push(
        coin(
          [
            BX + (col - 3) * 0.35,
            BY + 0.68 - row * 0.33,
            0
          ],
          0.137
        )
      );
    }

    parts.push(
      centered('12 + 2 = 14', 40, GOLD, -0.55, true),
      centered('coins', 22, GOLD, -1.15)
    );

    return new M.VGroup(...parts);
  }

  function maximumPicture() {
    return new M.VGroup(
      centered('MAXIMUM PROFIT', 21, MINT, 1.25, true),

      centered(
        '14',
        72,
        GOLD,
        0.20,
        true
      ),

      centered('coins', 24, GOLD, -0.65, true),

      centered(
        'Best allowed choice',
        21,
        INK,
        -1.25
      )
    );
  }

  function finalBakeryPlan() {
    const parts = [
      centered('THE BEST DAILY PLAN', 21, MINT, 1.35, true)
    ];

    // Five trays: exactly four standard and one rich.
    const pitch = 0.73;

    for (let i = 0; i < 5; i++) {
      parts.push(
        tray(
          [BX + (i - 2) * pitch, BY + 0.66, 0],
          i < 4 ? X : Y,
          0.94
        )
      );
    }

    const standardText = text(
      '4 standard',
      18,
      X,
      [BX - 0.70, BY + 0.13, 0],
      true
    );

    const richText = text(
      '1 rich',
      18,
      Y,
      [BX + 1.45, BY + 0.13, 0],
      true
    );

    parts.push(
      standardText,
      richText
    );

    // Exactly fourteen coins, arranged in two rows of seven.
    for (let i = 0; i < 14; i++) {
      const col = i % 7;
      const row = Math.floor(i / 7);

      parts.push(
        coin(
          [
            BX + (col - 3) * 0.30,
            BY - 0.40 - row * 0.29,
            0
          ],
          0.113
        )
      );
    }

    parts.push(
      centered('14 coins', 32, GOLD, -1.24, true)
    );

    return new M.VGroup(...parts);
  }

  // ============================================================
  // 5. WINNING CORNER
  // ============================================================

  const bestPoint = pt(4, 1);

  const bestHalo = glow(bestPoint, GOLD, 0.125);

  const bestRing = new M.Circle({
    radius: 0.24,
    color: GOLD,
    strokeWidth: 2.5
  });

  bestRing.moveTo(bestPoint);

  const bestCoordinates = text(
    '(4,1)',
    21,
    GOLD,
    offset(bestPoint, 0.57, 0.19),
    true
  );

  const bestMarker = new M.VGroup(
    bestHalo,
    bestRing,
    bestCoordinates
  );

  const finalLineLabel = text(
    '3x + 2y = 14',
    19,
    GOLD,
    pt(1.10, 7.15),
    true
  );

  // ============================================================
  // SENTENCE BEATS (re-synced to script.v5)
  // ============================================================

  function stack(lines) {
    return new M.VGroup(...lines.map(([s, size, color, dy, bold]) => centered(s, size, color, dy, bold)));
  }

  // 0 — The most important idea of this video.
  await until(S(0));
  await enter(grid, region);
  await enter(axes, mixer, standard, rich, otherCorners, ordinaryWinner, feasibleLabel, panel);
  content = stack([['KEY IDEA', 40, GOLD, 0.1, true]]);
  await enter(content);

  // 1 — The profit line is a ruler lying on the graph.
  await until(S(1));
  await replaceContent(new M.VGroup(
    centered('THE PROFIT LINE', 20, GOLD, 1.25, true),
    new M.DashedLine({ start: [BX - 1.25, BY + 0.38, 0], end: [BX + 0.48, BY - 0.66, 0], color: GOLD, strokeWidth: 5 }),
    arrow([BX + 0.15, BY + 0.06, 0], [BX + 0.94, BY + 0.85, 0], GOLD, 3.5, 0.20),
    centered('A ruler on the graph', 22, INK, -1.18)
  ));

  // 2 — Start with the six-coin line.
  await until(S(2));
  await leave(content, feasibleLabel);
  content = null;
  visible.add(movingLine);
  await play(create(movingLine, 0.85));
  await enter(counterFurniture, counter);

  // 3 — Slide the ruler slowly towards more coins.
  await until(S(3));
  await enter(direction);
  await slideTo(9, beatDuration(3, 2.2, 1.0));

  // 4 — Keep it parallel: it never turns, it only moves.
  await until(S(4));
  await play(new M.Indicate(movingLine, { color: GOLD, scaleFactor: 1.02, runTime: 0.9 }));

  // 5 — Watch the coin counter grow as the line moves.
  await until(S(5));
  await slideTo(12, beatDuration(5, 2.2));

  // 6 — While the line touches the green region, that profit is possible.
  await until(S(6));
  await play(new M.Indicate(region, { color: MINT, scaleFactor: 1.02, runTime: 0.9 }));

  // 7 — Each touching point is an allowed plan with that many coins.
  const seg12 = line(pt(2, 3), pt(4, 0), MINT, 8);
  await until(S(7));
  visible.add(seg12);
  await play(create(seg12, 0.9));

  // 8 — At twelve coins the line passes through (4,0) and (2,3).
  await until(S(8));
  await play(
    new M.Indicate(cornerDots[1], { color: GOLD, scaleFactor: 1.4, runTime: 0.9 }),
    new M.Indicate(cornerDots[3], { color: GOLD, scaleFactor: 1.4, runTime: 0.9 })
  );

  // 9 — Both are corners we can make: twelve coins is possible.
  await until(S(9));
  await play(new M.Indicate(counter, { color: MINT, scaleFactor: 1.15, runTime: 0.8 }));

  // 10 — Keep sliding: the green part on the line gets shorter.
  const seg13 = line(pt(3, 2), pt(4, 0.5), MINT, 8);
  await until(S(10));
  await leave(seg12);
  await slideTo(13, beatDuration(10, 1.6, 1.2));
  visible.add(seg13);
  await play(create(seg13, 0.6));

  // 11 — Finally the line touches the green region at only one point.
  await until(S(11));
  await leave(seg13);
  await slideTo(14, beatDuration(11, 1.8));

  // 12 — Which point? Our corner (4,1).
  await until(S(12));
  await leave(ordinaryWinner, direction);
  await enter(bestMarker);
  await play(new M.Flash(new M.Dot({ point: bestPoint, radius: 0.08, color: GOLD }), { color: GOLD, runTime: 1.0 }));

  // 13 — Calculate the profit there.
  await until(S(13));
  await leave(counterFurniture, counter);
  await replaceContent(new M.VGroup(
    centered('THE CORNER', 18, MUTED, 1.35, true),
    centered('(4,1)', 45, GOLD, 0.55, true),
    text('x = 4', 29, X, [BX - 1.05, BY - 0.22, 0], true),
    text('y = 1', 29, Y, [BX + 1.05, BY - 0.22, 0], true),
    centered('Profit = 3x + 2y', 23, INK, -1.12, true)
  ));

  // 14 — Four standard trays: 4 × 3 = 12.
  await until(S(14));
  await replaceContent(earningsPicture(4, 3, X, 'STANDARD TRAYS', '4 × 3 = 12'));

  // 15 — One rich tray: 1 × 2 = 2.
  await until(S(15));
  await replaceContent(earningsPicture(1, 2, Y, 'RICH TRAYS', '1 × 2 = 2'));

  // 16 — 12 + 2 = 14 coins.
  await until(S(16));
  await replaceContent(totalPicture());

  // 17 — The last profit line is the fourteen-coin line.
  await until(S(17));
  await replaceContent(stack([
    ['PROFIT AT THE CORNER', 19, MUTED, 1.30, true],
    ['14', 68, GOLD, 0.20, true],
    ['coins', 22, GOLD, -0.65, false],
    ['3x + 2y = 14', 24, INK, -1.22, true]
  ]));
  await enter(finalLineLabel);

  // 18 — Slide a little further: look at the line now.
  await until(S(18));
  await leave(finalLineLabel, bestMarker);
  await enter(ordinaryWinner);
  await slideTo(15, beatDuration(18, 1.3, 0.6), false);

  // 19 — It no longer touches the green region.
  const crossCenter = pt(4.85, 1.22);
  const noContactCross = new M.VGroup(
    line(offset(crossCenter, -0.13, -0.13), offset(crossCenter, 0.13, 0.13), RED, 4),
    line(offset(crossCenter, -0.13, 0.13), offset(crossCenter, 0.13, -0.13), RED, 4)
  );
  await until(S(19));
  await enter(noContactCross);
  await replaceContent(stack([
    ['TOO FAR', 28, RED, 1.13, true],
    ['No contact', 37, RED, 0.24, true],
    ['No allowed plan', 22, INK, -0.55, false],
    ['lies on this line', 22, MINT, -1.05, true]
  ]));

  // 20 — No allowed plan can earn more than fourteen coins.
  await until(S(20));
  await replaceContent(stack([
    ['NO ALLOWED PLAN', 21, RED, 1.17, true],
    ['earns more than', 25, INK, 0.50, false],
    ['14 coins', 43, GOLD, -0.40, true]
  ]));

  // 21 — The optimal solution: the best allowed choice.
  await until(S(21));
  await leave(noContactCross, ordinaryWinner, content);
  content = null;
  await slideTo(14, beatDuration(21, 1.0, 1.6), false);
  await enter(bestMarker, finalLineLabel);
  await replaceContent(stack([
    ['OPTIMAL SOLUTION', 22, MINT, 1.10, true],
    ['(4,1)', 50, GOLD, 0.15, true],
    ['Optimal = the best allowed choice', 20, INK, -1.05, false]
  ]));

  // 22 — The rule: slide towards more profit, stop at the last allowed point.
  await until(S(22));
  await replaceContent(stack([
    ['THE RULE', 20, MUTED, 1.15, true],
    ['Slide towards more profit', 24, GOLD, 0.30, true],
    ['Stop at the last', 24, INK, -0.40, true],
    ['allowed point', 24, MINT, -1.00, true]
  ]));

  // 23 — The best plan: the last green point the profit line touches.
  await until(S(23));
  await replaceContent(stack([
    ['Last point touched', 28, GOLD, 0.45, true],
    ['=', 34, MUTED, -0.15, true],
    ['best plan', 32, MINT, -0.75, true]
  ]));
  await play(new M.Indicate(bestMarker, { color: GOLD, runTime: 0.8 }));

  // 24 — Read the answer in real life.
  await until(S(24));
  await play(new M.Indicate(bestMarker, { color: MINT, scaleFactor: 1.3, runTime: 0.9 }));

  // 25 — Four standard trays and one rich tray each day.
  await until(S(25));
  await replaceContent(finalBakeryPlan());

  // 26 — Fourteen coins a day, the most it can earn.
  await until(S(26));
  await play(new M.Indicate(content, { color: GOLD, scaleFactor: 1.03, runTime: 0.9 }));

  // 27 — Remember: slide until the line is about to leave the green region.
  await until(S(27));
  await play(new M.Indicate(movingLine, { color: GOLD, scaleFactor: 1.02, runTime: 0.9 }));

  // 28 — Why did the best plan land exactly on a corner?
  await until(S(28));
  await replaceContent(stack([
    ['WHY A CORNER?', 27, GOLD, 1.02, true],
    ['(4,1)', 44, GOLD, 0.10, true],
    ['The last point of contact', 20, INK, -1.00, false]
  ]));
  await play(new M.Indicate(bestMarker, { color: GOLD, runTime: 0.85 }));

  // CLEAN EXIT
  await until(Math.max(S(28), E(28) - 0.55));
  await play(...Array.from(visible).map(o => fadeOut(o, 0.50)));
  visible.clear();
}
