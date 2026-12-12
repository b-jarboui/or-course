// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // ─────────────────────────────────────────────────────────────
  // WHEN NO BID WORKS
  // Responsive composition for landscape and portrait.
  // All objects remain clear of the engine's title/caption bands.
  // ─────────────────────────────────────────────────────────────

  const CYAN = C.cyan;
  const PINK = C.pink || '#F472B6';
  const GREEN = C.green;
  const GOLD = C.amber;
  const VIOLET = C.violet;
  const RED = C.red || '#FB7185';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items.flat(Infinity));
  const fade = (...items) => items.flat().filter(Boolean).map(
    o => new M.FadeOut(o, { runTime: 0.35 })
  );
  const appear = (...items) => items.flat().filter(Boolean).map(
    o => new M.FadeIn(o, { runTime: 0.45 })
  );

  function text(s, size, color, x, y, maxWidth = FW - 1.2, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxWidth) t.scale(maxWidth / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.95, stroke = 1.5, r = 0.16) {
    const o = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color,
      strokeWidth: stroke
    });
    o.setFill(CARD, opacity);
    o.moveTo(pt(x, y));
    return o;
  }

  function line(a, b, color, width = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function arrow(a, b, color, width = 4, head = 0.19) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const p1 = pt(
      b[0] - head * Math.cos(angle - 0.53),
      b[1] - head * Math.sin(angle - 0.53)
    );
    const p2 = pt(
      b[0] - head * Math.cos(angle + 0.53),
      b[1] - head * Math.sin(angle + 0.53)
    );

    return group(
      line(a, b, color, width),
      line(p1, b, color, width),
      line(p2, b, color, width)
    );
  }

  function glow(x, y, color, radius = 0.09) {
    const outer = new M.Dot({
      point: pt(x, y),
      radius: radius * 2.8,
      color
    });
    outer.setFill(color, 0.10);

    const inner = new M.Dot({
      point: pt(x, y),
      radius: radius * 1.8,
      color
    });
    inner.setFill(color, 0.24);

    const core = new M.Dot({
      point: pt(x, y),
      radius,
      color
    });
    core.setFill(color, 1);

    return group(outer, inner, core);
  }

  // ─────────────────────────────────────────────────────────────
  // GRAPH GEOMETRY
  // ─────────────────────────────────────────────────────────────

  const OX = P ? -3.02 : -5.85;
  const OY = P ? -0.53 : -1.98;
  const DX = P ? 0.78 : 1.09;
  const DY = P ? 1.02 : 0.98;
  const XMAX = 7.85;
  const YMAX = 4.12;

  const G = (x, y) => pt(OX + x * DX, OY + y * DY);
  const gx = x => G(x, 0)[0];
  const gy = y => G(0, y)[1];

  function region(vertices, opacity = 0.17) {
    const shape = new M.Polygon({
      vertices: vertices.map(([x, y]) => G(x, y)),
      color: GREEN,
      strokeWidth: 0
    });
    shape.setFill(GREEN, opacity);
    return shape;
  }

  function graphText(s, x, y, color = MUTED, size = 16, maxW = 2.5) {
    return text(s, size, color, gx(x), gy(y), maxW, true);
  }

  const gridLines = [];

  for (let x = 1; x <= 7; x++) {
    gridLines.push(line(G(x, 0), G(x, 4), MUTED, 0.65));
  }

  for (let y = 1; y <= 4; y++) {
    gridLines.push(line(G(0, y), G(7.65, y), MUTED, 0.65));
  }

  gridLines.forEach(gridLine => gridLine.setStrokeOpacity(0.20));
  const grid = group(gridLines);

  const axesParts = [
    arrow(G(0, 0), G(XMAX, 0), CYAN, 2.8, 0.15),
    arrow(G(0, 0), G(0, YMAX), PINK, 2.8, 0.15)
  ];

  for (let x = 0; x <= 7; x++) {
    axesParts.push(
      line(
        pt(gx(x), OY - 0.06),
        pt(gx(x), OY + 0.06),
        CYAN,
        1.5
      ),
      text(String(x), P ? 15 : 17, CYAN, gx(x), OY - 0.23, 0.5)
    );
  }

  for (let y = 1; y <= 4; y++) {
    axesParts.push(
      line(
        pt(OX - 0.06, gy(y)),
        pt(OX + 0.06, gy(y)),
        PINK,
        1.5
      ),
      text(String(y), P ? 15 : 17, PINK, OX - 0.23, gy(y), 0.5)
    );
  }

  axesParts.push(
    text(
      'x  ·  Standard trays',
      P ? 21 : 20,
      CYAN,
      gx(3.85),
      OY - 0.65,
      P ? 5.8 : 7.8,
      true
    ),
    text(
      'y  ·  Rich trays',
      P ? 21 : 19,
      PINK,
      gx(P ? 1.7 : 1.05),
      gy(4.12) + 0.37,
      3.2,
      true
    )
  );

  const axes = group(axesParts);

  const originalRegion = region([
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [0, 3]
  ], 0.22);

  const standardBoundary = group(
    line(G(4, 0), G(4, 4), CYAN, 3),
    graphText('x ≤ 4', 4.63, 3.67, CYAN, 18, 1.25)
  );

  const richBoundary = group(
    line(G(0, 3), G(7.65, 3), PINK, 3),
    graphText('y ≤ 3', 6.55, 3.30, PINK, 18, 1.45)
  );

  const mixerBoundary = group(
    line(G(1, 4), G(5, 0), VIOLET, 3),
    graphText('x + y ≤ 5', 5.65, 2.40, VIOLET, 17, 2.2)
  );

  const cornerSpecs = [
    [0, 0, 0.66, 0.26],
    [4, 0, 0.60, 0.27],
    [4, 1, 0.65, 0.10],
    [2, 3, -0.62, 0.31],
    [0, 3, 0.63, -0.26]
  ];

  const corners = group(cornerSpecs.map(([x, y, ox, oy]) => {
    const best = x === 4 && y === 1;
    const color = best ? GOLD : GREEN;

    return group(
      glow(gx(x), gy(y), color, best ? 0.105 : 0.065),
      text(
        `(${x},${y})`,
        P ? 14 : 15,
        color,
        gx(x) + ox,
        gy(y) + oy,
        1.1,
        true
      )
    );
  }));

  const objective = group(
    new M.DashedLine({
      start: G(2, 4),
      end: G(14 / 3, 0),
      color: GOLD,
      strokeWidth: 2,
      dashLength: 0.12
    }),
    arrow(G(5.1, 0.82), G(5.85, 1.32), GOLD, 2.7, 0.14),
    graphText('Profit rises', 6.36, 0.70, GOLD, 15, 1.75)
  );

  const allowedLabel = graphText(
    'Allowed plans',
    1.62,
    1.28,
    GREEN,
    P ? 17 : 20,
    P ? 2.2 : 2.8
  );

  // The graph is the main visual. The adjacent panel contains
  // only the information needed for the current sentence.

  const INFO_X = P ? 0 : 4.93;
  const INFO_Y = P ? -3.03 : -0.25;
  const INFO_W = P ? 6.55 : 3.35;
  const INFO_H = P ? 2.16 : 3.50;

  let infoNow = null;

  function info(eyebrow, main, secondary = '', color = GOLD) {
    const parts = [
      rect(INFO_X, INFO_Y, INFO_W, INFO_H, color, 0.96, 1.7, 0.22),
      text(
        eyebrow,
        17,
        MUTED,
        INFO_X,
        INFO_Y + INFO_H * 0.32,
        INFO_W - 0.55,
        true
      ),
      text(
        main,
        P ? 39 : 37,
        color,
        INFO_X,
        INFO_Y + 0.10,
        INFO_W - 0.48,
        true
      )
    ];

    if (secondary) {
      parts.push(text(
        secondary,
        P ? 22 : 18,
        INK,
        INFO_X,
        INFO_Y - INFO_H * 0.31,
        INFO_W - 0.45
      ));
    }

    return group(parts);
  }

  async function changeInfo(eyebrow, main, secondary = '', color = GOLD) {
    const next = info(eyebrow, main, secondary, color);
    if (infoNow) await play(...fade(infoNow));
    infoNow = next;
    await play(...appear(infoNow));
  }

  // ─────────────────────────────────────────────────────────────
  // Return to the original bakery graph.
  // ─────────────────────────────────────────────────────────────

  await until(S(0));

  await play(
    ...appear(grid, originalRegion, axes),
    new M.Create(standardBoundary),
    new M.Create(richBoundary),
    new M.Create(mixerBoundary)
  );

  await play(
    ...appear(corners, objective, allowedLabel)
  );

  // ─────────────────────────────────────────────────────────────
  // Remove standard-stock and mixer limits.
  // ─────────────────────────────────────────────────────────────

  await until(S(2));
  await changeInfo('BAKERY', 'Three limits', 'Standard stock, rich stock and mixer', CYAN);
  await until(S(3));
  await changeInfo('STANDARD STOCK', 'Large delivery', 'Enough for any number of standard trays', CYAN);
  await until(S(5));
  await changeInfo('NEW MIXER', 'Unlimited slots', 'Mixer space never runs out', VIOLET);
  await until(S(6));
  await changeInfo('PRODUCTION', 'x and y', 'Standard trays and rich trays', CYAN);
  await until(S(7));
  await changeInfo('PROFIT PER TRAY', '3 and 2 coins', 'Standard earns 3 · Rich earns 2', GOLD);
  await until(S(8));
  await changeInfo('RICH STOCK', 'At most 3 trays', 'The rich-stock limit stays', PINK);
  await until(S(9));
  await changeInfo('REMAINING LIMIT', 'y ≤ 3', 'Rich stock', PINK);
  await until(S(10));
  await play(
    new M.Indicate(standardBoundary, { color: CYAN }),
    new M.Indicate(mixerBoundary, { color: VIOLET })
  );
  await until(S(11));
  await play(...fade(standardBoundary, mixerBoundary, originalRegion, corners, objective, allowedLabel));

  const strip = region([
    [0, 0],
    [7.65, 0],
    [7.65, 3],
    [0, 3]
  ], 0.16);

  const stripArrows = group(
    [0.72, 1.48, 2.24].map(y =>
      arrow(G(6.98, y), G(7.67, y), GREEN, 2.6, 0.14)
    )
  );

  const stripLabel = graphText(
    'Allowed plans',
    3.65,
    1.65,
    GREEN,
    P ? 22 : 25,
    P ? 3.6 : 4.7
  );

  await play(...appear(strip));
  await until(S(12));
  await play(new M.Indicate(richBoundary, { color: PINK }));
  await until(S(13));
  await changeInfo('STANDARD TRAYS', 'No limit', 'Standard production can grow', CYAN);
  await until(S(15));
  await changeInfo('NEW MODEL', 'Maximize 3x + 2y', 'Profit in coins', GOLD);
  await until(S(17));
  await changeInfo('NEW LIMITS', 'y ≤ 3', 'x ≥ 0 and y ≥ 0', PINK);
  await until(S(18));
  await play(...appear(stripArrows, stripLabel));

  function makeRay(end = 7.65) {
    return arrow(G(0, 0), G(end, 0), GOLD, 5, 0.22);
  }

  let ray = makeRay(7.05);

  const rayLabel = graphText(
    'y = 0',
    1.62,
    0.32,
    GOLD,
    18,
    1.45
  );

  let point = glow(gx(0), gy(0), GOLD, 0.115);

  function pointCaption(x) {
    return text(
      `(${x},0)`,
      P ? 19 : 20,
      GOLD,
      gx(x),
      OY + 0.47,
      1.45,
      true
    );
  }

  let pointLabel = pointCaption(0);

  await until(S(19));

  await play(
    ...fade(stripLabel, stripArrows, infoNow),
    new M.Create(ray),
    ...appear(rayLabel, point, pointLabel)
  );
  infoNow = null;

  // ─────────────────────────────────────────────────────────────
  // Five standard trays earn fifteen coins.
  // ─────────────────────────────────────────────────────────────

  await until(S(20));

  await play(...fade(pointLabel));

  await play(
    new M.Transform(
      point,
      glow(gx(5), gy(0), GOLD, 0.115),
      { runTime: 0.85 }
    )
  );

  pointLabel = pointCaption(5);
  infoNow = info('PROFIT', '5 × 3 = 15', '15 coins', GOLD);

  await play(...appear(pointLabel, infoNow));

  // ─────────────────────────────────────────────────────────────
  // Pass the old fourteen-coin ceiling.
  // ─────────────────────────────────────────────────────────────

  await until(S(21));

  await changeInfo(
    'OLD BID EXCEEDED',
    '15 > 14',
    'Profit is above the old bid',
    GOLD
  );

  // ─────────────────────────────────────────────────────────────
  // Six standard trays earn eighteen coins.
  // ─────────────────────────────────────────────────────────────

  await until(S(23));

  await play(...fade(pointLabel, infoNow));

  await play(
    new M.Transform(
      point,
      glow(gx(6), gy(0), GOLD, 0.115),
      { runTime: 0.55 }
    )
  );

  pointLabel = pointCaption(6);
  infoNow = info('PROFIT', '6 × 3 = 18', '18 coins', GOLD);

  await play(...appear(pointLabel, infoNow));

  // ─────────────────────────────────────────────────────────────
  // Every additional standard tray adds three coins.
  // ─────────────────────────────────────────────────────────────

  const increment = group(
    arrow(
      G(5, 1.02),
      G(6, 1.02),
      GOLD,
      3.5,
      0.16
    ),
    graphText(
      '+3 coins',
      5.50,
      1.37,
      GOLD,
      17,
      1.6
    )
  );

  await until(S(24));

  await play(...appear(increment));

  await changeInfo(
    'EACH EXTRA TRAY',
    '+3 coins',
    'Profit keeps increasing',
    GOLD
  );

  // ─────────────────────────────────────────────────────────────
  // Any fixed bid can be exceeded.
  // ─────────────────────────────────────────────────────────────

  await until(S(25));
  await play(...fade(increment));
  await changeInfo('YOUR TURN', '100 × 3 = ?', 'Profit from 100 standard trays');
  await until(S(26));
  await changeInfo('PROFIT', '100 × 3 = 300', '300 coins');

  await until(S(27));

  await play(
    new M.Transform(
      ray,
      makeRay(7.68),
      { runTime: 0.55 }
    )
  );

  await changeInfo(
    'ANY FIXED BID',
    'Can be passed',
    'Keep moving right',
    GOLD
  );

  // ─────────────────────────────────────────────────────────────
  // Name the improving ray.
  // ─────────────────────────────────────────────────────────────

  const rayName = group(
    text(
      'Improving ray',
      P ? 29 : 30,
      GOLD,
      gx(3.75),
      gy(1.65),
      P ? 4.8 : 6.5,
      true
    ),
    text(
      'Profit keeps rising',
      P ? 19 : 20,
      INK,
      gx(3.75),
      gy(1.65) - 0.52,
      P ? 4.8 : 6.5
    )
  );

  await until(S(28));

  await play(
    ...fade(infoNow),
    ...appear(rayName)
  );
  infoNow = null;

  await until(S(29));

  await play(...fade(pointLabel));

  await play(
    new M.Transform(
      point,
      glow(gx(7.40), gy(0), GOLD, 0.115),
      { runTime: 0.85 }
    ),
    new M.Indicate(rayName, { color: GOLD })
  );

  const continuation = graphText(
    '…',
    7.38,
    0.52,
    GOLD,
    28,
    0.55
  );

  await play(...appear(continuation));

  await until(S(30));
  await play(...fade(rayName));
  await changeInfo('UNBOUNDED PROFIT', 'No upper limit', 'Profit keeps rising', GOLD);

  await until(S(31));
  await play(...fade(strip, grid, axes, richBoundary, ray, rayLabel, point, continuation, infoNow));
  const wide = P ? 6.7 : 10.6;
  const tall = P ? 7.6 : 4.6;
  const trayFrame = rect(0, 0, wide, tall, CYAN);
  const trayY = P ? 0.82 : 0.64;
  const tray = group(
    rect(0, trayY, 2.12, 0.86, CYAN),
    [-0.58, 0, 0.58].map(x => {
      const pastry = new M.Circle({ radius: 0.20, color: '#F8D49A', strokeWidth: 1.5 });
      pastry.setFill('#D7A86E', 1);
      pastry.moveTo(pt(x, trayY));
      return pastry;
    })
  );
  const heading = text('Standard tray', 30, CYAN, 0, tall / 2 - 0.60, wide - 0.6, true);
  await play(...appear(trayFrame, tray, heading));
  let explanation = null;

  async function explain(primary, secondary, color = INK) {
    if (explanation) await play(...fade(explanation));
    explanation = [
      text(primary, 34, color, 0, P ? -0.38 : -0.30, wide - 0.6, true),
      text(secondary, 22, INK, 0, P ? -1.63 : -1.29, wide - 0.6)
    ];
    await play(...appear(explanation));
  }

  await until(S(32));
  await explain('Only limited resources get prices', 'The rich stock remains limited');
  await until(S(33));
  await explain('Uses no limited resource', 'A standard tray needs no rich stock', CYAN);
  await until(S(34));
  await explain('Resource charge = 0 coins', 'Standard-tray profit = 3 coins', GOLD);
  await until(S(35));
  await explain('0 < 3 · Rule one fails', 'The resource charge cannot cover the profit', RED);
  await until(S(36));
  await explain('No feasible bid', 'No bid can give a profit ceiling', RED);
  await until(S(37));
  await explain('The old 14-coin bid no longer applies', 'Standard stock and mixer space are unlimited', GOLD);
  await until(S(38));
  await explain('Unbounded profit', 'No feasible bid exists', GOLD);
  await until(Math.max(S(39), E(39) - 0.45));
  await play(...fade(trayFrame, tray, heading, explanation));
}
